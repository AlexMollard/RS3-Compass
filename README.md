<div align="center">
  <img src="static/compass.svg" alt="" width="80">

# RS3 Compass

**Keep up with your RuneScape 3 group: who levelled, who's ahead, and what you can do together.**

[Open the app](https://rs3-compass.alexmollard.workers.dev/) · [Compare players](https://rs3-compass.alexmollard.workers.dev/compare) · [Group Ironman](https://rs3-compass.alexmollard.workers.dev/groups) · [Activity](https://rs3-compass.alexmollard.workers.dev/activity)

</div>

![The Knight's Sword workspace, showing level checks, linked supplies and its quest-start map](docs/images/quest-preparation.webp)

_Quest preparation with fictional sample-player data. Game artwork and maps: Jagex / RuneScape Wiki._

## Who it's for

Compass is built for **a Group Ironman team, or a few friends, who play RS3 together** and want one place to see how everyone is doing. Add your players once. From then on, opening Compass tells you what changed since you last looked, who leads where, and what the group can take on next.

It uses only public Jagex data, with no sign-in, and keeps everything you save in your own browser.

## What it does

### Keep up with the group

- **Since you last looked:** on your first visit of a session, a recap shows each player's level-ups, XP, quests, boss kills and drops since your last visit.
- **[Activity](https://rs3-compass.alexmollard.workers.dev/activity):** see what everyone did, in four views:
  - a summary of the chosen period;
  - a calendar;
  - progress, meaning XP gained over time and who is on pace to overtake whom;
  - the full Adventurer's Log feed, filterable by player and event type.
- **Share image:** copy a themed summary card of a comparison or an activity period to paste into your group chat.

### Compare players

- **[Compare](https://rs3-compass.alexmollard.workers.dev/compare):** put two or three players side by side.
  - **Head to head:** rank, total level, quest points and total XP.
  - **Titles:** each player earns up to two titles that nobody else holds, such as *Best overall*, *Master gatherer* or *Quest juggler*.
  - **Skills table:** leads are decided by XP, with the widest gaps easy to find.
  - **Quests:** who can do what next, and who is behind on what.
- A slim pinned strip keeps each player's name above their column as you scroll.

### Plan as a Group Ironman team

- **[Group Ironman](https://rs3-compass.alexmollard.workers.dev/groups):** load an official group roster by name, or use two or more of your saved players and tick who is playing. When two or more players are saved, the home page shows the top picks for tonight.
  - **Skills:** a shared skill grid for the whole group.
  - **Tonight:** quests to pick up, quests and bosses everyone is ready for (a rough level check), the closest thing each person is holding up, and near misses showing who is short.
  - **Goal:** pick one big quest and see the levels and earlier quests each person is missing, what to do next together, and who can make the next quest's supplies. **Copy plan** gives a short summary for chat.
  - **Who can make it:** for crafted products, which member has the levels to make each one.
  - **Sharing:** **Copy link** in the Goal tab sends the player names and the goal, never progress. Whoever opens it is asked before any of those players are saved.
- **[Group quests](https://rs3-compass.alexmollard.workers.dev/group-quests):** the group's quest plan. It shows which quests wait on everyone, who is holding each one up, and the solo quests worth doing early.

### Plan your own account

- **Your route:** the home screen shows your next quest on a progression route, with level checks, a packing list, the danger and where to start.
- **[Quests](https://rs3-compass.alexmollard.workers.dev/quests):** prepare for any quest. Covers all 56 F2P quests and 9 miniquests or sagas, plus about 300 Members quests imported from the RuneScape Wiki in its progression-guide order.
- **[Skills](https://rs3-compass.alexmollard.workers.dev/skills):** training plans for all 29 skills, with methods, equipment and locations by level.
- **[Ironman money](https://rs3-compass.alexmollard.workers.dev/money):** ways to earn coins without the Grand Exchange, checked against your levels, with hourly estimates.
- **[Bossing](https://rs3-compass.alexmollard.workers.dev/bossing):** a boss ladder, every boss, and your collection log.

Switch between **F2P and Members** planning per player. The toggle doesn't change the account's real membership.

Compass helps you get ready for an activity. It does **not** replace quest walkthroughs, the in-game journal or the [RuneScape Wiki](https://runescape.wiki/), and it links to the Wiki throughout.

### Works on your phone

- The bottom navigation opens a section sheet when you tap the tab you're on.
- Every page is laid out for a narrow screen.
- Pick from five colour themes: Slate, Ember, Moss, Rune and Dragon.

## Where the data comes from

All lookups use the official [RuneScape Platform APIs](https://developer.runescape.com/platform/), with no Jagex login or API key:

- **Hiscores:** levels, XP, ranks and activity scores.
- **Quest progress:** completed and started quests, and quest points.
- **Adventurer's Log:** up to 20 recent events per player. A player only has events if they're an active member and have turned on the RuneMetrics Event Log in game (Settings → Gameplay → Chat & Social).
- **Group Hiscores:** the roster of a public Group Ironman group.

Missing data stays **unknown, never zero**. A failed refresh keeps the last good snapshot. Lookups are cached for 10 minutes on the server, and Jagex caches too, so a fresh level-up can take a while to appear. Public data never shows a bank, inventory or owned equipment.

## Your data stays in your browser

- **Saved in this browser only:** saved players, notes, packing lists, planning settings and recap history. None of it is synced to the cloud.
- **Backups:** use **Export progress** and **Import progress** in the About dialog. **Restore previous progress** undoes the last import. A different browser or device starts empty.
- **Cookie:** one functional cookie remembers which player you last selected.
- **Wiki requests:** artwork, map tiles and activity references load straight from the RuneScape Wiki.

Compass has no accounts, shared storage, task claiming or view into private inventories. It's a dashboard over public data, not a collaborative board.

## Run locally

**Stack:** SvelteKit 3 · Svelte 5 · TypeScript · Tailwind CSS 4 · Leaflet · Cloudflare Workers with the Cloudflare adapter. Requires **Node 22.12+ or 24 LTS**.

```sh
npm ci
npm run dev
```

Before pushing, run the type check, the tests and the production build:

```sh
npm run check
npm test
npm run build
```

To refresh everything imported from the Wiki (quests, bosses, equipment, Necromancy and Slayer), run `npm run import:wiki`. It reruns each importer in dependency order, rewrites the `src/*Imported.ts` files and prints which ones changed. It never overrides the hand-written data, such as the quests in `src/quests*.ts`. Review the diff and run the tests before committing.

The app runs at two addresses. Every page is prerendered; only the `/api/*` lookups run on the server.

- **Cloudflare Workers**, [rs3-compass.alexmollard.workers.dev](https://rs3-compass.alexmollard.workers.dev/): deployed by hand. Run `npm run deploy` after `npx wrangler login`. Pages can take a minute or so to update.
- **Deno Deploy**, [rs3-compass.mollard.deno.net](https://rs3-compass.mollard.deno.net/): every push to `main` deploys it, using `npm run build:deno`. Deno Deploy shuts down in April 2027.

After a deploy, run `npm run smoke` by hand to check pages, headers, compression and a player lookup on both.

Saved progress belongs to one address. To copy it to the other, use **Export progress** and **Import progress** in the About dialog.

## Credits

Initial research drew on the [Ironbound guide](https://ironbound-rs3-alex.alexmollard93.chatgpt.site/guide/). Game artwork and map tiles come from the [RuneScape Wiki](https://runescape.wiki/) and belong to Jagex. Imported quest text is adapted from the RuneScape Wiki under [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/). Interface icons use [Lucide](https://lucide.dev/) (ISC).

RS3 Compass is an unofficial fan project, not affiliated with or endorsed by Jagex.
