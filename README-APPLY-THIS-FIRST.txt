MISKUN — MAIN WEBSITE
ADMIN POPUP VISIBILITY FIX

I checked the CURRENT GitHub files in misskunn/miskun-main-website.

Confirmed:
- admin.html has class="modal hidden" on both the Project form and Confirm dialog.
- admin.css defines .modal but DOES NOT define .hidden.
- Therefore the hidden dialogs are displayed immediately. This matches the screenshot.

APPLY THIS PATCH EXACTLY:

1. Open this GitHub repository:
   https://github.com/misskunn/miskun-main-website

2. Open admin.css and press Edit.

3. Scroll to the VERY BOTTOM of the file.
   Do not delete or replace any existing CSS.

4. Open miskun-admin-visibility-fix.css from this ZIP.
   Copy its complete 4 lines and paste them at the bottom of admin.css.

5. Commit the change to the main branch.

6. Open Render -> miskun-main-website -> Manual Deploy -> Deploy latest commit.
   Wait until the deploy is Live.

7. On your phone, open Chrome in Incognito mode and visit:
   https://miskun-main-website.onrender.com/login.html
   Sign in again.

IMPORTANT CHECK:
After committing, reopen admin.css on GitHub and confirm these lines are visible at the very bottom:
.hidden {
  display: none !important;
}

If those lines are not visible on GitHub, the change was not saved.
If they are visible on GitHub but the deployed site still shows the dialog, the latest commit has not been deployed or the page is loading another stylesheet.

This ZIP changes CSS only. It does not touch MongoDB, server.js, login credentials,
project records, messages, or the separate MISKUN ELECTRONICS website.
This is a small targeted patch, not a full website source ZIP.
