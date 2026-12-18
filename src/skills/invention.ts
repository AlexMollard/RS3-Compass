import type { SkillRecord, TrainingOption } from "../data.ts";

// Every Invention method was checked against these RuneScape Wiki pages on 2026-12-15.
const W = "https://runescape.wiki/w/";
const GUIDE = W + "Invention_training";
const IRON = W + "Ironman_Mode/Guide/Invention";
const checked = (...pages: string[]) => ({
  checked: "2026-12-15",
  sources: [GUIDE, ...pages.map((page) => W + page)],
});
const UNLOCK = ["80 Crafting", "80 Smithing", "80 Divination"];

const tutorial: TrainingOption = {
  id: "invention-tutorial",
  title: "Doc's tutorial and discoveries",
  wiki: "Invention tutorial",
  image: "Invention_Guild_entrance.png",
  members: true,
  locations: ["Invention Guild"],
  sites: [
    {
      label: "Invention Guild workbench",
      wiki: "Inventor's workbench",
      map: { x: 6168, y: 1046, plane: 0, mapId: -1 },
    },
  ],
  method:
    "Speak to Doc in the Invention Guild, finish the tutorial and discover each blueprint with Perfect optimisation. That reaches level 4. If you fall short, disassemble a few items, such as a yew longbow.",
  benefit: "Unlocks augmenting and gives discovery experience.",
  requirements: UNLOCK,
  ...checked("Invention_tutorial", "Invention_Guild"),
};

const level5: TrainingOption = {
  id: "augment-disassemble",
  title: "Disassemble augmented gear at item level 5",
  wiki: "Equipment level",
  image: "Augmentor.png",
  members: true,
  locations: ["Invention Guild"],
  sites: [],
  locationNote:
    "Level the gear wherever you fight; disassemble it from your backpack.",
  method:
    "At level 4, discover maximum item level 5. Augment two tier 70 to 75 combat items, use them in combat to item level 5, then disassemble them. Two augmented black salamanders are the cheapest pair; they need harralander tar as ammo.",
  benefit:
    "Level 27 needs 186,000 experience from level 4. You lose the items and the augmentors.",
  requirements: ["4 Invention", ...UNLOCK],
  risks: "Disassembly destroys the item and the augmentor.",
  supplies: ["Augmentor", "Harralander tar"],
  ...checked("Augmentor"),
};

const tears: TrainingOption = {
  id: "invention-tears-of-guthix",
  title: "Tears of Guthix",
  wiki: "Tears of Guthix",
  image: "Tears_of_Guthix.png",
  members: true,
  account: "ironman",
  locations: ["Tears of Guthix"],
  sites: [],
  locationNote:
    "No pin: walk through the Lumbridge Swamp Caves, or teleport with a games necklace, to Juna's cavern.",
  method:
    "After the tutorial, collect tears for Invention instead of levelling two weapons and spending two augmentors. It can take two or three resets to reach level 22; weekly reset tokens help.",
  benefit: "Skips weapon levelling and saves augmentors and components.",
  requirements: ["Tears of Guthix", "Invention as your lowest skill"],
  risks:
    "Tears give half experience in Invention and only go to your lowest skill. How long you collect depends on your quest points.",
  sources: [IRON, W + "Tears_of_Guthix", GUIDE],
  checked: "2026-12-15",
};

const tools: TrainingOption = {
  id: "augmented-tools",
  title: "Augmented skilling tools",
  wiki: "Invention training",
  image: "Fishing_rod-o-matic.png",
  members: true,
  locations: ["Invention Guild"],
  sites: [],
  locationNote: "Use the tool at its own skill's training method.",
  method:
    "At level 22, research augmented tools. Level a fishing rod-o-matic, pyro-matic or hammer-tron while you train the skill, then disassemble it; keep expensive tools for siphons. Skilling tools count as tier 70.",
  benefit:
    "Trains Invention while you train another skill, at a lower rate than combat.",
  requirements: ["22 Invention", ...UNLOCK],
  ...checked("Augmentor", "Fishing_rod-o-matic"),
  sources: [GUIDE, IRON, W + "Augmentor"],
};

const level10: TrainingOption = {
  id: "disassemble-level-10",
  title: "Disassemble augmented gear at item level 10",
  wiki: "Equipment level",
  image: "Augmentor.png",
  members: true,
  locations: ["Invention Guild"],
  sites: [],
  locationNote:
    "Level the gear wherever you fight; disassemble it from your backpack.",
  method:
    "At level 27, discover maximum item level 10. Level cheap augmented gear to 10 and disassemble it; this gives the most experience from a disassembly.",
  benefit:
    "About 459,000 experience from a tier 70 item at level 10. Slow to level, so siphons are the better route.",
  requirements: ["27 Invention", ...UNLOCK],
  risks: "Disassembly destroys the item and the augmentor.",
  supplies: ["Augmentor"],
  ...checked("Equipment_level"),
};

