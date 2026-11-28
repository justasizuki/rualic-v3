const SB = "https://kapyxflwdfytigxfessn.supabase.co";
const KEY = "sb_publishable_kW_ieMhGbW2SF4H1WW-a0Q_42eip9VX";
const x = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const config = { path: "/sitemap.xml" };
export default async () => {
  let rows = [];
  try {
    const r = await fetch(`${SB}/rest/v1/videos?select=id,name,description,cover_url,video_url,created_at&order=created_at.desc&limit=1000`, { headers: { apikey: KEY } });
    const j = await r.json(); if (Array.isArray(j)) rows = j;
  } catch {}
  const base = "https://rualic.xyz";
  const urls = [`<url><loc>${base}/</loc><priority>1.0</priority></url>`, `<url><loc>${base}/upload</loc></url>`,
    ...rows.map(s => `<url><loc>${base}/v/${x(s.id)}</loc><lastmod>${new Date(s.created_at).toISOString()}</lastmod><video:video><video:thumbnail_loc>${x(s.cover_url)}</video:thumbnail_loc><video:title>${x(s.name)}</video:title><video:description>${x(String(s.description || s.name).slice(0, 2000))}</video:description><video:content_loc>${x(s.video_url)}</video:content_loc></video:video></url>`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">${urls.join("")}</urlset>`, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
};
