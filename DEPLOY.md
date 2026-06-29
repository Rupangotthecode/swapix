# Deploying SwaPix (frontend + backend separately)

- **Frontend** → GitHub Pages (static React build)
- **Backend** → Render (Express API + uploads)
- **Database** → MongoDB Atlas (free tier)

The client talks to the backend via the build-time var `VITE_API_BASE`, and the
server allows the frontend's origin via `CLIENT_ORIGIN`. Locally nothing changes —
Vite still proxies `/api` and `/uploads` to `localhost:5000`.

---

## 0. Put the project on GitHub

This folder isn't a git repo yet:

```bash
cd portfolio_app
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

`server/.env` is gitignored, so your local password is **not** pushed. Good.

---

## 1. Database — MongoDB Atlas

1. Create a free cluster at https://www.mongodb.com/atlas.
2. Add a database user, and under **Network Access** allow `0.0.0.0/0`
   (Render's IPs are dynamic on the free tier).
3. Copy the connection string, e.g.
   `mongodb+srv://user:pass@cluster.xxxx.mongodb.net/portfolio_app`.

---

## 2. Backend — Render

A `render.yaml` blueprint is included.

1. Render dashboard → **New ▸ Blueprint** → pick this repo. It reads `render.yaml`
   (root dir `server`, build `npm ci`, start `npm start`, health check `/api/health`).
2. When prompted, set the env vars (they are **not** in git):
   - `MONGODB_URI` → your Atlas string from step 1
   - `ADMIN_PASSWORD` → your secret ("are you SwaPix?" answer)
   - `CLIENT_ORIGIN` → `https://<username>.github.io` (your Pages origin, no trailing slash)
3. Deploy. Note the service URL, e.g. `https://swapix-api.onrender.com`.
   Verify `https://swapix-api.onrender.com/api/health` returns `{"ok":true}`.

> ⚠️ **Uploads are ephemeral on Render's free tier** — files saved to
> `server/uploads/` are wiped on every redeploy/restart (metadata stays in
> MongoDB, so you'd get broken images). For permanent media, add a Render
> persistent disk (paid) or switch uploads to Cloudinary/S3. Fine for a demo.

---

## 3. Frontend — GitHub Pages

A workflow is included at `.github/workflows/deploy-frontend.yml`.

1. Repo **Settings ▸ Pages ▸ Build and deployment ▸ Source** → **GitHub Actions**.
2. Repo **Settings ▸ Secrets and variables ▸ Actions ▸ Variables** → **New variable**:
   - Name `VITE_API_BASE`, value = your Render URL (e.g. `https://swapix-api.onrender.com`).
3. Push to `main` (or run the workflow manually via **Actions ▸ Deploy frontend ▸ Run workflow**).
   The build sets `VITE_BASE=/<repo>/` automatically and bakes in `VITE_API_BASE`.
4. Site goes live at `https://<username>.github.io/<repo>/`.

---

## 4. Wire the two together (CORS)

The frontend origin must be in the backend's `CLIENT_ORIGIN`. If you set it in
step 2 you're done. To allow both local dev and prod, use a comma list on Render:

```
CLIENT_ORIGIN=http://localhost:5173,https://<username>.github.io
```

Redeploy the Render service after changing env vars.

---

## Checklist

- [ ] Atlas cluster reachable, user + network access set
- [ ] Render service green, `/api/health` returns ok
- [ ] `CLIENT_ORIGIN` on Render includes your Pages origin
- [ ] `VITE_API_BASE` Actions **variable** set to the Render URL
- [ ] Pages source = GitHub Actions; workflow ran green
- [ ] Open the Pages URL → wall loads, login works, uploads appear

## Local development is unchanged

```bash
cd server && npm install && npm run dev   # :5000
cd client && npm install && npm run dev   # :5173 (proxies to :5000)
```
