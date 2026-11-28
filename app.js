const C=window.RUALIC,H={apikey:C.SUPABASE_KEY,...(C.SUPABASE_KEY.startsWith("eyJ")?{Authorization:"Bearer "+C.SUPABASE_KEY}:{})};
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>"abcdefghijkmnpqrstuvwxyz23456789"[b%32]).join("");
async function up(f,p){const r=await fetch(`${C.SUPABASE_URL}/storage/v1/object/${C.BUCKET}/${p}`,{method:"POST",headers:{...H,"Content-Type":f.type},body:f});if(!r.ok)throw Error("File upload failed");return`${C.SUPABASE_URL}/storage/v1/object/public/${C.BUCKET}/${p}`}
const form=document.getElementById("f");
if(form)form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector("button"),m=document.getElementById("msg");
 if(!C.SUPABASE_URL){m.textContent="Add Supabase keys in config.js first.";return}
 const v=n=>form.elements[n].value.trim(),cv=form.elements.cover.files[0],au=form.elements.video.files[0];
 if(cv.size>5e6||au.size>50e6){m.textContent="Cover max 5MB, video max 50MB.";return}
 b.disabled=true;m.textContent="Uploading…";
 try{const id=rid(),ext=f=>f.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"");
  const cover_url=await up(cv,`${id}/cover.${ext(cv)}`),video_url=await up(au,`${id}/video.${ext(au)}`);
  const r=await fetch(`${C.SUPABASE_URL}/rest/v1/videos`,{method:"POST",headers:{...H,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({id,name:v("name"),author:v("author"),description:v("description"),release_date:v("date"),cover_url,video_url})});
  if(!r.ok){const t=await r.text();throw Error("Saving details failed: "+t)}
  const url=`${location.origin}/v/${id}`;form.hidden=true;
  m.innerHTML=`<h2>Your video is live 🎉</h2><div class="link"></div><button class="btn" id="cp">Copy link</button> <a class="btn" href="/v/${id}">Open</a>`;
  m.querySelector(".link").textContent=url;document.getElementById("cp").onclick=()=>navigator.clipboard.writeText(url);
 }catch(x){m.textContent=x.message;b.disabled=false}};
const box=document.getElementById("song");
if(box)(async()=>{const id=location.pathname.split("/")[2];
 try{const r=await fetch(`${C.SUPABASE_URL}/rest/v1/videos?id=eq.${encodeURIComponent(id)}&select=*`,{headers:H}),[s]=await r.json();
  if(!s)throw 0;document.title=`${s.name} – ${s.author} | Rualic Song Total`;
  const d=new Date(s.release_date+"T00:00").toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"});
  box.innerHTML=`<img alt=""><h1></h1><div class="mut a"></div><div class="mut">Released ${d}</div><p class="d"></p><video controls playsinline preload="metadata"></video>`;
  box.querySelector("img").src=s.cover_url;box.querySelector("img").alt=s.name+" cover";box.querySelector("h1").textContent=s.name;
  box.querySelector(".a").textContent="by "+s.author;box.querySelector(".d").textContent=s.description;const v=box.querySelector("video");v.poster=s.cover_url;v.src=s.video_url;
 }catch{box.innerHTML="<h1>Video not found</h1><a class='btn' href='/'>Go home</a>"}})();
