(function(){
const $=s=>document.querySelector(s),M=window.MEN,by={},H={};M.forEach(m=>by[m.id]=m);HALLS.forEach(h=>H[h.id]=h);
const ic=id=>`<svg viewBox="0 0 512 512" aria-hidden="true">${ICONS[id]}</svg>`;
const nm=id=>`<button class="nm ${by[id].hall}" style="background:none" data-man="${id}">${by[id].name}</button>`;
// Tries .jpg, .png, .webp, .jpeg in turn, then tells us if there's no picture
const EXT=["jpg","png","webp","jpeg"];
function pic(path,alt,ok,no,i){i=i||0;if(i>=EXT.length){no&&no();return}
  const im=new Image();im.alt=alt;im.onload=()=>ok(im);im.onerror=()=>pic(path,alt,ok,no,i+1);im.src=path+"."+EXT[i]}
const arch=id=>`<span class="arch" data-pic="${id}"><i><span class="cur a"></span><span class="cur b"></span><span class="em">${ic(id)}</span></i></span>`;
const known={};
function fill(a,wait){const id=a.dataset.pic;if(known[id]===0)return;pic("img/arch/"+id,by[id].name,im=>{known[id]=1;a.querySelector("i").prepend(im);setTimeout(()=>a.classList.add("open"),wait)},()=>{known[id]=0})}

// Moving banners: a still picture first, and it only plays while you can see it
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const ban=(id,alt)=>`<video class="ban" muted loop playsinline preload="none" width="960" height="${H[id]?400:320}" poster="img/banners/${id}.jpg?v=3" src="img/banners/${id}${H[id]&&innerWidth>999?"-xl":""}.mp4?v=3" role="img" aria-label="${alt}"></video>`;
const vo=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;v.muted=true;if(e.isIntersecting&&!still){const p=v.play();p&&p.catch(()=>{})}else v.pause()}),{rootMargin:"80px"});
// halls
// Painted rooms: add a hall's id here once img/rooms/<id>.jpg and <id>-phone.jpg are uploaded
const ROOMS=["azmarah","lysmere","verdane","vostrel","ashkarra","roundhall"];
$("#halls").innerHTML=HALLS.map(h=>`<section class="hall ${h.id}${ROOMS.includes(h.id)?" has":""}" id="hall-${h.id}">${ROOMS.includes(h.id)?`<img class="room" src="img/rooms/${h.id}.jpg" srcset="img/rooms/${h.id}-phone.jpg 900w,img/rooms/${h.id}.jpg 1536w" sizes="100vw" width="1536" height="1024" loading="lazy" decoding="async" alt="Inside ${h.name.replace("The R","the R")}">`:""}<div class="wrap">${h.id=="roundhall"?"":ban(h.id,"The men of "+h.name)}<div class="top"><h2${h.id=="roundhall"?"":` class="vh"`}>${h.name}</h2><p class="sub">${h.sub}</p><p>${h.text}</p></div><div class="men">${M.filter(m=>m.hall==h.id).map(m=>`<button class="man" data-man="${m.id}">${arch(m.id)}<b>${m.name}</b><span class="t">${m.title}</span></button>`).join("")}</div></div></section>`).join("");
document.querySelectorAll("#halls .ban").forEach(v=>vo.observe(v));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);fill(e.target,250)}}),{rootMargin:"60px"});
document.querySelectorAll("#halls .arch").forEach(a=>io.observe(a));

