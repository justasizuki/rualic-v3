const C=window.RUALIC,H={apikey:C.SUPABASE_KEY,...(C.SUPABASE_KEY.startsWith("eyJ")?{Authorization:"Bearer "+C.SUPABASE_KEY}:{})};
const feed=document.getElementById("feed"),PAGE=10,seen=new Set();
let muted=true,offset=0,loading=false,done=false;
const I={share:'<svg viewBox="0 0 24 24"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14"/></svg>',
 on:'<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg>',
 off:'<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6"/></svg>'};
const api=async q=>{const r=await fetch(`${C.SUPABASE_URL}/rest/v1/videos?${q}`,{headers:H});if(!r.ok)throw 0;return r.json()};
function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
const load=v=>{if(v&&!v.src&&v.dataset.src){v.preload="metadata";v.src=v.dataset.src}};
const io=new IntersectionObserver(es=>es.forEach(e=>{
 const v=e.target.querySelector("video"),st=e.target.querySelector(".stage");
 if(e.isIntersecting){load(v);v.muted=muted;v.play().then(()=>st.classList.remove("paused")).catch(()=>{});
  const n=e.target.nextElementSibling;if(n)load(n.querySelector("video"));
  if([...feed.children].indexOf(e.target)>=feed.children.length-3)more()}
 else{v.pause()}}),{root:feed,threshold:.6});
function slide(s){
 const d=document.createElement("section");d.className="reel";
 d.innerHTML='<div class="stage"><video playsinline loop muted preload="none"></video><div class="info"><span class="a"></span><div class="t"></div><div class="d"></div></div><div class="side"><button class="b sh" aria-label="Share">'+I.share+'</button><button class="b mu" aria-label="Sound">'+I.off+'</button></div></div>';
 const st=d.querySelector(".stage"),v=d.querySelector("video");
 v.poster=s.cover_url;v.dataset.src=s.video_url;v.setAttribute("aria-label",s.name);
 d.querySelector(".a").textContent=s.author;d.querySelector(".t").textContent=s.name;
 const dt=new Date(s.release_date+"T00:00").toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});
 const ds=d.querySelector(".d");ds.textContent=dt+" · "+s.description;ds.onclick=()=>ds.classList.toggle("open");
 v.onclick=()=>{if(v.paused){v.play();st.classList.remove("paused")}else{v.pause();st.classList.add("paused")}};
 d.querySelector(".sh").onclick=async()=>{const url=location.origin+"/v/"+s.id;
  if(navigator.share){try{await navigator.share({title:s.name,text:s.name+" – "+s.author,url});return}catch{}}
  try{await navigator.clipboard.writeText(url);toast("Link copied")}catch{prompt("Copy link",url)}};
 d.querySelector(".mu").onclick=()=>{muted=!muted;document.querySelectorAll(".reel video").forEach(x=>x.muted=muted);document.querySelectorAll(".mu").forEach(b=>b.innerHTML=muted?I.off:I.on)};
 return d}
const add=s=>{if(seen.has(s.id))return;seen.add(s.id);const d=slide(s);feed.appendChild(d);io.observe(d)};
async function more(){if(loading||done)return;loading=true;
 try{const rows=await api(`select=*&order=created_at.desc&limit=${PAGE}&offset=${offset}`);offset+=PAGE;if(rows.length<PAGE)done=true;rows.forEach(add)}catch{}
 loading=false}
(async()=>{
 const m=location.pathname.match(/^\/v\/([a-z0-9]+)/);
 if(m){try{const[s]=await api("id=eq."+encodeURIComponent(m[1])+"&select=*");if(s)add(s);else throw 0}catch{const d=document.createElement("div");d.className="empty";d.innerHTML="<h2>Video not found</h2>";feed.appendChild(d)}}
 await more();
 if(!feed.children.length){feed.innerHTML='<div class="empty"><h2>No videos yet</h2><p>Be the first to upload.</p><a class="btn" href="/upload">Upload a video</a></div>'}
})();
