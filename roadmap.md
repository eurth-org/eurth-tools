# Roadmap

The hub is the front door for Eurth's free worldbuilding tools, at tools.eurth.org: one page that lists every tool, an advent calendar that opens one new tool a day from 10 to 24 December 2026, a changelog for the whole suite, and a place to drop your nation's profile file and see what you have filled in. It has been live since 15 November 2026.

Three parts: what comes next, what each release added (newest first), and what's not planned.

## Where to pick up

**15 November 2026. The hub is live at tools.eurth.org,** with fifteen locked doors, the four live tools, "Your nation" and the other pages. Stijn opened it three weeks ahead of the planned 9 December: first by hand (`npx wrangler deploy` from a build made, tested and searched that day), then by moving the hub's launch to 15 November in @eurth/style's `tools.json` (release 1.2.1) and in `LAUNCH_AT` here.

- **The workflows deploy now.** A green push to `main` is deployed, and Nightly (23:10 UTC) rebuilds and deploys when the site has changed. Advent takes over the midnights from 8 December.
- **Who links to the hub.** Every site on the shared shell shows "All tools" in its header and footer from its next build: style.eurth.org does already. Flagwright and Governmint still carry their own header and footer on `main` (each has a `shared-shell` branch waiting for Stijn), so they link to the hub once that is merged.
- **The handbook's rule** that a site doesn't exist before its door still holds for every tool behind a door, and the hub's builds still hold nothing about them.

**Next: Phase 3** (below): the status page and the announcement, and then the calendar itself from 9 December.

**28 November 2026:** the calendar has real little doors, the tool's own logo behind each open one, and a Christmas look for December (release 0.2.0, below). What is still open about them is under Next, "The calendar's look".

**28 November 2026, later the same day:** December is red (release 0.3.0, below). Stijn asked for more Christmas: a red theme, snow, Christmas trees and an advent feeling. It has been on the live site since that evening (0.3.2 moved its start from 1 December to 28 November); `EURTH_BUILD_TIME=2026-12-13T12:00:00+01:00 npm run build` shows it with doors open. The choices made on the way are under Next, "The calendar's look".

