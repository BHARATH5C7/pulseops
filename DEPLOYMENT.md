# Deploying PulseOps for free

Result: one public URL (for example `https://pulseops.onrender.com`) that anyone can open, with no localhost needed.

| Piece | Free service | Role |
|---|---|---|
| Database | MongoDB Atlas (M0 free cluster) | stores users, services, deployments, incidents |
| App (client + API) | Render (free web service, Docker) | serves the React app and the `/api` routes from one URL |
| Code | GitHub | Render builds from your repository |

Free-tier limits to know: Render free services sleep after about 15 minutes without traffic, so the first request after a pause takes 30 to 60 seconds. Atlas M0 gives 512 MB, plenty for a demo. Free plans and sign-up requirements change, so check each site while you sign up.

---

## Step 1: Put the project on GitHub

```bash
cd pulseops
git init
git add .
git commit -m "PulseOps ready for deployment"
git branch -M main
# create an empty repo named "pulseops" on github.com first, then:
git remote add origin https://github.com/<your-username>/pulseops.git
git push -u origin main
```

`.env` files are git-ignored, so no secrets are pushed.

## Step 2: Create the free database (MongoDB Atlas)

1. Sign up at https://www.mongodb.com/cloud/atlas/register.
2. Create a project, then **Create a cluster** and choose the **M0 Free** tier. Any nearby region works (for you, Mumbai if offered).
3. **Database Access** > Add New Database User > username and password (autogenerate and copy the password). Choose the role "Read and write to any database".
4. **Network Access** > Add IP Address > **Allow access from anywhere** (`0.0.0.0/0`). Render's free service has no fixed IP, so this is required.
5. **Database** > Connect > **Drivers**. Copy the connection string. It looks like:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Edit it: put your real password in, and add the database name `pulseops` before the `?`:
   `mongodb+srv://myuser:MyPassword@cluster0.xxxxx.mongodb.net/pulseops?retryWrites=true&w=majority`
   If the password has special characters (`@ : / ?`), URL-encode them or pick a simpler password.

Keep this string; it is your `MONGO_URI`.

## Step 3: Deploy the app on Render

1. Sign up at https://render.com with your GitHub account.
2. Click **New +** > **Blueprint**, pick your `pulseops` repository, and continue. Render reads `render.yaml` and proposes one web service named `pulseops` on the Free plan.
3. When asked for `MONGO_URI`, paste the string from Step 2. (`JWT_SECRET` is generated for you; `SEED_DEMO_DATA=true` loads demo data on the first start.)
4. Click **Apply**. The first build takes about 5 to 8 minutes (it builds the React app inside Docker).
5. When the service shows **Live**, open the URL at the top of the page.

No Blueprint? Use **New + > Web Service**, select the repo, set Runtime = **Docker**, Instance type = **Free**, Health Check Path = `/api/health`, and add the env vars `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET` (any long random string) and `SEED_DEMO_DATA=true`.

## Step 4: Check it works

- Open `https://<your-service>.onrender.com/api/health`. You should see `{"status":"ok"}`.
- Open the main URL and sign in with `demo@pulseops.dev` / `demo12345`.
- Put this URL in README ("Live demo") and in your submission.

Every `git push` to `main` redeploys automatically.

---

## Optional: keep the service awake

1. In GitHub open your repo > Settings > Secrets and variables > Actions > **Variables** > New repository variable.
2. Name `APP_URL`, value `https://<your-service>.onrender.com` (no trailing slash).

The included workflow `.github/workflows/keep-alive.yml` then pings `/api/health` every 10 minutes. It is best effort: GitHub may delay scheduled runs, and it pauses them after 60 days without repository activity. Render's monthly free hours (750) cover one always-on service.

## Optional: host the client separately (Vercel or Netlify)

Only needed if you want the front end on its own URL. The Render service from Step 3 stays as the API.

**Vercel**
1. https://vercel.com > Add New > Project > import the repo.
2. **Root Directory:** `client`. Framework: Vite (auto-detected).
3. Environment variable: `VITE_API_URL` = `https://<your-service>.onrender.com/api`
4. Deploy. `client/vercel.json` already handles page refreshes on deep links.

**Netlify:** same idea. Base directory `client`, build command `npm run build`, publish directory `dist` (also set in `client/netlify.toml`), and the same `VITE_API_URL` variable.

Then, on Render, add the env var `CLIENT_URL` = your Vercel/Netlify URL (several allowed, comma separated, no trailing slash), and let it redeploy. Without this the browser blocks API calls (CORS).

---

## Run locally (unchanged)

```bash
# Option A: Node (needs MongoDB locally or an Atlas URI in server/.env)
cd server && cp .env.example .env && npm install && npm run seed && npm run dev
cd client && cp .env.example .env && npm install && npm run dev     # http://localhost:5173

# Option B: Docker Compose (client :8080, API :5000)
docker compose up --build

# Option C: the production image, exactly as Render runs it (needs a MONGO_URI)
docker build -t pulseops .
docker run -p 10000:10000 -e MONGO_URI="<your atlas uri>" -e JWT_SECRET=anything-long -e SEED_DEMO_DATA=true pulseops
# open http://localhost:10000
```

## Troubleshooting

| Symptom | Fix |
|---|---|
| Deploy log: `Failed to start server: ... ECONNREFUSED` or `Server selection timed out` | Atlas Network Access must allow `0.0.0.0/0`; check the `MONGO_URI` password and that `/pulseops` is in the string |
| `bad auth : Authentication failed` | Wrong database user or password in `MONGO_URI` |
| Service exits with `JWT_SECRET must be set in production` | Add the `JWT_SECRET` env var |
| Login page says "Cannot reach the server" right after a pause | The free service is waking up; wait about a minute and retry |
| Split deploy: requests blocked in the browser console (CORS) | Set `CLIENT_URL` on Render to the exact front-end URL and redeploy |
| Split deploy: 404 on page refresh | Make sure `vercel.json` / `_redirects` is in the `client` folder you deploy |
| No demo data | It loads only when the database has no users. To reload: run `MONGO_URI="<atlas uri>" npm run seed` inside `server/` on your computer (this wipes the collections) |
| Changed `VITE_API_URL` but nothing changed | It is baked in at build time; trigger a new deploy |

## Security notes

- `docker-compose.yml` uses a placeholder `JWT_SECRET`; it is for local use only. Render generates a strong one.
- The demo account is public. Delete it or reseed with your own data before sharing the link widely.
