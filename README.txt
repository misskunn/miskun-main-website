MISKUN — MAIN WEBSITE
Admin Login patch

Included:
- login.html

Apply:
1. Unzip this package.
2. In GitHub, open misskunn/miskun-main-website.
3. Replace the repository's existing login.html with the included login.html.
4. Commit the change.
5. In Render, deploy the latest commit for miskun-main-website.
6. Open /login.html in a private/incognito browser tab and test login.

Important:
- This patch changes only the login page.
- It does not change server.js, MongoDB, projects, messages, dashboard design, or the separate MISKUN ELECTRONICS website.
- The login page does not load admin.js and contains no confirmation dialog.
- If a confirmation popup still appears after this replacement and a fresh deploy, it is being triggered outside this login.html file and must be traced from the browser's deployed assets.
