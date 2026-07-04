# 24み Dashboard — Next.js + Vercel + Neon

This is your dashboard converted into a real, deployable web app. Once set
up, you open the same URL on your iPad and laptop and your data is always
in sync — nothing lives on one device only.

Below is everything explained from scratch, including what each piece of
jargon means. You don't need to already know Next.js, Git, or databases.

---

## What's in this folder, and why

| File/folder | What it does |
|---|---|
| `app/page.tsx` | The page that loads when someone visits your site |
| `app/components/Dashboard.jsx` | Your actual dashboard — same code as the artifact, just wired to the internet instead of one browser |
| `app/components/PasscodeGate.tsx` | A simple lock screen so only you can see your data |
| `app/api/data/route.ts` | The "backend" — handles loading and saving your data to the database |
| `lib/db.ts` | Connects to your database |
| `.env.local.example` | A template for your secret keys (you'll copy this) |
| `package.json` | Lists what code libraries this project needs |

You will **not** need to write or understand any of this code to use it —
just follow the steps below.

---

## Part 1 — Create your database (5 minutes)

Your data needs somewhere to live online. We're using Neon, a free
Postgres database host.

1. Go to **[neon.tech](https://neon.tech)** and sign up (GitHub or Google login is fastest).
2. Click **Create a project**. Name it anything, e.g. `24mi-dashboard`.
3. Once created, you'll see a **Connection string** — a long line starting
   with `postgresql://...`. Click to copy it. **Keep this tab open**, you'll need it in Part 3.

That's it — Neon automatically created an empty database. The app itself
will create the one table it needs the first time it runs.

---

## Part 2 — Put this project on GitHub (10 minutes)

GitHub is where your code lives so Vercel (the hosting service) can find
it. **Everything below works fully on an iPad** — no terminal, no app
installs needed, just Safari.

1. Go to **[github.com](https://github.com)** and sign up if you don't have an account.
2. Unzip the folder you downloaded, if your device hasn't already done this automatically (on iPad: tap the `.zip` file in Files, it unzips itself into a folder of the same name).
3. On github.com, click the **+** icon top right → **New repository**.
4. Name it `24mi-dashboard`. Leave it **Public** or **Private** (private
   keeps this fully personal — recommended, since it's your data). Don't
   tick any of the checkbox options (no README, no .gitignore — the
   project already has one). Click **Create repository**.
5. On the next page, look for a small text link that says **"uploading an existing file"** (it's part of the sentence under the git-command box — easy to miss, it's a blue hyperlink, not a button).
6. This opens a drag-and-drop upload screen. On iPad: tap **choose your files**, then in the file picker navigate to your unzipped `24mi-dashboard` folder and select everything inside it (tap **Select** top right, then tap each file/folder, or "Select All").

   **Important:** select the *contents* of the folder (`app`, `lib`, `package.json`, etc.), not the outer `24mi-dashboard` folder itself — otherwise GitHub nests everything one level too deep and Vercel won't find your code.

7. Once files appear listed on the upload page, scroll down and click **Commit changes**.
8. Your repository now has all the files — you can verify by looking at the file list on the repository's main page.

**Uploading folders specifically:** GitHub's web uploader accepts whole
folders being dragged in (including on iPad, via drag-and-drop from
Files split-screen), so you can drag `app`, `lib`, and `public` in as
folders rather than picking every file one by one.

**If you're on a laptop and comfortable with a terminal**, the faster
route is the classic Git method instead:
```bash
cd path/to/24mi-dashboard
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/24mi-dashboard.git
git push -u origin main
```
Replace `YOUR-USERNAME` with your GitHub username. Either method (web
upload or git push) ends with the same result — your code sitting in a
GitHub repository, ready for Part 3.

---

## Part 3 — Deploy to Vercel (10 minutes)

Vercel is the hosting service that takes your code from GitHub and turns
it into a live website.

1. Go to **[vercel.com](https://vercel.com)** and sign up using **your GitHub account** (this makes the next step automatic).
2. Click **Add New… → Project**.
3. You'll see your `24mi-dashboard` repository in a list — click **Import** next to it.
4. Before clicking Deploy, scroll to **Environment Variables**. This is
   where your secret keys go — add these two:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | Paste the connection string you copied from Neon in Part 1 |
   | `DASHBOARD_PASSCODE` | Make up any passcode you'll remember — this is what locks your dashboard so only you can open it |

5. Click **Deploy**. Wait about a minute while it builds.
6. When it finishes, Vercel gives you a URL like `24mi-dashboard.vercel.app` — click it. You should see the passcode screen. Enter the passcode you chose in step 4, and your dashboard loads.

**That's it — your dashboard is now live on the internet**, backed by a
real database, reachable from any device.

---

## Part 4 — Add it to your iPad and laptop

**On iPad (Safari):**
1. Open your Vercel URL in Safari.
2. Enter your passcode once (it's remembered after that, on this device).
3. Tap the **Share** icon (square with an arrow) → **Add to Home Screen**.
4. Name it "24み" and tap Add. It now behaves like an app — full screen, own icon, no browser address bar.

**On laptop:**
1. Open the same URL in any browser.
2. Enter your passcode.
3. Bookmark it, or in Chrome/Edge: click the **install icon** in the address bar (a small monitor/plus icon) to install it as a desktop app too.

Now anything you type on one device shows up on the other within about a second of you making the change (each edit saves automatically ~0.6 seconds after you stop typing).

---

## Making changes later

Whenever you want to update the dashboard's design or add a feature (e.g.
I send you an updated `Dashboard.jsx` after a change you asked for), here's
how to publish it — both with and without a terminal.

**On iPad, or without a terminal:**
1. On your GitHub repository page, navigate to the file that changed (e.g. `app/components/Dashboard.jsx`).
2. Click the **pencil icon** (top right of the file view) to edit it directly in the browser.
3. Select all the existing text and replace it with the new version I give you.
4. Scroll down, add a short commit message (e.g. "update habit streaks"), click **Commit changes**.
5. Vercel detects the change automatically and redeploys — your live site updates within about a minute.

**On laptop with a terminal**, the faster route once you have the repo cloned:
```bash
git add .
git commit -m "describe what changed"
git push
```
Same result either way — Vercel watches your GitHub repository and redeploys on every change, regardless of how the change got there.

---

## Local development (optional)

If you want to run the dashboard on your own computer before deploying
(useful for testing changes):

1. Install [Node.js](https://nodejs.org) if you don't have it (choose the LTS version).
2. In the project folder:
   ```bash
   npm install
   cp .env.local.example .env.local
   ```
3. Open the new `.env.local` file in any text editor and fill in your real `DATABASE_URL` and a passcode.
4. Run:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000` in your browser.

---

## Troubleshooting

- **"Wrong passcode" but you're sure it's right** — check for typos in the `DASHBOARD_PASSCODE` environment variable in Vercel's project settings (Settings → Environment Variables). It's case-sensitive.
- **Blank page or error after deploying** — go to your Vercel project → Deployments → click the latest one → check the build logs for a red error message; it usually points to a missing or mistyped environment variable.
- **Data not syncing between devices** — make sure you're using the exact same Vercel URL and passcode on both. Each browser/device stores the passcode locally after first entry, but they all talk to the same database.
- **Want a custom domain** (e.g. `dashboard.yourname.com`) instead of the `.vercel.app` one — Vercel supports this free under Project Settings → Domains, if you own a domain name.
