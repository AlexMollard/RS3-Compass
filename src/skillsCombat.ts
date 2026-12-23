import type { ItemReference, SkillRecord, TrainingOption } from "./data.ts";
import type { LocationRecord } from "./locations.ts";
import { PRAYER } from "./skills/prayer.ts";
import { SUMMONING_SKILL } from "./skills/summoning.ts";

// Locations and images: https://runescape.wiki/w/Burthorpe_Troll_Cave
// https://runescape.wiki/w/Lumbridge_Catacombs https://runescape.wiki/w/City_of_Um
// https://runescape.wiki/w/Pikkupstix%27s_Summoning_Shop
export const COMBAT_LOCATIONS: Record<string, LocationRecord> = {
  "Burthorpe Troll Cave": {
    name: "Burthorpe Troll Cave",
    wiki: "Burthorpe_Troll_Cave",
    image: "Burthorpe_Troll_Cave.png",
    members: false,
    summary: "Low-level trolls north of Burthorpe; combat tutors stand inside.",
    access:
      "Bring food and leave if overwhelmed; different troll types use different styles.",
  },
  "Lumbridge Catacombs": {
    name: "Lumbridge Catacombs",
    wiki: "Lumbridge_Catacombs",
    image: "Lumbridge_Catacombs.png",
    members: false,
    summary: "Low-level undead and experiments beneath Lumbridge cemetery.",
    access: "Complete The Blood Pact to reach the lower catacombs.",
  },
  "City of Um": {
    name: "City of Um",
    wiki: "City_of_Um",
    image: "City_of_Um.png",
    members: false,
    summary: "The ritual site and Well of Souls are in the underworld city.",
    access:
      "Enter the portal north of Draynor lodestone and complete Necromancy! to train the skill.",
  },
  "Pikkupstix's Summoning Shop": {
    name: "Pikkupstix's Summoning Shop",
    wiki: "Pikkupstix's_Summoning_Shop",
    image: "Pikkupstix's_Summoning_Shop_exterior.png",
    members: false,
    summary:
      "Pikkupstix sells supplies at the Taverley shop; an obelisk is inside.",
    access:
      "Wolf Whistle introduces Summoning but is not required to train it.",
  },
  "Stronghold of Player Safety": {
    name: "Stronghold of Player Safety",
    wiki: "Stronghold_of_Player_Safety",
    image: "Cockroach_soldier.png",
    members: false,
    summary: "Dungeon containing cockroach soldiers and their carapace drops.",
    access:
      "Enter the stronghold south of Edgeville; soldiers are dangerous to unprepared players.",
  },
  "Edgeville Dungeon hill giants": {
    name: "Edgeville Dungeon hill giants",
    wiki: "Edgeville_Dungeon",
    image: "Hill_Giant_(1).png",
    members: false,
    summary: "Hill giants drop big bones in the dungeon beneath Edgeville.",
    access:
      "Enter from Edgeville, or use a brass key for the locked shed entrance.",
  },
  "Asgarnian Ice Dungeon": {
    name: "Asgarnian Ice Dungeon",
    wiki: "Asgarnian_Ice_Dungeon",
    image: "Ice_giant.png",
    members: false,
    summary: "A southern Asgarnian dungeon with ice giants and ice warriors.",
    access:
      "Enter south of Port Sarim; aggressive ice warriors make the giant area dangerous.",
  },
  "Taverley Dungeon blue dragons": {
    name: "Taverley Dungeon blue dragons",
    wiki: "Taverley_Dungeon",
    image: "Blue_dragon.png",
    members: true,
    summary: "Blue dragons provide dragon bones and blue dragonhide.",
    access:
      "Bring dragonfire protection; check dungeon access and shortcuts before travelling.",
  },
  "Wilderness blue dragons": {
    name: "Wilderness blue dragons",
    wiki: "Blue_dragon",
    image: "Blue_dragon.png",
    members: false,
    summary:
      "Blue dragons north of Goblin Village drop dragon bones and blue dragonhide.",
    access: "Bring dragonfire protection and prepare for Wilderness threats.",
  },
  "Anachronia Slayer Master": {
    name: "Anachronia Slayer Master",
    wiki: "Laniakea",
    image: "Laniakea_chathead.png",
    members: true,
    summary: "Laniakea assigns advanced Slayer tasks on Anachronia.",
    access: "Assignments require 120 combat and 90 Slayer.",
  },
  "Vannaka at Edgeville": {
    name: "Vannaka at Edgeville",
    wiki: "Vannaka",
    image: "Vannaka_chathead.png",
    members: false,
    summary: "Slayer master south of Edgeville bank in the ruins.",
    access:
      "Assignments require combat level 30; progression beyond the free Slayer trial requires membership.",
  },
  "Varrock Sewers moss giants": {
    name: "Varrock Sewers moss giants",
    wiki: "Moss_giant",
    image: "Moss_giant_(2).png",
    members: false,
    summary: "Moss giants provide big bones and runes.",
    access: "Travel through Varrock Sewers to the giant area.",
  },
  "Stronghold of Security ankou": {
    name: "Stronghold of Security ankou",
    wiki: "Ankou",
    image: "Ankou.png",
    members: false,
    summary: "Ankou inhabit the fourth floor.",
    access: "Descend through the Stronghold of Security.",
  },
  "Wilderness hellhounds": {
    name: "Wilderness hellhounds",
    wiki: "Hellhound",
    image: "Hellhound.png",
    members: false,
    summary: "Hellhounds inhabit the Wilderness Crater.",
    access: "Prepare for Wilderness threats and aggressive hellhounds.",
  },
  "Slayer Tower abyssal demons": {
    name: "Slayer Tower abyssal demons",
    wiki: "Abyssal_demon",
    image: "Abyssal_demon.png",
    members: true,
    summary: "Abyssal demons require 85 Slayer.",
    access: "Reach the third floor of the Slayer Tower in Morytania.",
  },
  "Slayer Tower gargoyles": {
    name: "Slayer Tower gargoyles",
    wiki: "Gargoyle",
    image: "Gargoyle.png",
    members: true,
    summary: "Gargoyles require 75 Slayer and a finishing tool.",
    access: "Reach the third floor and bring a rock hammer.",
  },
  "Sumona at Pollnivneach": {
    name: "Sumona at Pollnivneach",
    wiki: "Sumona",
    image: "Sumona.png",
    members: true,
    summary: "Slayer master in Pollnivneach.",
    access: "Complete Smoking Kills before requesting assignments.",
  },
  "Kuradal at Ancient Cavern": {
    name: "Kuradal at Ancient Cavern",
    wiki: "Kuradal",
    image: "Kuradal.png",
    members: true,
    summary: "Advanced Slayer master in the Ancient Cavern.",
    access: "Access the Ancient Cavern via Barbarian Training.",
  },
  Ectofuntus: {
    name: "Ectofuntus",
    wiki: "Ectofuntus",
    image: "Ectotemple.png",
    members: true,
    summary:
      "Bone-grinding, slime gathering and offering stations north of Port Phasmatys.",
    access:
      "Enter Morytania through Priest in Peril or by defeating the Paterdomus mausoleum ghoul. Ghosts Ahoy provides an optional ectophial teleport.",
  },
  // Added 2026-11-16 for the refreshed combat routes; each from its Wiki location page's infobox.
  "Stronghold of Security": {
    name: "Stronghold of Security",
    wiki: "Stronghold_of_Security",
    image: "Vault_of_War.png",
    members: false,
    summary:
      "A four-level dungeon under Barbarian Village: Flesh Crawlers on the second level, catablepons on the third.",
    access:
      "The entrance is in the middle of Barbarian Village; its doors ask security questions.",
  },
  Abyss: {
    name: "Abyss",
    wiki: "Abyss",
    image: "The_Abyss.png",
    members: true,
    summary:
      "Aggressive abyssal creatures gather in the south-west and south-east corners.",
    access:
      "Complete Enter the Abyss, then use the Mage of Zamorak in the Wilderness north of Edgeville.",
  },
  "Karamja Volcano": {
    name: "Karamja Volcano",
    wiki: "Karamja_Volcano",
    image: "Karamja_Volcano.png",
    members: false,
    summary: "The dungeon under the volcano holds many lesser demons.",
    access: "Travel to Karamja and climb down into the volcano.",
  },
  "Exiled Kalphite Hive": {
    name: "Exiled Kalphite Hive",
    wiki: "Exiled_Kalphite_Hive",
    image: "Exiled_Kalphite_Hive.png",
    members: true,
    summary:
      "High-level kalphites, including the aggressive marauders, in the Kharidian Desert.",
    access:
      "The Kalphite entrance is south of the Jaldraocht Pyramid and north of Menaphos.",
  },
  "Taverley Dungeon": {
    name: "Taverley Dungeon",
    wiki: "Taverley_Dungeon",
    image: "Inside_Taverley_Dungeon.png",
    members: true,
    summary:
      "A members' dungeon with chaos druids near the entrance and dragons deeper in.",
    access: "The entrance is south of Taverley, west of Falador.",
  },
  "Chaos Temple Dungeon": {
    name: "Chaos Temple Dungeon",
    wiki: "Chaos_Temple_Dungeon",
    image: "Zemouregal's_Base.png",
    members: true,
    summary: "Dense, aggressive armoured zombies.",
    access:
      "Partial completion of Defender of Varrock; Hartwin in Varrock Palace teleports you in.",
  },
  "Slayer Tower Mausoleum": {
    name: "Slayer Tower Mausoleum",
    wiki: "Slayer_Tower_Mausoleum",
    image: "Morytania_Slayer_Tower_Mausoleum.png",
    members: true,
    summary: "The crypt under the Slayer Tower, home to ravenous ghouls.",
    access:
      "Enter through the trapdoor in the Slayer Tower's south-east corner.",
  },
  // Cards for the combat methods added on 2026-12-15; each names the page its LocLine came from.
  "Globin Village": {
    name: "Globin Village",
    wiki: "Globin_Village",
    image: "Globin_Village.png",
    members: true,
    summary: "The village in Havenhythe where the sanguine bogolins live.",
    access: "Needs partial completion of Heralds of Crimson.",
  },
  Darkmeyer: {
    name: "Darkmeyer",
    wiki: "Darkmeyer",
    image: "Darkmeyer_NXT.png",
    members: true,
    summary:
      "The vampyre city in Morytania; vyrelords and vyreladies patrol its upper tier.",
    access:
      "The Wiki's guides ask for River of Blood; the vyrelord page lists partial completion of The Branches of Darkmeyer.",
  },
  "Kharidian Desert Bandit Camp": {
    name: "Kharidian Desert Bandit Camp",
    wiki: "Bandit_Camp_(Kharidian_Desert)",
    image: "Bandit_Camp_(desert).png",
    members: true,
    summary: "Zarosian bandits in the Kharidian Desert, west of Pollnivneach.",
    access:
      "Wear a Saradominist or Zamorakian item, such as a ring of devotion, to make the bandits aggressive.",
  },
  "Ancient Cavern": {
    name: "Ancient Cavern",
    wiki: "Ancient_Cavern",
    image: "Ancient_cavern_hd.png",
    members: true,
    summary: "A cavern in Kandarin where waterfiends live.",
    access:
      "The waterfiends here need partial completion of the Barbarian Firemaking achievement.",
  },
  "Graveyard of Shadows": {
    name: "Graveyard of Shadows",
    wiki: "Graveyard_of_Shadows",
    image: "Graveyard_of_Shadows.png",
    members: false,
    summary:
      "Low-level zombies in the Wilderness, close to the Wilderness Crater lodestone.",
    access: "In the Wilderness: players can attack you here.",
  },
  "Wilderness crypt": {
    name: "Wilderness crypt",
    wiki: "Crypt_(Wilderness)",
    image: "Crypt_Wilderness.png",
    members: true,
    summary: "Fetid zombies roam the Wilderness north-west of Fort Forinthry.",
    access: "In the Wilderness: players can attack you here.",
  },
  "Sophanem crocodiles": {
    name: "Sophanem crocodiles",
    wiki: "Crocodile",
    image: "Crocodile.png",
    members: true,
    summary: "Crocodiles in the Kharidian Desert north of Sophanem.",
    access: "Bring desert heat protection.",
  },
  "Flesh-hatcher Mhekarnahz resource dungeon": {
    name: "Flesh-hatcher Mhekarnahz resource dungeon",
    wiki: "Flesh-hatcher_Mhekarnahz_resource_dungeon",
    image: "Flesh-hatcher_Mhekarnahz_resource_dungeon.png",
    members: true,
    summary:
      "A resource dungeon in the eastern Wilderness where Flesh-hatcher Mhekarnahz is fought.",
    access:
      "Needs 40 Dungeoneering; the mysterious entrance is in level 30 Wilderness.",
  },
  "Havenhythe Hollow Hill": {
    name: "Havenhythe Hollow Hill",
    wiki: "Havenhythe",
    image: "Havenhythe.png",
    members: false,
    summary:
      "Ivar, King of Bones is fought in an instance at Hollow Hill, north-east of Havenhythe.",
    access: "Complete Visions of Havenhythe first.",
  },
  "Wilderness abyssal beasts": {
    name: "Wilderness abyssal beasts",
    wiki: "Abyssal_beast",
    image: "Abyssal_beast.png",
    members: true,
    summary: "Abyssal beasts north of the Bandit Camp, in the Wilderness.",
    access: "Needs 105 Slayer; the Wilderness spawns do not lose aggression.",
  },
  "Slayer Tower bloodvelds": {
    name: "Slayer Tower bloodvelds",
    wiki: "Slayer_Tower",
    image: "Slayer_tower_building.png",
    members: true,
    summary:
      "Bloodvelds live on the second floor of the Slayer Tower in Morytania.",
    access:
      "Enter Morytania by completing Priest in Peril or defeating the Paterdomus mausoleum ghoul.",
  },
  "Freneskae Cradle": {
    name: "Freneskae Cradle",
    wiki: "Freneskae",
    image: "Freneskae.png",
    members: true,
    summary:
      "Muspah respawn in the Cradle on Freneskae after Fate of the Gods.",
    access: "Needs Fate of the Gods and 76 Slayer to harm the muspah.",
  },
};

