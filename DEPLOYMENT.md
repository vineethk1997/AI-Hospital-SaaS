# Deployment Guide

Lightweight deployment setup for the AI Hospital SaaS MVP.

## Required Environment Variables

### Backend

Set these on Render:

```text
NODE_ENV=production
PORT=5000
CLIENT_URL=https://your-vercel-app.vercel.app
MONGODB_URI=mongodb+srv://...
JWT_SECRET=use_a_long_random_secret
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-...
```

`CLIENT_URL` supports comma-separated origins if you use both a Vercel preview URL and a custom domain.

### Frontend

Set this on Vercel:

```text
VITE_API_URL=https://your-render-api.onrender.com/api
```

## Render Backend

1. Create a new Render Web Service.
2. Select the repository.
3. Set the root directory to `server`.
4. Build command:

```bash
npm install
```

5. Start command:

```bash
npm start
```

6. Add the backend environment variables listed above.
7. Deploy.
8. Confirm health check:

```text
GET https://your-render-api.onrender.com/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "ai-hospital-saas-api"
}
```

## Vercel Frontend

1. Create a new Vercel project.
2. Select the repository.
3. Set the root directory to `client`.
4. Build command:

```bash
npm run build
```

5. Output directory:

```text
dist
```

6. Add `VITE_API_URL` using your Render backend URL.
7. Deploy.

## Demo Data

After the backend is deployed and connected to MongoDB, seed demo data locally against the same database or from the Render shell:

```bash
cd server
npm run seed
```

The seeder resets demo doctors and appointments.
