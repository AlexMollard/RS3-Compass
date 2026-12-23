import type { LocationRecord } from "../locations.ts";
import type { SkillRecord } from "../data.ts";
import { option, pin, stage } from "./optionKit.ts";

const TRAINING = "Hunter training";

const crimson = option({
  id: "crimson-swift",
  title: "Crimson swifts",
  wiki: "Crimson swift",
  image: "Crimson_swift.png",
  where: ["Taverley Hunter area"],
  free: true,
  how: "Get a Bird snare from Ayleth, set it near the crimson swifts, and check and reset it. Keep the feathers and raw bird meat.",
  why: "The Wiki's level 1-11 method, about 6,000 experience an hour; free players can train it to level 5.",
  needs: ["1 Hunter"],
  supplies: ["Bird snare"],
  sites: [
    pin(
      "Taverley crimson swifts",
      "Crimson swift",
      2922,
      3504,
      undefined,
      "Crimson_swift.png",
    ),
  ],
  src: [TRAINING, "Crimson swift"],
});
const quiz = option({
  id: "natural-history-quiz",
  title: "Natural history quiz",
  wiki: "Natural history quiz",
  image: "Natural_history_quiz.png",
  where: ["Varrock"],
  how: "Answer the creature displays in the Varrock Museum basement for Hunter experience.",
  why: "The Wiki's alternative from level 1 to 9, with no traps to tend.",
  src: [TRAINING, "Natural history quiz"],
});
const twitch = option({
  id: "cerulean-twitch",
  title: "Cerulean twitches",
  wiki: "Cerulean twitch",
  image: "Cerulean_twitch.png",
  where: ["Rellekka Hunter area"],
  how: "Set Bird snares near the light blue twitches on the south-eastern shore of the Rellekka Hunter area (fairy ring DKS). Each catch gives 61 experience.",
  why: "The Wiki's level 11-19 method: about 23,000 experience an hour.",
  needs: ["11 Hunter"],
  supplies: ["Bird snare"],
  sites: [pin("Cerulean twitches", "Cerulean twitch", 2714, 3765)],
  src: [TRAINING, "Cerulean twitch"],
});
const wagtail = option({
  id: "wagtail",
  title: "Tropical wagtails",
  wiki: "Tropical wagtail",
  image: "Tropical_wagtail.png",
  where: ["Feldip Hunter area"],
  how: "Set Bird snares close to the wagtail spawns, slightly north of the Monastery of Ascension: two snares from level 19, three from 30. Jungle camo clothing raises the catch rate.",
  why: "The Wiki's level 19-30 method.",
  needs: ["19 Hunter"],
  supplies: ["Bird snare"],
  sites: [
    pin(
      "Feldip tropical wagtails",
      "Tropical wagtail",
      2510,
      2876,
      undefined,
      "Tropical_wagtail.png",
    ),
  ],
  src: [TRAINING, "Tropical wagtail"],
});
const birdhouses = option({
  id: "birdhouses",
  title: "Birdhouse runs",
  wiki: "Birdhouses",
  image: "Birdhouse.png",
  where: ["Havenhythe"],
  how: "Craft birdhouses from logs and clockwork, set them on Havenhythe's plots, add seeds, then loot and replace each one. Waiting birdhouses count as traps, so run two plots to level 29, three from 30, four from 60 and five from 80. A lap takes 30 to 75 seconds.",
  why: "An active alternative from level 5 to 110, raised on 2 December 2026. At 220 birdhouses an hour the Wiki gives about 7,700 experience an hour at level 5, 41,000 at 21, 109,000 at 51, 195,000 at 71, 371,000 at 91 and 495,000 at 101. You also get bird's nests, feathers and raw bird meat.",
  needs: ["5 Hunter", "5 Crafting", "10 Fletching"],
  src: [TRAINING, "Birdhouses"],
});
const spiritMoths = option({
  id: "spirit-moths",
  title: "Spirit moths",
  wiki: "Spirit moths",
  image: "Blue_spirit_moth.png",
  where: ["Havenhythe"],
  how: "Search the four hollow trees in the Highweald Forest to flush out moths, and catch them with a butterfly net: gold from 18 Hunter, green 32, crimson 49 and blue 64. Each tree refills after 3 minutes.",
  why: "Catches can give a charm of the moth's colour or spirit shards, so you stock up for Summoning without fighting. Hunter experience is low, at 22 to 175 a catch.",
  needs: ["18 Hunter", "64 Hunter for blue moths", "Visions of Havenhythe"],
  supplies: ["Butterfly net"],
  account: "ironman",
  note: "Walk north from the Wendlewick lodestone. Keep using the net: catching them barehanded gives far fewer charms.",
  src: [
    "Spirit moths",
    "Gold spirit moth",
    "Blue spirit moth",
    "Hollow tree (Highweald Forest)",
    "Ironman Mode/Guide/Summoning",
  ],
});