// Item images and recipes: https://runescape.wiki/w/Free-to-play_Prayer_training
// https://runescape.wiki/w/Dreadfowl_pouch https://runescape.wiki/w/Summoning_training
// https://runescape.wiki/w/Free-to-play_Ranged_training https://runescape.wiki/w/Free-to-play_Magic_training
export const COMBAT_ITEMS: ItemReference[] = [
  { name: "Raw beef", wiki: "Raw beef", image: "Raw_beef.png" },
  { name: "Marigolds", wiki: "Marigolds", image: "Marigolds.png" },
  {
    name: "Bagged plant 1",
    wiki: "Bagged plant 1",
    image: "Bagged_plant_1.png",
  },
  { name: "Granite (500g)", wiki: "Granite", image: "Granite_(500g).png" },
  {
    name: "Earth talisman",
    wiki: "Earth talisman",
    image: "Earth_talisman.png",
  },
  {
    name: "Water talisman",
    wiki: "Water talisman",
    image: "Water_talisman.png",
  },
  {
    name: "Infernal ashes",
    wiki: "Infernal ashes",
    image: "Infernal_ashes.png",
  },
  {
    name: "Mithril stone spirit",
    wiki: "Mithril stone spirit",
    image: "Mithril_stone_spirit.png",
    aliases: ["mithril stone spirits"],
  },
  {
    name: "Adamantite stone spirit",
    wiki: "Adamantite stone spirit",
    image: "Adamantite_stone_spirit.png",
    aliases: ["adamantite stone spirits"],
  },
  {
    name: "Death rune",
    wiki: "Death rune",
    image: "Death_rune.png",
    aliases: ["death runes"],
  },
  {
    name: "Adamant arrow",
    wiki: "Adamant arrow",
    image: "Adamant_arrow_5.png",
    aliases: ["adamant arrows"],
  },
  { name: "Granite maul", wiki: "Granite maul", image: "Granite_maul.png" },
  { name: "Abyssal whip", wiki: "Abyssal whip", image: "Abyssal_whip.png" },
  {
    name: "Compost mound pouch",
    wiki: "Compost mound pouch",
    image: "Compost_mound_pouch.png",
    aliases: ["compost mound pouches"],
  },
  {
    name: "Granite lobster pouch",
    wiki: "Granite lobster pouch",
    image: "Granite_lobster_pouch.png",
    aliases: ["granite lobster pouches"],
  },
  {
    name: "Moss titan pouch",
    wiki: "Moss titan pouch",
    image: "Moss_titan_pouch.png",
    aliases: ["moss titan pouches"],
  },
  {
    name: "Geyser titan pouch",
    wiki: "Geyser titan pouch",
    image: "Geyser_titan_pouch.png",
    aliases: ["geyser titan pouches"],
  },
  {
    name: "Basic ritual candle",
    wiki: "Basic ritual candle",
    image: "Basic_ritual_candle.png",
    aliases: ["basic ritual candles"],
  },
  {
    name: "Basic ghostly ink",
    wiki: "Basic ghostly ink",
    image: "Basic_ghostly_ink.png",
  },
  {
    name: "Regular ghostly ink",
    wiki: "Regular ghostly ink",
    image: "Regular_ghostly_ink.png",
  },
  {
    name: "Greater ghostly ink",
    wiki: "Greater ghostly ink",
    image: "Greater_ghostly_ink.png",
  },
  {
    name: "Powerful ghostly ink",
    wiki: "Powerful ghostly ink",
    image: "Powerful_ghostly_ink.png",
  },
  {
    name: "Death guard",
    wiki: "Death guard",
    image: "Death_guard_(tier_10).png",
  },
  {
    name: "Skull lantern",
    wiki: "Skull lantern",
    image: "Skull_lantern_(tier_10).png",
  },
  { name: "Bones", wiki: "Bones", image: "Bones.png", aliases: ["bone"] },
  { name: "Big bones", wiki: "Big_bones", image: "Big_bones.png" },
  {
    name: "Gold charm",
    wiki: "Gold_charm",
    image: "Gold_charm.png",
    aliases: ["gold charms"],
  },
  {
    name: "Spirit shards",
    wiki: "Spirit_shards",
    image: "Spirit_shards.png",
    aliases: ["spirit shard"],
  },
  {
    name: "Pouch",
    wiki: "Pouch",
    image: "Pouch.png",
    aliases: ["empty pouch", "empty pouches"],
  },
  { name: "Raw chicken", wiki: "Raw_chicken", image: "Raw_chicken.png" },
  {
    name: "Granite crab pouch",
    wiki: "Granite_crab_pouch",
    image: "Granite_crab_pouch.png",
    aliases: ["granite crab pouches"],
  },
  {
    name: "Dreadfowl pouch",
    wiki: "Dreadfowl_pouch",
    image: "Dreadfowl_pouch.png",
    aliases: ["dreadfowl pouches"],
  },
  // https://runescape.wiki/w/Spirit_wolf_pouch
  {
    name: "Spirit wolf pouch",
    wiki: "Spirit_wolf_pouch",
    image: "Spirit_wolf_pouch.png",
    aliases: ["spirit wolf pouches"],
  },
  { name: "Wolf bones", wiki: "Wolf_bones", image: "Wolf_bones.png" },
  { name: "Chargebow", wiki: "Chargebow", image: "Chargebow.png" },
  { name: "Staff of air", wiki: "Staff_of_air", image: "Staff_of_air.png" },
  {
    name: "Feather",
    wiki: "Feather",
    image: "Feather.png",
    aliases: ["feathers"],
  },
  {
    name: "Cowhide",
    wiki: "Cowhide",
    image: "Cowhide.png",
    aliases: ["cowhides"],
  },
  { name: "Carapace", wiki: "Carapace", image: "Carapace.png" },
  { name: "Dragon bones", wiki: "Dragon_bones", image: "Dragon_bones.png" },
  {
    name: "Blue dragonhide",
    wiki: "Blue_dragonhide",
    image: "Blue_dragonhide.png",
  },
  {
    name: "Accursed ashes",
    wiki: "Accursed_ashes",
    image: "Accursed_ashes.png",
  },
  {
    name: "Crimson charm",
    wiki: "Crimson_charm",
    image: "Crimson_charm.png",
    aliases: ["crimson charms"],
  },
  {
    name: "Blue charm",
    wiki: "Blue_charm",
    image: "Blue_charm.png",
    aliases: ["blue charms"],
  },
  {
    name: "Green charm",
    wiki: "Green_charm",
    image: "Green_charm.png",
    aliases: ["green charms"],
  },
  { name: "Beaver pouch", wiki: "Beaver_pouch", image: "Beaver_pouch.png" },
  {
    name: "Bull ant pouch",
    wiki: "Bull_ant_pouch",
    image: "Bull_ant_pouch.png",
  },
  {
    name: "Stranger plant pouch",
    wiki: "Stranger_plant_pouch",
    image: "Stranger_plant_pouch.png",
  },
  { name: "Bunyip pouch", wiki: "Bunyip_pouch", image: "Bunyip_pouch.png" },
  { name: "Rock hammer", wiki: "Rock_hammer", image: "Rock_hammer.png" },
  { name: "Impious ashes", wiki: "Impious_ashes", image: "Impious_ashes.png" },
  { name: "Dusty key", wiki: "Dusty_key", image: "Dusty_key.png" },
];

// https://runescape.wiki/w/Free-to-play_melee_training
// https://runescape.wiki/w/Cockroach_soldier https://runescape.wiki/w/Free-to-play_Prayer_training
// https://runescape.wiki/w/Slayer_Masters https://runescape.wiki/w/Summoning_training
// https://runescape.wiki/w/Necromancy_training https://runescape.wiki/w/Combat_Style_Modernisation
// Spawn coordinates and map IDs: the LocLine tables on the individual creature Wiki pages.
// Activity coordinates: https://runescape.wiki/w/Obelisk and https://runescape.wiki/w/Um_ritual_site
const chickenSite = {
  label: "Lumbridge chicken farm",
  wiki: "Chicken",
  map: { x: 3230, y: 3298, plane: 0 as const, mapId: 28 },
};
const hillSite = {
  label: "Edgeville Dungeon hill giant room",
  wiki: "Hill_giant",
  map: { x: 3111, y: 9841, plane: 0 as const, mapId: 31 },
  access: "Enter from Edgeville, or use a brass key at the shed.",
};
const dragonSite = {
  label: "Taverley Dungeon blue dragons",
  wiki: "Blue_dragon",
  map: { x: 2899, y: 9802, plane: 0 as const, mapId: 17 },
  access:
    "Members. Use the 70 Agility pipe shortcut, or bring a dusty key for the long route. Obtain the key by freeing Velrak from the Black Knights' prison in the dungeon. Prepare for dragonfire.",
};
const jacquelynSite = {
  label: "Jacquelyn, Lumbridge Market",
  wiki: "Jacquelyn",
  map: { x: 3208, y: 3265, plane: 0 as const, mapId: 28 },
  access: "Assignment targets and their locations vary.",
};
const ritualSite = {
  label: "Um ritual site",
  wiki: "Um_ritual_site",
  map: { x: 1038, y: 1776, plane: 1 as const, mapId: -1 },
  access: "Enter the Underworld portal; complete Necromancy! for rituals.",
};

// "Wear at least" item tiers. Each reason states the threat from the method's Wiki page (its `wiki`
// field; for a Slayer master, that master's assignment table), read on the date below.
const gear = (minTier: number, reason: string) => ({
  minTier,
  reason,
  checked: "2026-11-16",
});

// The current RuneScape Wiki training guides each combat method was checked against, read on 2026-11-16.
const W = "https://runescape.wiki/w/";
const F2P_MELEE = W + "Free-to-play_melee_training";
const P2P_MELEE = W + "Pay-to-play_melee_training";
const F2P_RANGED = W + "Free-to-play_Ranged_training";
const P2P_RANGED = W + "Pay-to-play_Ranged_training";
const F2P_MAGIC = W + "Free-to-play_Magic_training";
const P2P_MAGIC = W + "Pay-to-play_Magic_training";
const NECRO = W + "Necromancy_training";
const IRON_NECRO = W + "Ironman_Mode/Guide/Necromancy";
const ABYSS = W + "Abyss/Combat_training";
const checked = (...sources: string[]) => ({ checked: "2026-11-16", sources });

const chicken: TrainingOption = {
  id: "chickens",
  title: "Chickens",
  wiki: "Chicken",
  image: "Chicken.png",
  locations: ["Lumbridge"],
  sites: [chickenSite],
  method:
    "Fight chickens at the farm north-east of Lumbridge and collect their drops.",
  benefit:
    "Feathers support Fishing; raw chicken and bones support Cooking and Prayer. Easy kills trade combat experience for useful supplies.",
  gear: gear(
    1,
    "Level 1 chickens never attack first and hit at most 15, so any gear will do.",
  ),
  ...checked(F2P_MELEE, F2P_RANGED),
};
const cows: TrainingOption = {
  id: "cows",
  title: "Cows",
  wiki: "Cow",
  image: "Cow.png",
  locations: ["Lumbridge"],
  sites: [
    {
      label: "Lumbridge cow field",
      wiki: "Cow",
      map: { x: 3254, y: 3258, plane: 0, mapId: 28 },
    },
  ],
  method:
    "Fight cows in the pen east of the River Lum and bank or tan their hides.",
  benefit:
    "Cowhide supplies Crafting, raw beef supplies Cooking, and bones supply Prayer; banking slows combat training.",
  gear: gear(
    1,
    "Level 2 cows never attack first and hit at most 20, so any gear will do.",
  ),
  ...checked(F2P_MELEE, F2P_RANGED),
};
const trolls: TrainingOption = {
  id: "troll-chuckers",
  title: "Troll chuckers",
  wiki: "Troll_chucker",
  image: "Troll_chucker.png",
  locations: ["Burthorpe Troll Cave"],
  method:
    "Fight troll chuckers in the Burthorpe Troll Cave. They respawn every 20–30 seconds, so there is always a target.",
  sites: [
    {
      label: "Burthorpe Troll Cave chuckers",
      wiki: "Troll_chucker",
      map: { x: 155, y: 301, plane: 0, mapId: 719 },
    },
  ],
  benefit:
    "The fastest free start: the Wiki's melee guide puts them at around 35,000 XP an hour, and they die in a hit or two. Drops are worth less than chickens' or cows'.",
  risks: "Leave if trolls overwhelm your food supply.",
  gear: gear(
    1,
    "Level 7 troll chuckers don't attack first; their thrown ranged attacks hit at most 100.",
  ),
  ...checked(F2P_MELEE, F2P_RANGED, P2P_MELEE),
};
const giants: TrainingOption = {
  id: "hill-giants",
  title: "Hill giants",
  wiki: "Hill_giant",
  image: "Hill_Giant_(1).png",
  locations: ["Edgeville Dungeon hill giants"],
  method:
    "Fight hill giants in Edgeville Dungeon and bank their big bones. Magic users can cast Air Blast from the dungeon's safe spots from level 41.",
  sites: [hillSite],
  benefit:
    "Low Defence for their life points, and every kill drops big bones for Prayer. The Wiki's melee guides recommend them from about 30 Attack.",
  requirements: [
    "A brass key is useful for the shed entrance but not required from Edgeville.",
  ],
  risks:
    "Giants hit hard for an unprepared player; bring food and an escape, and move back to cows if needed.",
  gear: gear(
    20,
    "Level 26 hill giants attack on sight and hit up to 450 in melee.",
  ),
  ...checked(F2P_MELEE, P2P_MELEE, F2P_MAGIC, P2P_RANGED),
};
const iceGiants: TrainingOption = {
  id: "ice-giants",
  title: "Ice giants",
  wiki: "Ice_giant",
  image: "Ice_giant.png",
  locations: ["Asgarnian Ice Dungeon"],
  method:
    "Fight ice giants and ice warriors in the Asgarnian Ice Dungeon and collect their big bones. Magic users cast Fire Bolt from level 35.",
  sites: [
    {
      label: "Asgarnian Ice Dungeon ice giants",
      wiki: "Ice_giant",
      map: { x: 3061, y: 9573, plane: 0, mapId: 25 },
    },
  ],
  benefit:
    "They're aggressive, so it's semi-AFK: the Wiki's melee guide puts it at up to about 135,000 XP an hour, with big bones for Prayer.",
  risks:
    "Nearby ice warriors can attack; bring food and a teleport, and leave if you cannot sustain the damage.",
  gear: gear(
    40,
    "Level 47 ice giants attack on sight and hit up to 750 in melee.",
  ),
  ...checked(F2P_MELEE, F2P_MAGIC),
};
const blueDragonReason =
  "Level 74 blue dragons hit up to 349 with magic and melee, and their dragonfire hits well over 1,000 without protection.";
