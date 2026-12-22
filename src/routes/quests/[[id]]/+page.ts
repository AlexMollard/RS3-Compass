import { error } from "@sveltejs/kit";
import { QUESTS } from "../../../data.ts";
import type { EntryGenerator, PageLoad } from "./$types";

// Known quests are prebuilt; "auto" keeps the server route so unknown ids still get a 404.
export const prerender = "auto";
export const entries: EntryGenerator = () => QUESTS.map(({ id }) => ({ id }));

// An unknown quest id is a 404, never another quest (which would also save it as the active task).
export const load: PageLoad = ({ params }) => {
  if (!params.id) return;
  const quest = QUESTS.find((quest) => quest.id === params.id);
  if (!quest) error(404, "Quest not found");
  return { name: quest.name };
};