const whirligig = (
  id: string,
  name: string,
  level: number,
  flower: string,
  how: string,
  why: string,
) =>
  option({
    id,
    title: `${name} whirligigs`,
    wiki: `${name} whirligig`,
    image: `${name}_whirligig.png`,
    where: ["Het's Oasis"],
    how: `Direct the crocodile at ${name.toLowerCase()} whirligigs at Het's Oasis, stacking extra targets while it runs. ${how}`,
    why,
    needs: [`${level} Hunter`],
    supplies: flower ? [flower, "Flower basket"] : [],
    sites: [pin("Het's Oasis", "Het's Oasis", 3357, 3257)],
    src: [TRAINING, `${name} whirligig`],
  });
const plain = whirligig(
  "plain-whirligig",
  "Plain",
  16,
  "",
  "Use the south-east pond, which has no trees to click by mistake, and area loot the shells.",
  "An alternative at level 16-19: over 12,000 experience an hour.",
);
const gliding = whirligig(
  "gliding-whirligig",
  "Gliding",
  30,
  "Roses",
  "The roses go in flower baskets, each built from five teak planks and ten steel nails and holding 32 flowers.",
  "The Wiki's level 30-50 method: over 70,000 experience an hour. Catches can drop pieces of Het for the Blessing of Het.",
);
const swift = whirligig(
  "swift-whirligig",
  "Swift",
  50,
  "Irises",
  "Irises go in the flower baskets; about 100 to 200 an hour are used.",
  "The Wiki's level 50-70 method: over 125,000 experience an hour, over 200,000 once the crocodile stacks five whirligigs.",
);
const hasty = whirligig(
  "hasty-whirligig",
  "Hasty",
  70,
  "Hydrangeas",
  "Hydrangeas go in the flower baskets; buy Dundee's crocodile upgrades and repair Het's statue for more experience.",
  "The Wiki's level 70-90 method: about 125,000 experience an hour, up to 200,000 with every upgrade.",
);
const speedy = whirligig(
  "speedy-whirligig",
  "Speedy",
  90,
  "Hollyhocks",
  "Hollyhocks go in the flower boxes; each catch gives 580 experience and each stack 145 with all upgrades.",
  "The Wiki's level 90-96 method, 224,000 to 272,000 experience an hour; intense clicking can reach about 670,000.",
);

const skillchompaNote =
  "Chinchompas and skillchompas are stackable once caught.";
