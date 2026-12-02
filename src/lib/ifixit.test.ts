import { describe, expect, it, vi } from "vitest";
import { formatSeconds, getGuide, htmlToText, IFixitError, queryVariants, searchGuides, type FetchFn } from "./ifixit";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

const searchHit = {
  dataType: "guide",
  guideid: 145896,
  title: "iPhone 13 Battery Replacement",
  url: "https://www.ifixit.com/Guide/iPhone+13+Battery+Replacement/145896",
  difficulty: "Moderate",
  time_required_max: 7200,
  category: "iPhone 13",
  image: { standard: "https://guide-images.cdn.ifixit.com/igi/abc.standard" },
};

const guideBody = {
  guideid: 145896,
  title: "iPhone 13 Battery Replacement",
  url: "https://www.ifixit.com/Guide/iPhone+13+Battery+Replacement/145896",
  difficulty: "Moderate",
  time_required: "1 - 2 hours",
  category: "iPhone 13",
  introduction_rendered: "<p>Batteries wear out &amp; slow your phone.</p>",
  author: { username: "Kyle Smith" },
  tools: [{ text: "Suction handle" }],
  parts: [{ text: "iPhone 13 Battery" }],
  steps: [
    {
      stepid: 1,
      title: "",
      lines: [
        { text_rendered: "<strong>Caution:</strong> Discharge below 25%.", bullet: "icon_caution", level: 0 },
        { text_rendered: "<a href=\"javascript:alert(1)\">Heat</a> the edge<script>alert(1)</script>", bullet: "black", level: 1 },
        { text_rendered: "", bullet: "black", level: 0 },
      ],
      media: {
        type: "image",
        data: [
          { standard: "https://guide-images.cdn.ifixit.com/igi/one.standard" },
          { standard: "https://evil.example.com/x.jpg" },
        ],
      },
    },
    { stepid: 2, title: "Remove screws", lines: [], media: { type: "video", data: {} } },
  ],
};

describe("htmlToText", () => {
  it("strips tags and scripts and decodes entities", () => {
    expect(htmlToText("<p>Tom &amp; Jerry&#39;s <b>fix</b><script>x()</script></p>")).toBe("Tom & Jerry's fix");
    expect(htmlToText("10&deg; &#x2014; ok&nbsp;now")).toBe("10° — ok now");
    expect(htmlToText(null)).toBe("");
  });
});

describe("formatSeconds", () => {
  it("formats minutes and hours", () => {
    expect(formatSeconds(900)).toBe("15 min");
    expect(formatSeconds(3600)).toBe("up to 1 hour");
    expect(formatSeconds(7200)).toBe("up to 2 hours");
    expect(formatSeconds(0)).toBeNull();
  });
});

describe("queryVariants", () => {
  it("goes from specific to general without duplicates", () => {
    expect(queryVariants("Galaxy S21 charging port replacement")).toEqual([
      "Galaxy S21 charging port replacement",
      "Galaxy charging port replacement",
      "charging port replacement",
      "port replacement",
    ]);
    expect(queryVariants("toaster")).toEqual(["toaster"]);
  });

  // Each of these found 0 guides on iFixit until the filler words were removed.
  it.each([
    ["toaster heating element repair", "toaster heating element"],
    ["toaster internal wiring repair", "toaster wire"],
    ["smartphone screen replacement", "phone screen replacement"],
    ["smartphone battery replacement", "phone battery replacement"],
    ["desk fan repair", "desk fan"],
    ["how to test phone charger", "phone charger"],
  ])("tries '%s' as '%s'", (query, cleaned) => {
    const variants = queryVariants(query);
    expect(variants[0]).toBe(query);
    expect(variants).toContain(cleaned);
    expect(variants.length).toBeLessThanOrEqual(5);
  });
});

describe("searchGuides", () => {
  it("returns guide summaries and skips non-guides", async () => {
    const fetchFn = vi.fn<FetchFn>(async () => json({ results: [{ dataType: "question", title: "?" }, searchHit] }));
    const guides = await searchGuides("iPhone 13 battery", fetchFn);
    expect(guides).toEqual([
      {
        id: 145896,
        title: "iPhone 13 Battery Replacement",
        url: searchHit.url,
        difficulty: "Moderate",
        time: "up to 2 hours",
        image: "https://guide-images.cdn.ifixit.com/igi/abc.standard",
        device: "iPhone 13",
      },
    ]);
    expect(fetchFn.mock.calls[0][0]).toBe("https://www.ifixit.com/api/2.0/search/iPhone%2013%20battery?filter=guide&limit=10");
  });

  it("tries a broader query when the first finds nothing", async () => {
    const fetchFn = vi.fn<FetchFn>()
      .mockResolvedValueOnce(json({ results: [] }))
      .mockResolvedValueOnce(json({ results: [searchHit] }));
    const guides = await searchGuides("iPhone 13 battery", fetchFn);
    expect(guides).toHaveLength(1);
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it("drops links that do not point at ifixit.com", async () => {
    const fetchFn: FetchFn = async () => json({ results: [{ ...searchHit, url: "https://evil.example.com/guide" }] });
    expect(await searchGuides("toaster", fetchFn)).toEqual([]);
  });

  it("throws on HTTP errors", async () => {
    const fetchFn: FetchFn = async () => json({}, 503);
    await expect(searchGuides("toaster", fetchFn)).rejects.toBeInstanceOf(IFixitError);
  });
});

describe("getGuide", () => {
  it("normalises steps to plain text with safe images only", async () => {
    const guide = await getGuide(145896, async () => json(guideBody));
    expect(guide.author).toBe("Kyle Smith");
    expect(guide.time).toBe("1 - 2 hours");
    expect(guide.introduction).toBe("Batteries wear out & slow your phone.");
    expect(guide.tools).toEqual(["Suction handle"]);
    expect(guide.steps[0]).toEqual({
      id: 1,
      title: "Step 1",
      lines: [
        { text: "Caution: Discharge below 25%.", kind: "caution", level: 0 },
        { text: "Heat the edge", kind: "text", level: 1 },
      ],
      images: ["https://guide-images.cdn.ifixit.com/igi/one.standard"],
    });
    expect(guide.steps[1]).toMatchObject({ title: "Remove screws", images: [] });
  });

  it("rejects bad ids without calling iFixit", async () => {
    const fetchFn = vi.fn<FetchFn>();
    await expect(getGuide(-1, fetchFn)).rejects.toBeInstanceOf(IFixitError);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("passes 404s through", async () => {
    await expect(getGuide(1, async () => json({}, 404))).rejects.toMatchObject({ status: 404 });
  });
});
