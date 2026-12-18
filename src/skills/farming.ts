import type { LocationRecord } from "../locations.ts";
import type { SkillRecord } from "../data.ts";
import { option, pin, stage } from "./optionKit.ts";

const TRAINING = "Farming training";
const IRON = "Ironman Mode/Guide/Farming";
const treePatch = pin(
  "Taverley tree patch",
  "Tree patch",
  2885,
  3463,
  "Members",
);

const potatoes = option({
  id: "potatoes",
  title: "Taverley potatoes",
  wiki: "Potato patch",
  image: "Potato_seed_5.png",
  where: ["Taverley potato patch"],
  free: true,
  how: "Rake the patch, plant three Potato seeds and come back to harvest. Head Farmer Jones protects the patch from disease.",
  why: "The free Farming trial, which stops at level 5.",
  needs: ["1 Farming"],
  supplies: ["Rake", "Potato seed"],
  sites: [
    pin(
      "Taverley potato patch",
      "Potato patch",
      2890,
      3467,
      undefined,
      "Potato_patch_(clean).png",
    ),
  ],
  src: [TRAINING, "Potato patch"],
});
const manure = option({
  id: "manure-mound",
  title: "Manure mound",
  wiki: "Manure mound",
  image: "Manure_mound.png",
  where: ["Manor Farm"],
  how: "Dig the manure mound north-east of Granny Potterington's house, over and over: 2.5 experience every 2.4 seconds. There is a second mound at the Anachronia Dinosaur Farm.",
  why: "The fastest way to level 15, which unlocks trees: about 39 minutes from level 1, at 3,750 experience an hour.",
  needs: ["1 Farming"],
  sites: [pin("Manor Farm manure mound", "Manure mound", 2658, 3361)],
  src: [TRAINING, "Manure mound"],
});
const tortoises = option({
  id: "seedicide-tortoise",
  title: "Seedicide on tortoises",
  wiki: "Seedicide",
  image: "Seedicide.png",
  where: ["Gnome Stronghold"],
  how: "Kill the tortoises in the northern Tree Gnome Stronghold with seedicide set to destroy their seed drops, for double the planting experience.",
  why: "About 20,000 experience an hour from level 7, with no patches to wait for.",
  needs: ["7 Farming", "Seedicide"],
  supplies: ["Seedicide"],
  note: "Buy seedicide for 360 Thaler from Stanley Limelight or 10,000 beans at the Farmers' Market, or earn it in Cabbage Facepunch Bonanza.",
  sites: [pin("Tree Gnome Stronghold tortoises", "Tortoise", 2416, 3527)],
  src: [TRAINING, "Seedicide", "Tortoise"],
});
const allotments = option({
  id: "allotment",
  title: "Allotment runs",
  wiki: "Allotment",
  image: "Potato_seed_5.png",
  where: ["Falador farm"],
  how: "Plant three seeds in each allotment patch and harvest: potato 1, onion 5, cabbage 7, tomato 12, sweetcorn 20, strawberry 31, watermelon 47, snape grass 80, sunchoke 87, fly trap 93.",
  why: "Gives experience and food; protect crops with the matching flowers, a gardener or compost.",
  needs: ["1 Farming"],
  supplies: ["Seeds", "Compost"],
  src: [TRAINING],
});
const herbs = option({
  id: "herb-run",
  title: "Herb runs",
  wiki: "Herb patch",
  image: "Clean_guam.png",
  where: ["Falador farm"],
  how: "Plant herb seeds in each herb patch, compost them, return after growth, harvest and replant. Guam is 9, marrentill 14, tarromin 19, harralander 26, ranarr 32, toadflax 38, irit 44, avantoe 50, kwuarm 56, snapdragon 62, cadantine 67, lantadyme 73.",
  why: "Herbs supply Herblore, and the Ironman guide has Ironmen save seeds for it.",
  needs: ["9 Farming"],
  supplies: ["Herb seeds", "Compost"],
  sites: [pin("Falador herb patch", "Herb patch", 3058, 3311, "Members")],
  src: [TRAINING, "Herb patch", IRON],
});
const nemi = option({
  id: "nemi-forest",
  title: "Nemi Forest",
  wiki: "Nemi Forest",
  image: "Farming.png",
  how: "Do the Nemi Forest daily event, which offers three Farming actions and resets daily.",
  why: "The Ironman guide's level 1-30 supplement to growing your own plants.",
  account: "ironman",
  note: "Nemi Forest is on Mazcab; it has no location card here.",
  src: [IRON],
});

