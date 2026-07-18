# Argesun Dosing WhatsApp Bot

Calculates IV artesunate (Argesun) doses from a free-text weight message, in English & Arabic.

## Logic

- ≤ 20 kg → 3 mg/kg
- > 20 kg → 2.4 mg/kg
- Picks the smallest vial combination (30/60/120 mg) that meets or exceeds the dose — never underdoses.
- Flags unusually high total doses for a manual check.

## Files

- `dosing.js` — dose math + vial optimization
- `parser.js` — extracts weight from free text (EN/AR, Arabic-Indic digits supported)
- `messages.js` — bilingual reply formatting
- `server.js` — Express webhook server for WhatsApp Cloud API
- `test.js` — run with `node test.js` to sanity-check the math

## Deploy for free on Render

### 1. Push this folder to a GitHub repo

Create a new repo and push these files.

### 2. Create a Render Web Service

- Go to render.com → New → Web Service → connect your repo
- Build command: `npm install`
- Start command: `npm start`
- Free tier is fine — it will sleep after 15 min idle and take ~30-50s to wake on the next message.

### 3. Set environment variables on Render

| Key | Value |
|-----|-------|
| `WHATSAPP_VERIFY_TOKEN` | any string you invent, e.g. `argesun2026` |
| `WHATSAPP_TOKEN` | your Meta System User permanent access token |
| `WHATSAPP_PHONE_NUMBER_ID` | from Meta App Dashboard → WhatsApp → API Setup |

### 4. Get WhatsApp Cloud API credentials (Meta side)

1. developers.facebook.com → create an app → add "WhatsApp" product.
2. You need your own WhatsApp Business Account (WABA) — the old "on behalf of" model is gone, so this must be under your business.
3. Under WhatsApp → API Setup, note your **Phone Number ID**.
4. Under Business Settings → System Users, create a System User, generate a **permanent token** scoped to `whatsapp_business_messaging`.
5. Under WhatsApp → Configuration, set:
   - Callback URL: `https://YOUR-RENDER-URL.onrender.com/webhook`
   - Verify token: same string you set as `WHATSAPP_VERIFY_TOKEN`
6. Subscribe to the `messages` webhook field.

### 5. Test

Send "25kg" or "وزن 25" to your WhatsApp Business number — you should get the dose reply within a few seconds (or ~40s on cold start).

## Notes

- Meta requires your app to move from Dev to Live mode, and numbers you message must be pre-approved test recipients until business verification is complete.
- This tool provides a calculation aid only — always cross-check against the current national/WHO malaria treatment protocol before administration, especially for the high-dose flag case (>240mg total, typically >100kg).
