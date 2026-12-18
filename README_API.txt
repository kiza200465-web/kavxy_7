KAVXY GAMING STORE — GNK Game Shop Reseller API Setup Guide
===========================================================

Base URL: https://mm.gnkgameshop.com/api/reseller/v1
Header:   X-Api-Key: gnk_live_xxxxxxxxxxxxxxxxx
Rate:     120 requests / minute

1. လုံခြုံရေး (အရေးကြီး)
- GNK docs အတိုင်း API Key ကို Server (.env) ထဲမှာပဲ ထားပါ။ HTML / Browser ထဲမှာ ဘယ်တော့မှ မထည့်ပါနဲ့။
- IP whitelist သုံးထားရင် server ရဲ့ IPv4 ရော IPv6 နှစ်မျိုးလုံးကို GNK Account -> Reseller API ထဲမှာ ထည့်ပေးပါ။
- အရင် key ကို chat ထဲ ပို့ထားမိတဲ့အတွက် GNK Dashboard ကနေ key အသစ် Rotate/Regenerate လုပ်ပြီး သုံးပါ။

2. Server စတင်ရန် (Node.js)
  npm init -y
  npm install express cors dotenv

  .env ဖိုင်ဖန်တီးပြီး ထည့်ရန်:
    PORT=3000
    GNK_BASE_URL=https://mm.gnkgameshop.com/api/reseller/v1
    GNK_API_KEY=gnk_live_your_new_key_here

    # Optional: MMK သို့မဟုတ် USDT သတ်မှတ်ရန်
    # GNK_DEFAULT_CURRENCY=MMK

    # Endpoint paths (POST /orders ကို GNK docs အတိုင်း အတည်ပြုပြီး)
    GNK_CATALOG_PATH=/catalog
    GNK_WALLET_PATH=/wallet
    GNK_ORDERS_PATH=/orders

  Run:
    node api_proxy_server.js

3. Verified GNK POST /orders Payload
  {
    "package_id": 13,
    "account_id": "123456789",
    "server_id": "1234",
    "client_ref": "ORD-123456"
  }
  - Optional: "currency" ("MMK" | "USDT"), "max_price", "max_price_usdt", "quantity" (MMK stocked packages only).
  - Top-up / stock မရှိတဲ့ package တွေအတွက် တစ်ခါမှာ 1 unit ပဲ ပို့ရပါမယ် (client_ref သီးခြားစီ)။

4. Admin Panel တွင် ချိတ်ဆက်ရန်
  - Store Settings -> "Backend Proxy URL" မှာ http://localhost:3000 (သို့မဟုတ် VPS/hosting URL) ထည့်ပါ။
  - "API ချိတ်ဆက်မှု စမ်းသပ်ရန် (Test)" နှိပ်ပြီး ချိတ်ဆက်မှု စစ်ဆေးပါ။
  - "Wallet ဝယ်လျှင် Auto Top-Up လုပ်မည်" ကို ဖွင့်ပြီး Save လုပ်ပါ။
  - Games & Prices -> Package တစ်ခုချင်း "ပြင်" ထဲက SKU နေရာမှာ GNK ရဲ့ numeric package_id (ဥပမာ 13) ထည့်ပါ။

5. စစ်ဆေးနိုင်သော Proxy Endpoints
  GET  /api/health   -> server & key status (live / mock)
  GET  /api/catalog  -> GNK catalog
  GET  /api/wallet   -> GNK reseller wallet balance
  POST /api/topup    -> GNK POST /orders submission (returns supplierRef GNK-ORD-..., status, walletBalance, codes)