const cobalt = option({
  id: "cobalt-skillchompa",
  title: "Cobalt skillchompas",
  wiki: "Cobalt skillchompa (Hunter)",
  image: "Cobalt_skillchompa_(Hunter).png",
  where: ["Tree Gnome Stronghold Hunter area"],
  how: "Trap cobalt skillchompas in the Tree Gnome Stronghold Hunter area.",
  why: "An alternative from level 27: 30,000 to 35,000 experience an hour.",
  needs: ["27 Hunter"],
  sites: [
    pin("Cobalt skillchompas", "Cobalt skillchompa (Hunter)", 2437, 3541),
  ],
  src: [TRAINING, "Cobalt skillchompa (Hunter)"],
});
const jackalope = option({
  id: "jackalope",
  title: "Jackalopes",
  wiki: "Jackalope (Hunter)",
  image: "Jackalope_(Hunter).png",
  where: ["Havenhythe"],
  how: "Snare jackalopes on Havenhythe: two burrows at a time, or the central three-snare spot.",
  why: "An alternative from level 32: 80,000 to 120,000 experience an hour with Eagles' Peak done and a ferret.",
  needs: ["32 Hunter", "Eagles' Peak"],
  note: "The quoted rates need a ferret.",
  src: [TRAINING, "Jackalope (Hunter)"],
});
const viridian = option({
  id: "viridian-skillchompa",
  title: "Viridian skillchompas",
  wiki: "Viridian skillchompa (Hunter)",
  image: "Viridian_skillchompa_(Hunter).png",
  where: ["Port Phasmatys Hunter area"],
  how: `Place Box traps south of Port Phasmatys; up to six skillchompas per trap, scaling with Agility. ${skillchompaNote}`,
  why: "An alternative from level 53: 40,000 to 50,000 experience an hour.",
  needs: ["53 Hunter"],
  supplies: ["Box trap"],
  src: [TRAINING, "Viridian skillchompa (Hunter)"],
});
const chinchompas = option({
  id: "grey-chinchompa",
  title: "Chinchompas",
  wiki: "Chinchompa",
  image: "Chinchompa.png",
  where: ["Piscatoris Hunter area"],
  how: `Place Box traps in the Piscatoris Hunter area, north of the Eagles' Peak lodestone: three traps from 53, four from 60. ${skillchompaNote}`,
  why: "Ironmen can keep catching chinchompas to level 75 or 77, for baby chinchompas and ranged ammunition. 50,000 to 82,000 experience an hour.",
  needs: ["53 Hunter"],
  supplies: ["Box trap"],
  account: "ironman",
  src: [TRAINING, "Chinchompa"],
});
const salamander = option({
  id: "red-salamander",
  title: "Red salamanders",
  wiki: "Red salamander",
  image: "Red_salamander.png",
  where: ["Ourania Hunter area"],
  how: "Set Small fishing nets and Rope on trees in the Ourania Hunter area, west of the spirit tree near the Battlefield of Khazard: three traps from 59, four from 60.",
  why: "The Wiki's level 59-63 method: about 72,000 experience an hour.",
  needs: ["59 Hunter"],
  supplies: ["Small fishing net", "Rope"],
  src: [TRAINING, "Red salamander"],
});
const carnivorous = option({
  id: "chinchompa",
  title: "Carnivorous chinchompas",
  wiki: "Carnivorous chinchompa",
  image: "Carnivorous_chinchompa.png",
  where: ["Feldip Hunter area"],
  how: "Place Box traps north of the Oo'glog lodestone in the Feldip Hunter area; collect catches and reset failed traps.",
  why: "The Wiki's level 63-70 method: about 82,000 experience an hour.",
  needs: ["63 Hunter"],
  supplies: ["Box trap"],
  sites: [
    pin(
      "Feldip carnivorous chinchompas",
      "Carnivorous chinchompa",
      2496,
      2880,
      undefined,
      "Carnivorous_chinchompa.png",
    ),
  ],
  src: [TRAINING, "Carnivorous chinchompa"],
});
const black = option({
  id: "black-salamander",
  title: "Black salamanders",
  wiki: "Black salamander",
  image: "Black_salamander.png",
  where: ["Boneyard Hunter area"],
  how: "Set up to four net traps in the Boneyard Hunter area of the Wilderness, reached from the Wilderness lodestone east of the Chaos Temple. Release the salamanders to clear your inventory.",
  why: "110,000 to 186,000 experience an hour from level 67, and a chance at the Wilderness loot table.",
  needs: ["67 Hunter"],
  supplies: ["Small fishing net", "Rope"],
  risks: "The Wilderness allows player attacks.",
  src: [TRAINING, "Black salamander"],
});
const sprites = option({
  id: "charm-sprites",
  title: "Charm sprites",
  wiki: "Charm sprite",
  image: "Charm_sprite_hunter_area.png",
  where: ["Gnome Stronghold"],
  how: "Lure charm sprites with a yaktwee stick and sprite lure in the charm sprite Hunter area, south-west of the Tree Gnome Stronghold.",
  why: "An alternative from level 72: about 100,000 experience an hour, up to 162,000 with the enhanced yaktwee stick.",
  needs: ["72 Hunter"],
  supplies: ["Yaktwee stick", "Sprite lure"],
  src: [TRAINING, "Charm sprite"],
});
const bgh = option({
  id: "big-game",
  title: "Anachronia Big Game Hunter",
  wiki: "Anachronia Big Game Hunter",
  image: "Arcane_apoterrasaur.png",
  where: ["Anachronia"],
  how: "Start an encounter in a dinosaur's arena, bait it with the right food (Raw shark for the arcane apoterrasaur), and hunt it. Each kill takes 2 to 5 minutes; a dinosaur can be killed five or more times before it goes on cooldown.",
  why: "The most profitable hunting method, with boss-style reward chests and a chance of a dragon mattock. Tier 1 gives 6,000 Hunter experience a hunt.",
  needs: ["75 Hunter", "55 Slayer", "Access to Anachronia"],
  supplies: ["Raw shark"],
  risks: "Bait is used up each hunt.",
  sites: [
    pin(
      "Arcane apoterrasaur hunting area",
      "Arcane apoterrasaur",
      3802,
      4256,
      "75 Hunter, 55 Slayer and raw shark",
    ),
  ],
  src: [TRAINING, "Anachronia Big Game Hunter"],
});
const grenwalls = option({
  id: "grenwalls",
  title: "Grenwalls",
  wiki: "Grenwall",
  image: "Grenwall.png",
  where: ["Tirannwn"],
  how: "Trap grenwalls in box traps and cast Crystallise on an empty trap for 10% more experience (20% with Light Form). The Anachronia spawn north-east of the lodestone is the most efficient.",
  why: "The Wiki's level 77-96 alternative: 70,000 to 180,000 experience an hour, far more with boosts.",
  needs: [
    "77 Hunter",
    "Regicide",
    "Medium Tirannwn achievements",
    "88 Magic and The Light Within for Crystallise",
  ],
  supplies: ["Box trap"],
  src: [TRAINING, "Grenwall"],
});
const jadinko = option({
  id: "jadinko",
  title: "Anachronia jadinkos",
  wiki: "Jadinkos",
  image: "Common_jadinko.png",
  where: ["Anachronia"],
  how: "Set Marasamaw plant traps near jadinkos on Anachronia. About 300 an hour at each type's minimum level; some types need a juju hunter potion on a vine blossom first.",
  why: "The Wiki's level 80-96 alternative: 60,000 to 120,000 experience an hour for common jadinkos.",
  needs: ["80 Hunter", "Access to Anachronia"],
  supplies: ["Marasamaw plant"],
  sites: [
    pin(
      "East Anachronia common jadinkos",
      "Common jadinko",
      4160,
      4309,
      "Access to Anachronia",
      "Common_jadinko.png",
    ),
  ],
  src: [TRAINING, "Jadinkos"],
});
const butterflies = option({
  id: "butterflies",
  title: "Butterflies",
  wiki: "Butterfly (Hunter)",
  image: "Hunting_butterfly.png",
  how: "Catch butterflies barehanded; each is released and chased again automatically.",
  why: "The Wiki's level 80-88 AFK option: 72,000 to 120,000 Hunter experience an hour plus Agility experience.",
  needs: ["80 Hunter", "75 Agility for the lowest butterfly, up to 90"],
  src: [TRAINING],
});
const moths = option({
  id: "charming-moths",
  title: "Charming moths",
  wiki: "Charming moth",
  image: "Charming_moth.png",
  where: ["Wilderness"],
  how: "Catch charming moths barehanded on the east coast of the Wilderness; each is released and chased again automatically, and gives a charm.",
  why: "The Wiki's level 88-90 method: 180,000 to 240,000 Hunter experience an hour with no items, up to 900,000 with boosts.",
  needs: ["88 Hunter", "83 Agility"],
  risks: "The Wilderness allows player attacks.",
  sites: [pin("Charming moths", "Charming moth", 3364, 3725)],
  src: [TRAINING, "Charming moth"],
});
const guards = option({
  id: "decaying-guards",
  title: "Decaying guards",
  wiki: "Decaying Lumbridge guard",
  image: "Decaying_Lumbridge_guard_(regular,_1).png",
  how: "Gather fungal spores from the decaying guards in the Croesus Front, outside the boss arena; from level 92, gather enriched spores while a node glows.",
  why: "Over 575,000 experience an hour at level 99, but it needs about 1,200 sign of the porter charges an hour.",
  needs: ["88 Hunter", "92 Hunter for enriched spores"],
  src: [TRAINING, "Decaying Lumbridge guard"],
});
const havenhythe = option({
  id: "havenhythe-big-game",
  title: "Havenhythe Big Game Hunter",
  wiki: "Havenhythe Big Game Hunter",
  image: "Giant_chinchompa.png",
  where: ["Havenhythe"],
  how: "Enter Hollow Hill near Ivar, King of Bones, and start an encounter at the chinchompa or kebbit pen; bait the creature (Raw shark for the giant chinchompa) and hunt it.",
  why: "The Wiki's level 96-110 method: about 420,000 experience an hour at 96, from the giant chinchompa's 21,000 a hunt. The giant golden chinchompa gives 62,500 a hunt from 108, or about 1,560,000 an hour, worked out from the Wiki's 25 hunts an hour. Every kebbit's experience was cut on 23 November 2026, but you still need giant kebbit meat to bait the bigger chinchompas.",
  needs: ["96 Hunter", "77 Slayer", "108 Hunter and 91 Slayer for the golden"],
  supplies: ["Raw shark"],
  src: [
    TRAINING,
    "Havenhythe Big Game Hunter",
    "Money making guide/Havenhythe Big Game Hunter",
  ],
});
const crystal = option({
  id: "crystal-skillchompa",
  title: "Crystal skillchompas",
  wiki: "Crystal skillchompa (Hunter)",
  image: "Crystal_skillchompa_(Hunter).png",
  where: ["Tirannwn"],
  how: "Trap crystal skillchompas in box traps north of the Tyras Camp in Isafdar. A trap can give up to six, and always at least two at 99 Agility. Spicy tomatoes work as bait.",
  why: "An alternative from level 97: 250,000 to 300,000 experience an hour. The skillchompas stack and speed up gathering energy, fish, logs and ore, working as a crystal-equivalent tool.",
  needs: ["97 Hunter", "Partial completion of Regicide"],
  supplies: ["Box trap"],
  risks:
    "Clicking one attacks it, and it explodes for 20 life points. Hide the attack option in settings.",
  src: [TRAINING, "Crystal skillchompa (Hunter)"],
});