const dragons: TrainingOption = {
  id: "blue-dragons",
  title: "Blue dragons",
  wiki: "Blue_dragon",
  image: "Blue_dragon.png",
  members: true,
  locations: ["Taverley Dungeon blue dragons"],
  method:
    "Kill blue dragons and bank dragon bones and blue dragonhide. They are weak to bolts, so rangers use a crossbow.",
  sites: [dragonSite],
  benefit:
    "Supplies Prayer and Crafting while training combat; bulky drops cost banking time.",
  requirements: [
    "Access to the dragons and effective dragonfire protection",
    "An anti-dragon shield requires a compatible one-handed weapon; verify protection for your chosen style",
  ],
  supplies: ["Dragonfire protection for your weapon setup", "Food", "Teleport"],
  risks:
    "Dragonfire is dangerous; bring food and a teleport, and check your protection before engaging.",
  gear: gear(50, blueDragonReason),
  ...checked(P2P_RANGED),
};
// Exact LocLine spawns: https://runescape.wiki/w/Moss_giant, /w/Ankou, /w/Hellhound,
// /w/Gargoyle and /w/Abyssal_demon; Slayer Tower floors are plane 2.
const moss: TrainingOption = {
  id: "moss-giants",
  title: "Moss giants",
  wiki: "Moss_giant",
  image: "Moss_giant_(2).png",
  locations: ["Varrock Sewers moss giants"],
  sites: [
    {
      label: "Varrock Sewers moss giant chamber",
      wiki: "Moss_giant",
      map: { x: 3159, y: 9900, plane: 0, mapId: 31 },
    },
  ],
  method:
    "Fight moss giants in the Varrock Sewers and collect their big bones and runes.",
  benefit:
    "Big bones support Prayer and runes support Magic; the trip and banking slow combat training.",
  risks: "Their melee attacks can overwhelm low-level players; bring food.",
  gear: gear(
    30,
    "Level 40 moss giants attack on sight and hit up to 625 in melee.",
  ),
  ...checked(F2P_MELEE),
};
const ankou: TrainingOption = {
  id: "ankou",
  title: "Ankou",
  wiki: "Ankou",
  image: "Ankou.png",
  locations: ["Stronghold of Security ankou"],
  sites: [
    {
      label: "Stronghold fourth-floor ankou room",
      wiki: "Ankou",
      map: { x: 114, y: 43, plane: 0, mapId: 24 },
      access: "Descend to the fourth floor.",
    },
  ],
  method:
    "Fight ankou on the fourth floor of the Stronghold of Security; they are weak to earth spells, and mages cast Air Blast from the room's safe spots.",
  benefit:
    "The best free XP from 70: the Wiki's guides put it at up to about 200,000 melee or 140,000 Magic XP an hour. Death runes, adamant arrows and mithril stone spirits support Magic, Ranged and Mining.",
  risks: "They hit harder than early monsters; bring food and an escape.",
  gear: gear(40, "Level 54 ankou hit up to 800 in melee."),
  ...checked(F2P_MELEE, F2P_MAGIC, P2P_MAGIC),
};
const hellhounds: TrainingOption = {
  id: "wild-hellhounds",
  title: "Wilderness hellhounds",
  wiki: "Hellhound",
  image: "Hellhound.png",
  locations: ["Wilderness hellhounds"],
  sites: [
    {
      label: "Wilderness Crater hellhounds",
      wiki: "Hellhound",
      map: { x: 3110, y: 3687, plane: 0, mapId: 28 },
      access: "Level 23 Wilderness; prepare for Wilderness threats.",
    },
  ],
  method:
    "Fight level 92 hellhounds in the Wilderness Crater with a slash weapon, using Protect Item.",
  benefit:
    "They're aggressive and respawn fast, so it's semi-AFK: the Wiki's melee guide puts it at up to about 124,000 XP an hour. Drops are only bones.",
  risks: "Aggressive hellhounds and Wilderness threats make this dangerous.",
  gear: gear(
    50,
    "Level 92 hellhounds attack on sight and hit up to 264 in melee, in the Wilderness where players can attack too.",
  ),
  ...checked(F2P_MELEE),
};
const gargoyles: TrainingOption = {
  id: "gargoyles",
  title: "Gargoyles",
  wiki: "Gargoyle",
  image: "Gargoyle.png",
  members: true,
  locations: ["Slayer Tower gargoyles"],
  sites: [
    {
      label: "Slayer Tower gargoyle room",
      wiki: "Gargoyle",
      map: { x: 3440, y: 3556, plane: 2, mapId: 28 },
    },
  ],
  method:
    "Fight gargoyles on the third floor of the Slayer Tower; finish weakened gargoyles with a rock hammer.",
  benefit:
    "Rune salvage and stone spirits provide alchemy and Mining supplies; a granite maul is a rare drop.",
  requirements: [
    "75 Slayer",
    "Rock hammer or another valid gargoyle finisher",
    "Enter Morytania by completing Priest in Peril or defeating the Paterdomus mausoleum ghoul",
  ],
  supplies: ["Rock hammer"],
  risks: "Bring food; the hammer is needed to finish kills.",
  gear: gear(
    60,
    "Level 93 gargoyles attack on sight, hit up to 268 in melee and have 6,700 life points to wear down before the rock hammer.",
  ),
  ...checked(P2P_MAGIC),
};
const abyssals: TrainingOption = {
  id: "abyssal-demons",
  title: "Abyssal demons",
  wiki: "Abyssal_demon",
  image: "Abyssal_demon.png",
  members: true,
  locations: ["Slayer Tower abyssal demons"],
  sites: [
    {
      label: "Slayer Tower abyssal demon room",
      wiki: "Abyssal_demon",
      map: { x: 3407, y: 3548, plane: 2, mapId: 28 },
    },
  ],
  method:
    "Fight abyssal demons on the third floor of the Slayer Tower; aggression potions make them easy to AFK at higher levels.",
  benefit:
    "High XP per kill. Infernal ashes support Prayer and crimson charms Summoning, while salvage and gems provide resources; an abyssal whip is a rare drop.",
  requirements: [
    "85 Slayer",
    "Enter Morytania by completing Priest in Peril or defeating the Paterdomus mausoleum ghoul",
  ],
  risks:
    "Their teleports can disrupt positioning; bring suitable equipment and food.",
  gear: gear(
    70,
    "Level 98 abyssal demons hit up to 672 in melee, have 8,500 life points and teleport around you.",
  ),
  ...checked(P2P_MELEE, P2P_MAGIC, P2P_RANGED, NECRO),
};
const jacquelynReason =
  "Jacquelyn assigns early Lumbridge creatures such as rats, goblins, cave bugs, cave slimes and zombies.";

