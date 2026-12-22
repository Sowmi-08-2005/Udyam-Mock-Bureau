# Netlify deployment checklist
1. Push the project folder to a new public GitHub repository.
2. In Netlify, import the repository.
3. Build settings: branch `main`; base directory blank; build command blank; publish directory `site`; functions directory `netlify/functions`.
4. Add `UDYAM_ADMIN_TOKEN` and `UDYAM_KEY_SECRET` as secret environment variables.
5. Deploy.
6. Test `https://YOUR-SITE.netlify.app/api/health`.
7. Test protected endpoints with an API key.

Do not commit secrets. This project currently includes no public admin key-issuing route; issue test keys securely/offline or add a protected administrator workflow before sharing with testers.
