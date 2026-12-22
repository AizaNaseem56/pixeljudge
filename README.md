# PixelJudge

PixelJudge reviews website designs from a screenshot. An AI finds design
problems (contrast, typography, spacing, layout), gives a score, and suggests
fixes. Users can compare a redesign, ask questions, and upgrade their plan.
Admins manage users, analyses, revenue and messages.

## How the project is built (MERN)

```
Browser (React + Vite)  ──/api──►  Express server (Node.js)  ──►  MongoDB
   src/                              server/                       database "pixeljudge"
                                        │
                                        └──►  Google Gemini API (AI analysis + pricing chat)
```

| Part | Folder | What it does |
|---|---|---|
| **Frontend** | `src/` | React pages the user sees. Calls the server with `api('/reports')` from `src/api/client.js`. |
| **Backend** | `server/` | Express API. Checks logins, talks to MongoDB and the AI. |
| **Database** | MongoDB | Stores users, reports, messages, notifications and payments. |
| **AI** | `server/services/ai.js` | Sends the screenshot to Gemini and checks the answer. |

---

## Run it on your computer

You need **Node.js 20+** and **MongoDB Community Server** (with **MongoDB Compass**).

1. **Start MongoDB.** Install MongoDB Community Server. Open Compass and connect to `mongodb://127.0.0.1:27017`.
2. **Install packages** (once):
   ```
   npm install
   npm install --prefix server
   ```
3. **Create the settings file.** Copy `server/.env.example` to `server/.env`. Put any long random text in `JWT_SECRET`. Add your Gemini key (see below), or leave it empty for demo mode.
4. **Add the dummy data:**
   ```
   npm run seed
   ```
   Running it again wipes the database and adds the same data again.
5. **Start both parts** in two terminals:
   ```
   npm run server      (terminal 1: API on http://localhost:5000)
   npm run dev         (terminal 2: website on http://localhost:5173)
   ```

**Demo accounts** (created by the seed):

| Role | Email | Password |
|---|---|---|
| Admin | admin@pixeljudge.com | Admin@123 |
| User (Free) | sara@example.com | Password@123 |
| User (Pro) | ali@example.com | Password@123 |
| User (Agency) | ayesha@example.com | Password@123 |

Omar, Hina and Bilal also use `Password@123`. Bilal is suspended, so his login is refused on purpose.

---

## API keys

An **API key** is a secret password that lets our server use someone else's
service, here an AI model. The company uses the key to know who is calling
and to count (and bill) the usage.

**Rules we follow:**
- The key lives **only** in `server/.env` on the server. The browser never sees it. Anyone could read a key placed in React code.
- `.env` is listed in `.gitignore`, so it is never uploaded to GitHub.
- If a key leaks, delete it in the provider's dashboard and create a new one.

**AI services this project can use** (choose with `AI_PROVIDER` in `server/.env`):

| Provider | `.env` values | Get a key | Notes |
|---|---|---|---|
| **Google Gemini** (default) | `AI_PROVIDER=gemini`, `GEMINI_API_KEY=...` | https://aistudio.google.com/apikey | Has a free tier. Reads screenshots. On the free tier Google may use your prompts to improve its products, so don't upload private client work. |
| OpenAI (ChatGPT) | `AI_PROVIDER=openai`, `OPENAI_API_KEY=...` | https://platform.openai.com/api-keys | Pay as you go: add credit first. |
| Anthropic (Claude) | `AI_PROVIDER=anthropic`, `ANTHROPIC_API_KEY=...` | https://console.anthropic.com/settings/keys | Pay as you go: add credit first. |

Restart the server after changing `.env`. It prints which AI is active, for
example `AI: gemini (gemini-3.8-flash)`, or `AI: demo mode` if no key is set.
In demo mode the app still works, but analyses are clearly labelled as examples.

### How accurate is the AI?

