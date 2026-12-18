import { error } from "@sveltejs/kit";
import { QUESTS } from "../../../data.ts";
import type { EntryGenerator, PageLoad } from "./$types";

// Known quests are prebuilt; "auto" keeps the server route so unknown ids still get a 404.
export const prerender = "auto";
export const entries: EntryGenerator = () => QUESTS.map(({ id }) => ({ id }));

// An unknown quest id is a 404, never another quest (which would also save it as the active task).
export const load: PageLoad = ({ params }) => {
  if (params.id && !QUESTS.some((quest) => quest.id === params.id))
    error(404, "Quest not found");
};
