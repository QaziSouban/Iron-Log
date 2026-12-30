# IRON LOG

## Install on your Galaxy A12 (internet needed once)
The app must be served over HTTPS. Opening index.html from Downloads will NOT install it. GitHub Pages is free:
1. Unzip ironlog.zip.
2. On github.com, create an account and a new public repository named `ironlog`.
3. Add file > Upload files: upload all the files (not the zip or the folder), then Commit.
4. Settings > Pages > Deploy from a branch > `main` / root > Save.
5. After a minute or two, open `https://YOURNAME.github.io/ironlog/` in Chrome on the phone.
6. Chrome menu (⋮) > Add to Home screen > Install.
7. Open it from the icon once, then turn on airplane mode and reopen to confirm offline use.

The repository holds only the app code. Your workout records stay on the phone.

## Using it
- Plan tab: set target reps and sets (sets start at 3), and add your Friday exercises.
- Enter reps as actual reps; for L-Sit, enter seconds.
- A past training day without a finished workout counts as skipped, from your first-use date (editable in Backup).
- Monthly reports are built from your records; use the arrows in Report to see earlier months.
- Save a JSON backup weekly. Uninstalling or clearing site data can erase records.

## Updating the app
After editing any file, change `ironlog-v1` in sw.js to `v2`, then open the app twice (close it fully in between).

            
