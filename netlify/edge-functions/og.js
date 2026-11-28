// Adds Open Graph tags to /v/<id> pages. Debug: /og-test and the x-og response header.
const SB = "https://kapyxflwdfytigxfessn.supabase.co";
const KEY = "sb_publishable_kW_ieMhGbW2SF4H1WW-a0Q_42eip9VX";
const e = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const config = { path: ["/v/*", "/og-test"] };

export default async (req, ctx) => {
  const url = new URL(req.url);
  if (url.pathname === "/og-test") return new Response("edge function works", { headers: { "content-type": "text/plain" } });

  const res = await ctx.next();
  const html = await res.text();
  const hdr = new Headers(res.headers);
  hdr.delete("content-length"); hdr.delete("content-encoding");
  hdr.set("content-type", "text/html; charset=utf-8");
  try {
    const id = url.pathname.split("/")[2];
    const r = await fetch(`${SB}/rest/v1/videos?id=eq.${encodeURIComponent(id)}&select=name,author,description,release_date,cover_url,video_url`, { headers: { apikey: KEY } });
    const rows = await r.json();
    const s = Array.isArray(rows) ? rows[0] : null;
    if (!s) { hdr.set("x-og", "no-row:" + r.status); return new Response(html, { status: res.status, headers: hdr }); }
    const title = e(`${s.name} – ${s.author} | Rualic Song Total`);
    const desc = e(`Released ${s.release_date}. ${s.description}`.slice(0, 200));
    const ext = (String(s.video_url).split(".").pop() || "mp4").toLowerCase();
    const type = ext === "webm" ? "video/webm" : ext === "mov" ? "video/quicktime" : "video/mp4";
    const tags = `<title>${title}</title><!--og-ok--><meta name="description" content="${desc}"><meta property="og:type" content="video.other"><meta property="og:site_name" content="Rualic Song Total"><meta property="og:title" content="${e(s.name)} – ${e(s.author)}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${e(s.cover_url)}"><meta property="og:url" content="${e(req.url)}"><meta property="og:video" content="${e(s.video_url)}"><meta property="og:video:secure_url" content="${e(s.video_url)}"><meta property="og:video:type" content="${type}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${e(s.cover_url)}">`;
    const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "VideoObject", name: s.name, description: s.description, thumbnailUrl: [s.cover_url], uploadDate: s.release_date, contentUrl: s.video_url, author: { "@type": "Person", name: s.author } }).replace(/</g, "\\u003c");
    const extra = `<link rel="canonical" href="${e(url.origin + "/v/" + id)}"><script type="application/ld+json">${ld}</script>`;
    hdr.set("x-og", "ok");
    return new Response(html.replace(/<title>.*?<\/title>/, () => tags + extra), { status: 200, headers: hdr });
  } catch (err) {
    hdr.set("x-og", "error:" + String(err).slice(0, 80));
    return new Response(html, { status: res.status, headers: hdr });
  }
};
