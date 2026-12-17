MISKUN — MAIN WEBSITE | ADMIN DASHBOARD FIX

ROOT CAUSE FOUND:
The admin page uses class="modal hidden" on its Project and Confirmation dialogs.
But the current style.css, admin.css, and theme.css do not define a .hidden rule.
So the confirmation dialog is displayed immediately when the dashboard loads.
Its title remains the default “Are you sure?”, and Confirm appears to do nothing
because no confirmation callback has been opened.

FIX:
1. Open GitHub: misskunn/miskun-main-website
2. Open admin.css and choose Edit.
3. Go to the VERY END of admin.css.
4. Paste the complete contents of miskun-admin-hidden-fix.css.
5. Commit the change.
6. In Render, deploy the latest commit.
7. Open the site in a private/incognito tab and sign in again.

This changes only CSS visibility for elements using .hidden.
It does NOT modify server.js, login.html, admin.js, MongoDB, project data,
admin credentials, contact messages, or MISKUN ELECTRONICS.

This ZIP is a small targeted patch, not a complete website source ZIP.
