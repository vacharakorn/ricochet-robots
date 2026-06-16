# Deployment Guide

## Prerequisites

- GitHub account
- [Render.com](https://render.com) account (free)
- [Vercel](https://vercel.com) account (free)
- Git installed — download from [git-scm.com](https://git-scm.com) if not available

---

## Step 1 — Push to GitHub

```bash
cd "c:\Users\svach\OneDrive\Desktop\Ricochet Robots"
git init
git add .
git commit -m "Initial commit"
```

Then create a new **empty** repo on github.com and push:

```bash
git remote add origin https://github.com/YOUR_USERNAME/ricochet-robots.git
git branch -M main
git push -u origin main
```

---

## Step 2 — Deploy Server on Render.com

1. Go to [render.com](https://render.com) → **New → Web Service**
2. Connect your GitHub account and select the `ricochet-robots` repo
3. Configure the service:

| Field | Value |
|---|---|
| Name | `ricochet-robots-server` |
| Root Directory | *(leave blank)* |
| Environment | `Node` |
| Build Command | `npm install && cd server && npx tsc` |
| Start Command | `node server/dist/server/src/index.js` |
| Instance Type | **Free** |

4. Under **Environment Variables**, add:

| Key | Value |
|---|---|
| `CLIENT_ORIGIN` | *(leave blank for now — fill in after Vercel deploy)* |

5. Click **Create Web Service**
6. Wait for the build to finish (~2 min)
7. **Copy the service URL** — looks like `https://ricochet-robots-xxxx.onrender.com`

---

## Step 3 — Deploy Client on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New → Project**
2. Import the same GitHub repo
3. Vercel auto-detects `vercel.json`. Confirm these settings:

| Field | Value |
|---|---|
| Build Command | `cd client && npm install && npm run build` |
| Output Directory | `client/dist` |
| Install Command | `npm install` |

4. Under **Environment Variables**, add:

| Key | Value |
|---|---|
| `VITE_SERVER_URL` | `https://ricochet-robots-xxxx.onrender.com` *(your Render URL from Step 2)* |

5. Click **Deploy**
6. **Copy the Vercel URL** — looks like `https://ricochet-robots.vercel.app`

---

## Step 4 — Wire Client Origin into Render

1. Go to Render dashboard → your service → **Environment**
2. Set `CLIENT_ORIGIN` to your Vercel URL: `https://ricochet-robots.vercel.app`
3. Click **Save Changes**
4. Go to **Manual Deploy → Deploy Latest** to restart with the new env var

---

## Step 5 — Verify

1. Open your Vercel URL in two browser tabs
2. Tab 1: Enter a name → **Create Room** → note the 4-letter room code
3. Tab 2: Enter a name → **Join Room** → enter the code
4. Host clicks **Start Game**

> **Note:** Render's free tier spins down after 15 minutes of inactivity. The first connection after idle takes ~30 seconds. The client shows "Connecting to server…" during this time.

---

## Future Redeployments

After pushing new commits to `main`, both services redeploy automatically:
- Render watches the repo and rebuilds on every push
- Vercel rebuilds and redeploys on every push

No manual steps needed after the initial setup.

---

## Local Development

```bash
# Terminal 1 — server (port 3001)
cd server
npx ts-node-dev --respawn --transpile-only src/index.ts

# Terminal 2 — client (port 5173, proxied to server)
cd client
npx vite
```

Open [http://localhost:5173](http://localhost:5173)
