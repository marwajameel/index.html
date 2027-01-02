# CDP App / Webhook & Smart Account Service

Base Mainnet، ERC-4337 Smart Accounts، Paymaster گیس اسپانسرشپ اور Webhook ہینڈلنگ کے لیے پروجیکٹ ریپوزٹری۔

## Repository Structure

- `app/api/webhook` — Webhook اینڈ پوائنٹس اور ایونٹ ہینڈلنگ
- `config` — پروجیکٹ اور نیٹ ورک کنفیگریشن
- `lib` — مشترکہ یوٹیلیٹیز اور ہیلپرز
- `src` — ایپلی کیشن کوڈ (بشمول `accountMode.ts` ایگزیکیوشن موڈ لاجک)

## Environment Variables

- `VITE_CDP_PROJECT_ID` — Coinbase Developer Platform پروجیکٹ ID

## Local Development & Build

```bash
npm install
npx tsc -p tsconfig.app.json --noEmit
npm run build
# CDP App / Webhook & Smart Account Service

Base Mainnet، ERC-4337 Smart Accounts، Paymaster گیس اسپانسرشپ اور Webhook ہینڈلنگ کے لیے پروجیکٹ ریپوزٹری۔

## Repository Structure

- `app/api/webhook` — Webhook اینڈ پوائنٹس اور ایونٹ ہینڈلنگ
- `config` — پروجیکٹ اور نیٹ ورک کنفیگریشن
- `lib` — مشترکہ یوٹیلیٹیز اور ہیلپرز
- `src` — ایپلی کیشن کوڈ (بشمول `accountMode.ts` ایگزیکیوشن موڈ لاجک)

## Infrastructure & Proxy

- **Paymaster Proxy Worker:** `plain-dawn-8551` (Cloudflare Worker)
- **Target Network:** Base Mainnet

## Environment Variables

- `VITE_CDP_PROJECT_ID` — Coinbase Developer Platform پروجیکٹ ID

## Local Development & Build

```bash
npm install
npx tsc -p tsconfig.app.json --noEmit
npm run build