// floor plan, painted. Each hall is a shape traced over the picture (1254 x 1254)
const room=(id,d,x,y,t,w)=>`<a href="#hall-${id}" aria-label="${H[id].name}"><path class="rm" d="${d}"/><g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-40" width="${w}" height="76" rx="38"/><text y="22">${t}</text></g></a>`;
$("#map").innerHTML=`<svg viewBox="0 0 1254 1254" role="group" aria-label="Floor plan of the palace"><image href="img/map.jpg" width="1254" height="1254"/>`
+room("vostrel","M205 170L340 90 430 40 560 0H700L840 45 868 150 880 235 800 330 700 300H570L460 335 400 300H205z",540,262,"Vostrel",250)
+room("azmarah","M300 850L410 800H850L950 850 1000 1000 990 1080 860 1170H400L270 1080 255 960z",627,1120,"Azmarah",290)
+room("verdane","M10 520L45 400 130 330 330 320 440 400 400 560 440 690 330 810H170L30 740z",210,760,"Verdane",270)
+room("lysmere","M1245 520L1210 400 1130 330 910 320 815 400 850 560 815 690 920 830H1090L1240 740z",1050,630,"Lysmere",270)
+room("ashkarra","M900 90L1060 5H1254V280L900 300 880 200z",1080,250,"Ashkarra",290)
+`<a href="#hall-roundhall" aria-label="The Round Hall"><circle class="rm" cx="626" cy="572" r="196"/><g transform="translate(626 716)"><rect x="-200" y="-40" width="400" height="76" rx="38"/><text y="22">The Round Hall</text></g></a></svg>`;

// finder
let role="wife",mood="any";
const hit=(r,k)=>M.filter(m=>m.roles.includes(r)&&(k=="any"||m.moods.includes(k)));
function find(){if(!hit(role,mood).length)mood="any";
  $("#roles").innerHTML=Object.keys(ROLES).map(r=>`<button data-r="${r}" aria-pressed="${r==role}">${ROLES[r][0]}</button>`).join("");
  $("#moods").innerHTML=Object.keys(MOODS).map(k=>`<button data-m="${k}" aria-pressed="${k==mood}"${hit(role,k).length?"":" disabled"}>${MOODS[k]}</button>`).join("");
  $("#rline").textContent=ROLES[role][1];
  $("#found").innerHTML=hit(role,mood).map(m=>`<button class="pick ${m.hall}" data-man="${m.id}">${ic(m.id)}<span><b>${m.name}</b>${m.you}</span></button>`).join("")}
$("#who").addEventListener("click",e=>{const b=e.target.closest(".chips button");if(!b)return;const r=b.dataset.r;if(r)role=r;else mood=b.dataset.m;find();$(r?`[data-r="${role}"]`:`[data-m="${mood}"]`).focus()});find();

$("#nl").innerHTML=NIGHTS.map(n=>`<li><h3>${n.n}</h3><p>${n.t}</p><div class="who">${n.who.map(nm).join("")}</div></li>`).join("");
$("#tl").innerHTML=TRAIL.map(t=>`<li>${nm(t[0])}<p>${t[1]}</p></li>`).join("");
$("#sl").innerHTML=SECRETS.map(s=>`<details><summary>${s.q}<small>${s.w}</small></summary><p>${s.a}</p></details>`).join("");

