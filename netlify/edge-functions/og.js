// Adds Open Graph tags so pasted links show thumbnail, title, description, release date and an inline video.
const URL_ = Deno.env.get("SUPABASE_URL") || "https://kapyxflwdfytigxfessn.supabase.co";
const KEY = Deno.env.get("SUPABASE_KEY") || "sb_publishable_kW_ieMhGbW2SF4H1WW-a0Q_42eip9VX";
const e = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export default async (req, ctx) => {
  const res = await ctx.next();
  try {
    const id = new URL(req.url).pathname.split("/")[2];
    const h = { apikey: KEY, ...(KEY.startsWith("eyJ") ? { Authorization: "Bearer " + KEY } : {}) };
    const r = await fetch(`${URL_}/rest/v1/videos?id=eq.${encodeURIComponent(id)}&select=name,author,description,release_date,cover_url,video_url`, { headers: h });
    const [s] = await r.json();
    if (!s) return res;
    const title = e(`${s.name} – ${s.author} | Rualic Song Total`);
    const desc = e(`Released ${s.release_date}. ${s.description}`.slice(0, 200));
    const ext = (s.video_url.split(".").pop() || "mp4").toLowerCase();
    const type = ext === "webm" ? "video/webm" : ext === "mov" ? "video/quicktime" : "video/mp4";
    const tags = `<title>${title}</title><!--og-ok--><meta name="description" content="${desc}"><meta property="og:type" content="video.other"><meta property="og:site_name" content="Rualic Song Total"><meta property="og:title" content="${e(s.name)} – ${e(s.author)}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${e(s.cover_url)}"><meta property="og:url" content="${e(req.url)}"><meta property="og:video" content="${e(s.video_url)}"><meta property="og:video:secure_url" content="${e(s.video_url)}"><meta property="og:video:type" content="${type}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${e(s.cover_url)}">`;
    const html = (await res.text()).replace(/<title>.*?<\/title>/, tags);
    return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, must-revalidate" } });
  } catch { return res; }
};
