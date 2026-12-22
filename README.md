# Udyam Mock Bureau (Netlify-ready)

A professional, independent educational demonstration of Udyam-style enterprise registration and verification workflows. Uses fictional sample records only.

## Included
- Responsive static website in `site/`
- Netlify Function API in `netlify/functions/api.mjs`
- API documentation at `/docs`
- Python agent tools in `agent/udyam_tools.py`
- End-to-end dummy client in `dummy_client.py`
- Netlify configuration in `netlify.toml`

## Important disclaimer
This is NOT the official Udyam portal and is not affiliated with the Ministry of MSME or Government of India. It does not submit registrations, verify Aadhaar/PAN/GST, connect to government databases, or issue official certificates. Never enter real Aadhaar, PAN, OTP, bank or other personal information. All records are synthetic.

Official portal: https://udyamregistration.gov.in/

## Local setup
1. Install Python packages: `pip install -r requirements.txt`
2. Install Node dependencies: `npm install`
3. Generate an API signing secret and a separate admin token:
   `python -c "import secrets; print(secrets.token_urlsafe(48))"`
4. In PowerShell set it:
   `$env:UDYAM_KEY_SECRET="YOUR_GENERATED_SECRET"`\n   `$env:UDYAM_ADMIN_TOKEN="YOUR_GENERATED_ADMIN_TOKEN"`
5. Start Netlify Dev: `npx netlify dev`
6. Open `http://localhost:8888`

For local API-key issuance, see the administrator endpoint note below.

## API endpoints
- `GET /api/health` (public)
- `GET /api/enterprises` (API key required)
- `GET /api/udyam/{udyam_number}` (API key required)
- `GET /api/classification` (API key required)
- `POST /api/classification` (API key required)
- `GET /api/openapi.json` (public schema)

## API keys
This starter build intentionally does not expose an admin key-generation endpoint in the public browser. Generate keys offline using the same HMAC-SHA256 format used by the function, or extend the function with a protected admin endpoint before public use. Keep `UDYAM_KEY_SECRET` private and configure it in Netlify environment variables. Do not commit secrets.

## Python dummy client
PowerShell:
```powershell
$env:UDYAM_BASE_URL="https://YOUR-SITE.netlify.app"
$env:UDYAM_API_KEY="YOUR_API_KEY"
python dummy_client.py
```

For local testing, use `http://localhost:8888` as the base URL.

## Netlify deployment
- Import the public GitHub repository.
- Publish directory: `site`
- Functions directory: `netlify/functions`
- Base directory and build command: blank
- Add environment variable `UDYAM_KEY_SECRET` as a secret.
- Deploy and test `/api/health`.
