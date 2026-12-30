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
function fill(a,wait){const id=a.dataset.pic;if(known[id]===0)return;pic("img/men/"+id,by[id].name,im=>{known[id]=1;a.querySelector("i").prepend(im);setTimeout(()=>a.classList.add("open"),wait)},()=>{known[id]=0})}

// halls
$("#halls").innerHTML=HALLS.map(h=>`<section class="hall ${h.id}" id="hall-${h.id}"><div class="wrap"><div class="top"><h2>${h.name}</h2><p class="sub">${h.sub}</p><p>${h.text}</p></div><div class="men">${M.filter(m=>m.hall==h.id).map(m=>`<button class="man" data-man="${m.id}">${arch(m.id)}<b>${m.name}</b><span class="t">${m.title}</span></button>`).join("")}</div></div></section>`).join("");
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);fill(e.target,250)}}),{rootMargin:"60px"});
document.querySelectorAll("#halls .arch").forEach(a=>io.observe(a));

// floor plan
const room=(id,d,c,x,y,t)=>`<a href="#hall-${id}" aria-label="${H[id].name}"><path class="rm" d="${d}" fill="${c}"${id=="ashkarra"?' stroke-dasharray="9 7"':""}/><text x="${x}" y="${y}">${t}</text></a>`;
$("#map").innerHTML=`<svg viewBox="0 0 480 480" role="group" aria-label="Floor plan of the palace"><circle cx="240" cy="240" r="236" fill="#17706c"/><circle cx="240" cy="240" r="226" fill="none" stroke="#5bb8ae" stroke-width="2" stroke-dasharray="26 14"/><circle cx="240" cy="240" r="212" fill="#0b3f3a"/>`
+room("vostrel","M165 178V82Q168 58 240 34Q312 58 315 82V178z","#466494",240,112,"Vostrel")
+room("azmarah","M165 302V398Q168 422 240 446Q312 422 315 398V302z","#b0620f",240,386,"Azmarah")
+room("verdane","M178 165H82Q58 168 34 240Q58 312 82 315H178z","#4d7325",100,248,"Verdane")
+room("lysmere","M302 165H398Q422 168 446 240Q422 312 398 315H302z","#13707e",378,248,"Lysmere")
+room("ashkarra","M320 160V58Q430 70 448 160z","#8f1a18",377,132,"Ashkarra")
+`<a href="#hall-roundhall" aria-label="The Round Hall"><circle class="rm" cx="240" cy="240" r="76" fill="#6d1f60"/><text x="240" y="236">The Round</text><text x="240" y="262">Hall</text></a></svg>`;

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
  $("#pbody").innerHTML=`<div class="pg"><div class="left">${arch(id)}</div><div><h2 id="pname">${m.name}</h2><p class="tt">${m.title}, ${H[m.hall].name.replace("The R","the R")}<br>${/^\d+$/.test(m.age)?"Age "+m.age:"Age: "+m.age}${m.married?", married":""}</p>
${id=="teodor"?'<p class="warn">Save him for last. He gives away the ending of everybody else\'s story.</p>':""}
<p class="hook">${m.hook}</p><p>${m.about}</p>${url?`<p><a class="btn" href="${url}">Play ${m.name}</a></p>`:""}<q>\u201c${m.quote}\u201d</q>
${m.dragon?`<h3>When he's a dragon</h3><p>${m.dragon}.</p><div id="dpic"></div>`:""}
<h3>Who you are</h3><p>${m.you}. You can be anybody you like, but this is who I play.</p><div id="gpic"></div><p><strong>${g.name}, ${g.job.replace(/^The /,"the ")}.</strong> ${g.look}. Her pet is ${g.pet}.</p>
<h3>Who he's mixed up with</h3><ul class="pties">${Object.keys(m.ties).map(k=>`<li>${nm(k)} ${m.ties[k]}</li>`).join("")}</ul>
<div class="nav2"><button class="btn" data-man="${pv.id}">Back to ${pv.name}</button><button class="btn" data-man="${nx.id}">On to ${nx.name}</button></div></div></div>`;
  if(!D.open)D.showModal();D.scrollTop=0;document.title=m.name+", "+m.title.replace(/^The /,"the ")+" | The Silk Thrones";
  fill(D.querySelector(".arch"),450);
  pic("img/girls/"+id,g.name,im=>{im.className="pimg";const b=$("#gpic");if(b&&location.hash=="#"+id)b.append(im)});
  if(m.dragon)pic("img/dragons/"+id,m.name+" as a dragon",im=>{im.className="pimg";const b=$("#dpic");if(b&&location.hash=="#"+id)b.append(im)})}
function route(){const h=location.hash.slice(1);if(by[h])show(h);else if(D.open)D.close()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-man]");if(b)location.hash=b.dataset.man});
D.querySelector(".x").onclick=()=>D.close();D.addEventListener("click",e=>{if(e.target==D)D.close()});
D.addEventListener("close",()=>{document.title="The Silk Thrones";if(by[location.hash.slice(1)])history.replaceState(null,"",location.pathname+location.search)});
addEventListener("hashchange",route);route();
})();
