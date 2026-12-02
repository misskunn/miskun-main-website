# MISKUN — MAIN WEBSITE

The existing Gemini/Claude frontend design and intro video are preserved. This version adds a separate Node.js + MongoDB backend for shared project data and a password-protected admin login. Public visitors do not need an account or login.

## What changed
- Public project cards and project details load published projects from MongoDB through `/api/projects`.
- Admin login uses a server-verified bcrypt password and a signed JWT session.
- Admin project create, edit, delete and publish changes are saved to MongoDB immediately and become visible to all visitors.
- Public visitors open the portfolio directly; there is no customer login. The contact form stores messages in MongoDB. Only authenticated Admin Dashboard endpoints can list or delete them; no public message-list endpoint exists.\n- MISKUN ELECTRONICS remains the protected initial project. Its existing live website, backend and database are not modified.
- Unverified claims about checkout and cloud cart persistence were removed from its project description.

## Deploy on Render
Create a **Web Service** (not Static Site) from this folder/repository.
- Build command: `npm install`
- Start command: `npm start`
- Add environment variables from `.env.example`:
  - `MONGODB_URI`: connection string for a NEW MongoDB database/cluster dedicated to MISKUN MAIN WEBSITE.
  - `DB_NAME`: `miskun_main_website`
  - `JWT_SECRET`: long random secret (at least 32 random characters).
  - `ADMIN_USERNAME`: choose your own username.
  - `ADMIN_PASSWORD_HASH`: bcrypt hash of your chosen password.

Generate the password hash locally after `npm install`:
`node -e "require('bcryptjs').hash('YOUR_STRONG_PASSWORD',12).then(console.log)"`
Paste the output into Render as `ADMIN_PASSWORD_HASH`. Do not put the plain password in source code or commit `.env`.

MongoDB Atlas: create a dedicated database user and allow the Render service to connect. Do not reuse the MISKUN ELECTRONICS database credentials or database.

After deploy, visitors open the website root (`/`) directly and can send a message through Contact. The owner signs in at `/login.html`; the protected Admin Dashboard is at `/admin.html`.

## Local run
1. `npm install`
2. Copy `.env.example` to `.env` and fill in valid values.
3. `npm start`
4. Open `http://localhost:3000`.

The database is initialized with the existing `data/projects.json` seed only when the collection is empty. Subsequent admin changes are stored in MongoDB and are shared across browsers.