// Methods added on 2026-11-16 from the current guides. Spawns are the LocLine tables on each creature's Wiki page:
// /w/Rock_crab, /w/Flesh_Crawler, /w/Abyssal_walker, /w/Lesser_demon, /w/Catablepon, /w/Skoblin, /w/Troll_brute,
// /w/Exiled_kalphite_marauder, /w/Chaos_druid, /w/Ghostly_troll_bruiser, /w/Skeleton_(Lumbridge_Catacombs),
// /w/Armoured_zombie and /w/Ravenous_ghoul. Maximum hits are from the same pages' infoboxes.
const waterfallQuest: TrainingOption = {
  id: "waterfall-quest",
  title: "Waterfall Quest",
  wiki: "Waterfall_Quest",
  image: "Waterfall_Quest.png",
  members: true,
  locations: ["Baxtorian Falls"],
  sites: [
    {
      label: "Almera's house, Baxtorian Falls",
      wiki: "Almera",
      map: { x: 2522, y: 3498, plane: 0, mapId: 28 },
      access: "The quest starts with Almera, north-east of the falls.",
    },
  ],
  method:
    "Complete Waterfall Quest first, then Tree Gnome Village and Fight Arena for Attack. Their rewards replace the slowest levels of melee training.",
  benefit:
    "Waterfall Quest's 13,750 Attack and 13,750 Strength XP takes a fresh account from 1 to 30 in both, with no required combat.",
  requirements: [
    "Membership",
    "A rope and 6 each of air, earth and water runes",
  ],
  risks:
    "The route passes aggressive mid-level monsters; bring some food even though no fight is required.",
  gear: gear(
    1,
    "Waterfall Quest has no required combat, so any gear will do; only bring food for the aggressive monsters on the way.",
  ),
  ...checked(P2P_MELEE, W + "Ironman_Mode/Guide/Melee"),
};
const rockCrabs: TrainingOption = {
  id: "rock-crabs",
  title: "Rock crabs",
  wiki: "Rock_crab",
  image: "Rock_Crab.png",
  members: true,
  locations: ["Rellekka"],
  sites: [
    {
      label: "Rock crabs north of Rellekka",
      wiki: "Rock_crab",
      map: { x: 2666, y: 3715, plane: 0, mapId: 28 },
      access:
        "Walk north along the coast from the Fremennik Province lodestone.",
    },
  ],
  method:
    "Walk next to the rocks on the coast north of Rellekka; rock crabs wake when you are a tile away and attack you, so you can fight several at once.",
  benefit:
    "A safe, fast grind from the mid-20s: low damage, 8,400 life points each and a lodestone nearby.",
  risks:
    "Ranged and Magic can't target a crab until it wakes, so stand next to the rocks.",
  gear: gear(
    30,
    "Level 47 rock crabs attack once woken and hit up to 300 in melee.",
  ),
  ...checked(P2P_MELEE),
};
const strongholdSite = (
  label: string,
  wiki: string,
  x: number,
  y: number,
  access: string,
) => ({
  label,
  wiki,
  map: { x, y, plane: 0 as const, mapId: 24 },
  access,
});
const fleshCrawlers: TrainingOption = {
  id: "flesh-crawlers",
  title: "Flesh Crawlers",
  wiki: "Flesh_Crawler",
  image: "Flesh_Crawler.png",
  locations: ["Stronghold of Security"],
  sites: [
    strongholdSite(
      "Stronghold second-level flesh crawlers",
      "Flesh_Crawler",
      92,
      139,
      "Descend to the second level of the Stronghold of Security.",
    ),
  ],
  method:
    "Fight Flesh Crawlers on the second level of the Stronghold of Security. They gather in groups, so area-of-effect abilities hit several at once.",
  benefit:
    "Weak to stab and a good source of grimy herbs. The free melee guide lists them from 40 to 50, and the free Ranged guide from 30 to 50 and again from 70.",
  risks:
    "You'll fight several at once, so bring food; a herb bag keeps the herb drops from filling your pack.",
  gear: gear(
    20,
    "Level 26 Flesh Crawlers don't attack first, but their ranged attacks hit up to 320 and they come in groups.",
  ),
  ...checked(F2P_MELEE, F2P_RANGED),
};
const abyss: TrainingOption = {
  id: "abyss-creatures",
  title: "Abyss creatures",
  wiki: "Abyss/Combat_training",
  image: "Abyssal_walker.png",
  members: true,
  locations: ["Abyss"],
  sites: [
    {
      label: "Abyss, south-west corner",
      wiki: "Abyss/Combat_training",
      map: { x: 3025, y: 4811, plane: 0, mapId: 187 },
      access:
        "The Mage of Zamorak teleports you in from the low Wilderness north of Edgeville after Enter the Abyss.",
    },
  ],
  method:
    "Stand in the south-west or south-east corner of the Abyss, where 15+ aggressive creatures spawn, and use area-of-effect abilities. Run to the other corner and back when they stop attacking after 10 minutes.",
  benefit:
    "AFK, and the rate climbs with your levels. The Wiki's melee guide lists 240,000–500,000 XP an hour from 40 to 70, its Ranged guide 250,000–400,000, and its Magic guide 170,000 from 60 and 400,000 from 70; the Abyss guide's 500,000–600,000 an hour assumes 70 in every combat skill and tier 70 armour. Charms feed Summoning and ashes feed Prayer or Necromancy rituals.",
  requirements: [
    "Enter the Abyss miniquest",
    "The Wiki suggests 70 in every combat skill and 92 Prayer for Soul Split",
  ],
  risks:
    "Many creatures hit you at once. Bring healing such as Vampyrism, a blood amulet of fury or a bunyip, and travel through the low Wilderness to get there.",
  gear: gear(
    70,
    "The Abyss guide suggests tier 70 armour: level 72–79 creatures attack on sight in groups, hitting up to 275 in melee, 228 with magic and 208 with ranged.",
  ),
  ...checked(ABYSS, P2P_MELEE, P2P_MAGIC, P2P_RANGED, IRON_NECRO),
};
const lesserDemons: TrainingOption = {
  id: "lesser-demons",
  title: "Lesser demons",
  wiki: "Lesser_demon",
  image: "Lesser_demon.png",
  locations: ["Karamja Volcano"],
  sites: [
    {
      label: "Crandor and Karamja Dungeon lesser demons",
      wiki: "Lesser_demon",
      map: { x: 271, y: 154, plane: 0, mapId: 13 },
      access: "Enter through Karamja Volcano.",
    },
  ],
  method:
    "Fight lesser demons in the Crandor and Karamja Dungeon. They are weak to bolts; mages cast Air Blast.",
  benefit:
    "Easy to hit even at middling levels: the Wiki's guides put it at about 110,000 Ranged or 100,000 Magic XP an hour. Accursed ashes feed Prayer.",
  risks:
    "They're aggressive and attack with magic from range, so there is no safe spot.",
  gear: gear(
    40,
    "Level 70 lesser demons attack on sight and hit up to 480 with magic.",
  ),
  ...checked(F2P_RANGED, F2P_MAGIC),
};
const catablepons: TrainingOption = {
  id: "catablepons",
  title: "Catablepons",
  wiki: "Catablepon",
  image: "Catablepon.png",
  locations: ["Stronghold of Security"],
  sites: [
    strongholdSite(
      "Stronghold third-level catablepons",
      "Catablepon",
      15,
      64,
      "Descend to the third level of the Stronghold of Security.",
    ),
  ],
  method:
    "Fight catablepons on the third level of the Stronghold of Security, skipping the drops. They are weak to bolts.",
  benefit:
    "Easy kills that rarely hurt: the Wiki's Ranged guide puts it at up to about 110,000 XP an hour.",
  risks: "Their Weaken spell lowers your Strength by up to 8.",
  gear: gear(
    40,
    "Level 43 catablepons don't attack first, but hit up to 480 in melee and 700 with magic.",
  ),
  ...checked(F2P_RANGED),
};
const skoblins: TrainingOption = {
  id: "skoblins",
  title: "Skoblins",
  wiki: "Skoblin",
  image: "Skoblin.png",
  locations: ["Lumbridge Catacombs"],
  sites: [
    {
      label: "Lumbridge Catacombs skoblins",
      wiki: "Skoblin",
      map: { x: 3993, y: 5493, plane: 0, mapId: 165 },
      access:
        "The ninth room of the Lumbridge Catacombs, after The Blood Pact.",
    },
  ],
  method: "Fight skoblins in the ninth room of the Lumbridge Catacombs.",
  benefit:
    "The best free Ranged XP the Wiki lists for 70+: up to 170,000 an hour.",
  requirements: ["The Blood Pact"],
  gear: gear(
    20,
    "Level 19 skoblins attack on sight and hit up to 280 in melee.",
  ),
  ...checked(F2P_RANGED),
};
const trollBrutes: TrainingOption = {
  id: "troll-brutes",
  title: "Troll brutes",
  wiki: "Troll_brute",
  image: "Troll_brute.png",
  locations: ["Burthorpe Troll Cave"],
  sites: [
    {
      label: "Burthorpe Troll Cave, west cave",
      wiki: "Troll_brute",
      map: { x: 135, y: 283, plane: 0, mapId: 719 },
    },
  ],
  method:
    "Cast Air Strike, then air spells as you unlock them, on troll brutes in the west cave of the Burthorpe Troll Cave. A staff of air or Caitlin's staff saves the air runes.",
  benefit:
    "Weak to air, so cheap spells kill them quickly; good XP for how easy they are. Their drops aren't worth picking up.",
  gear: gear(
    1,
    "Level 7 troll brutes don't attack first and hit at most 100 in melee.",
  ),
  ...checked(F2P_MAGIC, P2P_MAGIC),
};
const marauders: TrainingOption = {
  id: "exiled-marauders",
  title: "Exiled kalphite marauders",
  wiki: "Exiled_kalphite_marauder",
  image: "Exiled_kalphite_marauder.png",
  members: true,
  locations: ["Exiled Kalphite Hive"],
  sites: [
    {
      label: "Exiled Kalphite Hive marauders",
      wiki: "Exiled_kalphite_marauder",
      map: { x: 64, y: 29, plane: 0, mapId: 45 },
      access:
        "The Kalphite entrance south of the Jaldraocht Pyramid, north of Menaphos.",
    },
  ],
  method:
    "Fight marauders in the first room of the Exiled Kalphite Hive. They're always aggressive, so you don't need aggression potions.",
  benefit:
    "AFK with Soul Split: the Wiki puts it at up to 300,000 Ranged XP an hour, or 147,000 Necromancy XP on tier 70 gear. A strong source of blue charms, herbs and seeds.",
  risks:
    "Their attacks stack up, so without Soul Split you'll bank for food often.",
  gear: gear(
    70,
    "Level 98 marauders attack on sight in groups and hit up to 280 with magic; the Necromancy guide rates it on tier 70 gear.",
  ),
  ...checked(P2P_RANGED, NECRO),
};
const chaosDruids: TrainingOption = {
  id: "chaos-druids",
  title: "Chaos druids",
  wiki: "Chaos_druid",
  image: "Chaos_druid_(bald).png",
  members: true,
  locations: ["Taverley Dungeon"],
  sites: [
    {
      label: "Taverley Dungeon chaos druids",
      wiki: "Chaos_druid",
      map: { x: 2929, y: 9848, plane: 0, mapId: 17 },
    },
  ],
  method:
    "Fight chaos druids in Taverley Dungeon. They're aggressive and weak to arrows.",
  benefit:
    "Semi-AFK, and they drop herbs often, which an Ironman needs for Herblore.",
  gear: gear(
    10,
    "Level 32 chaos druids attack on sight but hit only up to 92 with magic.",
  ),
  ...checked(P2P_RANGED),
};
const highAlchemy: TrainingOption = {
  id: "high-alchemy",
  title: "High Level Alchemy",
  wiki: "High_Level_Alchemy",
  image: "High_Level_Alchemy_icon.png",
  locations: [],
  sites: [],
  locationNote:
    "Cast it anywhere, such as at a bank or while you train a gathering skill.",
  method:
    "From level 55, cast High Level Alchemy on the drops you'd otherwise sell. A staff of fire saves the fire runes, so each cast costs one nature rune.",
  benefit:
    "65 XP a cast, up to 78,000 an hour, and it turns your drops into the coins an Ironman can't get from the Grand Exchange.",
  requirements: ["55 Magic"],
  supplies: ["Nature rune", "Staff of fire"],
  ...checked(F2P_MAGIC, P2P_MAGIC, W + "Ironman_Mode/Guide/Magic"),
};
function stage(
  from: number,
  to: number,
  title: string,
  method: string,
  options: TrainingOption[],
  members = false,
  supplies: string[] = [],
) {
  return { from, to, title, method, options, supplies, members };
}
/** A plan row: the range ends at `to` (the last row ends at the cap), and its options are ranked members first. */
type Row = [to: number, title: string, options: TrainingOption[]];
/** A combat skill's ranges from its plan, each ranked members first so F2P profiles keep the free ranking. */
function combatSkill(
  name: SkillRecord["name"],
  cap: number,
  description: string,
  instruction: string,
  supplies: string[],
  trainingWiki: string,
  plan: Row[],
): SkillRecord {
  const method = `${instruction} Select targets for your whole equipment and survival setup, not this skill alone; return to an easier option whenever necessary.`;
  let from = 1;
  return {
    name,
    category: "Combat",
    icon: `${name}.png`,
    description,
    goal: 20,
    payoff: `Improve ${name} through combat and unlock stronger equipment or abilities.`,
    wiki: name,
    trainingWiki,
    maxLevel: cap,
    stages: plan.map(([to, title, options], i) => {
      const end = i === plan.length - 1 ? cap : to;
      const built = stage(from, end, title, method, options, false, supplies);
      from = end;
      return built;
    }),
    membersNote: `Free players can train ${name} to ${cap} with the free methods; the Members view lists members methods first.`,
  };
}
function option(
  id: string,
  title: string,
  wiki: string,
  image: string,
  locations: string[],
  method: string,
  benefit: string,
  extra: Partial<TrainingOption> & Pick<TrainingOption, "sites">,
): TrainingOption {
  return { id, title, wiki, image, locations, method, benefit, ...extra };
}
const jacquelyn = option(
  "jacquelyn",
  "Jacquelyn assignments",
  "Jacquelyn",
  "Jacquelyn_chathead.png",
  ["Lumbridge"],
  "Ask Jacquelyn for an assignment and defeat the assigned creatures.",
  "Combines Slayer and combat experience; task drops depend on the assigned monster.",
  {
    sites: [jacquelynSite],
    risks:
      "Check target location and any required Slayer equipment before leaving.",
    gear: gear(10, jacquelynReason),
  },
);
const vannaka = option(
  "vannaka",
  "Vannaka assignments",
  "Vannaka",
  "Vannaka_chathead.png",
  ["Vannaka at Edgeville"],
  "Ask Vannaka south of Edgeville bank for an assignment.",
  "More varied assignments, with Slayer progress and combat drops.",
  {
    sites: [
      {
        label: "Vannaka south of Edgeville bank",
        wiki: "Vannaka",
        map: { x: 3091, y: 3478, plane: 0, mapId: 28 },
        access: "Assignment targets and their locations vary.",
      },
    ],
    members: true,
    requirements: ["30 combat level."],
    risks:
      "Tasks can be harder than early assignments; check protection and equipment.",
    gear: gear(
      30,
      "Vannaka assigns mid-level creatures such as hill, moss and ice giants, ice warriors, Kalphite and catablepon.",
    ),
  },
);
const sumona = option(
  "sumona",
  "Sumona assignments",
  "Sumona",
  "Sumona.png",
  ["Sumona at Pollnivneach"],
  "After Smoking Kills, request assignments from Sumona in Pollnivneach.",
  "Her assignments offer varied Slayer targets and full Slayer point rewards.",
  {
    members: true,
    sites: [
      {
        label: "Sumona in Pollnivneach",
        wiki: "Sumona",
        map: { x: 3358, y: 2993, plane: 0, mapId: 28 },
        access: "Assignment targets vary.",
      },
    ],
    requirements: ["35 Slayer", "90 combat", "Smoking Kills"],
    risks: "Prepare equipment and supplies for the assigned target.",
    gear: gear(
      60,
      "Sumona assigns abyssal and black demons, gargoyles, nechryael, dust devils and dragonfire-breathing blue dragons.",
    ),
  },
);
const kuradal = option(
  "kuradal",
  "Kuradal assignments",
  "Kuradal",
  "Kuradal.png",
  ["Kuradal at Ancient Cavern"],
  "Request assignments from Kuradal in the Ancient Cavern.",
  "Higher-level tasks combine combat drops and Slayer progress.",
  {
    members: true,
    sites: [
      {
        label: "Kuradal in Ancient Cavern",
        wiki: "Kuradal",
        map: { x: 138, y: 64, plane: 0, mapId: 36 },
        access:
          "Partial Barbarian Training grants Ancient Cavern access; assignment targets vary.",
      },
    ],
    requirements: ["75 Slayer", "110 combat", "Ancient Cavern access"],
    risks: "Advanced assignments require appropriate protection.",
    gear: gear(
      70,
      "Kuradal assigns dark beasts, abyssal and black demons, steel and mithril dragons, waterfiends and Kal'gerion demons.",
    ),
  },
);
const laniakea = option(
  "laniakea",
  "Laniakea assignments",
  "Laniakea",
  "Laniakea_chathead.png",
  ["Anachronia Slayer Master"],
  "Take assignments from Laniakea and prepare specifically for the assigned creature.",
  "Advanced tasks build Slayer towards 120 and can yield valuable monster drops.",
  {
    sites: [
      {
        label: "Laniakea at Anachronia base camp",
        wiki: "Laniakea",
        map: { x: 3924, y: 4274, plane: 0, mapId: 28 },
        access: "Members; assignment targets and their locations vary.",
      },
    ],
    members: true,
    requirements: ["90 Slayer", "120 combat level", "Access to Anachronia"],
    risks:
      "Advanced creatures can hit hard and may require specialist equipment.",
    gear: gear(
      80,
      "Laniakea assigns rune and adamant dragons, nodon dragonkin, Kal'gerion demons and ravenous strigoi.",
    ),
  },
);
const ritual = option(
  "communion",
  "Lesser communion",
  "Lesser_communion",
  "Um_ritual_site.png",
  ["City of Um"],
  "At level 5 use one Elemental I and two Commune I glyphs with suitable bones or mementos; tend disturbances.",
  "The Wiki's fastest XP from 5 to 26, and the souls (400 by about level 26) unlock talents at the Well of Souls; glyph ink costs materials.",
  {
    sites: [ritualSite],
    requirements: [
      "Complete Necromancy!",
      "5 Necromancy",
      "Ink quantities cover a fresh glyph layout; bring extra for repairs and a focus for each ritual",
    ],
    supplies: [
      "11 Basic ghostly ink",
      "Basic ritual candles",
      "Eligible bones or mementos",
    ],
    ...checked(NECRO, IRON_NECRO),
  },
);
// Combat targets: https://runescape.wiki/w/Necromancy_training#Combat_training and the Ironman guide's
// "Suggested enemies for combat training".
const combatNecro = option(
  "necro-combat",
  "Necromancy combat",
  "Ghostly_troll_bruiser",
  "Ghostly_troll_bruiser.png",
  ["City of Um"],
  "Fight the ghostly trolls in the City of Um troll cave with your Necromancy weapons, using area-of-effect abilities where you can.",
  "The Wiki's Necromancy guides start combat here: undead, so undead-slayer effects work, and their bones feed early rituals.",
  {
    sites: [
      {
        label: "City of Um troll cave",
        wiki: "City_of_Um_troll_cave",
        map: { x: 1193, y: 2002, plane: 0, mapId: -1 },
        access: "The cave holds at most three players.",
      },
    ],
    requirements: ["Complete Necromancy!"],
    supplies: [
      "Level-appropriate Death guard",
      "Level-appropriate Skull lantern",
      "Food",
    ],
    risks:
      "Move to stronger enemies only when your equipment and survival are adequate.",
    gear: gear(
      1,
      "Level 7 ghostly trolls don't attack first and hit at most 100 in melee, so any gear will do.",
    ),
    ...checked(NECRO, IRON_NECRO),
  },
);
// https://runescape.wiki/w/Greater_communion https://runescape.wiki/w/Powerful_communion
const memberRitual = { ...ritual, members: true };
const greaterRitual = {
  ...ritual,
  id: "greater-communion",
  title: "Greater communion",
  wiki: "Greater_communion",
  members: true,
  method:
    "At level 60 use two Elemental II, one Commune I and two Commune II glyphs with eligible bones or mementos.",
  requirements: [
    "60 Necromancy",
    "Ink quantities cover a fresh glyph layout; budget additional repair ink and eligible foci",
  ],
  supplies: [
    "8 Basic ghostly ink",
    "6 Regular ghostly ink",
    "8 Greater ghostly ink",
    "Basic ritual candles",
    "Eligible bones or mementos",
  ],
  benefit:
    "From 60 the Wiki suggests greater communion for souls, with Multiply II glyphs (66, boostable) to raise the output; higher-tier glyphs consume better ink.",
  ...checked(NECRO, IRON_NECRO),
};
const powerfulRitual = {
  ...ritual,
  id: "powerful-communion",
  title: "Powerful communion",
  wiki: "Powerful_communion",
  members: true,
  method:
    "At level 90 use four Elemental III, two Commune II and two Commune III glyphs with eligible high-level bones or mementos.",
  requirements: [
    "90 Necromancy, unboosted",
    "Ink quantities cover a fresh glyph layout; budget additional repair ink and eligible high-level foci",
  ],
  supplies: [
    "8 Regular ghostly ink",
    "20 Greater ghostly ink",
    "8 Powerful ghostly ink",
    "Basic ritual candles",
    "Eligible high-level bones or mementos",
  ],
  benefit:
    "The Wiki's fastest Necromancy XP from 90, though active: maximise soul attraction from disturbances. Multiply glyphs increase output when available.",
  ...checked(NECRO, IRON_NECRO),
};
const memberNecro: TrainingOption = {
  ...combatNecro,
  title: "Necromancy at skeletons",
  wiki: "Skeleton_(Lumbridge_Catacombs)",
  image: "Skeleton_(Lumbridge_Catacombs).png",
  locations: ["Lumbridge Catacombs"],
  sites: [
    {
      label: "Lumbridge Catacombs skeletons",
      wiki: "Skeleton_(Lumbridge_Catacombs)",
      map: { x: 4020, y: 5531, plane: 0, mapId: 165 },
    },
  ],
  members: true,
  method:
    "Fight the skeletons in the Lumbridge Catacombs with area-of-effect abilities; upgrade your equipment through Kili's tasks every 10 levels.",
  benefit:
    "Undead, so undead-slayer effects such as a salve amulet (e) add damage. The Ironman guide recommends them from 20 to 70.",
  gear: gear(
    10,
    "Level 15 skeletons attack on sight and hit up to 220 in melee.",
  ),
};
const necroAnkou: TrainingOption = {
  ...ankou,
  id: "necro-ankou",
  members: true,
  method:
    "Fight ankou on the fourth floor of the Stronghold of Security with Necromancy, after Kili's Knowledge II gives you tier 40 weapons.",
  benefit:
    "Undead, so a salve amulet (e) adds damage; the Wiki's Necromancy guide lists them from 40. Their drops include death runes and herbs.",
  ...checked(NECRO, IRON_NECRO),
};
const armouredZombies: TrainingOption = {
  id: "armoured-zombies",
  title: "Armoured zombies",
  wiki: "Armoured_zombie",
  image: "Armoured_zombie.png",
  members: true,
  locations: ["Chaos Temple Dungeon"],
  sites: [
    {
      label: "Chaos Temple Dungeon armoured zombies",
      wiki: "Armoured_zombie",
      map: { x: 3242, y: 10025, plane: 0, mapId: 581 },
      access: "Hartwin in Varrock Palace's north-west tower teleports you in.",
    },
  ],
  method:
    "Fight the armoured zombies in the Chaos Temple Dungeon with Necromancy. They're aggressive and dense, so area-of-effect abilities keep hitting several.",
  benefit:
    "Very AFK on tier 60 armour with only your conjured ghost for healing; drops include planks, herbs, essence and charms.",
  requirements: ["Partial completion of Defender of Varrock"],
  gear: gear(
    60,
    "The Necromancy guide rates them AFK on tier 60 armour; level 85–86 zombies attack on sight and hit up to 297 in melee.",
  ),
  ...checked(NECRO),
};
const ravenousGhouls: TrainingOption = {
  id: "ravenous-ghouls",
  title: "Ravenous ghouls",
  wiki: "Ravenous_ghoul",
  image: "Ravenous_ghoul.png",
  members: true,
  locations: ["Slayer Tower Mausoleum"],
  sites: [
    {
      label: "Slayer Tower Mausoleum",
      wiki: "Ravenous_ghoul",
      map: { x: 4431, y: 7898, plane: 0, mapId: -1 },
      access:
        "Through the trapdoor in the south-east corner of the Slayer Tower.",
    },
  ],
  method:
    "Fight ravenous ghouls in the Slayer Tower Mausoleum with a blood essence equipped, which keeps them aggressive.",
  benefit:
    "The AFK alternative to rituals from 90: the Wiki puts it at up to 850,000 XP an hour. Their bones help make a demon horn necklace; other loot is poor.",
  requirements: [
    "Enter Morytania by completing Priest in Peril or defeating the Paterdomus mausoleum ghoul",
  ],
  gear: gear(
    80,
    "Level 105 ravenous ghouls have 14,500 life points and hit up to 595 in melee.",
  ),
  // The ghoul and mausoleum pages list no quest; Morytania's page gives its entry rule, quoted above.
  ...checked(NECRO, W + "Morytania", W + "Ravenous_ghoul"),
};
const necroAbyssals: TrainingOption = {
  ...abyssals,
  id: "necro-abyssals",
  method:
    "Fight abyssal demons with Necromancy; demon-slayer effects add damage. The Wiki's Necromancy guide prefers the Wilderness spawns, where they stay aggressive.",
  ...checked(NECRO, IRON_NECRO),
};

