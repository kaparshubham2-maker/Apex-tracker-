# APEX
Files (keep all in one folder): index.html, styles.css, app.js, manifest.json, service-worker.js, icon-192.png, icon-512.png, README.md

## Put it online from your phone (GitHub Pages, free)
1. Download apex.zip and extract it with Files by Google.
2. In Chrome, sign up at github.com. Create a new **public** repository called `apex`.
3. In the repository: Add file > Upload files. Select all the extracted files, then Commit. (If buttons are missing, turn on Chrome menu > Desktop site.)
4. Settings > Pages > Source: Deploy from a branch > `main`, `/ (root)` > Save.
5. After a few minutes open https://YOUR-USERNAME.github.io/apex/

## Install
In Chrome open your link, tap ⋮ > Add to Home screen > Install.

## Test
- Save a set, close the app, reopen: the workout resumes.
- Add a 200 g food with 100 kcal per 100 g: the log shows 200 kcal.
- Start a rest timer and wait for it to end.
- Check the charts after finishing a workout.
- Export a backup, delete all data, import the file.
- Open once online, then use airplane mode and reopen.

## Limits
- The rest alert works only while APEX is running; Android may delay it in the background.
- Data stays on this phone (the public repository holds code only, never your logs).

## Updating
Upload changed files and raise V in service-worker.js (apex-v2). Close and reopen APEX twice.