- **Seen by eye, in headless Chrome** (15 November): the home page in both themes and at phone width, the advent, changelog and about pages, and the door caught mid-swing, all from a build for 13 December. Still worth a look by a person on a real phone, now on the live site.
- **The `CLOUDFLARE_API_TOKEN` organisation secret** is set for eurth-org (Stijn, 15 November 2026).
- **Done on 16 November:** worldbuilding.eurth.org redirects to the hub, and the sitemap is in Search Console (domain property eurth.org; read with "Success"). Open: the status page ([eurth-org/eurth-status#10](https://github.com/eurth-org/eurth-status/pull/10) adds the hub as `TLS006` and waits to be merged) and the Patreon post; the forum and Discord announcements are scheduled for 9 December (Phase 3).

Raised with Foundations (@eurth/style and @eurth/profile), none of them blocking:

- **The profile library names closed doors.** @eurth/profile's schema names every section ("dynasty", "passport", "anthem") in the script of any tool that bundles it, and the suite's spoiler test only looks for addresses. The hub doesn't install the library for that reason (decision 4) and reads the file with its own small reader, so it also doesn't use `ProfileButtons.svelte` as the handbook asks. A way to read a file without the schema would fix it for every tool.
- **A run by hand after midnight.** The shared nightly workflow with `ahead: true` always builds for the next midnight, so started by hand after 00:00 it refuses (more than two hours early). The hub therefore keeps two thin callers: Advent (`ahead: true`, 22:30 UTC) and Nightly (23:10 UTC, builds for the moment it runs), and Nightly is the fallback.
- **A flag that lasts for the visit.** The door should swing once a visit; the visit's switches ride in `window.name` in a fixed shape with no room for more. Until there is a helper, the swing goes by how the page was reached (`delight.ts`).
- **The start page's title** can't follow "<Name>: free online <thing> maker for worldbuilders"; it leads with "Free worldbuilding tools". The other pages follow the handbook: "<Page> · Tools".
- **Card** (door 15) decides how a profile reaches it. Until it says otherwise, "Open the card" is a plain link.

## Decisions

Confirmed by Stijn on 14 November 2026.

1. **Where the schedule lives.** The brief says the schedule is a data file in this repo; @eurth/style already holds it as `tools.json` (names, addresses, pitches, launch times, door numbers), and the header's Tools menu and every footer read it. One source: the hub reads `tools.json` from @eurth/style at build time and keeps no copy, so the calendar, the menu and the footers can never disagree. The tests read the same file.
2. **When the nightly run happens.** The site for 9 December is built on the evening of the 8th, so the schedule is 22:30 UTC on 8 to 24 December: seventeen runs, for the sites of 9 to 25 December. The last one (for the 25th) takes the ring off door 15, turns the heading into "Advent 2026" and lets the footer link to GitHub.
3. **"Open the card".** Nothing may leave the device and nothing is stored, so the hub can't hand a file to another site. Once Card is live, the button is a link to it with a line saying to load the same file there. If Card defines a link that carries a small profile, the hub will use it.
4. **The profile library in the browser.** @eurth/profile's schema names every section ("dynasty", "passport", "anthem"), and most sections are named after tools whose doors are closed. Bundled into the hub's script it would be a list of hints. So the hub reads the file with a small reader of its own (size cap, JSON, `meta`, which top-level sections hold anything), and the build hands the page only the sections whose tools are live. Sections for closed doors are counted, never named: "and 3 more, for doors that haven't opened yet". Worth telling Foundations: every tool that bundles the library carries those names too, and the suite's spoiler test only looks for addresses.

## Next

- **The tools behind the doors (12 December 2026).** The hub's chain works: doors 2 and 3 opened at 00:00 with no start by hand. But each tool deploys itself with its own `launch.yml`, and thirteen of them still had the old shape, one cron line on the evening before, which GitHub starts five to twenty-three hours late. Seats (door 2) went live at 12:43 on 11 December, almost thirteen hours after its door; Names (door 3) was not there at 01:50 on the 12th.
  - **Done that night, on Stijn's word:** Names' launch started by hand (live at about 02:00); the waiting `door-on-time` pull request merged in Seats, Names, Cities, Stats, Dynasty, Calendar, Bank, Passport, Rank, Anthem, Prompts, Wiki and Card. Time already had the new shape, with its own doorkeeper.
  - **Checked for doors 4 to 15:** each `launch.yml` equals the starter's; its cron lines run every half hour from 35 hours before its door to half a day after; `LAUNCH_AT` equals the schedule; the Worker's custom domain is right and `workers_dev` is off; no workflow is switched off. Each tool was cloned and taken through the launch's own steps for its door's time (`npm ci`, check, build, test without the adoption checks, `wrangler deploy --dry-run`): all twelve pass.
  - **What can still stop a door:** (1) GitHub's scheduler. A tool's launch holds its door from a day before, but only once GitHub starts one of its half-hourly runs, and on 9 December it started none of the hub's. One press of Run workflow in the last day before a door makes it sure: `gh workflow run launch.yml --repo eurth-org/eurth-<tool>`. (2) Anthem (door 12): its test "stays within its size budget once compressed" (`tests/scan.test.ts`) timed out at 5 seconds in one of its last twenty nightly runs; at the launch that would keep the door shut. A longer timeout on that test is a one-line change in Anthem's repository.
  - **Not door-stopping, for each tool's own chat:** CI on `main` is red in Bank and Passport (the smoke test: something of their own sticks behind the name's line) and in Wiki (four adoption checks). The launch runs neither, so their doors open; but after the door a push to `main` is deployed only when CI is green.
- **The chain of midnights:** since 0.5.4 each midnight's run starts the next night's holder (see the release below), and it has handed on for real on 10 and 11 December. What a hand-over looks like: at about 22:20 UTC the run that builds door 2 should say "Started the holder of the next door, 2026-12-11T23:00:00.000Z" and a new Advent run should appear. If it doesn't: `gh workflow run advent.yml`, at any hour. If midnight passes with a door shut: `gh workflow run nightly.yml`.
### Phase 3: launch

- **The status page:** [eurth-org/eurth-status#10](https://github.com/eurth-org/eurth-status/pull/10) is merged (seen on 10 December). Its check "Workers Builds: eurth-status" shows as failing there: look at status.eurth.org.
- **The announcement goes out on Wednesday 9 December at 18:00 Brussels time,** the evening before door 1. No door is named in it.
  - **Forum:** scheduled. Topic 18311 waits in the admin-only Administration category with a timer that publishes it to OOC Planning & Discussion (tag `tool`) at that moment. To change the words, edit the topic; to change the time, the topic's timer.
  - **Discord:** a one-off scheduled task in the Claude desktop app on Stijn's Mac (`eurth-tools-discord-announcement`) posts one message in #wurldbuilding through Chrome. The Mac must be awake, with the app and Chrome open and Discord signed in; if it runs late it posts nothing and says so.
  - **Patreon:** not scheduled. Claude's browsers refuse patreon.com, so Stijn schedules that post himself (public, same time).
- **Every evening to the 24th:** one Advent run should be in progress, holding the door. If none is, start Advent by hand (any hour); if midnight has passed with the door shut, start Nightly by hand.
- **Each morning, 10 to 25 December:** a look at the Advent run and the new door.
- **After 25 December:** delete `.github/workflows/advent.yml`; Nightly carries on alone.

### The calendar's look

Built on 28 and 29 November 2026 (releases 0.2.0 to 0.5.0, below). Still open:

- **The red December, for Stijn to confirm or change:**
  - The blue bars, main buttons and links of the hub are red through December. The handbook says eurth-blue never changes; Stijn asked for a red theme here, and December is when the yurt's own disc is red too. It is the hub only: the other tools stay blue. If the whole suite should go red in December, that belongs in @eurth/style (five token overrides, in `src/styles/december.css`).
  - The calendar's card is the same deep red in both themes, like a printed card, with white words on it (8.2:1).
  - Links are the same red as error text in December (`danger-text`, the only red that reaches 7:1 as text). An error always carries a word or an icon as well, so nothing rests on the colour.
  - What is chosen ("Open today", a pressed switch) is red with the ground's colour as its label, not the brand's blue and white.
  - Pointing at a door on the red card draws a white ring around it; the usual pale fill would leave white words with nothing to stand on.
- **The browser's own bar** (the theme colour on a phone) stays white or Night: the shell sets it, and it never was the blue of the bars.

- **Three tools have no logo of their own yet** (late on 28 November; it was fourteen that afternoon, and eleven were drawn during the evening). Their repositories still carry the plain yurt as `favicon.svg`, so the hub shows the yurt for them. Each build fetches the marks afresh (`tools/fetch-marks.mjs`), so a tool's logo appears here the night after it is drawn, with nothing to do in this repo; the copies in `src/data/marks/` are only what a build falls back on when a fetch fails. Worth a look on 9 December: `npm run marks` says how many tools have one.
- **Stijn's choices to confirm or change,** each one line of code:
  - The Christmas look is on from 28 November to 31 December 2026, by the build's clock, and the home page becomes a plain collection on 1 January 2027 (`src/hub/look.ts`).
  - The lock and the key are emoji, as asked, and so an exception to the handbook's "no emoji in the interface". Over a door the mouse pointer itself turns into them (0.3.1); the keyboard and touch screens get them as a badge on the door. The key is the one that is golden on Apple devices (🔑); the old key (🗝️) is grey there. How either looks depends on the device (`src/components/Calendar.astro`).
  - The pitch stays under an open door, and the address is in the link only.
- **A look on a real phone,** and at the doors opening with motion on: the checks here were in headless Chrome and the in-app browser.
- **The sharing image** carries the toolbox mark since 0.4.0, but still shows fifteen plain numbered doors, drawn before the wooden ones. Redrawing it with them is a small job (`tools/make-images.mjs`).
- **For Foundations:** @eurth/style could hand each tool's mark over with the schedule, so the hub need not fetch them; the emoji exception belongs in the handbook if it stays; the hub's own mark (the handbook gives the hub the plain yurt); and so does the red December, with a red that is a text ground in its own right (the card borrows the light theme's `danger-text`, and `festive-red` is too light for words).

### Later

- **Two Abouts in the blue bar, for Stijn to decide** (2 December 2026): the hub's own page "About" (/about/, who makes the tools and why) now sits beside the suite's About pill, which opens the window. Rename the page's link, or leave it.
- The calendar code takes a year, so a 2027 calendar is a new schedule and nothing else. (After the reveal the home page becomes a regular collection: see "The calendar's look".)
- A feed (RSS) of the changelog.
- The changelog filled by each tool's own releases, read at build time, in place of a file kept by hand.

## 24 December 2026: marks for Map and Newsroom (0.5.5)

Stijn asked for two pictures on the "Already live" cards, saw the candidates first and chose.

- **Map** shows Eurth's globe on its stand, from Stijn's own drawing: the four shapes as they are, the frame drawn in to the globe.
- **Newsroom** shows the newspaper emoji with a small white yurt in its picture, which is now Eurth blue. The newspaper is Twemoji's (CC BY 4.0): the original is in `src/art/originals/`, the credit in `src/art/CREDITS.md` and in the home page's footer. The footer names Twemoji and links to it from 25 December, when pages may link to GitHub. An emoji as a site's mark is another exception to the handbook's "no emoji in the interface", as asked.
- **Where they live.** `src/art/marks/`, made by `npm run art`, and not `src/data/marks/`: Map serves the plain yurt as its favicon, and the nightly fetch removes the mark of a tool that does. A mark the hub drew stands in only while a site has none of its own (`withStandIns()` in `src/hub/marks.ts`), and the tests allow one only for a site that was live before the calendar, never for a tool behind a door.
- **Checked:** the tests, a build for today read in both themes, and the live site after the push.

## 10 December 2026: each midnight starts the next (0.5.4)

- **Door 1 opened three minutes late.** GitHub started none of the 24 Advent slots of 9 December, so no run held the door. Stijn asked at 00:01 ("Is the automated release working? Door 1 should have opened by now."); Nightly, started by hand, opened it at 00:03. The net of 5 December had a hole: the doorkeeper only picked the hub's door up in the last twelve hours before midnight, and GitHub starts this organisation's scheduled runs five to twenty-three hours late, so a slot that arrived after midnight was turned away as too early for the next one. On the 8th one slot happened to arrive at 22:19 UTC; on the 9th none did.
- **The fix is in the suite:** [eurth-org/eurth-style#15](https://github.com/eurth-org/eurth-style/pull/15), released as @eurth/style 1.17.0 that same night. The run that opens one door first starts the run that holds the next, up to the calendar's last door, so after the first night no door waits for GitHub's scheduler; and the hub's door is held from a day before, so a run that comes after midnight holds the next one.
- **Here:** `advent.yml` passes `last: '2026-12-25T00:00:00+01:00'`. The schedule (every half hour from 11:07 to 22:37 UTC) stays as the net under the chain, and Nightly under both.
- **Door 2's holder was started by hand** at 00:06 on 10 December ([run 48427087248](https://github.com/eurth-org/eurth-tools/actions/runs/48427087248)), with the workflow's own hand-over input, before the fix existed. Its later runs read the new doorkeeper, so it is the first link of the chain.

## 9 December 2026: nothing moves while the page arrives (0.5.2, 0.5.3)

- **Lighthouse in CI sometimes measured a layout shift of 0.4 to 0.7** on the advent and home pages, and stopped the deploy (0.4.0 on 28 November, 0.5.1 on 9 December; a re-run passed). It never showed on a Mac. Caught on GitHub's machines with a throwaway branch that ran Lighthouse there and printed what moved: on Linux, where a scrollbar takes room, the page starts shorter than the window while it is still arriving, and the scrollbar that appears a moment later pushes everything 7 pixels to the left. In that same frame the calendar had grown, and a snowflake fixed to the foot of its strip had been moved hundreds of pixels by the layout. Lighthouse multiplies how much of the screen moved by how far the furthest thing moved, so a tiny nudge of the whole page times one flake's long jump made a large score. The fix of 0.4.1 (the heading's pictures) was not the cause.
- **The fix:** a snowflake is fixed to the head of its strip, so only the strip's transform moves it and the layout never does.
- **Tried and taken out again (0.5.3):** keeping a scrollbar's room from the first paint (`scrollbar-gutter: stable`) stops the nudge itself, but the shell's scroll line then ends 15 pixels short of the window on Linux and the suite's smoke test fails on it. That test passes on a Mac, so it only showed in CI. 0.5.2 never deployed.
- **For Foundations:** every tool's page is nudged 7 pixels by the arriving scrollbar on Windows and Linux (Lighthouse shows 0.0026 for it on each of the hub's pages). On its own that is harmless, but any tool that also moves something far by layout in that frame will fail CI the way the hub did. `scrollbar-gutter: stable` in @eurth/style would end it, together with a scroll line and a smoke test that allow for the gutter.

## 9 December 2026: one About in the bar (0.5.1)

- **Two pills said "About".** Since @eurth/style 1.15.0 every tool has the suite's About pill, which opens the About window; the hub's own page at /about/ was also called "About", so the bar showed the word twice, side by side. The page is now **"Who and why"** in the bar (and its heading "Who makes the tools, and why"); its address is unchanged. Stijn spotted it.
- **Every page in the bar has its icon,** as the handbook asks: a toolbox for All tools (it had the makers' pencil), a calendar for Advent, a clock for Changelog and people for Who and why. On a phone the pages you're not on now show as icons, and the bar takes two rows where it took three.

## 5 December 2026: Seal is live

- **Seal opened today** (seal.eurth.org), with no door, on Stijn's word; `tools.json` in `@eurth/style` 1.15.3 says so. Its `seal` line is last in `src/data/sections.json`, as in the profile; its mark is in `src/data/marks/`; its first release is in the changelog. The tests now count five tools live without a door, not four, and the frozen Calderwyn shows Seal as still to do.

## 2 December 2026: About, in the hub's own words

@eurth/style 1.15 gives every page an About window: the About pill in the blue bar, the "?" button on the name's line and the ? key open it. The window is the package's; the hub says what it is.

- **What the hub is, in two paragraphs** (`about` in `eurth.config.mjs`): the list of live tools, the changelog and the profile file in the first, the advent calendar in the second. Until now the search description stood in. It names no tool, like every other word on the site.
- **No shortcuts of its own,** so the window lists only the suite's two (? and Esc).
- **The "yurt" easter egg keeps quiet once single-key shortcuts are switched off** in About (`shortcutsOn()`), because its letters are keys pressed on their own. It isn't listed in the window: a listed easter egg is no easter egg.
- **@eurth/style 1.13.0 to 1.15.1,** as the nightly run would have brought it. Its `tools.json` now holds a tool that launches after advent, without a door. The hub already kept it out of every build until its day; tests in three files counted "fifteen secrets" and "nineteen live tools", and now count the doors alone and take the live tools from the list.

## 29 November 2026: simpler doors (0.5.0)

Stijn's three changes to a door.

- **The number is on the door,** top-centred, on a small white plate like a house number. On a shut door it is fixed to the leaf and rattles with it; in an open doorway it hangs above the tool's logo.
- **The small date at the right is gone.**
- **The line under a locked door is centred and names the weekday:** "Opens Thu, 10 Dec". So is everything else under a door. On a narrow phone the line breaks after "Opens", never inside the day. The note when a locked door is tried says the weekday too.

## 29 November 2026: a mark of its own (0.4.0)

- **The hub has its own logo: a blue toolbox with the white Eurth yurt on its side.** Stijn's idea, chosen from six versions as the plainest: "Tools = toolbox. Instant recognition." A handle, a lid and a box in two blues; the yurt is the suite's own, placed as it is, and large enough to reach up to the lid. A white edge runs round the box, unseen on white and what makes the box out on Night.
- **Where it shows:** in the header in place of the yurt, as the favicon, on the home-screen icons and on the sharing image (which still shows the fifteen numbered doors). All made from one file, `src/art/mark.svg`: `npm run art`, then `npm run images`.
- **The handbook says** the plain yurt belongs to Eurth itself and to pages that are no tool's, the hub among them; this is Stijn's change to that, for the hub. The header's seasonal yurt no longer shows here: the shell leaves a tool's own mark alone.

- **Fixed with it (0.4.1):** the tree, candle and bell beside the calendar's heading had no size of their own, so on a slow machine the heading re-wrapped when they loaded and the whole calendar moved down (Lighthouse in CI measured a layout shift of 0.33 on /advent/, and stopped the 0.4.0 deploy). Each now carries its width and height.

## 28 November 2026: Christmas from today (0.3.2)

- **The Christmas look is on from 28 November,** not 1 December: Stijn wanted to see it on the site. It still runs to 31 December, by the build's clock (`FESTIVE_FROM` in `src/hub/look.ts`). The header's yurt keeps to December itself: that is the suite's own, by the visitor's clock.

## 28 November 2026: the pointer is the key (0.3.1)

- **Over a door the mouse pointer turns into the emoji itself,** as Stijn asked: the golden key 🔑 over a door that opens, the lock 🔒 over one that doesn't. Each is a 32-pixel picture of the emoji in the device's own emoji font, with its middle as the point; a browser that can't use it keeps the usual hand.
- **The badge on the door stays for where there is no pointer:** when a door is reached by keyboard, or a locked one is tried on a touch screen. Pointing with a mouse no longer shows it, so there is never a second lock beside the pointer.
- **Checked** in the in-app browser (Chromium): both pictures load and draw inside their 32 pixels, the key in gold. Not seen in Safari or Firefox; a screenshot can't show a pointer, so a look by hand is worth it.

## 28 November 2026: a red December (0.3.0)

More Christmas, as Stijn asked: a red theme for the reveal, with snow, Christmas trees and an advent feeling. All of it is on for builds made in December 2026 and gone again on 1 January.

- **The hub turns red.** The bars at the head and foot of every page, the main buttons, the scroll line, links and the focus ring are Christmas red through December, on all five pages. A page built in December carries one mark in its head (`src/components/Season.astro`), and `src/styles/december.css` re-points five tokens wherever that mark is: decided by the build's clock, there from the first paint, and nothing to switch off afterwards.
- **The calendar is a Christmas card:** a deep red ground with white words, the same in both themes. White snow falls behind the doors, from head to foot however tall the calendar stands (thirty flakes; they hang still for reduced motion, and never pass behind words).
- **A string of lights** along the card's head, in gold, white and green.
- **Christmas trees in the snow** along its foot: Lorc's pine with snow on its boughs, baubles and Delapouite's star on top, in four sizes, with presents under them and a snowman. A tree, a candle and a bell stand by the heading.
- **Today's door** has a gold ring on the red, and "Open today" is the red word on white. Through an open door the room is lit: white, with the tool's logo and name.
- **Still only tokens.** The red theme sets tokens to other tokens and writes no colour of its own; the card takes the light theme's `danger-text` as its ground by being a frame in that theme. `tests/december.test.ts` holds every pair to the handbook's contrast in both themes (white on the card 8.2:1, the bars' 19px labels 6.1:1) and checks that neither stylesheet writes a colour. Colours that must be told apart on the red differ in lightness: the trees are a light green, 3:1 against the ground.
- **New pictures, all real art:** Delapouite's star and present and Lorc's snowman and candle join the set (game-icons.net, CC BY 3.0, from Wikimedia Commons). The footer's credit names both artists; `src/art/CREDITS.md` has the table.
- **Checked on builds for December:** the dated builds of the no-hints test now also hold the red card on both calendar pages and the mark on every page, and none in January; axe (both themes), the smoke test and Lighthouse were run on a build for 13 December, and the whole test suite as the nightly run would run it on the 10th, 13th and 25th.
- **Two things that would have stopped a midnight deploy, found on the way and fixed:**
  - `tests/copy.test.ts` read the site's llms.txt at the build's moment and then checked it against every day from the 9th. The nightly run sets the build's moment before it tests, so from the evening of 9 December the check for the 9th would have failed and door 1 would not have opened. The test now asks for each day's own llms.txt.
  - A tool's repository now carries the plain yurt minified, and the hub took it for that tool's own logo because the file is spelled differently. Had a second tool done the same, the day the first opened the no-hints test would have found the second's "logo" on the page. `tools/plain-mark.mjs` now compares drawings by their corners, not their spelling, and treats a drawing that two tools share as the plain yurt (`tests/plain-mark.test.ts`). 423 tests.

## 28 November 2026: doors, logos and December (0.2.0)

Three things Stijn asked for, live before door 1.

- **Doors that are doors.** Each door of the calendar is a little wooden door in a stone arch: planks, iron bands, hinges and a ring to pull. A locked door wears a padlock, and trying it makes it rattle and say when it opens; it shows nothing. An open door stands open on its hinges. Pointing at a door, or reaching it by keyboard, shows a lock or a golden key. Today's door swings open the first time it is on screen in a visit; nothing moves for reduced motion. The words are all still there: "Opens 14 Dec", "Open", "Open today" and a ring.
- **The pictures are real art:** Lorc's wooden door, padlock, snowflakes, pine and bell from game-icons.net (CC BY 3.0), fetched from Wikimedia Commons, coloured and put together by `tools/make-art.mjs`. The originals and a table of who made what are in `src/art/`; the footer credits them on every page that shows the doors.
- **The tool's own logo behind an open door,** with its name underneath, and the whole door one link to the tool. "Already live" shows the logos too. A tool that hasn't drawn a logo yet shows the plain yurt.
- **Where the logos come from:** each build fetches every tool's `favicon.svg` from its repository (the tool's site doesn't exist yet on the evening the hub is built for its door) into `src/data/marks/`, and a page gets only the marks of tools that have launched at the build's moment, as `data:` addresses in an `<img>`.
- **No hints, for pictures too.** The scanner now knows each locked tool's logo by the shapes no permitted drawing shares, and looks for them in every file of every build, also inside `data:` addresses. New in the no-hints test: every build holds exactly one mark per open door and live tool. 399 tests.
- **A Christmas look for December:** snow on every arch and step, snow falling behind the doors (never behind words, and lying still for reduced motion), a pine and a bell by the heading. On from 1 to 31 December 2026 by the build's clock. Only tokens in the page's own styles; the pictures carry their colours.
- **After the reveal:** from 1 January 2027 the home page is a plain collection of every tool with its logo, and the calendar keeps its own page, "Advent 2026". A build for that day is part of the no-hints test.

## 16 November 2026: a second address

- **worldbuilding.eurth.org** redirects to the hub, path for path, with a 301. It is a second Worker of static assets only (`redirect/`): one `_redirects` rule and no script, so it costs no Worker requests and needs no rule in the Cloudflare dashboard. Deployed by hand; it never changes.
- **Search Console:** the hub's sitemap is submitted under the eurth.org domain property.

## 15 November 2026: the site (0.1.0), live the same day

Built from the @eurth/style 1.0.0 starter and live at tools.eurth.org since 15 November 2026, three weeks ahead of the 9 December first planned (see "Where to pick up"). The hub's launch date moved with it, in @eurth/style 1.2.1 and in `LAUNCH_AT`.

- **Home:** "Free worldbuilding tools" and one paragraph; the advent calendar; "Already live"; "Your nation"; one Join Eurth call to action. Real HTML from the build, so it reads with JavaScript off; only reading a profile file needs script, and says so.
- **The calendar:** fifteen doors in a list, five across (three on a tablet, two on a phone). Locked: its number, a lock and "Opens 14 Dec". Open: its number and date, "Open", and the tool's name, pitch and address as one link. Today's door: a ring and the words "Open today". After the 24th the heading becomes "Advent 2026".
- **/advent/** (the calendar on its own, with how it works), **/changelog/** (24 releases of the four live tools, newest first), **/about/** (who makes the tools and why they are free) and a 404 page.
- **Your nation:** pick or drop a profile file; the page lists each section whose tool is live as filled or not yet, with its summary and a link to its tool, and counts the rest without naming them. "Copy description" and "Forget this file". Read on the device, never stored. "Open the card" appears once that door has opened.
- **The no-hints test** (`tests/no-hints.test.ts`): builds the site for every day from 9 to 25 December 2026 and searches every file of all seventeen builds, pictures and paths included, for the name, address or pitch of any tool whose door is closed that day. Also: exactly the doors that are due are open; the sharing image is the same picture on every day; no page links to GitHub before the 25th. The build in `dist/` is searched the same way before every deploy. No exceptions were needed. The scanner also sees through invisible breaks (`<wbr>`, soft hyphens, zero-width spaces), so a name can't hide by being split.
- **Workflows,** all thin callers of @eurth/style's: CI; Advent (22:30 UTC on 8 to 24 December: build for the coming midnight, test, wait, deploy at 00:00 Brussels time); Nightly (23:10 UTC: the safety net, and how a new @eurth/style release arrives).
- **Signature touch and easter egg:** today's door swings open on its hinge, once, the first time it is on screen in a visit; typing "yurt" anywhere pitches a little yurt with sparkles and a toast. Nothing moves for reduced motion.
- **Sharing image:** the yurt, "Free worldbuilding tools" and fifteen numbered doors, all closed. Drawn from numbers alone, so it can't give a door away.
- **Static files only:** no Worker script, so a visit costs no Worker requests. Pages are served with Cloudflare's default for static assets (`max-age=0, must-revalidate`), so a new day's build shows on the next visit; hashed files are cached for a year; the service worker fetches pages from the network first.
- **Structured data:** Organization and WebSite on every page, an ItemList of the live tools on the home page, breadcrumbs on the others.
- **One source for the schedule:** the tests and the site read `tools.json` from @eurth/style; the snapshot in `tests/fixtures/` is gone.

## 14 November 2026: groundwork

Not a release: nothing was deployed, and there was no site yet. The logic, the data and the words, as plain TypeScript with 240 tests.

- **Doors** (`src/hub/doors.ts`): the calendar at the build's moment. A locked door is its number and date and nothing else; the type has no field for a name. Open doors, today's door, and the three seasons: before, during, and after ("Advent 2026").
- **Brussels time** (`brussels.ts`) and **the nightly clock** (`clock.ts`): days and midnights in Europe/Brussels on any machine; the plan for a run that starts now (build for midnight and wait, or build for now and deploy at once); the seventeen midnights from 9 to 25 December.
- **The no-hints scanner** (`spoilers.ts`): finds a locked tool's address, pitch or name in any text, through HTML entities, JSON escapes and URL encoding, and in file paths. Names match as whole words with their capital, because several doors hide everyday words. Findings never repeat the secret. A short list of reviewed exceptions is possible; none is needed yet.
- **Already live** (`live.ts`), **the changelog** (`changelog.ts`) and **Your nation** (`sections.ts` at build time, `nation.ts` in the browser), each giving the page only what is live.
- **Everything a build may show, in one call** (`index.ts`, `hubAt()`), and a rehearsal of the no-hints test on it for every day from 9 to 25 December.
- **The delights as decisions** (`delight.ts`): the "yurt" key sequence and when the door swings.
- **Data:** `src/data/changelog.json` with 24 releases of Map, Newsroom, Governmint and Flagwright, from their own roadmaps; `src/data/sections.json` mapping the profile's sixteen sections to their tools.
- **Words** (`src/content/copy.ts`): every heading, paragraph, label, title and description for the four pages, the 404 and `llms.txt`, checked by the scanner for every day.
- **CI:** type check and tests on every push.

Two changes from the mock-up, both for the no-hints rule: the home page's first paragraph no longer lists "coats of arms" (it is behind door 1), and "Your nation" counts sections for closed doors instead of naming them.

## Not planned

- **Hiding doors with the visitor's clock,** or with CSS, or with script. What a build doesn't contain can't be found in it.
- **A Worker script.** The hub is static files, so visits cost no Worker requests and it can't run up a bill.
- **Browser storage, cookies, analytics or accounts.** The profile file is read on the device and forgotten when the page closes.
- **Hints.** No silhouettes, blurred names, countdown teasers or "coming soon" lists. A locked door is a number and a date.
- **A private repository.** The code is public on trust; the site is what stays secret. Please don't spoil the doors.
- **Uploading or keeping profiles.** There is nowhere to send one.