// Methods and plans rebuilt on 2026-12-15 from the current pay-to-play melee, Ranged and Magic guides, the free-to-play
// guides, Defence training and Pay-to-play Constitution training. Each guide marks itself as partly outdated since the
// 2023 combat XP changes, so the hourly rates below are the Wiki's own figures, not ones measured here.
// Spawn tiles are the LocLine tables on each creature's Wiki page; max hits and life points are from its infobox.
const NOW = "2026-12-15";
const gearNow = (minTier: number, reason: string) => ({
  minTier,
  reason,
  checked: NOW,
});
const checkedNow = (...sources: string[]) => ({ checked: NOW, sources });
const IRON_MELEE = W + "Ironman_Mode/Guide/Melee";

type Style = "melee" | "ranged" | "magic";
const GUIDE: Record<Style, string> = {
  melee: P2P_MELEE,
  ranged: P2P_RANGED,
  magic: P2P_MAGIC,
};

const bogolins = (style: Style): TrainingOption => ({
  id: "sanguine-bogolins",
  title: "Sanguine bogolins",
  wiki: "Sanguine_bogolin",
  image: "Sanguine_bogolin_(level_81).png",
  members: true,
  locations: ["Globin Village"],
  sites: [
    {
      label: "Globin Village sanguine bogolins",
      wiki: "Sanguine_bogolin",
      map: { x: 4630, y: 3158, plane: 0, mapId: 28 },
      access: "Needs partial completion of Heralds of Crimson.",
    },
  ],
  method:
    style === "melee"
      ? "Fight sanguine bogolins in Globin Village with a Havensilver weapon; they are weak to Havensilver and permanently aggressive."
      : style === "ranged"
        ? "Fight sanguine bogolins in Globin Village; they are permanently aggressive and vulnerable to Havensilver weapons."
        : "Fight sanguine bogolins in Globin Village with Corruption Blast from 70 Magic; they are permanently aggressive.",
  benefit: `The best XP the Wiki's ${style === "melee" ? "melee" : style === "ranged" ? "Ranged" : "Magic"} guide lists from 70: ${{ melee: "880,000 to 1,000,000+", ranged: "740,000 to 1,000,000+", magic: "625,000 to 800,000" }[style]} an hour, since they give 50% extra combat XP. ${
    style === "melee"
      ? "The Havensilver halberd +2 can be wielded at 60, but the damage makes them hard to fight that early."
      : style === "ranged"
        ? "The guide lists 65 Fletching for havensilver bolts +2."
        : "Corruption Blast is expensive but raises the rate a lot."
  }`,
  requirements: ["Partial completion of Heralds of Crimson"],
  risks:
    "They hit very hard and the village is crowded; sustaining health is difficult without Vampyrism or Soul Split.",
  gear: gearNow(
    80,
    "Level 81-89 sanguine bogolins are permanently aggressive, hit up to 1,240 in melee and have up to 9,450 life points.",
  ),
  ...checkedNow(GUIDE[style], W + "Sanguine_bogolin", W + "Heralds_of_Crimson"),
});
const vyrelords = (style: Style): TrainingOption => ({
  id: "vyrelords",
  title: "Vyrelords and vyreladies",
  wiki: "Vyrelord",
  image: "Vyrelord.png",
  members: true,
  locations: ["Darkmeyer"],
  sites: [
    {
      label: "Darkmeyer vyrelords",
      wiki: "Vyrelord",
      map: { x: 3603, y: 3325, plane: 0, mapId: 28 },
      access:
        "Upper tier of Darkmeyer; stand near the altar west of the bank so you can use prayers while they swarm you.",
    },
  ],
  method:
    "Fight vyrelords and vyreladies in Darkmeyer. They are permanently aggressive, so they come to you, and they attack from a 180 degree field of view.",
  benefit: `Fully AFK with decent healing: the Wiki puts it at ${{ melee: "490,000", ranged: "470,000", magic: "450,000" }[style]} XP an hour. Every kill restores prayer points${
    style === "magic"
      ? " and gives Prayer and Firemaking XP"
      : `, and a sunspear (${style}) gives 150,000 to 250,000 Prayer and Firemaking XP an hour`
  } once you have cremated vyre corpses at the columbarium.`,
  requirements: [
    "River of Blood",
    "Partial completion of The Branches of Darkmeyer, which the vyrelord page lists for the area",
  ],
  risks: "The area is crowded.",
  gear: gearNow(
    70,
    "Level 98 vyrelords attack on sight in groups, hit up to 672 with magic and have 11,370 life points.",
  ),
  ...checkedNow(GUIDE[style], W + "Vyrelord"),
});
const combatGhouls = (style: Style): TrainingOption => ({
  ...ravenousGhouls,
  id: "combat-ravenous-ghouls",
  method:
    "Fight ravenous ghouls in the Slayer Tower Mausoleum with a blood essence equipped, which keeps them permanently aggressive.",
  benefit: `The Wiki puts it at ${{ melee: "640,000", ranged: "660,000", magic: "550,000" }[style]} XP an hour. A demon horn necklace and a bone crusher fully sustain prayer, so with Soul Split${
    style === "melee" ? " (or Vampyrism and Protect from Melee)" : ""
  } it is fully AFK. The drops are bad.`,
  requirements: [
    "River of Blood, for the blood essence",
    "Enter Morytania by completing Priest in Peril or defeating the Paterdomus mausoleum ghoul",
  ],
  risks:
    "The mausoleum is crowded, and sustaining health is difficult without Soul Split.",
  gear: gearNow(
    70,
    "Level 105 ravenous ghouls are aggressive while you wear blood essence, have 14,500 life points and hit up to 595 in melee.",
  ),
  ...checkedNow(GUIDE[style], W + "Ravenous_ghoul"),
});
const abyssChinchompas: TrainingOption = {
  ...abyss,
  id: "abyss-chinchompas",
  title: "Abyss with chinchompas",
  method:
    "Stand in the south-west or south-east corner of the Abyss and throw chinchompas, which hit everything in a 3x3 area. Run to the other corner and back when the creatures stop attacking after 10 minutes.",
  benefit:
    "The Ranged guide calls chinchompas the best weapon whenever many monsters stack, and puts the Abyss at 250,000–400,000 XP an hour: about 350,000 at 60 and 425,000 at 70. Charms feed Summoning and ashes feed Prayer.",
  requirements: ["Enter the Abyss miniquest", "45 Ranged for chinchompas"],
  ...checkedNow(P2P_RANGED, ABYSS, W + "Chinchompa"),
};
const bandits: TrainingOption = {
  id: "bandit-camp",
  title: "Desert bandits",
  wiki: "Bandit_(Kharidian_Desert_Bandit_Camp)",
  image: "Bandit.png",
  members: true,
  locations: ["Kharidian Desert Bandit Camp"],
  sites: [
    {
      label: "Kharidian Desert Bandit Camp",
      wiki: "Bandit_(Kharidian_Desert_Bandit_Camp)",
      map: { x: 3159, y: 2977, plane: 0, mapId: 28 },
    },
  ],
  method:
    "Fight the bandits at the Kharidian Desert Bandit Camp while wearing a Saradominist or Zamorakian item, such as a ring of devotion, which makes them permanently aggressive.",
  benefit:
    "Very AFK and needs little or no food: the Wiki's Ranged and Magic guides both put it at about 100,000 XP an hour, less than the Abyss or the other Magic picks.",
  risks: "Lower XP an hour than the more active options.",
  gear: gearNow(
    20,
    "Level 54 bandits are only aggressive if you wear a god item, and hit up to 156 in melee.",
  ),
  ...checkedNow(
    P2P_RANGED,
    P2P_MAGIC,
    W + "Bandit_(Kharidian_Desert_Bandit_Camp)",
  ),
};
const waterfiends: TrainingOption = {
  id: "waterfiends",
  title: "Waterfiends",
  wiki: "Waterfiend",
  image: "Waterfiend.png",
  members: true,
  locations: ["Ancient Cavern"],
  sites: [
    {
      label: "Ancient Cavern waterfiends",
      wiki: "Waterfiend",
      map: { x: 1738, y: 5343, plane: 0, mapId: -1 },
      access: "Partial completion of the Barbarian Firemaking achievement.",
    },
  ],
  method:
    "Fight waterfiends, weak to bolts. The guide's AFK setup is for the aggressive level 102 waterfiends under Ghorrock, not the Ancient Cavern ones: use Soul Split and overloads, with a geyser titan or a beast of burden full of prayer potions, and move to the next room or up the ladder and back down every 10 minutes to reset their tolerance.",
  benefit:
    "The Wiki puts it at 150,000–400,000 XP an hour with elite void or Pernix and a high-level weapon. At Ghorrock it gives 450,000 an hour concentrating or 350,000 fully AFK on tier 70 armour and a tier 80 weapon, plus 100+ crimson charms.",
  requirements: [
    "The Temple at Senntisten, for the Ghorrock waterfiends",
    "92 Prayer for Soul Split; 96 Herblore for overloads is highly recommended",
    "Partial completion of the Barbarian Firemaking achievement, for the Ancient Cavern",
  ],
  supplies: [
    "20 prayer potions",
    "4 overloads",
    "2 geyser titan pouches",
    "2 sharks",
  ],
  gear: gearNow(
    70,
    "Level 107 waterfiends hit up to 800 with magic, ranged and melee; the guide's AFK method asks for at least tier 70 armour.",
  ),
  ...checkedNow(P2P_RANGED, W + "Waterfiend", W + "Waterfiend_(Ghorrock)"),
};
const bloodvelds: TrainingOption = {
  id: "bloodvelds",
  title: "Bloodvelds",
  wiki: "Bloodveld",
  image: "Bloodveld.png",
  members: true,
  locations: ["Slayer Tower bloodvelds"],
  sites: [
    {
      label: "Slayer Tower second floor bloodvelds",
      wiki: "Bloodveld",
      map: { x: 3407, y: 3542, plane: 1, mapId: 28 },
      access: "Second floor of the Slayer Tower.",
    },
  ],
  method:
    "Cast fire spells on bloodvelds on the second floor of the Slayer Tower.",
  benefit:
    "The Magic guide's first 50–60 pick at about 200,000 XP an hour, 512.5 XP a kill, with charms, food and alchables as drops.",
  requirements: [
    "50 Slayer",
    "Enter Morytania by completing Priest in Peril or defeating the Paterdomus mausoleum ghoul",
  ],
  gear: gearNow(
    40,
    "Level 52 bloodvelds hit up to 680 in melee and have 10,250 life points.",
  ),
  ...checkedNow(P2P_MAGIC, W + "Bloodveld"),
};
const wildZombies: TrainingOption = {
  id: "wilderness-zombies",
  title: "Wilderness zombies",
  wiki: "Zombie_(Wilderness)",
  image: "Zombie_(Wilderness,_1).png",
  locations: ["Graveyard of Shadows"],
  sites: [
    {
      label: "Graveyard of Shadows zombies",
      wiki: "Zombie_(Wilderness)",
      map: { x: 3219, y: 3686, plane: 0, mapId: 28 },
      access: "North-east of the Wilderness Crater lodestone.",
    },
  ],
  method:
    "Cast fire spells on the zombies in the Graveyard of Shadows. They are aggressive and gather close together.",
  benefit:
    "The Magic guide's 30–40 pick: 40 XP a kill, easy to kill, weak to fire and a low maximum hit. They drop herbs and charms.",
  risks: "It is in the Wilderness, so other players can attack you.",
  gear: gearNow(
    10,
    "Level 22 and 29 zombies attack on sight and hit up to 105 in melee, in the Wilderness where players can attack too.",
  ),
  ...checkedNow(P2P_MAGIC, W + "Zombie_(Wilderness)"),
};
const crocodiles: TrainingOption = {
  id: "crocodiles",
  title: "Crocodiles",
  wiki: "Crocodile",
  image: "Crocodile.png",
  members: true,
  locations: ["Sophanem crocodiles"],
  sites: [
    {
      label: "Crocodiles north of Sophanem",
      wiki: "Crocodile",
      map: { x: 3254, y: 2870, plane: 0, mapId: 28 },
      access: "Desert: bring heat protection.",
    },
  ],
  method: "Cast air spells on the crocodiles in the desert.",
  benefit:
    "The Magic guide's 40–50 pick: 145 XP a kill, weak to air, low defence and a low maximum hit. They drop nothing.",
  risks: "The desert heat drains you without protection.",
  gear: gearNow(
    10,
    "Level 77 crocodiles don't attack first and hit up to 116 in melee.",
  ),
  ...checkedNow(P2P_MAGIC, W + "Crocodile"),
};
const fetidZombies: TrainingOption = {
  id: "fetid-zombies",
  title: "Fetid zombies",
  wiki: "Fetid_zombie",
  image: "Fetid_zombie.png",
  members: true,
  locations: ["Wilderness crypt"],
  sites: [
    {
      label: "Wilderness crypt fetid zombies",
      wiki: "Fetid_zombie",
      map: { x: 3265, y: 3576, plane: 0, mapId: 28 },
      access: "In the Wilderness, north and west of Fort Forinthry.",
    },
  ],
  method:
    "Cast air spells on fetid zombies near the Wilderness crypt. They are permanently aggressive.",
  benefit:
    "The Magic guide's 40–50 pick: 250 XP a kill, weak to air, and you can't be logged out while in combat in the Wilderness, so it can be AFKed for over 15 minutes.",
  risks:
    "Wilderness threats. The guide recommends a blood amulet of fury, Protect from Melee and prayer restoration; Vampyrism gloves also heal.",
  gear: gearNow(
    30,
    "Level 66 fetid zombies attack on sight and hit up to 480 in melee, in the Wilderness where players can attack too.",
  ),
  ...checkedNow(P2P_MAGIC, W + "Fetid_zombie"),
};
const ivar: TrainingOption = {
  id: "ivar-king-of-bones",
  title: "Ivar, King of Bones",
  wiki: "Ivar,_King_of_Bones",
  image: "Ivar,_King_of_Bones.png",
  locations: ["Havenhythe Hollow Hill"],
  sites: [
    {
      label: "Hollow Hill, Havenhythe",
      wiki: "Ivar,_King_of_Bones",
      map: { x: 4348, y: 3424, plane: 0, mapId: 28 },
      access:
        "Instanced: use the bone pile, and re-enter every 2 kills to avoid slow respawns.",
    },
  ],
  method:
    "Fight Ivar in his Hollow Hill instance; he is weak to air spells. Use protection prayers so you don't have to run from his unique attacks.",
  benefit:
    "2,000 XP a kill, about 128,000 an hour by the Magic guide, plus a boss kill and colossal bones for Prayer. Instances are free to make.",
  requirements: ["Visions of Havenhythe"],
  risks:
    "Not weak to melee: the F2P melee guide needs 85 Attack with a tier 55 weapon for 100% accuracy.",
  gear: gearNow(
    50,
    "Level 206 Ivar has 40,000 life points and hits up to 1,250 with every style.",
  ),
  ...checkedNow(P2P_MAGIC, F2P_MELEE, W + "Ivar,_King_of_Bones"),
};
const mhekarnahz: TrainingOption = {
  id: "mhekarnahz",
  title: "Flesh-hatcher Mhekarnahz",
  wiki: "Flesh-hatcher_Mhekarnahz",
  image: "Flesh-hatcher_Mhekarnahz.png",
  members: true,
  locations: ["Flesh-hatcher Mhekarnahz resource dungeon"],
  sites: [
    {
      label: "Mhekarnahz resource dungeon entrance",
      wiki: "Flesh-hatcher_Mhekarnahz_resource_dungeon",
      map: { x: 3354, y: 3757, plane: 0, mapId: 28 },
      access:
        "Mysterious entrance in level 30 Wilderness. Prepare on the platform, then jump down the ledge to start the fight.",
    },
  ],
  method:
    "Fight Flesh-hatcher Mhekarnahz in his resource dungeon; he is weak to Ranged.",
  benefit:
    "9,375 XP a kill with a 50% combat experience boost: the Magic guide's 60–70 pick at 230,000 XP an hour, though it can't be fully AFKed.",
  requirements: ["40 Dungeoneering"],
  risks: "A Wilderness entrance and a 125,000 life point boss.",
  gear: gearNow(
    60,
    "Level 368 Flesh-hatcher Mhekarnahz has 125,000 life points and hits up to 1,750 with each style, with a 4,000 special.",
  ),
  ...checkedNow(
    P2P_MAGIC,
    W + "Flesh-hatcher_Mhekarnahz",
    W + "Flesh-hatcher_Mhekarnahz_resource_dungeon",
  ),
};
const muspahs: TrainingOption = {
  id: "muspahs",
  title: "Muspah",
  wiki: "Muspah",
  image: "Throwing_muspah.png",
  members: true,
  locations: ["Freneskae Cradle"],
  sites: [],
  locationNote: "The Cradle on Freneskae, reached after Fate of the Gods.",
  method:
    "Fight muspah in their instance with Ancient Magicks combat spells, which deal double damage to them. They are permanently aggressive.",
  benefit:
    "The Wiki puts it at 520,000 XP an hour and 1,000 XP a kill. Instanced, so no time is lost finding a world, and a good source of money.",
  requirements: [
    "Fate of the Gods",
    "76 Slayer to harm the muspah",
    "Ancient Magicks",
  ],
  risks:
    "Hard to survive for long without Soul Split; Vampyrism and a blood amulet of fury may be enough.",
  gear: gearNow(
    70,
    "Level 150 muspah are aggressive, have 20,000 life points and hit up to 500 with melee, ranged or magic.",
  ),
  ...checkedNow(P2P_MAGIC, W + "Muspah", W + "Force_muspah"),
};
const abyssalBeasts: TrainingOption = {
  id: "abyssal-beasts",
  title: "Abyssal beasts",
  wiki: "Abyssal_beast",
  image: "Abyssal_beast.png",
  members: true,
  locations: ["Wilderness abyssal beasts"],
  sites: [
    {
      label: "Wilderness abyssal beasts, north of the Bandit Camp",
      wiki: "Abyssal_beast",
      map: { x: 3058, y: 3738, plane: 0, mapId: 28 },
      access: "Wilderness: players can attack you.",
    },
  ],
  method:
    "Fight abyssal beasts in the Wilderness, where they never lose aggression, so you need no aggression potion or scrimshaw. The Wiki recommends an advanced gold accumulator and a spring cleaner.",
  benefit:
    "The Wiki puts it at 1,000,000 to 1,600,000 XP an hour, 1,950 a kill: one of the best AFK combat methods, and raw gold drops can cover the supplies.",
  requirements: [
    "105 Slayer, which can be boosted but must last the whole fight",
    "Best-in-slot gear and perks, a style-matched multicannon with the Restocking Cannon upgrade, and the Stone of Jas buff from the Glaacor cave for full efficiency",
  ],
  risks: "Wilderness threats.",
  gear: gearNow(
    90,
    "Level 119 abyssal beasts have 39,000 life points and hit up to 1,415 in melee; the guide asks for best-in-slot gear.",
  ),
  ...checkedNow(P2P_MAGIC, W + "Abyssal_beast"),
};
const bigTop: TrainingOption = {
  id: "big-top-bonanza",
  title: "Balthazar Beauregard's Big Top Bonanza",
  wiki: "Balthazar_Beauregard's_Big_Top_Bonanza",
  image: "Circus.png",
  members: true,
  locations: [],
  sites: [],
  locationNote:
    "The circus moves to another city every Wednesday at 00:00 GMT: look for the Distractions and Diversions icon on the world map and take a circus ticket from the ticket vendor.",
  method:
    "Give the Magic performance at the circus. It can be done once a week and takes a few minutes.",
  benefit:
    "The Wiki says a single visit easily reaches level 20 Magic. It also trains Ranged, Agility, Firemaking and Thieving.",
  requirements: ["Membership"],
  ...checkedNow(P2P_MAGIC, W + "Balthazar_Beauregard's_Big_Top_Bonanza"),
};
const superglass: TrainingOption = {
  id: "superglass-make",
  title: "Superglass Make",
  wiki: "Superglass_Make",
  image: "Superglass_Make_icon.png",
  members: true,
  locations: [],
  sites: [],
  locationNote:
    "Cast it anywhere, such as at a bank with a bank preset and a keybind.",
  method:
    "Cast Superglass Make once per tick with a keybind and a bank preset, turning buckets of sand and soda ash into molten glass without a furnace.",
  benefit:
    "78 XP a cast, up to 468,000 XP an hour, and it trains Crafting too. You must stockpile sand and soda ash first: both have a buy limit of 10,000.",
  requirements: ["77 Magic", "Dream Mentor", "The Lunar spellbook"],
  supplies: [
    "Buckets of sand",
    "Soda ash or seaweed",
    "Air, fire and astral runes",
  ],
  ...checkedNow(P2P_MAGIC, W + "Superglass_Make"),
};
const siftSoil: TrainingOption = {
  id: "sift-soil",
  title: "Sift Soil",
  wiki: "Sift_Soil",
  image: "Sift_Soil_icon.png",
  members: true,
  locations: [],
  sites: [],
  locationNote: "Cast it anywhere you have soil or an archaeological soil box.",
  method:
    "Cast Sift Soil on your soil: it screens up to 100 soil one at a time, and the master archaeologist's outfit cuts each to one tick.",
  benefit:
    "93 XP a cast, potentially over 500,000 XP an hour, at one astral rune a cast with a mud battlestaff or equivalent; low intensity and profitable with a high Archaeology level.",
  requirements: ["91 Magic", "The Lunar spellbook", "Soil from Archaeology"],
  supplies: ["Soil", "Mud battlestaff", "Astral runes"],
  ...checkedNow(P2P_MAGIC, W + "Sift_Soil"),
};

