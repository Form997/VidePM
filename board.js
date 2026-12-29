"use strict";
const el = id => document.getElementById(id);
const ratios = { doc: 9/16, vuong: 1, ngang: 16/9 };
const labels = {title:"Chữ",image:"Ảnh",video:"Phim"};
const makeCard = text => ({kind:"title", text, seconds:3});
let scenes = [makeCard("Miền Tây vào mùa nước nổi")], focus = 0;
const urls = new Map();
const frames = scene => Math.round(scene.seconds * Number(el("fps").value));
const label = scene => scene.kind === "title" ? scene.text : scene.src;
const status = msg => { el("status").textContent = msg; };

function preview() {
  const s = scenes[focus], box = el("screen"), host = el("monitor");
  const ratio = ratios[el("preset").value];
  const w = Math.min(host.clientWidth-24, ratio*(host.clientHeight-24));
  box.style.width = w+"px";
  box.style.height = (w/ratio)+"px";
  box.replaceChildren();
  if (urls.has(s)) {
    const media = document.createElement(s.kind==="image"?"img":"video");
    media.src = urls.get(s);
    media.controls = true;
    media.muted = true;
    media.alt = label(s);
    media.onerror = () => status("Trình duyệt không xem được tệp. Hãy kiểm tra bằng bản nháp.");
    box.append(media);
  } else {
    const title = document.createElement("strong");
    title.textContent = label(s);
    box.append(title);
    let size = Math.min(w,w/ratio)*0.11;
    box.style.fontSize = size+"px";
    while (title.offsetHeight>box.clientHeight*.77 && size>8) box.style.fontSize = --size+"px";
  }
}
function strip() {
  const bar = el("strip");
  bar.replaceChildren();
  let offset = 0;
  scenes.forEach((s,i) => {
    const b = document.createElement("button"), time = document.createElement("small");
    time.textContent = (offset / el("fps").value).toFixed(2)+" s · "+labels[s.kind];
    b.append(time, label(s));
    b.setAttribute("aria-current", String(i===focus));
    b.onclick = () => select(i);
    bar.append(b);
    offset += frames(s);
  });
  const active = bar.children[focus];
  bar.scrollLeft = active.offsetLeft - bar.offsetLeft - 20;
  el("total").textContent = scenes.length+" cảnh · "+offset+" khung · "+(offset/el("fps").value).toFixed(2)+" giây";
}
function select(i) {
  focus=i;
  const s=scenes[i];
  el("text").value = label(s);
  el("text").maxLength = s.kind==="title"?140:1024;
  el("caption").textContent = s.kind==="title"?"Nội dung":"Tệp trong dự án";
  el("seconds").value=s.seconds;
  el("up").disabled=i===0;
  el("down").disabled=i===scenes.length-1;
  el("remove").disabled=scenes.length===1;
  status(""); strip(); preview();
}
function forget(s) {
  if(urls.has(s)) URL.revokeObjectURL(urls.get(s));
  urls.delete(s);
}
function add(s,file) {
  if(scenes.length>=100) return status("Đã có 100 cảnh.");
  if(file) urls.set(s,URL.createObjectURL(file));
  scenes.splice(focus+1,0,s);
  select(focus+1);
}
el("text").oninput = e => {
  const s=scenes[focus];
  forget(s);
  s[s.kind==="title"?"text":"src"]=e.target.value;
  strip(); preview();
};
el("seconds").oninput = e => { scenes[focus].seconds=Number(e.target.value); strip(); };
el("fps").onchange=strip;
el("preset").onchange=preview;
el("add").onclick=()=>add(makeCard("Cảnh mới"));
el("asset").onchange=e=>{
  const file=e.target.files[0];
  if(file) add({kind:/\.(webp|jpe?g|png)$/i.test(file.name)?"image":"video",src:file.name,seconds:3},file);
  e.target.value="";
};
for(const [id,step] of [["up",-1],["down",1]]) el(id).onclick=()=>{
  const next=focus+step;
  [scenes[next],scenes[focus]]=[scenes[focus],scenes[next]];
  select(next);
};
el("remove").onclick=()=>{
  forget(scenes.splice(focus,1)[0]);
  select(Math.min(focus,scenes.length-1));
};
function validPath(path) {
  return typeof path==="string" && !!path.trim() && !/^[a-z]:/i.test(path) &&
    !path.replaceAll("\\","/").split("/").some(part=>!part || part==="..");
}
function validate(p) {
  if(p?.format!=="videpm/1" || !Object.hasOwn(ratios,p.preset) || typeof p.preset!=="string" ||
    ![24,25,30,60].includes(p.fps) || !Array.isArray(p.scenes) ||
    !p.scenes.length || p.scenes.length>100) throw Error("Cần dự án videpm/1 hợp lệ.");
  if (p.audio!==undefined && (!validPath(p.audio)||!/[.](wav|m4a|mp3|flac|ogg)$/i.test(p.audio))) throw Error("Kiểm tra đường dẫn âm thanh.");
  let n=0;
  p.scenes.forEach((s,i)=>{
    const fail=()=>{throw Error("Kiểm tra loại, nội dung và thời lượng cảnh "+(i+1)+".");};
    if(!s || typeof s.seconds!=="number" || !(s.seconds>0 && s.seconds<=120) || !Math.round(s.seconds*p.fps)) fail();
    if(s.kind==="title") {
      if(typeof s.text!=="string" || !s.text.trim() || [...s.text].length>140) fail();
    } else if(!validPath(s.src) || !(s.kind==="video" && /[.](mp4|mov|webm|mkv)$/i.test(s.src) ||
               s.kind==="image" && /[.](png|jpe?g|webp)$/i.test(s.src))) fail();
    n+=Math.round(s.seconds*p.fps);
  });
  if(n>p.fps*900) throw Error("Thời lượng vượt quá 15 phút.");
}
el("open").onchange=async e=>{
  const file=e.target.files[0];
  if(!file) return;
  e.target.value="";
  try {
    if(file.size>1000000) throw Error("JSON vượt quá 1 MB.");
    const p=JSON.parse(await file.text());
    p.preset??="doc"; p.fps??=24;
    validate(p);
    scenes.forEach(forget);
    scenes=p.scenes;
    for(const id of ["preset","fps","audio"]) el(id).value=p[id]??"";
    select(0);
  } catch { status("Không thể mở JSON. Đã giữ lại bản đang dựng."); }
};
el("save").onclick=()=>{
  const p={format:"videpm/1",preset:el("preset").value,fps:Number(el("fps").value),scenes};
  if(el("audio").value) p.audio=el("audio").value;
  try {validate(p);} catch(e) {return status(e.message);}
  const a=document.createElement("a");
  a.download="du-an.json";
  a.href=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:"application/json"}));
  a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  status("Đã yêu cầu tải JSON. Giữ các tệp gốc cùng dự án.");
};
new ResizeObserver(preview).observe(el("monitor"));
select(0);
