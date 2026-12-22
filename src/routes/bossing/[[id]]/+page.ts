import { error } from "@sveltejs/kit";
import { BOSSES, bossById } from "../../../bosses.ts";
import type { EntryGenerator, PageLoad } from "./$types";

// Known bosses are prebuilt; "auto" keeps the server route so unknown ids still get a 404.
export const prerender = "auto";
export const entries: EntryGenerator = () => BOSSES.map(({ id }) => ({ id }));

// An unknown boss id is a 404, never another boss.
export const load: PageLoad = ({ params }) => {
  if (!params.id) return;
  const boss = bossById(params.id);
  if (!boss) error(404, "Boss not found");
  return { name: boss.name };
};
