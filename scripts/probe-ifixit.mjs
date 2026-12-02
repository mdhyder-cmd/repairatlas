// Shows how many iFixit guides each search phrase finds. Usage: node scripts/probe-ifixit.mjs "phrase" ...
for (const q of process.argv.slice(2)) {
  const url = `https://www.ifixit.com/api/2.0/search/${encodeURIComponent(q)}?filter=guide&limit=10`;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(15000) }).then((res) => res.json());
    const titles = r.results.filter((x) => x.dataType === "guide").slice(0, 2).map((x) => x.title);
    console.log(`${q.padEnd(34)} total=${String(r.totalResults).padEnd(5)} ${titles.join(" || ")}`);
  } catch (err) {
    console.log(`${q.padEnd(34)} ERROR ${err.message}`);
  }
}