const siphon: TrainingOption = {
  id: "augment-siphon",
  title: "Siphon augmented equipment",
  wiki: "Equipment siphon",
  image: "Equipment_siphon.png",
  members: true,
  locations: ["Invention Guild"],
  sites: [],
  locationNote:
    "Level your augmented gear wherever you fight or train, then siphon it from your backpack.",
  method:
    "At level 27, discover the equipment dissolver and equipment siphon. Level high-tier augmented gear in combat, such as slayer tasks or bossing, or with tools in skilling. Siphon it at item level 9 for faster experience or 12 for lower cost. Levels above 12 add nothing.",
  benefit:
    "Item level 12 gives about 621,000 experience from a tier 90 item; level 9 gives 227,700. The item and its augmentor are kept. An XP Capacitor 5000 doubles item experience, so siphon at 9 with one.",
  requirements: ["27 Invention", ...UNLOCK],
  risks: "Each siphon is used up, and item level resets to 1.",
  supplies: ["Equipment siphon", "Divine charge"],
  ...checked("Equipment_siphon", "Equipment_level"),
};

const mechanised: TrainingOption = {
  id: "mechanised-siphon",
  title: "Mechanised siphon",
  wiki: "Mechanised siphon",
  image: "Mechanised_siphon.png",
  members: true,
  locations: ["Invention Guild"],
  sites: [],
  locationNote: "Keep it in your backpack while you fight or train.",
  method:
    "At level 77, discover the mechanised siphon. Fill it with equipment siphons and set the item level it siphons at, from 4 to 20.",
  benefit:
    "Gear is siphoned the moment it reaches the level, so no item experience is wasted past the threshold.",
  requirements: ["77 Invention", ...UNLOCK],
  supplies: ["Equipment siphon"],
  ...checked("Mechanised_siphon", "Equipment_siphon"),
};

const shattered: TrainingOption = {
  id: "shattered-worlds",
  title: "Shattered Worlds",
  wiki: "Shattered Worlds",
  image: "Shattered_Worlds.png",
  members: true,
  locations: ["Shattered Worlds"],
  sites: [
    {
      label: "Shattered Worlds lobby",
      wiki: "Shattered Worlds",
      map: { x: 2678, y: 2679, plane: 0 },
    },
  ],
  method:
    "Fight in a world bracket that offers the Feeling pumped mutator, with a mechanised chinchompa and off-hand crossbow or a halberd-type weapon with an Essence of Finality amulet. Bracket 116-120 is best; use 91-95 if you struggle. Clear warded chests and take the hydra debuff for more enemies, and use XP Capacitors.",
  benefit:
    "Very fast item experience from large groups of monsters. Deaths are safe.",
  requirements: ["High-level combat gear", ...UNLOCK],
  risks:
    "High gear requirements. Signs of life and equivalents do not activate.",
  supplies: ["XP Capacitor 5000", "Equipment siphon"],
  ...checked("Shattered_Worlds"),
};

const ancient: TrainingOption = {
  id: "ancient-gizmos",
  title: "Ancient gizmos",
  wiki: "Ancient Invention",
  image: "Ancient_weapon_gizmo.png",
  members: true,
  locations: ["Invention Guild"],
  sites: [],
  locationNote: "Craft at an inventor's workbench.",
  method:
    "Learn the 'Ancient gizmos' blueprint at 85, then craft ancient weapon gizmo shells and fill them with timeworn components. Timeworn components are discovered at 103, so at 86 drink an extreme invention to reach them. About 1,885 gizmos take you from 86 to 120.",
  benefit:
    "The fastest Invention experience: 32,200 experience from one gizmo filled with nine timeworn components. It needs no combat.",
  requirements: ["85 Invention", "'Ancient gizmos' blueprint", ...UNLOCK],
  risks:
    "Extremely expensive. Timeworn components come from disassembling high-level Archaeology artefacts.",
  supplies: [
    "Timeworn components",
    "Ancient weapon gizmo shell",
    "Extreme invention potion",
  ],
  sources: [GUIDE, W + "Ancient_Invention", W + "Timeworn_components"],
  checked: "2026-12-15",
};

const stage = (
  from: number,
  to: number,
  title: string,
  options: TrainingOption[],
) => ({ from, to, title, members: true, supplies: [] as string[], options });

export const INVENTION: SkillRecord = {
  name: "Invention",
  category: "Elite",
  icon: "Invention-icon.png",
  description: "Unlock and augment equipment with this elite skill.",
  goal: 27,
  maxLevel: 120,
  payoff: "Discover blueprints and level augmented equipment.",
  freeToPlayCap: 0,
  wiki: "Invention",
  trainingWiki: "Invention_training",
  membersNote:
    "Members need 80 Crafting, Smithing and Divination before starting Doc's tutorial.",
  stages: [
    stage(1, 4, "Tutorial and discoveries", [tutorial]),
    stage(4, 27, "Augmented gear to item level 5", [level5, tears, tools]),
    stage(27, 60, "Siphons at item level 9 or 12", [
      siphon,
      level10,
      shattered,
    ]),
    stage(60, 85, "Siphons, the mechanised siphon and Shattered Worlds", [
      siphon,
      mechanised,
      shattered,
    ]),
    stage(85, 120, "Siphons and ancient gizmos", [
      siphon,
      ancient,
      mechanised,
      shattered,
    ]),
  ],
};
