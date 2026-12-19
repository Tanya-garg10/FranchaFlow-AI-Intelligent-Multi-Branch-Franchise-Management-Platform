<div align="center">
  <h1>🤖 FranchaFlow AI</h1>
  <p><strong>🧠 Intelligent Multi-Branch Franchise Management Platform</strong></p>
  <p>Monitor branches, transactions, inventory, employees, agreements, and royalties across your entire franchise network — powered by an AI analyst that answers questions about your live business data. ✨</p>
  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" alt="Express" />
    <img src="https://img.shields.io/badge/Gemini%20AI-Enabled-8E75B2" alt="Gemini AI" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS-4-38B2AC?logo=tailwindcss&logoColor=white" alt="Tailwind" />
  </p>
</div>

---

## 📋 Table of Contents

- [✨ Features](#-features)
- [🛠️ Tech Stack](#️-tech-stack)
- [🚀 Getting Started](#-getting-started)
- [👥 Demo Accounts](#-demo-accounts)
- [📜 Scripts](#-scripts)
- [🔌 API](#-api)
- [📁 Project Structure](#-project-structure)
- [🚢 Deployment](#-deployment)

---

## ✨ Features

- 📊 **Dashboard** — network-wide KPIs, revenue trends, and branch performance at a glance
- 🏢 **Branches** — view and manage all franchise locations with detail drawers
- 💰 **Sales & Transactions** — track point-of-sale transactions across branches
- 📦 **Inventory** — monitor stock levels and identify shortages
- 👔 **Employees** — manage staff across the franchise network
- 📄 **Agreements** — track franchise agreements and upcoming renewals
- 💵 **Royalties & Financials** — royalty invoices, payouts, and financial reporting
- 📈 **Reports** — summarized business reports for stakeholders
- 🤖 **AI Analyst** — ask natural-language questions about your franchise data, powered by Google Gemini. It cites exact branches, figures, overdue amounts, and inventory shortages from a live data snapshot 💬
- ⌨️ **Command Palette** — quick navigation and actions
- 🔐 **Auth** — login / register / forgot-password flow with role-based demo accounts

---

## 🛠️ Tech Stack

| Layer      | Technology                                          |
| ---------- | --------------------------------------------------- |
| 🎨 Frontend | React 19 · TypeScript · Vite · Tailwind CSS 4      |
| 🎬 Motion  | Framer Motion · Recharts · React Router 7          |
| 🖥️ Backend  | Express (ESM) serving API + static build            |
| 🧠 AI       | Google Gemini (`@google/genai`) via `/api/analyst`  |
| 📦 Package  | Bun (`bun.lock`) — npm also works                   |

---

## 🚀 Getting Started

**📌 Prerequisites:** Node.js 20+ (or Bun)

1️⃣ **Install dependencies:**

```bash
npm install
# or
bun install
```

2️⃣ **Create a `.env` file:**

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your_gemini_api_key"
PORT=3000
```

> ⚠️ **Note:** The AI Analyst feature requires `GEMINI_API_KEY`. Without it, the rest of the app works normally.

3️⃣ **Run the dev server:**

```bash
npm run dev
```

🌐 Open http://localhost:3000

---

## 👥 Demo Accounts

| 👤 Role               | 📧 Email                           | 🔑 Password     |
| --------------------- | ---------------------------------- | --------------- |
| Operations Director   | elena.park@franchaflow.io          | `Password123!`  |
| Regional Manager      | marcus.holloway@franchaflow.io     | `Password123!`  |

---

## 📜 Scripts

| 📝 Command            | 📖 Description                          |
| --------------------- | --------------------------------------- |
| `npm run dev`         | Start dev server with hot reload        |
| `npm run build`       | Production build to `dist/`             |
| `npm start`           | Serve the production build              |
| `npm run preview`     | Preview the production build locally    |
| `npm run lint`        | Type-check with `tsc --noEmit`          |

---

## 🔌 API

| 🌐 Endpoint           | 📤 Method | 📝 Description                                        |
| --------------------- | --------- | ----------------------------------------------------- |
| `/api/health`         | GET       | Health check                                          |
| `/api/analyst`        | POST      | Ask the AI Analyst a question about franchise data    |

`POST /api/analyst` accepts `{ prompt, context, history }` and returns `{ answer }`.

---

## 📁 Project Structure

```
src/
├── components/    🎨 View components (Dashboard, Branches, AIAnalyst, etc.)
├── context/       🧠 AppContext — global state & auth
├── data/          🌱 seedData — demo franchise network dataset
├── utils/         🔧 analytics helpers
└── types.ts       📘 Shared TypeScript types

server.ts          🖥️ Express server + Gemini AI proxy
```

---

## 🚢 Deployment

```bash
npm run build
NODE_ENV=production npm start
```

Set `PORT` and `GEMINI_API_KEY` in your hosting environment. 🌐

---

<div align="center">
  <p>Made with ❤️ by <a href="https://github.com/Tanya-garg10">Tanya Garg</a></p>
</div>