// Melee-only methods, the shared Defence and Constitution quests, and the minigames.
const warpedCockroaches: TrainingOption = {
  id: "catacomb-cockroaches",
  title: "Warped cockroaches and zombie spiders",
  wiki: "Warped_cockroach",
  image: "Warped_cockroach.png",
  locations: ["Lumbridge Catacombs"],
  sites: [
    {
      label: "Lumbridge Catacombs zombie spiders",
      wiki: "Zombie_spider",
      map: { x: 3981, y: 5551, plane: 0, mapId: 165 },
      access:
        "The second room of the Lumbridge Catacombs, after The Blood Pact.",
    },
  ],
  method:
    "Fight warped cockroaches and zombie spiders in the Lumbridge Catacombs with a fast weapon such as a bronze or iron 2h sword or a mace.",
  benefit:
    "Extremely fast spawns and very low defence, so they often die in one hit: the Wiki's free-to-play guide puts it at about 20,000 XP an hour, below troll chuckers.",
  requirements: ["The Blood Pact"],
  gear: gearNow(
    1,
    "Level 1 warped cockroaches and level 4 zombie spiders attack on sight but hit for little: at most 20 and 60 with ranged.",
  ),
  ...checkedNow(
    F2P_MELEE,
    F2P_RANGED,
    W + "Warped_cockroach",
    W + "The_Blood_Pact",
  ),
};
const strengthQuests: TrainingOption = {
  ...waterfallQuest,
  method:
    "Complete Waterfall Quest first. The Wiki's melee guide then lists Scorpion Catcher and Haunted Mine, which together take a fresh account to 41 Strength; check each quest's requirements before you start.",
  ...checkedNow(P2P_MELEE, IRON_MELEE),
};
const holyGrail: TrainingOption = {
  id: "holy-grail-xp",
  title: "Holy Grail",
  wiki: "Holy_Grail",
  image: "Holy_Grail.png",
  members: true,
  locations: [],
  sites: [
    {
      label: "King Arthur, Camelot",
      wiki: "King_Arthur",
      map: { x: 2764, y: 3515, plane: 0, mapId: 28 },
      access: "The quest starts with King Arthur in Camelot Castle.",
    },
  ],
  locationNote: "Camelot, west of Seers' Village.",
  method:
    "Complete Holy Grail. The Wiki's melee guide uses it to reach 31 Defence; the only required fight is the level 28 Black Knight Titan.",
  benefit:
    "15,300 Defence XP and 11,000 Prayer XP, with a fight the Ironman guide calls extremely easy.",
  requirements: [
    "Membership",
    "30 Attack, which Waterfall Quest provides",
    "Excalibur, from Merlin's Crystal",
  ],
  risks:
    "Bank your weapons and armour before taking the boat to Entrana; the quest page gives the full steps.",
  gear: gearNow(
    1,
    "The required fight is the level 28 Black Knight Titan, which the Ironman guide calls extremely easy; bring food anyway.",
  ),
  ...checkedNow(
    P2P_MELEE,
    IRON_MELEE,
    W + "Holy_Grail",
    W + "Defence_training",
  ),
};
const witchsHouse: TrainingOption = {
  id: "witchs-house-xp",
  title: "Witch's House",
  wiki: "Witch's_House",
  image: "Witch's_House.png",
  locations: [],
  sites: [
    {
      label: "Harvey, west of Falador",
      wiki: "Harvey",
      map: { x: 2924, y: 3355, plane: 0, mapId: 28 },
      access: "The quest starts with the crying boy Harvey west of Falador.",
    },
  ],
  locationNote: "West of Falador.",
  method:
    "Complete Witch's House, a free quest. The last fight is the witch's experiment, which changes form four times back to back, ending as a level 49 wolf; water spells work best.",
  benefit:
    "6,325 Constitution XP, enough to take a fresh account from 10 to 24 Constitution (the Wiki's melee guide says 23).",
  risks:
    "Bring food and a super set at low levels: the wolf has 8,000 life points.",
  gear: gearNow(
    10,
    "The witch's experiment fights as a level 16 chicken, level 23 giant spider, level 37 bear and level 49 wolf back to back.",
  ),
  ...checkedNow(
    P2P_MELEE,
    IRON_MELEE,
    W + "Witch's_House",
    W + "Pay-to-play_Constitution_training",
  ),
};
const soulWars: TrainingOption = {
  id: "soul-wars",
  title: "Soul Wars",
  wiki: "Soul_Wars",
  image: "Soul_Wars.png",
  members: true,
  locations: [],
  sites: [
    {
      label: "Soul Wars portal, Edgeville",
      wiki: "Soul_Wars",
      map: { x: 3083, y: 3473, plane: 0, mapId: 28 },
      access: "South-west of the Edgeville bank.",
    },
  ],
  locationNote: "The portal is south-west of the Edgeville bank.",
  method: "Play Soul Wars and spend your zeal on Constitution experience.",
  benefit:
    "Trains Constitution without gaining experience in other skills. The Wiki gives no hourly rate, so it is a side option rather than the fastest.",
  requirements: ["Membership"],
  gear: gearNow(
    1,
    "Soul Wars is a minigame where you fight other players and monsters; higher combat levels help but are not required.",
  ),
  ...checkedNow(W + "Pay-to-play_Constitution_training", W + "Soul_Wars"),
};
const pestControl: TrainingOption = {
  id: "pest-control",
  title: "Pest Control",
  wiki: "Pest_Control",
  image: "Pest_Control_gameplay.png",
  members: true,
  locations: [],
  sites: [],
  locationNote: "Board a lander at the Void Knights' Outpost.",
  method:
    "Play Pest Control: defend the Void Knight and destroy the portals, then spend void knight commendations on Constitution experience.",
  benefit:
    "Gives Constitution experience for killing pests and when you spend commendations. A safe minigame: you keep your items if you die. The Wiki gives no hourly rate.",
  requirements: [
    "Combat level 35 or higher (70 for the intermediate lander, 100 for the veteran)",
  ],
  gear: gearNow(
    1,
    "Pest Control is a safe minigame and the Wiki advises against bringing food or potions, so no minimum gear is needed.",
  ),
  ...checkedNow(W + "Pay-to-play_Constitution_training", W + "Pest_Control"),
};