- **Good at:** spotting design problems a person would notice (weak hierarchy, cramped spacing, faint text, unclear buttons), explaining them, and suggesting fixes.
- **Not exact at:** pixel-perfect positions and exact colours. Marker boxes can be a little off, and colours are estimates.
- **What we do about it:**
  - The server checks every AI answer (`cleanAnalysis` in `server/services/ai.js`): it clamps scores to 0–100, keeps boxes inside the image, drops invalid colours and fixes unknown categories.
  - Contrast ratios are **calculated by our own code** from the colours (WCAG formula), not guessed by the AI.
  - The report page says which AI made the report and that it can make mistakes.

---

## The database

Open Compass, then the `pixeljudge` database. There are 6 collections:

| Collection | One document is… | Important fields | Model file |
|---|---|---|---|
| `users` | a person who can log in | firstName, email, passwordHash, role, plan, usage | `server/models/User.js` |
| `reports` | one analysis | user, site, scores, issues, colorPairs, analyzedBy | `server/models/Report.js` |
| `messages` | a question or report comment | user, type, subject, body, replies, status | `server/models/Message.js` |
| `notifications` | one line in someone's bell | user, text, link, read | `server/models/Notification.js` |
| `payments` | one subscription payment | user, plan, amount, status, invoiceNumber | `server/models/Payment.js` |
| `saveddesigns` | an improved design the user saved | user, reportId, name, kind, image, fixes | `server/models/SavedDesign.js` |

**How collections are linked.** Every report, message, notification, payment and saved design has a `user` field holding the `_id` of a document in `users`. This is a *reference*, like a foreign key in SQL.

**Passwords** are never stored. We store a **bcrypt hash**: `bcrypt.hash()` at sign-up, and `bcrypt.compare()` at login.

**The dummy data** is in `server/seed/seedData.js`, and `server/seed/seed.js` inserts it:

| What | How many |
|---|---|
| Users | 7: 1 admin, plus Sara (Free), Ali (Pro), Ayesha (Agency), Omar (Free), Hina (Pro, cancelling), Bilal (suspended) |
| Reports | 11 |
| Messages | 4 (2 waiting for a reply, 2 answered) |
| Payments | 9 (including 1 refund and 1 failed) |
| Notifications | 19 |
| Saved designs | 2 (Sara: Bakery Shop, Ali: Travel Blog) |

It is small on purpose, so you can check every dashboard number by hand. For example, monthly revenue = Ali $10 + Hina $10 + Ayesha $80 ÷ 12.

---

## Features and where the code is

| Feature | Frontend | Backend |
|---|---|---|
| Sign up / log in (JWT token) | `src/components/auth/`, `src/utils/accountStore.js` | `server/routes/auth.js`, `server/middleware/auth.js` |
| Greeting by time of day + first name and email on top | `src/utils/greeting.js`, `src/components/layout/Topbar.jsx`, `UserChip.jsx` | – |
| AI screenshot analysis | `src/pages/Analyze.jsx` | `server/routes/ai.js`, `server/services/ai.js` |
| Notifications (user and admin) | `src/components/layout/NotificationMenu.jsx` (checks every 20 s) | `server/routes/notifications.js`, `server/services/notify.js` |
| Questions and report comments | `src/pages/Messages.jsx`, `src/components/report/ReportComments.jsx` | `server/routes/messages.js` |
| Admin inbox (reply to users) | `src/pages/admin/AdminMessages.jsx` | `server/routes/messages.js`, `server/routes/admin.js` |
| Pricing ($10/$30 Pro, $50/$80 Agency) | `src/data/plans.js` | `server/data/plans.js` (keep both the same) |
| Pricing chatbox (AI) | `src/components/pricing/PricingChat.jsx` | `pricingChat` in `server/services/ai.js` |
| Upgrade / cancel (demo checkout) | `src/pages/Upgrade.jsx` | `server/routes/billing.js` |
| Admin dashboard from MongoDB | `src/pages/admin/` | `server/routes/admin.js` |
| Fix editor (step by step) + download | `src/utils/imageEditor.js`, `src/pages/FixEditor.jsx`, `src/components/fix/` | – (runs in the browser) |
| Saved Designs page | `src/pages/SavedDesigns.jsx`, `src/pages/SavedDesignView.jsx` | `server/routes/designs.js`, `server/models/SavedDesign.js` |

