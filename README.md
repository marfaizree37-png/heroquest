# KidQuest 🌟
### Raise high-value kids through fun real-life challenges

---

## Deploy in 4 steps (~15 minutes total)

---

### STEP 1 — Set up Supabase (5 min)

1. Go to **[supabase.com](https://supabase.com)** → sign up free → **New project**
2. Choose a name (e.g. `kidquest`) and a strong database password → **Create project**
3. Wait ~1 minute for it to provision
4. In the left sidebar go to **SQL Editor** → click **New query**
5. Open `supabase/schema.sql` from this project, copy everything, paste it in, click **Run**
6. Go to **Project Settings → API**
7. Copy these two values — you'll need them in Step 3:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon / public** key (long string starting with `eyJ...`)

---

### STEP 2 — Push code to GitHub (3 min)

1. Go to **[github.com](https://github.com)** → sign in → **New repository**
2. Name it `kidquest` → **Create repository**
3. On your computer, open Terminal in this project folder and run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/kidquest.git
git push -u origin main
```

---

### STEP 3 — Deploy on Netlify (3 min)

1. Go to **[netlify.com](https://netlify.com)** → sign up free
2. Click **Add new site → Import an existing project → GitHub**
3. Authorise Netlify to access GitHub, then pick the `kidquest` repo
4. Build settings are auto-detected from `netlify.toml`. Leave them as-is.
5. Click **Environment variables** (before deploying) → **Add a variable**:
   - Key: `VITE_SUPABASE_URL` → Value: your Project URL from Step 1
   - Key: `VITE_SUPABASE_ANON_KEY` → Value: your anon key from Step 1
6. Click **Deploy site** — done in ~60 seconds
7. Netlify gives you a live URL like `https://kidquest-abc123.netlify.app`
8. Optional: **Site settings → Domain management** → change to `kidquest.netlify.app`

---

### STEP 4 — Enable Email Auth in Supabase (2 min)

1. In Supabase → **Authentication → Providers → Email** → make sure it's **enabled**
2. In **Authentication → URL Configuration**:
   - Set **Site URL** to your Netlify URL (e.g. `https://kidquest.netlify.app`)
3. That's it — parents can now create accounts and sign in

---

## How it works

| Role | Access | Login needed? |
|---|---|---|
| Parent | Full dashboard, adds kids, sets tasks, approves everything | Yes (email + password) |
| Kid | Views tasks, completes them, requests rewards | No — parent selects kid profile |

---

## Local development

```bash
# 1. Install dependencies
npm install

# 2. Create your env file
cp .env.example .env
# Fill in your Supabase URL and anon key

# 3. Run locally
npm run dev
# Opens at http://localhost:5173
```

---

## Project structure

```
kidquest/
├── supabase/
│   └── schema.sql          ← Run this in Supabase SQL Editor
├── src/
│   ├── lib/
│   │   └── supabase.js     ← Supabase client
│   ├── components/
│   │   ├── Auth.jsx        ← Sign in / Sign up screen
│   │   ├── KidView.jsx     ← Full kid experience
│   │   ├── ParentView.jsx  ← Parent dashboard
│   │   └── Toast.jsx       ← Notification toasts
│   ├── App.jsx             ← Root — auth routing + all data logic
│   ├── main.jsx
│   └── styles.css
├── index.html
├── vite.config.js
├── netlify.toml            ← Auto build + SPA redirect config
└── package.json
```

---

## Database tables

| Table | What it stores |
|---|---|
| `profiles` | One row per parent account (auto-created on signup) |
| `kids` | Each child profile — name, avatar, points, level, streak |
| `tasks` | Tasks assigned to kids by parents |
| `task_completions` | Record of every task completion + approval status |
| `rewards` | Reward catalogue (currently static in UI, extendable) |
| `reward_requests` | Kids' reward redemption requests awaiting parent approval |
| `deductions` | Log of point deductions for bad behaviour |

All tables use **Row Level Security (RLS)** — parents can only see their own family's data.

---

## What's next (future features)

- [ ] Push notifications when kid completes a task
- [ ] Weekly email summary to parents
- [ ] Custom campaigns per family
- [ ] Kid login with PIN code
- [ ] Photo proof of task completion
- [ ] Leaderboard between siblings