// Methods added on 2026-12-23 from the same guides; monster figures are from each creature's Wiki infobox.
const ADDED = "2026-12-23";
const gearAdded = (minTier: number, reason: string) => ({
  minTier,
  reason,
  checked: ADDED,
});
const checkedAdded = (...sources: string[]) => ({ checked: ADDED, sources });

const starterQuests: TrainingOption = {
  id: "magic-starter-quests",
  title: "Imp Catcher and Witch's Potion",
  wiki: "Imp_Catcher",
  image: "Imp_Catcher.png",
  locations: [],
  sites: [],
  locationNote:
    "Imp Catcher starts at the Wizards' Tower, south of Draynor Village; Witch's Potion starts in Rimmington.",
  method:
    "Finish Imp Catcher, which starts with Wizard Mizgog in the Wizards' Tower, then the Witch's Potion miniquest with Hetty in Rimmington. Use the Imp Catcher lamp for its Magic XP.",
  benefit:
    "875 and 325 Magic XP, 1,200 in all: enough for a new account to reach level 10 without buying a rune.",
  supplies: ["Bowl of hot water", "Burnt meat", "Onion", "Rat's tail"],
  gear: gearAdded(
    1,
    "The only fights are the level 5 choleric imp and a level 1 rat, so any gear will do.",
  ),
  ...checkedAdded(
    F2P_MAGIC,
    W + "Imp_Catcher",
    W + "Witch's_Potion_(miniquest)",
  ),
};
const enchantJewellery: TrainingOption = {
  id: "enchant-jewellery",
  title: "Enchant jewellery",
  wiki: "Lvl-1_Enchant",
  image: "Lvl-1_Enchant_icon.png",
  locations: [],
  sites: [],
  locationNote: "Cast it at any bank.",
  method:
    "From level 7, cast Lvl-1 Enchant on sapphire necklaces to make games necklaces. From 27, switch to Lvl-2 Enchant on emerald amulets. One cast works through every matching item in your backpack.",
  benefit:
    "17.5 XP each, about 48,000 XP an hour, then 37 XP each from 27. An Ironman can use the jewellery they make while training Crafting.",
  requirements: ["7 Magic for sapphire; 27 for emerald"],
  supplies: [
    "Cosmic runes",
    "Sapphire necklaces or strung emerald amulets",
    "Staff of water, then staff of air",
  ],
  risks: "Each item uses a cosmic rune.",
  ...checkedAdded(F2P_MAGIC, W + "Lvl-1_Enchant", W + "Lvl-2_Enchant"),
};
const cityTeleports: TrainingOption = {
  id: "city-teleports",
  title: "City teleports",
  wiki: "Varrock_Teleport",
  image: "Varrock_Teleport_icon.png",
  account: "regular",
  locations: [],
  sites: [],
  locationNote: "Cast them anywhere; you do not need to walk back.",
  method:
    "Cast Varrock Teleport over and over from level 25, Lumbridge Teleport from 31 and Falador Teleport from 37. With a staff of air, each cast costs one law rune and one fire, earth or water rune.",
  benefit:
    "No combat or banking: about 65,000 XP an hour at Varrock, 75,000 at Lumbridge and 88,000 at Falador, at 35, 41 and 48 XP a cast.",
  requirements: ["25 Magic"],
  supplies: ["Law runes", "Staff of air", "Fire, earth or water runes"],
  risks: "Every cast uses a law rune, so check the price first.",
  ...checkedAdded(
    F2P_MAGIC,
    W + "Varrock_Teleport",
    W + "Lumbridge_Teleport",
    W + "Falador_Teleport",
  ),
};
const superheatItem: TrainingOption = {
  id: "superheat-item",
  title: "Superheat Item",
  wiki: "Superheat_Item",
  image: "Superheat_Item_icon.png",
  locations: [],
  sites: [],
  locationNote: "Cast it at any bank, or where you mine.",
  method:
    "From level 43, cast Superheat Item on ore in your backpack to make bars without a furnace, using a bank preset to swap bars for ore. It does not interrupt mining, so you can also cast it as you mine.",
  benefit:
    "53 XP a cast, up to about 94,000 Magic XP an hour, plus the normal Smithing XP. An Ironman gets bars they need anyway for the cost of a nature rune each.",
  requirements: [
    "43 Magic",
    "The Smithing level to smelt the bar, such as 30 for mithril",
  ],
  supplies: [
    "Nature rune",
    "Staff of fire",
    "Ore, and coal if the bar needs it",
  ],
  risks: "You must click each bar, and noted ore does not work.",
  ...checkedAdded(F2P_MAGIC, P2P_MAGIC, W + "Superheat_Item"),
};
const exiledKalphites: TrainingOption = {
  id: "exiled-kalphites",
  title: "Exiled kalphites",
  wiki: "Exiled_kalphite_guardian",
  image: "Exiled_kalphite_guardian.png",
  members: true,
  locations: ["Exiled Kalphite Hive"],
  sites: [
    {
      label: "Exiled Kalphite Hive guardians",
      wiki: "Exiled_kalphite_guardian",
      map: { x: 109, y: 19, plane: 0, mapId: 45 },
      access:
        "The Wiki's best spot is outside the entrance to the Exiled Kalphite Queen's boss room.",
    },
  ],
  method:
    "Fight the exiled kalphites outside the entrance to the Exiled Kalphite Queen's boss room. They are permanently aggressive. A charming potion doubles the charm drops.",
  benefit:
    "About 230,000 Magic XP an hour, slower than bogolins or the Abyss, but with very common crimson and blue charms. Pick it when you also need Summoning.",
  supplies: ["Charming potion", "Food"],
  risks: "They attack in groups, so bring healing.",
  gear: gearAdded(
    70,
    "Level 98 guardians and marauders attack on sight in groups and hit up to 280 in melee and with magic.",
  ),
  ...checkedAdded(P2P_MAGIC, W + "Exiled_kalphite_guardian"),
};
const shatteredWorlds: TrainingOption = {
  id: "shattered-worlds-combat",
  title: "Shattered Worlds",
  wiki: "Shattered_Worlds",
  image: "Shattered_Worlds.png",
  members: true,
  locations: ["Shattered Worlds"],
  sites: [
    {
      label: "Shattered Worlds lobby",
      wiki: "Shattered_Worlds",
      map: { x: 2678, y: 2679, plane: 0 },
    },
  ],
  method:
    "Fight through the worlds with your own armour and weapons, and stay around worlds 70 to 80. Skip the Feeling Pumped mutator, which cuts the combat XP you earn.",
  benefit:
    "A very good source of combat XP from world 50 up, though the Wiki gives no hourly rate. It also pays shattered anima for Bladed Dive and slayer masks, and death is safe.",
  supplies: ["Food", "Prayer potions"],
  risks:
    "Each world is harder than the last, and you bank and save progress only at the checkpoint after every 5 worlds.",
  gear: gearAdded(
    70,
    "Monster levels, life points and damage rise with every world, and the guides train around worlds 70-80 in your own armour and weapons.",
  ),
  ...checkedAdded(P2P_MELEE, P2P_RANGED, P2P_MAGIC, W + "Shattered_Worlds"),
};
const corruptedCreatures: TrainingOption = {
  id: "corrupted-creatures",
  title: "Corrupted creatures",
  wiki: "Sophanem_Slayer_Dungeon",
  image: "Corrupted_scorpion.png",
  members: true,
  locations: [],
  sites: [],
  locationNote:
    "The Sophanem Slayer Dungeon; its entrance is south of the temple of Icthlarin in Sophanem.",
  method:
    "Fight corrupted creatures in the Sophanem Slayer Dungeon with an aggression potion or a scrimshaw of aggression. Start with corrupted scorpions at 88 Slayer, and set the dungeon chest to collect the drops.",
  benefit:
    "You can AFK them for a very long time: about 500,000 XP an hour on tier 90 gear, with Slayer XP when they are your assignment.",
  requirements: [
    "88 Slayer for scorpions; the others need 91 or more",
    "Partial completion of Icthlarin's Little Helper",
  ],
  supplies: ["Feathers of Ma'at", "Aggression potion", "Food"],
  risks:
    "Nothing here dies without a Feather of Ma'at, and each kill uses one unless you have the Menaphos reputation unlock.",
  gear: gearAdded(
    80,
    "Level 98 corrupted scorpions have 9,000 life points and hit up to 672 with every style; the guide's rate assumes tier 90 gear.",
  ),
  ...checkedAdded(
    P2P_MELEE,
    W + "Sophanem_Slayer_Dungeon",
    W + "Corrupted_creature",
    W + "Corrupted_scorpion",
  ),
};
const SLAYER_GUIDE = W + "Slayer_training";
const naturalHistoryQuiz: TrainingOption = {
  id: "natural-history-quiz",
  title: "Natural history quiz",
  wiki: "Natural_history_quiz",
  image: "Natural_history_quiz.png",
  members: true,
  locations: ["Varrock"],
  sites: [
    {
      label: "Varrock Museum basement",
      wiki: "Natural_history_quiz",
      map: { x: 1759, y: 4955, plane: 0, mapId: 119 },
    },
  ],
  method:
    "Go to the basement of Varrock Museum, speak to Orlando Smith and answer three questions at each of the 14 displays. The answers are on the Wiki page.",
  benefit:
    "One visit gives 1,000 Slayer and 1,000 Hunter XP with no fighting. The Wiki uses it for Slayer 1 to 9.",
  requirements: ["Membership"],
  risks: "None. It can be done once.",
  gear: gearAdded(1, "The quiz has no fighting, so any gear will do."),
  ...checkedAdded(SLAYER_GUIDE, W + "Natural_history_quiz"),
};
const soulReaper: TrainingOption = {
  id: "soul-reaper",
  title: "Soul Reaper boss tasks",
  wiki: "Soul_Reaper",
  image: "Death's_Store.png",
  members: true,
  locations: ["Draynor Village"],
  sites: [
    {
      label: "Death's Hourglass, by the Draynor lodestone",
      wiki: "Death's_Hourglass",
      map: { x: 3105, y: 3307, plane: 0 },
      access: "The hourglass leads to Death's office.",
    },
  ],
  method:
    "Enter Death's office by the hourglass next to the Draynor lodestone and ask Death for a boss task. After the first one, use the grim gem to get the next. Turn off group, skilling and extended tasks.",
  benefit:
    "The Wiki rates it at 100,000 to 250,000 Slayer XP an hour from 45 to 75, well ahead of normal tasks at those levels. You also earn Slayer points and reaper points. The XP comes at the end of each task.",
  requirements: [
    "45 Slayer",
    "50 combat",
    "5 normal Slayer tasks done before it pays Slayer points",
  ],
  supplies: ["Boss gear", "Food", "Teleport"],
  risks: "These are bosses, so you can die. A reroll costs 30 Slayer points.",
  gear: gearAdded(
    60,
    "Tasks range from the Barrows Brothers and the Giant mole up to God Wars bosses such as General Graardor.",
  ),
  ...checkedAdded(SLAYER_GUIDE, W + "Soul_Reaper"),
};
const corruptedScarabs: TrainingOption = {
  id: "corrupted-scarabs",
  title: "Corrupted scarabs in Menaphos",
  wiki: "Corrupted_Scarab_(Menaphos)",
  image: "Corrupted_Scarab_(Menaphos).png",
  members: true,
  account: "ironman",
  locations: ["Menaphos & Sophanem"],
  sites: [],
  locationNote: "They appear at the Shifting Tombs entrances in Menaphos.",
  method:
    "When the game announces scarabs in Menaphos, burst them at the Shifting Tombs entrances. Each event lasts 5 minutes and comes back every 60 to 120 minutes on each world.",
  benefit:
    "Sixty scarabs a day give at least 72,320 Slayer XP at 99 Slayer with XP boosts, and less at lower levels. Each burst also drops coins, about 1,232 on average, which suits an early ironman.",
  requirements: ["The Jack of Spades"],
  supplies: ["Food"],
  risks:
    "Each burst costs about a sixteenth of your maximum life points, and a ring of life does not trigger.",
  gear: gearAdded(
    1,
    "Bursting a scarab is not a fight: it costs a share of your life points whatever you wear.",
  ),
  ...checkedAdded(
    W + "Corrupted_Scarab_(Menaphos)",
    W + "Ironman_Mode/Guide/Slayer",
  ),
};
const abyssalSavages: TrainingOption = {
  id: "abyssal-savages",
  title: "Abyssal savages",
  wiki: "Abyssal_savage",
  image: "Abyssal_savage.png",
  members: true,
  locations: ["Wilderness"],
  sites: [
    {
      label: "Abyssal savages, west of the Rogues' Castle",
      wiki: "Abyssal_savage",
      map: { x: 3216, y: 3924, plane: 0, mapId: 28 },
      access: "Deep Wilderness: players can attack you.",
    },
  ],
  method:
    "Fight abyssal savages west of the Rogues' Castle in the deep Wilderness. The Senntisten Asylum is the other spot, outside the Wilderness.",
  benefit:
    "The Wiki puts them at up to 900,000 Necromancy XP an hour from 80 and 1.1 million from 90, AFK. They always drop infernal ashes and sometimes 100 to 140 noted pure essence.",
  requirements: ["95 Slayer"],
  supplies: ["Tier 80 or better Necromancy gear", "Food or Soul Split"],
  risks:
    "The best spot is deep Wilderness, where other players can attack. The Chaos Elemental can attack you on its east side.",
  gear: gearAdded(
    80,
    "Level 111 abyssal savages have 15,000 life points and hit up to 816 with magic.",
  ),
  ...checkedAdded(NECRO, W + "Abyssal_savage"),
};
const greaterNecroplasm: TrainingOption = {
  id: "greater-necroplasm",
  title: "Greater necroplasm",
  wiki: "Greater_necroplasm_(ritual)",
  image: "Greater_necroplasm.png",
  members: true,
  account: "ironman",
  locations: ["City of Um"],
  sites: [ritualSite],
  method:
    "At level 60 draw one Elemental I, two Elemental II and two Reagent II glyphs with six light sources, then use 200 lesser necroplasm. Each ritual makes 100 greater necroplasm and 7 ectoplasm. Tend the disturbances.",
  benefit:
    "An ironman needs greater necroplasm for greater ink, and the Wiki's Ironman guide starts the 60 to 90 stretch by stocking it. Each ritual gives 1,480 base XP plus disturbance XP. No hourly rate is given.",
  requirements: ["60 Necromancy"],
  supplies: [
    "200 lesser necroplasm",
    "13 Basic ghostly ink",
    "10 Regular ghostly ink",
    "Basic ritual candles",
  ],
  risks:
    "It adds no souls, so keep running communion for talents. Below 90 the Um site has fewer glyph spots; the Ungael site opens them all.",
  gear: gearAdded(1, "A ritual is not a fight, so no minimum gear is needed."),
  ...checkedAdded(W + "Greater_necroplasm_(ritual)", IRON_NECRO, NECRO),
};