### API routes

| Method and path | Who | Does |
|---|---|---|
| POST `/api/auth/signup`, POST `/api/auth/login` | anyone | create account / log in; returns a token |
| GET, PATCH, DELETE `/api/auth/me` | user | read, update or delete my account |
| GET `/api/reports`, GET `/api/reports/:id` | user | my reports / one report |
| POST `/api/ai/analyze` | user | analyze a screenshot with AI and save the report |
| POST `/api/ai/chat` | anyone | pricing chatbox |
| GET, POST `/api/messages`, POST `/api/messages/:id/replies` | user/admin | questions, comments and replies |
| GET `/api/notifications`, PATCH `/api/notifications/read-all` | user/admin | the bell |
| POST `/api/billing/upgrade`, `/cancel`, `/resume` | user | change plan |
| GET `/api/admin/overview`, `/users`, `/reports`, `/payments`, `/messages` | admin | admin dashboard |
| GET, POST `/api/designs`, GET, PATCH, DELETE `/api/designs/:id` | user | saved designs: list, save, open, rename, delete |

### Fix editor (how it works)

On a report, click **Fix step by step**. Each step is one issue, and the user fixes it on the screenshot with one of four tools:

| Tool | What it does to the pixels | Good for |
|---|---|---|
| 🎨 Colours | Finds the text and background colour in the box and repaints them with new ones | Low contrast, faint text, buttons |
| 🔤 Text & font | Covers the box with the background colour and writes the text again (font, size, bold, colour) | Small text, weak headings |
| ↕️ Move | Cuts the box out and moves it a number of pixels; fills the gap with the colour around it | Spacing problems |
| ⏭️ Leave as is | Changes nothing | Issues you don't agree with |

1. The screenshot is drawn on a `<canvas>` so the code can read and change its pixels (`getImageData` / `putImageData`).
2. Every step starts with a **suggested fix**. For example, colours are darkened step by step until the contrast reaches **4.5:1** (WCAG AA). The AI also returns the words inside each box, so the Text tool is filled in already.
3. If the AI's box is in the wrong place, **Adjust the area** moves it.
4. **Finish & download** shows a before/after slider. **Download** saves the corrected screenshot; **Save design** stores it in MongoDB (Saved Designs page).

Limits (say these honestly): it edits a picture, not the website's code, so big layout changes (new columns, new images) still need a designer. The rewritten text uses standard fonts (Arial, Georgia…), which may not match the original font exactly.

---

## Questions your teacher might ask

- **Why is there a separate server? Why not call Gemini from React?** Anything in React code can be read in the browser, so the API key would leak. The server keeps it secret.
- **How does login work?**
  1. The server checks the password with bcrypt and returns a **JWT** (a signed token).
  2. The frontend saves it and sends `Authorization: Bearer <token>` with every request.
  3. `requireAuth` in `server/middleware/auth.js` checks the token on each request.
- **How do notifications work?** When something happens, the server adds a document to `notifications` (for example, a user comments and every admin gets one). The bell asks the server every 20 seconds for new ones.
- **How is the monthly limit enforced?** On the server: `checkUsage` in `server/routes/reports.js` refuses the request with a 403 error, so it can't be skipped by changing frontend code.
- **Is the payment real?** No. Checkout is a demo: only the card's last 4 digits are saved and no money moves. A real app would use Stripe.
- **What if the AI returns something wrong?** `cleanAnalysis` validates the AI's JSON before it is saved. If the AI call fails, the user sees an error and no analysis is counted.
