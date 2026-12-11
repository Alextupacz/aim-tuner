# Aim Tuner

Finds your CS2 and Valorant sensitivity and trains your aim. Everything runs in its
own window. It never reads, changes or overlays a game.

Open **Aim Tuner** on the Desktop. It needs Microsoft Edge, which comes with Windows.

If you were sent this as a zip, extract it and double-click **Start Aim Tuner**. It
opens in its own window, adds an **Aim Tuner** shortcut to the Desktop the first time,
and updates itself each time it starts, launcher included, keeping your progress. To publish an update,
raise the number in `version.txt` and `version.js` (the one shown next to the name) and push to GitHub.

1. **Setup:** enter your game, DPI and sensitivity, then run the mouse check.
2. **Sensitivity finder:** run three sessions, ideally on different days. Each tests
   five sensitivities in random order and hides which is which until the end.
3. **Train:** play a drill, or the routine picked from your recent habits.
4. **Your habits:** overshooting, stopping short, corrections, left against right, and
   reaction times. Normal drills also end with a short summary; finder sessions stay blind.

Sensitivities use 0.022 degrees per count for CS2 and 0.07 for Valorant. `logic.js`
holds the maths and `app.js` the drills. Progress is saved in the app window's Edge
profile; use **Save copy** on the Setup page to back it up.

A finder session is saved after every round, so **Save and leave**, Esc or a crash
loses at most the round being played. **Continue session** picks it up. A second copy
is forced to disk after each round and restored on start if the main copy is behind.