// Free players stop at level 5, so every stage after the first is members-only.
const members = (...args: Parameters<typeof stage>) => ({
  ...stage(...args),
  members: true,
});

export const HUNTER: SkillRecord = {
  name: "Hunter",
  category: "Gathering",
  icon: "Hunter-icon.png",
  goal: 110,
  maxLevel: 110,
  freeToPlayCap: 5,
  description:
    "Set and tend traps to catch creatures; the free Hunter trial reaches level 5.",
  payoff: "Gather hunting products and unlock new creatures.",
  wiki: "Hunter",
  trainingWiki: TRAINING,
  membersNote:
    "Membership permits training beyond level 5 and access to further hunting areas.",
  stages: [
    stage(1, 5, "Trial birds", [crimson]),
    members(5, 11, "Crimson swifts", [crimson, quiz, birdhouses]),
    members(11, 19, "Cerulean twitches", [twitch, plain, birdhouses]),
    members(19, 30, "Tropical wagtails", [wagtail, cobalt, birdhouses]),
    members(30, 50, "Gliding whirligigs", [
      gliding,
      jackalope,
      birdhouses,
      spiritMoths,
    ]),
    members(50, 59, "Swift whirligigs", [
      swift,
      birdhouses,
      viridian,
      chinchompas,
      spiritMoths,
    ]),
    members(59, 63, "Red salamanders", [
      salamander,
      swift,
      birdhouses,
      viridian,
      chinchompas,
      spiritMoths,
    ]),
    members(63, 70, "Carnivorous chinchompas", [
      carnivorous,
      black,
      swift,
      birdhouses,
      viridian,
      chinchompas,
      spiritMoths,
    ]),
    members(70, 88, "Hasty whirligigs", [
      hasty,
      birdhouses,
      sprites,
      bgh,
      black,
      grenwalls,
      jadinko,
      butterflies,
      chinchompas,
      spiritMoths,
    ]),
    members(88, 90, "Charming moths", [
      moths,
      guards,
      birdhouses,
      hasty,
      bgh,
      grenwalls,
      jadinko,
    ]),
    members(90, 96, "Speedy whirligigs", [
      speedy,
      moths,
      guards,
      birdhouses,
      bgh,
      grenwalls,
      jadinko,
    ]),
    members(96, 110, "Havenhythe Big Game Hunter", [
      havenhythe,
      moths,
      guards,
      birdhouses,
      crystal,
      bgh,
      speedy,
    ]),
  ],
};

