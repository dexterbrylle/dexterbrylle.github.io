import { getCollection } from "astro:content";

export async function getListedProjects() {
  const projects = await getCollection("projects", ({ data }) => !data.hideFromLists);
  return projects.sort((a, b) => a.data.order - b.data.order);
}
