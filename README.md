# TfW Digital Travel Cards

Minimalist web portal for generating personalised two-page A4 Transport for Wales Christmas travel card and voucher letters, backed by Google Sheets via Google Apps Script.

## Architecture
- **Frontend (GitHub Pages):** `index.html`, `styles.css`, `app.js`, `api.js`
- **Backend (Private Google Sheet + Google Apps Script):** Authenticates staff users server-side, atomically allocates the next unused `FreeTravel100` / `FreeVoucher10` PINs using `LockService`, logs each issuance to `AuditLog`, and returns the populated letter payload.

## Setup
1. Deploy your bound Google Apps Script (`Code.gs`) as a Web App (`Execute as: Me`, `Who has access: Anyone`).
2. Set `APPS_SCRIPT_URL` in `api.js` to the deployed `/exec` URL.
