import type { ItemReference, SkillRecord } from "./data.ts";
import type { LocationRecord } from "./locations.ts";
import { COOKING } from "./skills/cooking.ts";
import { FIREMAKING } from "./skills/firemaking.ts";
import { FLETCHING } from "./skills/fletching.ts";
import { WOODCUTTING } from "./skills/woodcutting.ts";
import { CRAFTING } from "./skills/crafting.ts";
import { FARMING } from "./skills/farming.ts";
import { HERBLORE } from "./skills/herblore.ts";
import { HUNTER } from "./skills/hunter.ts";

export const ARTISAN_SKILLS: SkillRecord[] = [
  COOKING,
  WOODCUTTING,
  FLETCHING,
  FIREMAKING,
  CRAFTING,
  HERBLORE,
  FARMING,
  HUNTER,
];

// Location images are the files shown by their linked Wiki articles.
export const ARTISAN_LOCATIONS: Record<string, LocationRecord> = {
  "Het's Oasis": {
    name: "Het's Oasis",
    wiki: "Het's Oasis",
    image: "Het's_Oasis.png",
    members: false,
    summary:
      "The three acadia trees west of the oasis can be cut in free play from 50 Woodcutting.",
  },
  "Taverley tree patch": {
    name: "Taverley tree patch",
    wiki: "Tree patch",
    image: "Taverley.png",
    members: true,
    summary: "A tree-growing plot beside Taverley's farming area.",
    access:
      "Use the tree plot, not Farmer Jones' separate potato patch. Bring the appropriate sapling and farming tools.",
  },
  "Seers' Village": {
    name: "Seers' Village",
    wiki: "Seers' Village",
    image: "Seers'_Village.png",
    members: true,
    summary:
      "Kandarin village with a bank and magic trees by the Ranging Guild to the south-west.",
  },
  "Manor Farm": {
    name: "Manor Farm",
    wiki: "Manor Farm",
    image: "Manor_Farm.png",
    members: true,
    summary: "Player-owned farm north of East Ardougne.",
    access:
      "Start the farm tutorial with Granny Potterington; 17 Farming and 20 Construction are required.",
  },
  Anachronia: {
    name: "Anachronia",
    wiki: "Anachronia",
    image: "Anachronia.png",
    members: true,
    summary:
      "Island with Hunter grounds, Big Game Hunter encounters and the dinosaur farm.",
    access:
      "Travel from the Varrock Dig Site; individual activities have additional requirements.",
  },
  "Ithell harps": {
    name: "Ithell harps",
    wiki: "Harmonium",
    image: "Harmonic_dust.png",
    members: true,
    summary:
      "Harmoniums in Prifddinas yield harmonic dust while training Crafting.",
    access:
      "Complete Plague's End to enter Prifddinas and visit the Ithell district.",
  },
  "Eternal magic grove": {
    name: "Eternal magic grove",
    wiki: "Eternal magic tree",
    image: "Eternal_magic_tree.png",
    members: true,
    summary: "Eternal magic trees in the Piscatoris Hunter area.",
    access:
      "Travel north-west of Eagles' Peak; fairy ring AKQ is nearby if unlocked.",
  },
  Taverley: {
    name: "Taverley",
    wiki: "Taverley",
    image: "Taverley.png",
    members: false,
    summary:
      "A free-play village with a bank, Jatix's stall and Ramsey's range.",
    access:
      "Walk south from Burthorpe; activate the lodestone before relying on its teleport.",
  },
  "Taverley potato patch": {
    name: "Taverley potato patch",
    wiki: "Potato patch",
    image: "Potato_patch_(clean).png",
    members: false,
    summary:
      "Farmer Jones tends this potato-only patch beside the Taverley flax field.",
    access: "The nearby tree patch is a separate members' training option.",
  },
  "Falador farm": {
    name: "Falador farm",
    wiki: "Falador farm",
    image: "Falador_Farm.png",
    members: false,
    summary: "A farm south of Falador, with allotments on its north-east edge.",
    access:
      "The normal allotment training in this guide requires a members' world.",
  },
  "Taverley Hunter area": {
    name: "Taverley Hunter area",
    wiki: "Taverley Hunter area",
    image: "Taverley_hunting_area_kebbit_location.png",
    members: false,
    summary: "Ayleth's camp and birds are north of Taverley's stone circle.",
    access:
      "The bird area is free-play accessible; free Hunter experience stops at level 5.",
  },
  "Feldip Hunter area": {
    name: "Feldip Hunter area",
    wiki: "Feldip Hunter area",
    image: "Feldip_Hunter_area.png",
    members: true,
    summary:
      "Hunter grounds north of Oo'glog with tropical wagtails near the hunting expert.",
    access:
      "Members can walk south through Feldip or use the Oo'glog lodestone once activated; quest transport routes have separate requirements.",
  },
  "Canifis Hunter area": {
    name: "Canifis Hunter area",
    wiki: "Canifis Hunter area",
    image: "Green_salamander_(Hunter).png",
    members: true,
    summary: "Net-trapping grounds for green salamanders.",
    access: "Members; travel south of the Werewolf Agility Course.",
  },
  "Uzer Hunter area": {
    name: "Uzer Hunter area",
    wiki: "Uzer Hunter area",
    image: "Orange_salamander_(Hunter).png",
    members: true,
    summary: "Desert net-trapping grounds for orange salamanders.",
    access: "Members; bring water or equivalent desert heat protection.",
  },
  "Harmony Island": {
    name: "Harmony Island",
    wiki: "Harmony Island",
    image: "Harmony_island.png",
    members: true,
    summary: "An island allotment available after The Great Brain Robbery.",
    access: "Complete The Great Brain Robbery.",
  },
};