const tree = (id: string, name: string, level: number, xp: string) =>
  option({
    id,
    title: `${name} tree runs`,
    wiki: `${name} sapling`,
    image: `${name}_sapling.png`,
    where: ["Taverley tree patch"],
    how: `Plant a ${name.toLowerCase()} seed in a plant pot, water the seedling, plant the sapling in a tree patch, then return to check its health, clear it and replant. Use every unlocked tree patch on the run.`,
    why: `${xp} experience per tree, most of it from checking health.`,
    needs: [`${level} Farming`],
    supplies: [`${name} seed`, "Plant pot", "Watering can", "Spade", "Compost"],
    sites: [treePatch],
    src: [TRAINING],
  });
const oak = tree("oak-tree", "Oak", 15, "About 481");
const willow = tree("willow-tree", "Willow", 30, "About 1,481");
const maple = tree("maple-tree", "Maple", 45, "About 3,448");
const yew = tree("yew-tree", "Yew", 60, "About 7,151");
const magic = tree("magic-tree-farming", "Magic", 75, "About 13,914");

const fruit = option({
  id: "fruit-trees",
  title: "Fruit tree runs",
  wiki: "Fruit tree patch",
  image: "Apple_tree_seed.png",
  how: "Plant fruit tree saplings in the fruit tree patches (five are open without quests); they take about 16 hours to grow. Apple 27, banana 33, orange 39, curry 42, pineapple 51, papaya 57, palm 68.",
  why: "Apples give about 1,272 experience a tree and palms about 10,510; run them alongside tree runs.",
  needs: ["27 Farming"],
  supplies: ["Fruit tree seed", "Plant pot", "Watering can", "Spade"],
  src: [TRAINING],
});
const hets = option({
  id: "hets-oasis-bushes",
  title: "Het's Oasis bushes",
  wiki: "Het's Oasis",
  image: "Rose_bush_(bare).png",
  where: ["Het's Oasis"],
  how: "Grow flower bushes at Het's Oasis: rose at 30, iris at 50, hydrangea at 70 and hollyhock at 90. Ultracompost or lower raises the chance of golden roses.",
  why: "The easiest levelling from 30 to 86, needing no special items or unlocks, and it profits from golden roses. Between -15,000 and 100,000 experience an hour.",
  needs: ["30 Farming"],
  supplies: ["Bush seeds", "Compost"],
  sites: [pin("Het's Oasis", "Het's Oasis", 3357, 3257)],
  src: [TRAINING, IRON],
});
const calquat = option({
  id: "calquat-tree",
  title: "Calquat tree",
  wiki: "Calquat Tree",
  image: "Calquat_tree_seed.png",
  where: ["Karamja"],
  how: "Plant a calquat sapling in the single patch north of Tai Bwo Wannai. Use a Tai Bwo Wannai Teleport, or the Karamja lodestone and run south-east.",
  why: "About 12,517 experience per tree from level 72.",
  needs: ["72 Farming"],
  supplies: ["Calquat sapling", "Compost"],
  src: [TRAINING],
});
const seedicide = option({
  id: "seedicide",
  title: "Seedicide on Slayer monsters",
  wiki: "Seedicide",
  image: "Seedicide.png",
  how: "Kill turoths or vyrelords from level 74, or aquanites from 91, with seedicide on, to destroy their seed drops for double planting experience. Morchella and snape grass seeds are the best.",
  why: "Turoths give 130,000 to 250,000 experience an hour at 74, vyrelords 90,000 to 120,000, aquanites up to 160,000 at 91.",
  needs: [
    "74 Farming",
    "55 Slayer for turoths",
    "67 Slayer for vyrelords",
    "78 Slayer for aquanites",
  ],
  supplies: ["Seedicide"],
  note: "Turoths and aquanites are in the Fremennik Slayer Dungeon; vyrelords are in Darkmeyer.",
  src: [TRAINING, "Seedicide", IRON, "Turoth", "Vyrelord", "Aquanite"],
});
const spirit = option({
  id: "spirit-tree",
  title: "Spirit tree",
  wiki: "Spirit seed",
  image: "Spirit_seed.png",
  how: "Plant a spirit tree: one at a time from 83, two at 86, three at 89 and four at 114. Seeds are untradeable; they come from Managing Miscellania, bird's nests, the Motherlode Maw and ganodermic beasts.",
  why: "About 19,501 experience per tree.",
  needs: ["83 Farming"],
  supplies: ["Spirit seed"],
  src: [TRAINING],
});
const elder = option({
  id: "elder-tree",
  title: "Elder tree",
  wiki: "Elder tree patch",
  image: "Elder_seed.png",
  where: ["Prifddinas"],
  how: "Plant an elder seed in the single patch in the Crwys district. Voice of Seren in Crwys gives 20% more base experience.",
  why: "About 23,463 experience per tree from level 90, but elder seeds are costly and scarce.",
  needs: ["90 Farming", "Plague's End"],
  supplies: ["Elder seed"],
  src: [TRAINING],
});
const rumberry = option({
  id: "rumberry",
  title: "Rumberry bushes",
  wiki: "Rumberry bush",
  image: "Rumberry_bush.png",
  where: ["The Arc"],
  how: "Harvest the rumberry bushes in south-west Tuai Leit. Thorns sometimes interrupt you.",
  why: "About 30,000 experience an hour from level 86.",
  needs: ["86 Farming", "Impressing the Locals"],
  src: [TRAINING],
});
const mushrooms = option({
  id: "mushroom-clusters",
  title: "Mushroom clusters",
  wiki: "Mushroom cluster",
  image: "Mushroom_cluster.png",
  where: ["The Arc"],
  how: "Harvest mushroom clusters in The Arc: from level 90 on the Islands That Once Were Turtles and Goshima (30,000 an hour), from 94 on Uncharted Isles (50,000 an hour at 99).",
  why: "Active Farming experience that does not depend on growth timers.",
  needs: [
    "90 Farming",
    "94 Farming for Uncharted Isles",
    "Impressing the Locals",
  ],
  note: "Claiming an Uncharted Isle also needs the Flag Fall miniquest.",
  src: [TRAINING],
});
const crystal = option({
  id: "farming-crystal-tree",
  title: "Crystal tree",
  wiki: "Crystal tree",
  image: "Crystal_acorn.png",
  where: ["Prifddinas"],
  how: "Plant a crystal acorn at the Tower of Voices patch for 50,000 experience, then check the tree daily for 15,000 more.",
  why: "Needs no growth wait: planting grows it at once. Never remove it without a spare acorn.",
  needs: ["94 Farming", "Plague's End"],
  supplies: ["Crystal acorn"],
  src: [TRAINING],
});
const supreme = option({
  id: "supreme-growth-fruit",
  title: "Guarana and carambola with supreme growth",
  wiki: "Supreme growth potions",
  image: "Supreme_growth_potion_(fruity).png",
  where: ["Prifddinas"],
  how: "Plant a guarana (107) or carambola (113) sapling at the Prifddinas fruit tree patch, use a supreme growth potion to grow it at once, and harvest. Do it in Meilyr when Voice of Seren is active.",
  why: "About 32,767 experience a guarana and 41,254 a carambola. Trees grown this way cannot get diseased.",
  needs: ["107 Farming", "113 Farming for carambola", "Plague's End"],
  supplies: ["Supreme growth potion (fruity)", "Sapling"],
  src: [TRAINING],
});
const tombshrooms = option({
  id: "tombshrooms",
  title: "Tombshrooms",
  wiki: "Tombshroom",
  image: "Tombshroom_spore.png",
  how: "Rake the patch, use a spore on it, apply a sundry potion and pick the tombshroom, repeating while your boosts last.",
  why: "Every tombshroom is harvested in one tick for 9,032.4 base experience, however many you pick.",
  needs: ["109 Farming"],
  src: [TRAINING],
});
const playerFarm = option({
  id: "player-farm",
  title: "Player-owned farm",
  wiki: "Player-owned farm",
  image: "Manor_Farm.png",
  where: ["Manor Farm"],
  how: "Finish the farm tutorial, then raise animals in the Manor Farm pens: rabbits 17, chickens 28, sheep 35, cows 49, chinchompas 54, spiders 64, yaks 71, zygomites 81, dragons 92.",
  why: "Passive experience with little upkeep, plus beans and Herblore materials. The Ironman guide has rabbits to level 28.",
  needs: ["17 Farming", "20 Construction", "Granny Potterington's tutorial"],
  sites: [
    pin(
      "Manor Farm",
      "Manor Farm",
      2654,
      3361,
      "17 Farming, 20 Construction and farm tutorial",
    ),
  ],
  src: [TRAINING, "Player-owned farm", IRON],
});
const dinoFarm = option({
  id: "dinosaur-farm",
  title: "Anachronia Dinosaur Farm",
  wiki: "Anachronia Dinosaur Farm",
  image: "Ranch_Out_of_Time.png",
  where: ["Anachronia"],
  how: "Build the pens and raise animals: small pen frogs and salamanders, medium jadinkos, large pens dinosaurs. Animals grow more slowly than at the Manor Farm.",
  why: "Passive experience, and produce such as beak snot and bottled dinosaur roar for Herblore.",
  needs: [
    "42 Farming and 45 Construction for the small pen",
    "76 Farming and 80 Construction for the medium pen",
    "98 Farming and 90 Construction for a large pen",
  ],
  sites: [
    pin(
      "Anachronia Dinosaur Farm",
      "Anachronia Dinosaur Farm",
      3646,
      4294,
      "Access to Anachronia and suitable pens",
    ),
  ],
  src: [TRAINING, "Anachronia Dinosaur Farm"],
});

