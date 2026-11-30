import type { NextRequest } from "next/server";
import { IFixitError } from "@/lib/ifixit";
import { cachedSearchGuides } from "@/lib/ifixit-cache";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 3 || q.length > 100) {
    return Response.json({ error: "Search for 3 to 100 characters." }, { status: 400 });
  }

  try {
    const guides = await cachedSearchGuides(q);
    return Response.json({ guides });
  } catch (err) {
    const status = err instanceof IFixitError ? err.status : 0;
    console.error("iFixit search failed:", status);
    return Response.json({ error: "iFixit couldn't be reached right now." }, { status: 502 });
  }
}