// Location images are the files shown by their linked Wiki articles.
export const HUNTER_LOCATIONS: Record<string, LocationRecord> = {
  "Rellekka Hunter area": {
    name: "Rellekka Hunter area",
    wiki: "Rellekka Hunter area",
    image: "Rellekka_Hunter_area.png",
    members: true,
    summary:
      "Hunting grounds near Rellekka with cerulean twitches on the south-eastern shore.",
    access: "Fairy ring DKS.",
  },
  "Port Phasmatys Hunter area": {
    name: "Port Phasmatys Hunter area",
    wiki: "Port Phasmatys Hunter area",
    image: "Port_Phasmatys_Hunter_area.png",
    members: true,
    summary:
      "The Hunter area south of Port Phasmatys, with viridian skillchompas.",
  },
  "Piscatoris Hunter area": {
    name: "Piscatoris Hunter area",
    wiki: "Piscatoris Hunter area",
    image: "Piscatoris_Hunter_Area.png",
    members: true,
    summary: "Chinchompa grounds north of the Eagles' Peak lodestone.",
  },
  "Tree Gnome Stronghold Hunter area": {
    name: "Tree Gnome Stronghold Hunter area",
    wiki: "Tree Gnome Stronghold Hunter area",
    image: "Tree_Gnome_Stronghold_hunter_area.png",
    members: true,
    summary:
      "The Hunter area near the Tree Gnome Stronghold, with cobalt skillchompas.",
  },
  "Ourania Hunter area": {
    name: "Ourania Hunter area",
    wiki: "Ourania Hunter area",
    image: "Ourania_Hunter_area.png",
    members: true,
    summary:
      "Red salamander grounds west of the spirit tree near the Battlefield of Khazard.",
    access:
      "Use the Ourania Teleport spell, the spirit trees, or the Castle Wars teleport and walk north.",
  },
  "Boneyard Hunter area": {
    name: "Boneyard Hunter area",
    wiki: "Boneyard Hunter area",
    image: "Boneyard_Hunter_area.png",
    members: true,
    summary: "Wilderness hunting grounds with black salamanders.",
    access: "Use the Wilderness lodestone and walk east of the Chaos Temple.",
  },
  Havenhythe: {
    name: "Havenhythe",
    wiki: "Havenhythe",
    image: "Havenhythe.png",
    members: true,
    summary:
      "A continent with jackalopes, birdhouses and the Havenhythe Big Game Hunter at Hollow Hill.",
  },
};
