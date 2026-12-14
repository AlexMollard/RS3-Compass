# Skill training plans audit

Checked 2026-12-15 against the RuneScape Wiki's training guides (`<Skill>_training`, `Pay-to-play_…`, `Free-to-play_…`, and the Ironman guides). Five read-only audits covered every skill except Slayer, Necromancy and Runecrafting, which have their own guides. I spot-checked the main claims on the Wiki. Some Wiki training pages are over 100k characters, and their tails were not read.

Max levels and F2P caps are all correct, including Defence and Constitution at 99. The problems are the stage ranges and the methods.

## Ranking

| Skill | Verdict | Main problems |
|---|---|---|
| Agility | Wrong | Burthorpe runs 1-35 and Wilderness 52-77. Missing: Gnome Stronghold, Werewolf Skullball, Penguin (30), Ape Atoll (48), Bandos/Werewolf (60), Het's Oasis (65), Anachronia (70, 85), Spirit moths (80). "Prifddinas course" should be the Hefin course, and it is only for 77-80. |
| Construction | Wrong | Still the pre-2023 furniture ladder. Missing: New Foundations, the Fort Forinthry buildings (41-109), the potion cauldron (80-89) and Construction Contracts (from 40). Oak chairs and mahogany tables are not the Wiki's methods. |
| Fletching | Wrong | Uses shortbows only, though longbows give more XP. Missing: yew/magic/elder/eternal longbows, broad arrows (52), darts, bolts, Fenmoor Totems, Dream of Iaia, golden bamboo. |
| Farming | Badly under-done | Has tree and herb runs only. Missing: Het's Oasis bushes (30-86, the Wiki's main method), manure mounds, seedicide, fruit trees, calquat, spirit/elder/crystal trees, rumberry and mushrooms, and supreme growth crops (107+). Dinosaur farm pen requirements are wrong. |
| Hunter | Badly under-done | Missing: whirligigs (the 30-110 spine), cerulean twitches, red/black salamanders, skillchompas, jackalopes, charm sprites, grenwalls, butterflies, charming moths, decaying guards, giant chinchompas. Chinchompas appear twice. |
| Herblore | Wrong in several stages | Uses antipoison for 13-38; the Wiki uses strength then energy potions. Missing: super attack/strength, super ranging, Saradomin brew, the other extreme potions, bombs (99-107), powerburst of feats. Elder overload is repeated. |
| Crafting | Badly under-done | Missing: dragonhide armour, battlestaves, dragonstone, gold jewellery (the F2P ladder), decorated urns (76-101) and exquisite urns (102-110). |
| Thieving | Badly under-done 62+ | Safecracking runs 62-100 and wrongly needs a quest. Missing: Asgarnia/Kandarin/hidden safes, and the Vault of Hereditas (95-108) and Asuran Arsenal (108-120) heists. Vyrewatch tithers at 100-120 are wrong. H.A.M. and Knight of Ardougne are missing. |
| Woodcutting | Badly under-done | A plain log ladder. Missing: teak, petrified roots/bark/wood, choking ivy, acadia with Crystallise, crystal trees, golden bamboo. |
| Firemaking | Wrong in places | Magic logs are flagged members but are F2P. Missing: teak, acadia, mahogany, eucalyptus, elder, curly roots, Vyrelords. |
| Invention | Badly under-done | Missing: Ancient Invention (86-120, the Wiki's route), the mechanised siphon (77), Shattered Worlds and the Ironman route. The 27-60 stage should be siphoning, not disassembly. |
| Archaeology | Wrong in places | Moonrise (52) and Senntisten (60) are missing. Dragonkin coffins (99-100) and the Praetorium (107-108, 114-115, 118-119) are stretched over 4-7 levels each. Orthen needs the Professor qualification. "Everlight needs Morytania" is unsupported. The Daemonheim dig site is missing. |
| Prayer | Badly under-done (members) | Missing: Chaos altar / gilded altar / Fort chapel, Ghosts Ahoy, Vyrelords with Sunspear, cleansing crystals, cremation and incense (F2P). Dragon bones say "bury". |
| Summoning | Wrong 41-64, 79+ | Uses bull ants where the Wiki has Macaw/Pyrelord/leech/terrorbird/jelly, and moss titan where it has granite lobster/rune minotaur/unicorn. Pack yak (96-99) is missing. |
| Fishing | Badly under-done (members) | Missing: Wendlewick fish farm (45-99), ghostly sole, Menaphos Port, Croesus Front, Fishing Frenzy, wobbegongs. |
| Divination | Minor, under-done | Missing: Elder (75) and Radiant (85) wisps, Hall of Memories (70), Colossi Divination (77+), Senntisten crystals. Wisp locations are generic. |
| Cooking | Minor | Missing: salmon and tuna, the members fish (desert sole, ghostly sole, beltfish), and everything above shark (rocktail, blubber jellyfish, sailfish, giant crayfish). |
| Dungeoneering | Minor | Floors are right. It still says to prestige (removed). Missing: complexity, dungeon size and death penalty advice. |
| Mining | Minor | Missing: corrupted ore (89-97), Alaea crablets (97+), Shooting Stars (F2P 50+). |
| Smithing | Minor | The Knight's Sword (1-29) is missing as a method. Burial should start at 40. |
| Combat (6) | Under-done 70+ | All six share one 50-80 route repeated to the cap. Missing: Sanguine bogolins (70+), Ravenous ghouls and Vyrelords (80+), abyssal beasts (99+), Big Top Bonanza (Magic 1-20), Defence/Constitution quest XP. The Magic guide doesn't list ogres or gargoyles. |

## Ironman

Every skill's Ironman guide differs from the regular-account ladder. The data model filters methods by members and F2P only, so an Ironman-only method can't be marked yet.

## Per-skill detail

The five audit reports, with file:line references, Wiki URLs and proposed stage lists, are in the session transcript of 2026-12-15. The proposed lists:

- **Agility** — 1-5 Gnome Stronghold (F2P) · 5-25 Gnome Stronghold · 25-30 Werewolf Skullball (Creature of Fenkenstrain) · 30-35 Penguin (partial Cold War) · 35-48 Barbarian (Bar Crawl) · 48-52 Ape Atoll (partial Monkey Madness) · 52-60 Wilderness · 60-65 Bandos's Throne Room or Werewolf course · 65-70 Het's Oasis · 70-77 Anachronia north · 77-80 Hefin (Plague's End) · 80-85 Spirit moths (85 Hunter) · 85-99 Anachronia island-wide.
- **Thieving** — men 1-10 · farmer 10 · H.A.M. 15 · warrior woman 25 · master farmer 38 · guard 40 / druid 42 · brigand 45 / marketeer 46 · trainee archaeologist 50 · bandits 53 · Knight of Ardougne 55-62 · safes: Misthalin 62-76, Asgarnia 76-83, Kandarin 83-90, hidden 90-95 · Vault of Hereditas 95-108 (Breaking the Seal) · Asuran Arsenal 108-120.
- **Construction** — tutorial and furniture to 20 (F2P) · wooden long tables 20-33 · oak larders 33-41 · New Foundations then Fort buildings: Guardhouse T1 41-49, Ranger's Workroom T1 50-55, teak tables 56-59, Grove T3 60-69, Command Centre T2 70-74, Workshop T3 75-79, potion cauldron 80-89, Chapel T3 90-94, Guardhouse T3 95-104, Eternal reinforcement T3 105-109, eternal tables 110-120 · Contracts from 40 as the alternative.
- **Dungeoneering** — keep the floors; drop prestige; add complexity, size and death advice.
- **Divination** — wisp tiers including Elder 75 and Radiant 85 · Hall of Memories 70 · Colossi 77+ (quest requirement to verify) · Senntisten crystals 65.
- **Invention** — tutorial 1-4 · augmented gear to item level 5, 4-27 · siphon at item level 9/12, 27-85 (mechanised siphon at 77) · Ancient Invention 85/86-120.
- **Archaeology** — Kharid-et hotspots 5-24 · Infernal Source 24-36 · altar 36-42 · Everlight 42-52 · Moonrise 52-60 · Senntisten 60-70 · Stormguard 70-76 · Warforge 76-90 · Orthen 90-99 · the per-level hotspot mix 99-120, with Praetorium at 107-108, 114-115 and 118-119.
- **Cooking**, **Woodcutting**, **Fletching**, **Firemaking**, **Crafting**, **Herblore**, **Farming**, **Hunter**, **Prayer**, **Summoning**, **Fishing**, **Magic**: see the transcript's lists. The ranking above names every missing method.

## Not verified

- The Colossi Divination quest requirement.
- Whether Everlight has any access gate.
- Whether maples are F2P on main worlds (the Wiki's pages disagree).
- Whether F2P Dungeoneering reaches 120.
- The current Dungeoneering reset mechanic.
- Harp and flask requirements.
- Map pins and image names for any method.
