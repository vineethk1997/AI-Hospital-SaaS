# AI Hospital SaaS

MVP-focused multi-tenant hospital SaaS scaffold.

## Stack

- React + Vite
- Tailwind CSS
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication

## Structure

```text
client/   React frontend
server/   Express API
```

## Getting Started

1. Install dependencies:

```bash
cd server && npm install
cd ../client && npm install
```

2. Copy environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

3. Start development servers:

```bash
cd server && npm run dev
cd ../client && npm run dev
```

The API runs on `http://localhost:5000` and the client runs on `http://localhost:5173`.

## Demo Data

Reset and seed realistic healthcare demo data:

```bash
cd server
npm run seed
```

The seeder recreates demo doctors and appointments for dashboard analytics.
