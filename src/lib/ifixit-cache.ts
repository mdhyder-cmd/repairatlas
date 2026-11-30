import { cacheLife } from "next/cache";
import { getGuide, searchGuides } from "./ifixit";

export async function cachedSearchGuides(query: string) {
  "use cache";
  cacheLife("days");
  return searchGuides(query);
}

export async function cachedGetGuide(id: number) {
  "use cache";
  cacheLife("days");
  return getGuide(id);
}