// Inventory filenames are taken from the linked Wiki skill, recipe and item pages.
export const ARTISAN_ITEMS: ItemReference[] = [
  {
    name: "Headless shaft",
    wiki: "Headless shaft",
    image: "Headless_shaft_5.png",
    aliases: ["headless shafts"],
  },
  {
    name: "Willow sapling",
    wiki: "Willow sapling",
    image: "Willow_sapling.png",
  },
  { name: "Yew sapling", wiki: "Yew sapling", image: "Yew_sapling.png" },
  { name: "Magic sapling", wiki: "Magic sapling", image: "Magic_sapling.png" },
  { name: "Spade", wiki: "Spade", image: "Spade.png" },
  { name: "Seed dibber", wiki: "Seed dibber", image: "Seed_dibber.png" },
  { name: "Jungle logs", wiki: "Jungle logs", image: "Jungle_logs.png" },
  {
    name: "Wooden spear",
    wiki: "Wooden spear",
    image: "Wooden_spear.png",
    aliases: ["wooden spears"],
  },
  {
    name: "Raw lobster",
    wiki: "Raw lobster",
    image: "Raw_lobster.png",
    aliases: ["raw lobsters"],
  },
  {
    name: "Bronze hatchet",
    wiki: "Bronze hatchet",
    image: "Bronze_hatchet.png",
  },
  {
    name: "Hatchet",
    wiki: "Hatchet",
    image: "Bronze_hatchet.png",
    aliases: ["hatchets"],
  },
  { name: "Oak logs", wiki: "Oak logs", image: "Oak_logs.png" },
  { name: "Willow logs", wiki: "Willow logs", image: "Willow_logs.png" },
  { name: "Maple logs", wiki: "Maple logs", image: "Maple_logs.png" },
  { name: "Yew logs", wiki: "Yew logs", image: "Yew_logs.png" },
  { name: "Knife", wiki: "Knife", image: "Knife.png" },
  { name: "Shaft", wiki: "Shaft", image: "Shaft_5.png", aliases: ["shafts"] },
  {
    name: "Shortbow",
    wiki: "Shortbow",
    image: "Shortbow.png",
    aliases: ["shortbows"],
  },
  {
    name: "Oak shortbow",
    wiki: "Oak shortbow",
    image: "Oak_shortbow.png",
    aliases: ["oak shortbows"],
  },
  {
    name: "Willow shortbow",
    wiki: "Willow shortbow",
    image: "Willow_shortbow.png",
    aliases: ["willow shortbows"],
  },
  {
    name: "Maple shortbow",
    wiki: "Maple shortbow",
    image: "Maple_shortbow.png",
    aliases: ["maple shortbows"],
  },
  {
    name: "Bowstring",
    wiki: "Bowstring",
    image: "Bowstring.png",
    aliases: ["bowstrings"],
  },
  { name: "Tinderbox", wiki: "Tinderbox", image: "Tinderbox.png" },
  { name: "Flax", wiki: "Flax", image: "Flax.png" },
  { name: "Chisel", wiki: "Chisel", image: "Chisel.png" },
  {
    name: "Uncut sapphire",
    wiki: "Uncut sapphire",
    image: "Uncut_sapphire.png",
  },
  { name: "Uncut emerald", wiki: "Uncut emerald", image: "Uncut_emerald.png" },
  { name: "Uncut diamond", wiki: "Uncut diamond", image: "Uncut_diamond.png" },
  {
    name: "Sapphire",
    wiki: "Sapphire",
    image: "Sapphire.png",
    aliases: ["sapphires"],
  },
  {
    name: "Emerald",
    wiki: "Emerald",
    image: "Emerald.png",
    aliases: ["emeralds"],
  },
  { name: "Clean guam", wiki: "Clean guam", image: "Clean_guam.png" },
  { name: "Vial of water", wiki: "Vial of water", image: "Vial_of_water.png" },
  { name: "Eye of newt", wiki: "Eye of newt", image: "Eye_of_newt.png" },
  {
    name: "Attack potion",
    wiki: "Attack potion",
    image: "Attack_potion_(3).png",
    aliases: ["attack potions"],
  },
  {
    name: "Clean marrentill",
    wiki: "Clean marrentill",
    image: "Clean_marrentill.png",
  },
  {
    name: "Unicorn horn dust",
    wiki: "Unicorn horn dust",
    image: "Unicorn_horn_dust.png",
  },
  { name: "Antipoison", wiki: "Antipoison", image: "Antipoison_(3).png" },
  {
    name: "Potato seed",
    wiki: "Potato seed",
    image: "Potato_seed_5.png",
    aliases: ["potato seeds"],
  },
  { name: "Raw potato", wiki: "Raw potato", image: "Raw_potato.png" },
  { name: "Rake", wiki: "Rake", image: "Rake.png" },
  { name: "Oak sapling", wiki: "Oak sapling", image: "Oak_sapling.png" },
  {
    name: "Bird snare",
    wiki: "Bird snare",
    image: "Bird_snare.png",
    aliases: ["bird snares"],
  },
  { name: "Acadia logs", wiki: "Acadia logs", image: "Acadia_logs.png" },
  { name: "Magic logs", wiki: "Magic logs", image: "Magic_logs.png" },
  {
    name: "Eternal magic logs",
    wiki: "Eternal magic logs",
    image: "Eternal_magic_logs.png",
  },
  { name: "Uncut ruby", wiki: "Uncut ruby", image: "Uncut_ruby.png" },
  { name: "Raw monkfish", wiki: "Raw monkfish", image: "Raw_monkfish.png" },
  { name: "Raw shark", wiki: "Raw shark", image: "Raw_shark.png" },
  {
    name: "Box trap",
    wiki: "Box trap",
    image: "Box_trap.png",
    aliases: ["box traps"],
  },
  {
    name: "Marasamaw plant",
    wiki: "Marasamaw plant",
    image: "Marasamaw_plant.png",
  },
  { name: "Maple sapling", wiki: "Maple sapling", image: "Maple_sapling.png" },
  {
    name: "Overload",
    wiki: "Overload",
    image: "Overload_(3).png",
    aliases: ["overloads"],
  },
  { name: "Clean ranarr", wiki: "Clean ranarr", image: "Clean_ranarr.png" },
  { name: "Snape grass", wiki: "Snape grass", image: "Snape_grass.png" },
  {
    name: "Clean snapdragon",
    wiki: "Clean snapdragon",
    image: "Clean_snapdragon.png",
  },
  {
    name: "Red spiders' eggs",
    wiki: "Red spiders' eggs",
    image: "Red_spiders'_eggs.png",
  },
  { name: "Clean avantoe", wiki: "Clean avantoe", image: "Clean_avantoe.png" },
  { name: "Clean torstol", wiki: "Clean torstol", image: "Clean_torstol.png" },
  {
    name: "Prayer potion",
    wiki: "Prayer potion",
    image: "Prayer_potion_(3).png",
    aliases: ["prayer potions"],
  },
  {
    name: "Super restore",
    wiki: "Super restore",
    image: "Super_restore_(3).png",
    aliases: ["super restores"],
  },
  {
    name: "Small fishing net",
    wiki: "Small fishing net",
    image: "Small_fishing_net.png",
  },
  { name: "Rope", wiki: "Rope", image: "Rope.png" },
  { name: "Crystal flask", wiki: "Crystal flask", image: "Crystal_flask.png" },
  { name: "Potion flask", wiki: "Potion flask", image: "Potion_flask.png" },
  {
    name: "Red sandstone",
    wiki: "Red sandstone (ore)",
    image: "Red_sandstone.png",
  },
  { name: "Robust glass", wiki: "Robust glass", image: "Robust_glass.png" },
  { name: "Crystal glass", wiki: "Crystal glass", image: "Crystal_glass.png" },
  {
    name: "Glassblowing pipe",
    wiki: "Glassblowing pipe",
    image: "Glassblowing_pipe.png",
  },
  {
    name: "Primal extract",
    wiki: "Primal extract",
    image: "Primal_extract.png",
  },
  { name: "Bomb vial", wiki: "Bomb vial", image: "Bomb_vial.png" },
  {
    name: "Powerburst vial",
    wiki: "Powerburst vial",
    image: "Powerburst_vial.png",
  },
  { name: "Beak snot", wiki: "Beak snot", image: "Beak_snot.png" },
  {
    name: "Clean fellstalk",
    wiki: "Clean fellstalk",
    image: "Clean_fellstalk.png",
  },
  {
    name: "Clean dwarf weed",
    wiki: "Clean dwarf weed",
    image: "Clean_dwarf_weed.png",
  },
  {
    name: "Bottled dinosaur roar",
    wiki: "Bottled dinosaur roar",
    image: "Bottled_dinosaur_roar.png",
    aliases: ["bottled dinosaur roars"],
  },
  {
    name: "Soul rune",
    wiki: "Soul rune",
    image: "Soul_rune.png",
    aliases: ["soul runes"],
  },
  {
    name: "Chaos rune",
    wiki: "Chaos rune",
    image: "Chaos_rune.png",
    aliases: ["chaos runes"],
  },
  {
    name: "Blood rune",
    wiki: "Blood rune",
    image: "Blood_rune.png",
    aliases: ["blood runes"],
  },
  {
    name: "Supreme overload potion",
    wiki: "Supreme overload potion",
    image: "Supreme_overload_potion_(6).png",
  },
  {
    name: "Super runecrafting potion",
    wiki: "Super runecrafting",
    image: "Super_runecrafting_(4).png",
  },
  { name: "Super attack", wiki: "Super attack", image: "Super_attack_(4).png" },
  {
    name: "Super strength",
    wiki: "Super strength",
    image: "Super_strength_(4).png",
  },
  {
    name: "Super defence",
    wiki: "Super defence",
    image: "Super_defence_(4).png",
  },
  {
    name: "Super ranging potion",
    wiki: "Super ranging potion",
    image: "Super_ranging_potion_(4).png",
  },
  {
    name: "Super magic potion",
    wiki: "Super magic potion",
    image: "Super_magic_potion_(4).png",
  },
  {
    name: "Super necromancy",
    wiki: "Super necromancy",
    image: "Super_necromancy_(4).png",
  },
  {
    name: "Extreme attack",
    wiki: "Extreme attack",
    image: "Extreme_attack_(3).png",
  },
  {
    name: "Extreme strength",
    wiki: "Extreme strength",
    image: "Extreme_strength_(3).png",
  },
  {
    name: "Extreme defence",
    wiki: "Extreme defence",
    image: "Extreme_defence_(3).png",
  },
  {
    name: "Extreme ranging",
    wiki: "Extreme ranging",
    image: "Extreme_ranging_(3).png",
  },
  {
    name: "Extreme magic",
    wiki: "Extreme magic",
    image: "Extreme_magic_(3).png",
  },
  {
    name: "Extreme necromancy",
    wiki: "Extreme necromancy",
    image: "Extreme_necromancy_(3).png",
  },
];
