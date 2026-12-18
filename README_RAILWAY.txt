KAVXY GNK API Proxy — Railway Deploy Guide
==========================================

1. GitHub Repository တစ်ခုဖန်တီးပါ (Private ထားရင် ပိုကောင်းပါတယ်)။
   ဤဖိုင်ထဲက api_proxy_server.js နဲ့ package.json နှစ်ဖိုင်လုံးကို GitHub repo ထဲ upload တင်ပါ။

2. https://railway.com ဝင်ပြီး New Project -> Deploy from GitHub repo ရွေးပါ။

3. Railway Service -> Variables ထဲမှာ အောက်ပါ variables များ ထည့်ပါ:
   GNK_BASE_URL=https://mm.gnkgameshop.com/api/reseller/v1
   GNK_API_KEY=gnk_live_your_new_rotated_key_here
   (Optional USDT wallet သုံးချင်ရင်: GNK_DEFAULT_CURRENCY=USDT)

   * PORT ကို Railway က အလိုအလျောက် သတ်မှတ်ပေးပါတယ်။

4. Settings -> Networking -> Generate Domain နှိပ်ပြီး ရလာတဲ့ URL
   (ဥပမာ https://kavxy-gnk-proxy-production.up.railway.app) ကို copy ယူပါ။

5. Admin Panel -> Store Settings -> Backend Proxy URL မှာ အဲ့ URL ထည့်ပြီး
   "API ချိတ်ဆက်မှု စမ်းသပ်ရန် (Test)" နှိပ်ပါ။
   "Wallet ဝယ်လျှင် Auto Top-Up လုပ်မည်" ကို အမှန်ခြစ်ပြီး Save နှိပ်ပါ။

6. IP Whitelist သုံးထားရင် GNK Account -> Reseller API ထဲမှာ Railway outbound IP
   (IPv4 နဲ့ IPv6 နှစ်မျိုးလုံး) ထည့်ပေးရပါမယ်။ Unlisted IP ဖြစ်နေရင် error message ထဲမှာ
   GNK မြင်ရတဲ့ IP Address ပြပေးပါတယ်။
