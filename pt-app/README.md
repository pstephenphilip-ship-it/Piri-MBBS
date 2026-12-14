# PT Coach — Personal Trainer app (skeleton)

Phone-first web app (installable PWA) for personal trainers. No build step,
no dependencies — plain HTML/CSS and ES modules.

## Features (skeleton)

| Tab | What's there |
| --- | --- |
| **Exercises** | 125 entries: 99 exercises (including 12 extra core, 8 balance and 11 mobility drills) plus 26 stretches (10 dynamic warm-up, 16 static maintenance), searchable and filtered in two layers: body area (Quads, Hamstrings, Abs, Back, Chest, Shoulders, Arms, Calves, Cardio, Stretches; an exercise can sit in more than one), then equipment (or Dynamic / Static for stretches). Each has set-up from the ground up, step-by-step execution, breathing and bracing, stability (what stays still and which muscles hold it), joint actions with planes, coaching cues, common mistakes, safety and who should modify, regressions, progressions and a starting prescription. Muscle names link to the Muscles articles. | Core exercises are labelled by what they train (anti-extension, anti-rotation, anti-lateral flexion, lateral flexion, rotation, flexion, extension), balance exercises by type (static, dynamic, reactive) and mobility drills by joint (ankle, hip, thoracic spine, shoulder). Balance work is dosed as 2–3 × 20–30 s each side and mobility as 2 × 8–10 slow reps; neither counts towards weekly hard sets.
| **Routines** (in Exercises) | A library of ready-made programmes: **Six-Day Rotation** (Piri's own push/pull/legs A/B/C, 6 days on and 1 rest, strength and volume menus), Beginner Full Body, Upper/Lower, 3-day PPL, Home Bodyweight, Fat-Loss Circuit and Active Ageing. Each routine flags exercises on a client's avoid/caution list. Assign one to a client (choose the starting workout); the client's Sessions tab then offers **Plan next workout**, which fills in the warm-up, dynamic stretches, main exercises with sets/reps/rest and notes, finishing cardio, cool-down and matched static stretches, and moves on through the rotation as sessions are done. Any planned workout can be saved back to the library. |
| **Knowledge** | 103 articles (~42,000 words) following the Level 3 Diploma in Fitness Instructing and Personal Training syllabus: Anatomy, Muscles (76 muscles), Physiology, Fitness & programme design, Nutrition, Consultation & coaching, Screening & assessment, Delivering sessions, Special populations, and Health, safety & professional. Each has tables, trainer-application and safety notes, and self-test questions. Global search. |
| **Clients** | A six-step intake: **details**, **consent**, **lifestyle**, **health** (PAR-Q and special considerations) and **goal** (main goal, other interests, their reasons and a first SMART goal). The last step is an **assessment** chosen for that goal: the priority tests are highlighted, other tests are kept to one side, and tests unsuited to the client's health are set aside with the reason. For fat loss that means blood pressure, resting HR, BMI, waist, waist-to-hip and body fat; for healthy ageing, chair stand, timed up and go, balance and the 6-minute walk. Results are worked out as you type and compared with the last assessment. Each client file has Overview, Sessions, Progress, Assessments, Goals, Training, Profile and Notes tabs. The overview shows alerts, the goal, the latest results, the programme, upcoming sessions, considerations and exercises to avoid. |
| **Training methods** | Every client gets a **training level** (beginner / intermediate / advanced) from their experience, capped for health reasons (e.g. 65+ or high blood pressure → at most intermediate; pregnancy → at most intermediate, with no heavy pyramids or cluster sets; postnatal → beginner), a **goal plan** built from the main goal and side goals: main (compound) lifts are dosed for the main goal (e.g. strength 4 × 4–6, 2–3 min rest; muscle 3–4 × 8–12, 2 min; fat loss 3 × 8–12, 60–90 s, with lighter accessories and an 8–12 min conditioning finisher; endurance 2–3 × 15–20, 30–45 s), a strength or sport side goal makes the first main lift heavy, other side goals shape the accessories and a fat-loss or fitness side goal adds shorter rest and a conditioning finisher; each exercise gets a recommended **rep style** (drive with intent for strength, eccentric focus, pause reps, explosive, steady rhythm, slow tempo, up quick / down slow, isometric hold), all adjusted for level and health and a ranked list of **methods** that suit them, based on goal, level, session length, days a week and conditions: single and straight sets, circuits, pyramids, supersets, compound sets, pre/post-exhaust, tri-sets, giant sets, drop sets, rest-pause, forced reps, negatives and complex/contrast training. Methods that are not advised (e.g. training to failure with high blood pressure, jumping with knee problems) are shown with the reason and can't be chosen. A split routine is suggested at 4+ days a week. The trainer can override the level and default method on the client's Training tab. In a workout, the **Training method** menu fills in sets, reps and rest, groups exercises (A1/A2 supersets, C1–C8 circuits), adds the explosive partner for contrast sets and sets per-set rep targets for pyramids (12-10-8-6 for muscle; 8-6-5-4 up or 4-6-8 down for strength). Straight sets are the default for muscle and strength, with pyramids as variations, and contrast sets rest 3–4 min between the heavy lift and the explosive move; new exercises are prescribed as they are added. The Exercises section has a **Methods** reference tab. |
| **Intensity techniques** | On top of the workout's structure, each exercise can carry a **technique**: drop set, rest-pause, cluster sets, forced reps, negatives, or an ascending, descending or triangle pyramid. They are added automatically for the goals (a drop set to finish the last isolation exercise for muscle gain, including as a side goal; rest-pause on a machine, cable, dumbbell or isolation exercise for advanced muscle clients (never a barbell compound, where failure needs a spotter); cluster sets (mini-sets of 2–3 reps, short of failure) on the first big lift for advanced strength clients; a drop-set finisher for advanced fat-loss or fitness clients), so a superset workout can still end with a drop set. Intermediate clients can use drop sets and pyramids; the rest need advanced experience, and none are used with health conditions where straining to failure isn't advised. The trainer can pick or remove a technique per exercise in **Edit plan**, and that choice is kept when the method is re-applied. Failure techniques on barbell lifts show a spotter / safety-bar warning. Supersets pair upper-body and isolation moves with their opposing muscle, but squats, deadlifts and lunges with an upper-body or core move (non-competing). Clients with knee, hip or arthritis problems are steered to controlled straight sets rather than pre-exhaust. The technique shows as a tag on the exercise row, with a cue, and the extended last set is marked in the set log. Fit to time counts the extra time and can swap a straight set for the extended last set. |
| **Week view** | A **Week** tab in each client file. **Training block**: hard weeks then a lighter deload week (8-week blocks for beginners, 6 for intermediate, 5 for advanced, or set 4–8 weeks yourself), shown as week dots with the deload date; **Deload this week** and **Start a new block** move it. An early-deload warning appears when session RPE has averaged 8.5+ over the last 3 workouts, or the client felt tired/unwell or reported pain in 2 of the last 3. **Sets per muscle** for any week (‹ ›): working sets for chest, back, shoulders, biceps, triceps, quads, hamstrings, glutes, calves and core (a set counts 1 for prime movers, ½ for assisting muscles; logged sets for completed workouts, planned sets otherwise) against a weekly target for the goal and level (e.g. muscle gain 10–16 for intermediates, 12–20 advanced; halved in a deload week), with how many days each muscle was trained. In a deload week, or when the warning shows, a workout offers **Make this a deload session**: half the sets, loads ~10% lighter, no drop sets / rest-pause / forced reps / negatives / clusters (with Undo). The client overview shows the block week. |
| **Core, balance & mobility** | Every new workout gets its own section (step 3, after the main block) filled in for the client. How much depends on the goal (healthy ageing: 1 core, 2 balance, 1 mobility; moving better: 3 mobility and 1 core; sport: rotational core and reactive balance; other goals: 2 core) and on the latest assessment: single-leg balance under 10 s, a slow timed up and go or a low chair-stand score adds balance work; limited shoulder reach, sit-and-reach short of the toes or a movement screen marked "needs work" adds the matching mobility drills; plank time sets the core starting level. Core work rotates through anti-extension, anti-rotation, anti-lateral flexion and the rest so the same function isn't trained every session, and each exercise shows why it was chosen. Exercises sit on **progression ladders** (e.g. dead bug → front plank → hollow hold → ab wheel; tandem stance → single-leg stand → step-down → single-leg catch → lateral hop and stick). Once the client hits the top of the target on every set in 2 sessions in a row, the exercise shows **Ready to progress** and a **Move up to …** button, and the next workout starts from the harder step. Buttons add a core, balance or mobility exercise (the picker opens on that area), and **Re-suggest** rebuilds the section, keeping anything already logged. Training methods and goal doses don't change these exercises. |
| **Session time** | Each workout has a **length** (from the booking, else the client's usual session length). The plan is timed (warm-up, each exercise's sets × work + rest, cool-down and stretches) and shown against the length. If it runs over, **Fit to N min** restructures it in the way that suits the client's goal and level (opposing-muscle supersets, compound sets, drop sets, tri-sets or giant sets for muscle; supersets then circuits for fat loss; circuits for fitness and beginners; cluster sets for strength), then trims rests and sets, and says how many exercises to cut if it still won't fit. |
| **Sessions** (per client) | Session reports of two kinds. **Workout**: plan in five parts: a **RAMP warm-up** (Raise, Activate, Mobilise, Potentiate) matched to the day (push, pull, legs, upper, lower or full body, picked from the session name) as a tick-list, with jumping drills flagged for clients who should avoid impact; the main block of machine / free-weight / bodyweight exercises and/or cardio; core, balance and mobility; a cardio cool-down; and static stretches with sets, reps, load and rest; avoid/caution flags from screening; stretch suggestions matched to the muscles worked; copy a previous workout; log what was actually done, session RPE, how the client felt, pain and the plan for next time. **Catch-up**: attendance from the calendar, review of each SMART goal, optional measurements, wins, barriers, actions and next catch-up date; goals marked achieved are closed. Autosaves; completing a session marks its calendar booking done. |
| **Progress** (per client) | Each workout exercise logs kg and reps per set. While planning, every exercise shows the client's last 3 attempts, a double-progression hint and "Use last weights". The Progress tab lists every exercise logged (last 3 attempts, trend arrow, best set) and each exercise has a line chart (top set, estimated 1RM, volume; reps for bodyweight moves) plus a table of every attempt. Older free-text entries like "3x10 @ 20kg" are read automatically. |
| **Calendar** | Month view (chips on laptop, dots on phone) with a day panel, plus a 4-week "Upcoming" list. Book **training** blocks (focus, length, weekly repeats) and **check-up** blocks (progress check-in, re-assessment, goal review, weigh-in…). Warns about clashes and clients who need clearance; mark sessions done / cancelled / no-show. Re-test dates and goal deadlines appear as "due" suggestions you can book in one tap. |

## Run locally

```bash
cd pt-app
python3 -m http.server 8080
```

Open http://localhost:8080 (on your phone: use your computer's LAN IP).
ES modules need to be served over http — opening `index.html` directly won't work.

## Structure

```
pt-app/
  index.html            app shell (top bar, view, bottom tab bar)
  css/app.css           mobile-first styles, light/dark
  js/app.js             hash router  (#/exercises, #/knowledge/..., #/clients/...)
  js/store.js           data layer (localStorage for now — swap for a backend)
  js/ui.js              small DOM helpers
  js/data/exercises.js  exercise bank content
  js/data/exercises-cbm.js core, balance and mobility exercises (with their health flags)
  js/data/knowledge.js  knowledge bank content
  js/data/intake.js     client intake steps (details, consent, lifestyle, health incl. PAR-Q)
  js/data/assessments.js goals, assessment tests and goal → test recommendations
  js/sync.js            saves data to the trainer's private Claude account store (published artifact)
  js/data/timing.js      workout time estimate and fit-to-time restructuring
  js/data/cbm.js         core/balance/mobility planning, progression ladders and mastery
  js/data/weekly.js      sets per muscle, weekly targets, training blocks and deloads
  js/views/week.js       client Week tab
  js/data/methods.js     training methods, client level and method recommendations
  js/views/*.js         one module per tab
```

### Adding content

- **Exercise** → add an object to `EXERCISES` in `js/data/exercises.js`.
- **Knowledge article** → fill a topic's `body` (HTML) in `js/data/knowledge.js`, or for a big
  category put the topics in their own file under `js/data/knowledge/` (see the anatomy files).
  `js/data/knowledge/_helpers.js` has `table()`, `callout()`, `quiz()` and link helpers.
- **Intake question** → add a field to the step's schema in `js/data/intake.js`.
- **Assessment test** → add it to `TESTS` in `js/data/assessments.js`, and to a goal's `priority` or `extra` list to recommend it.

## Before real-world use

- Client data is stored **only in this browser** (localStorage). It is not
  backed up or synced. Health data (PAR-Q) is special-category data under
  UK/EU GDPR — move to an encrypted, authenticated backend before real use.
- PAR-Q and consent wording is placeholder. Replace with the official
  PAR-Q+ / your governing body's version and have the consent reviewed.

## Next steps (ideas)

- Backend + login (e.g. Supabase) and multi-device sync
- Programme / workout builder using the exercise bank
- Progress charts from repeat assessments
- Exercise videos/images
- Service worker for offline use, app icons
- PDF export of signed PAR-Q / consent

## Saving

Data is kept in memory and in the browser's localStorage. When the app is opened as the published Claude artifact by a signed-in user, `js/sync.js` also saves every client, session, booking and saved routine as a separate document in that user's private store (`data/users/<id>/`, readable by nobody else on the artifact), so it survives on phones whose browser clears localStorage and is the same on every device. The Clients page shows whether data is saved to the account or on this device only.
