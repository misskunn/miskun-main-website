# MISKUN — MAIN WEBSITE

MISKUN portfolio website with a Node.js and MongoDB backend. The homepage hero uses a laptop scene built with HTML and CSS; it does not use an embedded video.

## Features

- Public portfolio and published project cards.
- Project data loaded from the backend API.
- Admin login with a bcrypt password hash and signed JWT.
- Admin project creation, editing, publishing and deletion.
- Contact form messages stored in MongoDB and accessible only to authenticated admins.
- Responsive layout for mobile and desktop.

## Important project boundary

MISKUN ELECTRONICS is a separate existing project. Its live website, backend and database are not modified by this repository.

## Deploy on Render

Use a Node.js Web Service. Install dependencies with `npm install` and start with `npm start` (or the start command configured in `package.json`). Set the required environment variables in Render: `MONGODB_URI`, `DB_NAME`, `JWT_SECRET`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD_HASH`. Never commit `.env` files or database credentials to GitHub.

Keep the existing `admin.js`, `project.js`, `projects.json`, `package.json`, `favicon.svg`, and any other required repository assets when uploading updated files.
