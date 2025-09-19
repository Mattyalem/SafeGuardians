# SafeGuardians (Academic Prototype)

This project is a prototype platform for hotels/hostels to share safeguarding, fraud, and criminal risk information about blacklisted guests. No real data is used.

Components:
- Backend: Flask REST API with JWT auth, MySQL (via SQLAlchemy), bcrypt hashing
- Frontend: React (Vite, TS) with pages: Login/Signup, Dashboard, Add Report, Profile/Subscription, Appeals
- DB: MySQL schema and seed SQL
- Tests: Minimal API tests for auth and reports

Run locally:
1) MySQL: run `db/schema.sql` then `db/seed.sql`
2) Backend:
   - `cd backend`
   - `python -m venv venv` and activate
   - `pip install -r requirements.txt`
   - Copy `.env.example` to `.env` and update credentials
   - `python run.py`
3) Frontend:
   - `cd frontend/safeguardians-frontend`
   - `npm install`
   - `npm run dev`

Security & Ethics:
- Passwords hashed with bcrypt
- JWT-based authorization, role-based restrictions (basic vs premium)
- GDPR notice displayed on login/signup pages (frontend)
- Mock appeals form for transparency
- Audit logs for admin review

Diagrams are located as Mermaid files in this folder (`.mmd`).


