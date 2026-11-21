# NaijaTeachers web app

React + Vite frontend for NaijaTeachers. It talks to the NestJS API in `../back-end`.

## Local development

```bash
cp .env.example .env        # VITE_API_BASE_URL=http://localhost:8000/api/v1
npm install
npm run dev                 # http://localhost:5173
```

## Production

Set `VITE_API_BASE_URL` to the API's public address (for example `https://api.yourdomain.ng/api/v1`) in the hosting provider's build settings. The build stops with an error if it is missing, so a release can never point users' browsers at localhost.

```bash
npm run build               # output in dist/
```

`vercel.json` is ready for Vercel: it serves `index.html` for every path, caches the hashed files in `assets/` for a year, and sets security headers. Any static host works the same way.

Remember to add the site's address to the API's `FRONTEND_URL`; it is used for CORS, emailed links and the Paystack return page.

Live classes use Daily Prebuilt inside the page, so the site needs https in production for camera and microphone access.
