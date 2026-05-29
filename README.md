# TaxPing 🔔

> GST Deadline Reminder SaaS for Indian Businesses

**Stack:** React (Vite) + FastAPI + PostgreSQL (Supabase)

---

## Project Structure

```
taxpingapp/
├── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── App.jsx              # Router
        ├── pages/               # Landing, Login, Register, Dashboard
        ├── hooks/               # useAuth (Zustand)
        └── lib/                 # axios API client
```
---

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App → http://localhost:5173

---


## Deployment

### Frontend → Vercel (Free)
1. `cd frontend && npm run build`
2. Deploy `dist/` folder to Vercel
3. Set `VITE_API_URL` env variable to your Render backend URL

---

## Features Built

- [x] User registration & JWT auth
- [x] GSTIN management (add/remove, max 3 on free plan)
- [x] GST deadline calendar (GSTR-1, GSTR-3B, GSTR-9, TDS, ITR, Advance Tax)
- [x] Email reminders via SendGrid
- [x] WhatsApp reminders via Twilio
- [x] Daily scheduler (9 AM IST)
- [x] Waitlist system
- [x] Duplicate reminder prevention (logs)
- [x] Free vs Pro plan logic

## Next Features (Scale)

- [ ] Razorpay subscription billing
- [ ] CA dashboard (manage multiple clients)
- [ ] GST portal OAuth integration
- [ ] SMS reminders (Twilio SMS)
- [ ] Mobile app (React Native)