// who knows who
const C={azmarah:"#e39a2d",lysmere:"#2ba3ab",verdane:"#7a9f3f",vostrel:"#a9c6ee",ashkarra:"#e0503a",roundhall:"#f0a3dc"};
const pos={};M.forEach((m,i)=>{const a=i/M.length*Math.PI*2-Math.PI/2;pos[m.id]=[250+205*Math.cos(a),250+205*Math.sin(a)]});
const links=id=>{const o={};Object.keys(by[id].ties).forEach(k=>o[k]=1);M.forEach(m=>{if(m.ties[id])o[m.id]=1});return Object.keys(o)};
const side=(a,f)=>a.length?`<ul>${a.map(k=>`<li>${nm(k)} ${f(k)}</li>`).join("")}</ul>`:"";
function wheel(sel){const L=links(sel),all=[];M.forEach(m=>Object.keys(m.ties).forEach(k=>all.push([m.id,k])));
  const cv=(a,b)=>`M${pos[a]}Q250 250 ${pos[b]}`;
  $("#wheel").innerHTML=`<svg viewBox="0 0 500 500"><g fill="none">${all.map(p=>`<path d="${cv(...p)}" stroke="#fff" opacity=".09"/>`).join("")}${L.map(k=>`<path d="${cv(sel,k)}" stroke="${C[by[k].hall]}" stroke-width="4"/>`).join("")}</g>${M.map(m=>{const[x,y]=pos[m.id],on=m.id==sel,k=on||L.includes(m.id);return`<g role="button" tabindex="0" data-w="${m.id}" aria-label="${m.name}" aria-pressed="${on}" transform="translate(${x} ${y})"><circle r="${on?27:19}" fill="${C[m.hall]}" opacity="${k?1:.45}" ${on?'stroke="#f0c04a" stroke-width="4"':""}/><svg x="${on?-17:-12}" y="${on?-17:-12}" width="${on?34:24}" height="${on?34:24}" viewBox="0 0 512 512" color="#1f0820">${ICONS[m.id]}</svg></g>`}).join("")}<text x="250" y="262" text-anchor="middle" font-family="Rakkas" font-size="46" fill="#fff3d6" stroke="#0b3f3a" stroke-width="8" paint-order="stroke">${by[sel].name}</text></svg>`;
  $("#tlist").innerHTML=`<h3>${by[sel].name}, ${by[sel].title.replace(/^The /,"the ")}</h3>${side(L.filter(k=>by[sel].ties[k]),k=>by[sel].ties[k])}${L.some(k=>!by[sel].ties[k])?`<h4>And what they'd say about ${by[sel].name}</h4>`:""}${side(L.filter(k=>!by[sel].ties[k]),k=>by[k].ties[sel])}`}
const pickW=e=>{const g=e.target.closest("[data-w]");if(!g)return;wheel(g.dataset.w);$(`[data-w="${g.dataset.w}"]`).focus({preventScroll:true})};
$("#wheel").addEventListener("click",pickW);$("#wheel").addEventListener("keydown",e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();pickW(e)}});wheel("luca");

// profile
const D=$("#prof");
function show(id){const m=by[id],i=M.indexOf(m),pv=M[(i+M.length-1)%M.length],nx=M[(i+1)%M.length],g=m.girl,url=(window.BOT_LINKS||{})[id];
  D.className=m.hall;
  $("#pbody").innerHTML=`<div class="pban">${ban(id,m.name+", "+m.title.replace(/^The /,"the "))}</div><div class="pg"><div class="left">${arch(id)}</div><div><h2 id="pname" class="vh">${m.name}</h2><p class="tt">${m.title}, ${H[m.hall].name.replace("The R","the R")}<br>${/^\d+$/.test(m.age)?"Age "+m.age:"Age: "+m.age}${m.married?", married":""}</p>
${id=="teodor"?'<p class="warn">Save him for last. He gives away the ending of everybody else\'s story.</p>':""}
<p class="hook">${m.hook}</p><p>${m.about}</p>${url?`<p><a class="btn" href="${url}">Play ${m.name}</a></p>`:""}<q>\u201c${m.quote}\u201d</q>
${m.dragon?`<h3>When he's a dragon</h3><p>${m.dragon}.</p><div id="dpic"></div>`:""}

<h3>Who he's mixed up with</h3><ul class="pties">${Object.keys(m.ties).map(k=>`<li>${nm(k)} ${m.ties[k]}</li>`).join("")}</ul>
<div class="nav2"><button class="btn" data-man="${pv.id}">Back to ${pv.name}</button><button class="btn" data-man="${nx.id}">On to ${nx.name}</button></div></div></div>`;
  if(!D.open)D.showModal();D.scrollTop=0;document.title=m.name+", "+m.title.replace(/^The /,"the ")+" | The Silk Thrones";
  vo.observe(D.querySelector(".ban"));fill(D.querySelector(".arch"),450);
  if(m.dragon)pic("img/dragons/"+id,m.name+" as a dragon",im=>{im.className="pimg";const b=$("#dpic");if(b&&location.hash=="#"+id)b.append(im)})}
function route(){const h=location.hash.slice(1);if(by[h])show(h);else if(D.open)D.close()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-man]");if(b)location.hash=b.dataset.man});
D.querySelector(".x").onclick=()=>D.close();D.addEventListener("click",e=>{if(e.target==D)D.close()});
D.addEventListener("close",()=>{document.title="The Silk Thrones";if(by[location.hash.slice(1)])history.replaceState(null,"",location.pathname+location.search)});
addEventListener("hashchange",route);route();
})();