export const FARMING: SkillRecord = {
  name: "Farming",
  category: "Gathering",
  icon: "Farming-icon.png",
  goal: 120,
  maxLevel: 120,
  freeToPlayCap: 5,
  description:
    "Plant crops, leave them to grow, and return to harvest. Free players can try Farming to level 5.",
  payoff: "Grow produce and ingredients while doing other activities.",
  wiki: "Farming",
  trainingWiki: TRAINING,
  membersNote:
    "Membership permits experience beyond level 5 and opens normal crop progression.",
  stages: [
    stage(1, 5, "Trial potatoes", [potatoes]),
    stage(5, 15, "Manure mound", [manure, tortoises, allotments, nemi]),
    stage(15, 30, "Oak trees", [
      oak,
      fruit,
      tortoises,
      allotments,
      herbs,
      playerFarm,
      nemi,
    ]),
    stage(30, 45, "Willow trees", [
      willow,
      hets,
      fruit,
      allotments,
      herbs,
      playerFarm,
    ]),
    stage(45, 60, "Maple trees", [
      maple,
      hets,
      fruit,
      allotments,
      herbs,
      playerFarm,
    ]),
    stage(60, 74, "Yew trees", [yew, hets, fruit, calquat, herbs, playerFarm]),
    stage(74, 86, "Magic trees and seedicide", [
      magic,
      seedicide,
      hets,
      calquat,
      spirit,
      fruit,
      herbs,
      playerFarm,
      dinoFarm,
    ]),
    stage(86, 94, "Elder and spirit trees", [
      elder,
      spirit,
      rumberry,
      seedicide,
      hets,
      magic,
      playerFarm,
      dinoFarm,
    ]),
    stage(94, 107, "Crystal trees and mushrooms", [
      crystal,
      mushrooms,
      elder,
      spirit,
      seedicide,
      magic,
      playerFarm,
      dinoFarm,
    ]),
    stage(107, 120, "Supreme growth fruit and tombshrooms", [
      supreme,
      tombshrooms,
      crystal,
      elder,
      spirit,
      playerFarm,
      dinoFarm,
    ]),
  ],
};

// Location images are the files shown by their linked Wiki articles.
export const FARMING_LOCATIONS: Record<string, LocationRecord> = {
  Prifddinas: {
    name: "Prifddinas",
    wiki: "Prifddinas",
    image: "Prifddinas.png",
    members: true,
    summary:
      "The elven city, with the elder tree patch in Crwys, the crystal tree at the Tower of Voices and a fruit tree patch.",
    access: "Complete Plague's End.",
  },
  "The Arc": {
    name: "The Arc",
    wiki: "The Arc",
    image: "The_Arc.png",
    members: true,
    summary:
      "A chain of islands with rumberry bushes on Tuai Leit and mushroom clusters on several islands.",
    access: "Complete Impressing the Locals.",
  },
};
