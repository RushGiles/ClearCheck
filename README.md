# Clearcheck — Biometric Impairment Monitor

> Know before you go. Red / Yellow / Green signal based on your watch biometrics.

---

## 🚀 Deploy to Vercel in 15 Minutes (No coding required beyond these steps)

### STEP 1 — Install Prerequisites (one time only)

1. Download and install **Node.js** from https://nodejs.org  
   → Choose the "LTS" version (big green button)  
   → This also installs `npm` automatically

2. Download and install **Git** from https://git-scm.com  
   → Use all default options during install

3. Create a free account at **GitHub** → https://github.com

4. Create a free account at **Vercel** → https://vercel.com  
   → Sign up with your GitHub account (same login = auto-connected)

---

### STEP 2 — Set Up the Project on Your Computer

Open **Terminal** (Mac) or **Command Prompt** (Windows) and run these commands one at a time:

```bash
# 1. Go to your Desktop (or wherever you want the folder)
cd ~/Desktop

# 2. Copy this project folder here (if not already there)
#    — OR just place the clearcheck/ folder on your Desktop manually

# 3. Go into the project folder
cd clearcheck

# 4. Install dependencies (downloads React, Vite — takes ~30 seconds)
npm install

# 5. Test it locally (optional but recommended)
npm run dev
#    → Opens http://localhost:5173 in your browser
#    → Press Ctrl+C to stop when done
```

---

### STEP 3 — Push to GitHub

```bash
# Still inside the clearcheck/ folder:

# 1. Initialize git
git init

# 2. Stage all files
git add .

# 3. First commit
git commit -m "Initial Clearcheck deploy"

# 4. Go to github.com → click the "+" icon → "New repository"
#    → Name it: clearcheck
#    → Set to Public or Private
#    → Click "Create repository"
#    → GitHub will show you two lines starting with "git remote add origin..."
#    → Copy and run THOSE two lines (they'll have your username in them)

# Example (yours will have your username):
git remote add origin https://github.com/YOUR-USERNAME/clearcheck.git
git push -u origin main
```

---

### STEP 4 — Deploy on Vercel

1. Go to **https://vercel.com/dashboard**
2. Click **"Add New Project"**
3. Click **"Import"** next to your `clearcheck` GitHub repository
4. Vercel auto-detects Vite — **don't change any settings**
5. Click **"Deploy"**
6. ✅ Done — your app is live at `https://clearcheck.vercel.app` (or similar)

**Every time you update the code and push to GitHub, Vercel auto-redeploys. No action needed.**

---

### STEP 5 — Custom Domain (Optional, ~$10–15/year)

1. Buy a domain at **Namecheap** or **Google Domains** (e.g. `clearcheck.app`)
2. In Vercel dashboard → your project → **Settings → Domains**
3. Add your domain → Vercel gives you DNS records to copy
4. Paste those records into your domain registrar
5. Takes 5–30 minutes to go live

---

## 🛠 Project Structure

```
clearcheck/
├── index.html          ← App entry point
├── vite.config.js      ← Build config
├── package.json        ← Dependencies
├── vercel.json         ← Vercel deployment config
├── .gitignore
├── public/
│   └── favicon.svg     ← Browser tab icon
└── src/
    ├── main.jsx        ← React root mount
    └── App.jsx         ← All app logic & UI (edit this to customize)
```

---

## 🧪 Local Development

```bash
npm run dev      # Start local server at localhost:5173
npm run build    # Build for production (outputs to /dist)
npm run preview  # Preview production build locally
```

---

## ⚠️ Disclaimer

This app is for informational purposes only. It is **not a medical device** and cannot
detect all substances or impairment types. Always use your own judgment.
When in doubt, don't drive.

---

*Built with React + Vite. Deployed on Vercel.*
