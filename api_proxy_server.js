/**
 * KAVXY GAMING STORE — GNK Game Shop Reseller API Proxy Server (Node.js / Express)
 *
 * Official Docs Note:
 *   "Keep the key on your server only — never in an app or a web page."
 *   Base URL: https://mm.gnkgameshop.com/api/reseller/v1
 *   Auth Header: X-Api-Key: gnk_live_...
 *   Verified Orders Endpoint: POST /orders
 *   Response Format:
 *     Success: { "ok": true, "data": { "duplicate": false, "wallet_balance": ..., "order": { "order_id": "GNK-ORD-...", ... } } }
 *     Error:   { "ok": false, "error": { "code": "...", "message": "..." } }
 *
 * Setup:
 *   npm init -y
 *   npm install express cors dotenv
 *   Create a .env file next to this script:
 *     PORT=3000
 *     GNK_BASE_URL=https://mm.gnkgameshop.com/api/reseller/v1
 *     GNK_API_KEY=gnk_live_your_key_here
 *   Optional:
 *     GNK_DEFAULT_CURRENCY=MMK   (leave empty or set MMK / USDT)
 *     GNK_CATALOG_PATH=/catalog
 *     GNK_WALLET_PATH=/wallet
 *     GNK_ORDERS_PATH=/orders
 *
 * Run:
 *   node api_proxy_server.js
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const GNK_BASE_URL = (process.env.GNK_BASE_URL || 'https://mm.gnkgameshop.com/api/reseller/v1').replace(/\/+$/, '');
const GNK_API_KEY = process.env.GNK_API_KEY || '';
const GNK_DEFAULT_CURRENCY = (process.env.GNK_DEFAULT_CURRENCY || '').trim().toUpperCase();

const GNK_CATALOG_PATH = process.env.GNK_CATALOG_PATH || '/catalog';
const GNK_WALLET_PATH = process.env.GNK_WALLET_PATH || '/wallet';
const GNK_ORDERS_PATH = process.env.GNK_ORDERS_PATH || '/orders';

function gnkHeaders() {
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Api-Key': GNK_API_KEY
  };
}

// Health check for Admin Panel "Test Connection" button
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    provider: 'GNK Game Shop Reseller API',
    baseUrl: GNK_BASE_URL,
    ordersPath: GNK_ORDERS_PATH,
    mode: GNK_API_KEY ? 'live' : 'mock',
    timestamp: new Date().toISOString()
  });
});

// Proxy: GNK Catalog
app.get('/api/catalog', async (req, res) => {
  if (!GNK_API_KEY) {
    return res.status(400).json({ ok: false, error: { code: 'MISSING_KEY', message: 'GNK_API_KEY is not set in .env' } });
  }
  try {
    const r = await fetch(GNK_BASE_URL + GNK_CATALOG_PATH, {
      method: 'GET',
      headers: gnkHeaders()
    });
    const data = await r.json().catch(() => ({ ok: false, error: { code: 'BAD_JSON', message: 'Invalid JSON from GNK' } }));
    return res.status(r.status).json(data);
  } catch (err) {
    return res.status(502).json({ ok: false, error: { code: 'NETWORK_ERROR', message: err.message } });
  }
});

// Proxy: GNK Reseller Wallet balance
app.get('/api/wallet', async (req, res) => {
  if (!GNK_API_KEY) {
    return res.status(400).json({ ok: false, error: { code: 'MISSING_KEY', message: 'GNK_API_KEY is not set in .env' } });
  }
  try {
    const r = await fetch(GNK_BASE_URL + GNK_WALLET_PATH, {
      method: 'GET',
      headers: gnkHeaders()
    });
    const data = await r.json().catch(() => ({ ok: false, error: { code: 'BAD_JSON', message: 'Invalid JSON from GNK' } }));
    return res.status(r.status).json(data);
  } catch (err) {
    return res.status(502).json({ ok: false, error: { code: 'NETWORK_ERROR', message: err.message } });
  }
});

// Proxy: Auto Top-Up Order called by kavxy_gaming_store.html & kavxy_admin_panel.html
app.post('/api/topup', async (req, res) => {
  const {
    orderId,
    gameId,
    zoneId,
    server,
    sku,
    packageName,
    currency,
    maxPrice,
    maxPriceUsdt,
    quantity
  } = req.body || {};

  if (!orderId || !gameId) {
    return res.status(400).json({ success: false, error: 'orderId and gameId are required' });
  }
  if (!sku && sku !== 0) {
    return res.status(400).json({
      success: false,
      error: 'Package GNK package_id (SKU) is missing (Admin > Games & Prices > ပြင် မှာ ထည့်ပေးပါ)'
    });
  }

  // Mock mode when GNK_API_KEY is not yet configured in .env
  if (!GNK_API_KEY) {
    return res.json({
      success: true,
      mode: 'mock',
      status: 'processing',
      supplierRef: 'MOCK-' + Date.now(),
      message: `Mock GNK top-up OK for ${packageName || sku} -> ${gameId}${zoneId ? ` (${zoneId})` : ''}`
    });
  }

  try {
    // Verified against GNK Docs > Orders (POST /orders)
    const numericPkgId = Number(sku);
    const payload = {
      package_id: Number.isFinite(numericPkgId) && String(sku).trim() !== '' ? numericPkgId : sku,
      account_id: String(gameId).trim(),
      client_ref: String(orderId).trim()
    };

    const resolvedServerId = zoneId !== undefined && zoneId !== null && String(zoneId).trim() !== ''
      ? String(zoneId).trim()
      : (server !== undefined && server !== null && String(server).trim() !== '' ? String(server).trim() : '');
    if (resolvedServerId) {
      payload.server_id = resolvedServerId;
    }

    const resolvedCurrency = (currency || GNK_DEFAULT_CURRENCY || '').trim().toUpperCase();
    if (resolvedCurrency === 'MMK' || resolvedCurrency === 'USDT') {
      payload.currency = resolvedCurrency;
    }

    if (maxPrice !== undefined && maxPrice !== null && Number.isFinite(Number(maxPrice))) {
      payload.max_price = Number(maxPrice);
    }
    if (maxPriceUsdt !== undefined && maxPriceUsdt !== null && Number.isFinite(Number(maxPriceUsdt))) {
      payload.max_price_usdt = Number(maxPriceUsdt);
    }
    if (quantity !== undefined && quantity !== null && Number.isFinite(Number(quantity)) && Number(quantity) > 1) {
      // Note: GNK allows quantity > 1 only for stocked packages (MMK only).
      payload.quantity = Number(quantity);
    }

    const gnkRes = await fetch(GNK_BASE_URL + GNK_ORDERS_PATH, {
      method: 'POST',
      headers: gnkHeaders(),
      body: JSON.stringify(payload)
    });

    const json = await gnkRes.json().catch(() => ({}));

    // GNK standard response: { ok: true, data: {...} } or { ok: false, error: { code, message } }
    if (!gnkRes.ok || json.ok === false) {
      const errCode = json.error && json.error.code ? `[${json.error.code}] ` : '';
      const errMsg = (json.error && json.error.message) || json.message || `HTTP ${gnkRes.status}`;
      return res.status(gnkRes.status >= 400 ? gnkRes.status : 502).json({
        success: false,
        error: errCode + errMsg,
        code: json.error && json.error.code,
        raw: json
      });
    }

    const d = json.data || {};
    const ord = d.order || {};
    return res.json({
      success: true,
      duplicate: Boolean(d.duplicate),
      status: ord.status || 'processing',
      supplierRef: ord.order_id || d.order_id || d.id || orderId,
      walletBalance: d.wallet_balance,
      walletBalanceUsdt: d.wallet_balance_usdt,
      codes: Array.isArray(ord.codes) ? ord.codes : [],
      order: ord,
      raw: json
    });
  } catch (err) {
    return res.status(502).json({
      success: false,
      error: err.message || 'Failed to reach GNK Game Shop API'
    });
  }
});

app.listen(PORT, () => {
  console.log(`KAVXY GNK API Proxy running on http://localhost:${PORT}`);
  console.log(`GNK Base URL: ${GNK_BASE_URL}${GNK_ORDERS_PATH} | Mode: ${GNK_API_KEY ? 'LIVE' : 'MOCK'}`);
});