// Plans. Each row is the range that ends at its first value (the last row ends at the skill's cap).
const meleeRows = (
  first: TrainingOption[],
  second: TrainingOption[],
  abyssRow: TrainingOption[] = [abyss, ankou, iceGiants, moss],
): Row[] => [
  [20, "Learn combat", first],
  [50, "Build up on stronger targets", second],
  [70, "Train in the Abyss and on groups", abyssRow],
  [
    80,
    "Sanguine bogolins and free AFK spots",
    [bogolins("melee"), abyss, ankou, ivar, iceGiants, hellhounds],
  ],
  [
    99,
    "AFK ghouls and vyrelords",
    [
      bogolins("melee"),
      combatGhouls("melee"),
      vyrelords("melee"),
      corruptedCreatures,
      shatteredWorlds,
      abyss,
      ankou,
      hellhounds,
    ],
  ],
];
// Blue dragons stay on the shared Defence and Constitution list and the Ranged list: the current guides no longer name adult blue dragons.
const DEFENCE_ROW = [abyss, dragons, ankou, iceGiants, moss];
const MELEE_START = [trolls, warpedCockroaches, chicken, cows];
const MELEE_MID = [rockCrabs, fleshCrawlers, giants, moss];

const RANGED_PLAN: Row[] = [
  [20, "Learn combat", [trolls, chicken, cows]],
  [50, "Build up on stronger targets", [chaosDruids, fleshCrawlers, giants]],
  [
    70,
    "Abyss, bandits and chinchompas",
    [abyssChinchompas, bandits, dragons, catablepons, lesserDemons],
  ],
  [
    80,
    "Sanguine bogolins",
    [bogolins("ranged"), abyssChinchompas, skoblins, catablepons, lesserDemons],
  ],
  [
    99,
    "AFK ghouls, vyrelords and waterfiends",
    [
      bogolins("ranged"),
      combatGhouls("ranged"),
      vyrelords("ranged"),
      waterfiends,
      shatteredWorlds,
      abyssChinchompas,
      skoblins,
      lesserDemons,
    ],
  ],
];
const MAGIC_PLAN: Row[] = [
  [
    20,
    "Big Top Bonanza and troll brutes",
    [bigTop, starterQuests, trollBrutes, enchantJewellery],
  ],
  [
    40,
    "Wilderness zombies and giants",
    [wildZombies, iceGiants, giants, cityTeleports, enchantJewellery],
  ],
  [
    50,
    "Crocodiles and fetid zombies",
    [crocodiles, fetidZombies, iceGiants, lesserDemons, ankou, superheatItem],
  ],
  [
    60,
    "Bloodvelds, ankou, Ivar and bandits",
    [
      bloodvelds,
      bandits,
      ankou,
      ivar,
      lesserDemons,
      superheatItem,
      highAlchemy,
    ],
  ],
  [
    70,
    "Mhekarnahz and the Abyss",
    [mhekarnahz, abyss, ankou, lesserDemons, highAlchemy],
  ],
  [
    80,
    "Sanguine bogolins",
    [
      bogolins("magic"),
      abyss,
      exiledKalphites,
      superglass,
      ankou,
      lesserDemons,
      highAlchemy,
    ],
  ],
  [
    99,
    "Muspah, ghouls and vyrelords",
    [
      muspahs,
      combatGhouls("magic"),
      vyrelords("magic"),
      bogolins("magic"),
      shatteredWorlds,
      abyss,
      superglass,
      siftSoil,
      ankou,
      highAlchemy,
    ],
  ],
  [
    120,
    "Abyssal beasts",
    [
      abyssalBeasts,
      muspahs,
      combatGhouls("magic"),
      bogolins("magic"),
      vyrelords("magic"),
      shatteredWorlds,
      siftSoil,
      ankou,
      lesserDemons,
      highAlchemy,
    ],
  ],
];

export const COMBAT_SKILLS: SkillRecord[] = [
  combatSkill(
    "Attack",
    120,
    "Train melee accuracy and unlock stronger melee weapons.",
    "Select Attack experience in Gameplay > Combat & Action Bar > Combat XP; match weapon type to the target's weakness.",
    ["Suitable melee weapon", "Armour", "Food"],
    "Pay-to-play_melee_training",
    meleeRows([waterfallQuest, ...MELEE_START], MELEE_MID),
  ),
  combatSkill(
    "Defence",
    99,
    "Improve survivability and unlock protective armour.",
    "Select Defence experience in combat settings; Defence can be trained with your chosen combat style.",
    ["Suitable weapon and armour", "Food"],
    "Defence_training",
    meleeRows(
      [holyGrail, trolls, warpedCockroaches, chicken, cows],
      [holyGrail, ...MELEE_MID],
      DEFENCE_ROW,
    ),
  ),
  combatSkill(
    "Strength",
    120,
    "Improve melee damage through combat.",
    "Select Strength experience in combat settings; upgrade weapons using Attack and match their type to the target's weakness.",
    ["Suitable melee weapon", "Armour", "Food"],
    "Pay-to-play_melee_training",
    meleeRows([strengthQuests, ...MELEE_START], MELEE_MID),
  ),
  combatSkill(
    "Constitution",
    99,
    "Increase life points by fighting with any combat style.",
    "Constitution experience accompanies combat; use the style and equipment appropriate to the target.",
    ["Suitable combat equipment", "Food"],
    "Pay-to-play_Constitution_training",
    meleeRows(
      [witchsHouse, ...MELEE_START],
      [
        rockCrabs,
        pestControl,
        soulWars,
        fleshCrawlers,
        giants,
        moss,
        witchsHouse,
      ],
      DEFENCE_ROW,
    ),
  ),
  combatSkill(
    "Ranged",
    120,
    "Fight from a distance using ranged weapons and abilities.",
    "Select Ranged experience; a chargebow needs no ammunition, while other weapons need compatible ammunition.",
    ["Ranged weapon", "Compatible ammunition if needed", "Food"],
    "Pay-to-play_Ranged_training",
    RANGED_PLAN,
  ),
  combatSkill(
    "Magic",
    120,
    "Use spells for combat, travel and utility.",
    "Select Magic experience and a combat spell; match elemental weakness when practical. A staff of air supplies air runes.",
    ["Magic weapon", "Runes for the chosen spell", "Food"],
    "Pay-to-play_Magic_training",
    MAGIC_PLAN,
  ),
  PRAYER,
  {
    name: "Slayer",
    category: "Combat",
    icon: "Slayer.png",
    description: "Complete assignments and unlock specialised monsters.",
    goal: 20,
    payoff:
      "Unlock creatures and assignments as Slayer and combat levels rise.",
    wiki: "Slayer",
    trainingWiki: "Slayer_training",
    maxLevel: 120,
    freeToPlayCap: 5,
    stages: [
      stage(
        1,
        5,
        "Try Slayer",
        "Take a task from Jacquelyn; free Slayer experience stops at level 5.",
        [jacquelyn, naturalHistoryQuiz],
        false,
        ["Combat equipment", "Food"],
      ),
      stage(
        5,
        30,
        "Build assignments",
        "Continue assignments after subscribing; Vannaka requires combat level 30, not Slayer level 30.",
        [{ ...jacquelyn, members: true }, vannaka, naturalHistoryQuiz],
        true,
      ),
      stage(
        30,
        35,
        "Advance assignments",
        "Continue Vannaka assignments while preparing for Smoking Kills.",
        [vannaka],
        true,
      ),
      stage(
        35,
        75,
        "Unlock Sumona",
        "Complete Smoking Kills and use Sumona once you also reach 90 combat; otherwise continue Vannaka.",
        [vannaka, sumona, soulReaper, corruptedScarabs],
        true,
      ),
      stage(
        75,
        90,
        "Advanced masters",
        "Kuradal requires 110 combat and Ancient Cavern access; gargoyles require 75 Slayer and a finisher. Continue Vannaka if advanced masters are locked.",
        [
          vannaka,
          sumona,
          kuradal,
          {
            ...gargoyles,
            method:
              "When assigned gargoyles, fight them on the Slayer Tower's third floor and finish them with a rock hammer.",
          },
          {
            ...abyssals,
            method:
              "At 85 Slayer, fight abyssal demons when assigned to earn Slayer experience.",
          },
          soulReaper,
          corruptedScarabs,
        ],
        true,
      ),
      stage(
        90,
        120,
        "Advanced Slayer",
        "Choose Laniakea at 120 combat or Kuradal at 110 combat; continue Vannaka if their requirements are unmet.",
        [
          vannaka,
          laniakea,
          kuradal,
          {
            ...abyssals,
            method:
              "Fight abyssal demons when assigned to earn Slayer experience.",
          },
          corruptedScarabs,
        ],
        true,
      ),
    ],
    membersNote:
      "The free trial ends at level 5. Assignment eligibility is separate from the Slayer level displayed in a stage.",
  },
  SUMMONING_SKILL,
  {
    name: "Necromancy",
    category: "Combat",
    icon: "Necromancy.png",
    description: "Fight with Necromancy and perform rituals in the City of Um.",
    goal: 20,
    payoff: "Unlock abilities and advance the Well of Souls.",
    wiki: "Necromancy",
    trainingWiki: "Necromancy_training",
    maxLevel: 120,
    freeToPlayCap: 20,
    stages: [
      stage(
        1,
        20,
        "Enter the Underworld",
        "Complete Necromancy! via the portal north of Draynor; lesser communion unlocks at level 5.",
        [combatNecro, ritual],
      ),
      stage(
        20,
        40,
        "Upgrade with Kili",
        "After subscribing, complete Kili Row and Rune Mythos, and check each equipment upgrade's materials.",
        [memberNecro, memberRitual],
        true,
      ),
      stage(
        40,
        60,
        "Develop talents and equipment",
        "Fight undead with Necromancy and continue Kili's tasks every 10 levels.",
        [necroAnkou, memberNecro, memberRitual],
        true,
      ),
      stage(
        60,
        90,
        "Greater communion",
        "Use greater communion for souls; fight AFK undead and kalphites between rituals, and improve equipment every 10 levels.",
        [
          armouredZombies,
          marauders,
          greaterRitual,
          greaterNecroplasm,
          necroAbyssals,
          abyssalSavages,
        ],
        true,
      ),
      stage(
        90,
        120,
        "Powerful communion",
        "Powerful communion is the fastest XP; AFK combat is slower but needs no materials.",
        [
          powerfulRitual,
          greaterNecroplasm,
          ravenousGhouls,
          abyssalSavages,
          necroAbyssals,
        ],
        true,
      ),
    ],
    membersNote:
      "The free trial ends at level 20; levels 20–120 require membership.",
  },
];
