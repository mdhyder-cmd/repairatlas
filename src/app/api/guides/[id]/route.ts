import type { NextRequest } from "next/server";
import { IFixitError } from "@/lib/ifixit";
import { cachedGetGuide } from "@/lib/ifixit-cache";

export async function GET(_request: NextRequest, ctx: RouteContext<"/api/guides/[id]">) {
  const { id } = await ctx.params;
  if (!/^\d{1,9}$/.test(id)) {
    return Response.json({ error: "Unknown guide." }, { status: 400 });
  }

  try {
    const guide = await cachedGetGuide(Number(id));
    return Response.json({ guide });
  } catch (err) {
    const status = err instanceof IFixitError ? err.status : 0;
    if (status === 404) return Response.json({ error: "That guide no longer exists." }, { status: 404 });
    console.error("iFixit guide failed:", status);
    return Response.json({ error: "iFixit couldn't be reached right now." }, { status: 502 });
  }
}
