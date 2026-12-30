# FORGE progress

## Stage 1: done

- Onboarding, 3-day program built from the profile, checklist, warm-up, active workout, rest timer, cooldown, summary, saved progress, backup export and restore.

## Stage 2: done

- Progressive overload (`js/coach.js`): targets come from logged reps, weight, completed sets and effort ratings. More reps first, then weight, then slower reps, pauses, and one-sided or harder variations (`js/data/techniques.js`). Short reps lower the target. Never above 10 kg per dumbbell.
- Readiness check before each workout: train as planned, go lighter, or rest. A warning sign always means rest. Lighter days do not affect progression.
- 8-week program in four phases (`js/phases.js`), ending in a report and a recommendation. A week counts with 2 or more workouts; otherwise it repeats.
- Missed workouts: never stacked. Home offers a make-up day only when it has rest on both sides.
- After 14 days away from an exercise, its weight drops by about 15%.
- Progress tab: week streak, workouts and weight lifted per week, month calendar, personal bests, and charts for each exercise.
- History of every workout. Logged sets can be corrected and workouts deleted; charts, records and targets are recalculated.

## Stage 3: done, waiting for review

- Exercise library: all 18 exercises plus 16 warm-ups and stretches, with search, filters by muscle group and type, and alternatives.
- Food and recovery: protein range, water, Philippine meal ideas, basics and sleep. An optional food log, off by default and hidden for under-18s, clears each day.
- Achievements on Profile and in the workout summary, based on consistency and personal bests.
- Reminders: a calendar (.ics) file with the 3 workout days, repeating weekly.
- Light theme, dark theme, or match the device. Dark is the default.
- Installable, and works fully offline after the first visit (`sw.js`).
- Backup and restore were done in stage 1 and now include the new settings.

## Left

- Not assigned to a stage in the spec, and not built: swapping an exercise during a workout, and optional body measurements (weight, waist, chest, arms, thighs).
- Try it on real phones (see Testing).

## Publishing changes

- When you add, rename or remove a file in `public`, update the list at the top of `public/sw.js`, or offline support will miss it.
- Editing existing files needs no extra step. The app notices changes on the next visit and offers a reload on Home.

## Known limits

- Demonstrations show the basic version of each exercise. Harder variations are explained in text only.
- If sets are not rated, weight goes up only after two top sessions in a row.
- If the phone screen locks, the browser can delay the end-of-rest beep. The countdown itself stays correct.
- iPhones do not support vibration from web pages.
- On iPhone, the installed app keeps its data apart from Safari. Move existing data with a backup.
- Reminders do not update themselves. After changing days or time, delete the old events and add a new file.
- A backup does not include a workout in progress or today's food log.
- "Anything else" notes under limitations are stored but do not change the program.
- Using the app in two tabs at once is not supported; the last change wins.

## Testing

Tested in desktop Chromium and Edge at 390x844 and 360x640: every screen, full workouts online and offline, app updates, and backups. Coaching rules were checked with 3,456 simulated 8-week programs. Not yet tested on a real phone, in Safari or in Firefox. Sound, vibration, keep-screen-on, installing on a phone and opening the calendar file have not been confirmed on a device.

## Running it

Serve the `public` folder with any static server, for example `python -m http.server 8123 --directory public`. On Netlify, set the publish directory to `public`. Offline support and installing need https or localhost.
