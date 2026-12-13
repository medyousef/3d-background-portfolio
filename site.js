const $ = s => document.querySelector(s);
function add(parent,tag,text){
 const el=document.createElement(tag);
 el.textContent=text;
 parent.append(el);
 return el;
}
function link(parent,label,url){
 if(!label)return;
 const el=add(parent,'a',label);
 if(url)el.href=url;
 return el;
}
document.title=artist.name+' — '+artist.role;
$('h1').textContent=artist.name;
$('.job').textContent=artist.role;
function fields(parent,values){
 for(const [key,value] of Object.entries(values))if(value){
  const block=add(parent,'div','');
  if(key)add(block,'h3',key);
  add(block,'p',value);
 }
}
fields($('#bio'),{'':artist.bio,Location:artist.location,Availability:artist.availability});
fields($('#resume'),artist.cv);
if(artist.pdf)link($('#pdf'),'Download CV ↓',artist.pdf).download='';
else $('#pdf').textContent='[Add CV PDF]';
link($('#links'),artist.email,artist.email.includes('@')?'mailto:'+artist.email:null);
if(Array.isArray(artist.links))artist.links.forEach(l=>link($('#links'),l.label,l.url));
else if(artist.links)add($('#links'),'p',artist.links);

const works=projects.flatMap(project=>project.images.map(item=>({...item,project})));
const slides=works.filter(w=>w.hero);
slides.sort((a,b)=>Number(!!b.opening)-Number(!!a.opening));
if(!slides.length)slides.push(works[0]);
const dialog=$('dialog'), grid=$('#grid');
let current=0,slide=0;
const num=n=>String(n).padStart(2,'0');
function arrows(selector,move){
 document.querySelectorAll(selector+' button').forEach((btn,i)=>{
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 12h18M14 5l7 7-7 7"/></svg>';
  btn.onclick=()=>move(i?1:-1);
 });
}
function preview(item){
 const img=new Image();
 img.alt=item.alt;
 img.onerror=()=>{img.onerror=null;img.src=item.file};
 img.src=item.preview?'previews/'+item.file:item.file;
 return img;
}
const strip=$('#strip'),cover=$('#cover');
slides.forEach((item,i)=>{
 const b=add(strip,'button','');
 b.append(preview(item));
 b.onclick=()=>feature(i-slide);
});
let request=0;
function feature(delta){
 slide=(slide+delta+slides.length)%slides.length;
 const item=slides[slide], img=new Image(),id=++request;
 img.alt=item.alt; img.fetchPriority='high';
 img.onload=()=>{
  if(id!==request)return;
  const old=cover.lastElementChild;
  cover.append(img);
  if(old)setTimeout(()=>old.remove(),650);
  cover.onclick=()=>openWork(works.indexOf(item));
 };
 img.src=item.file;
 [...strip.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===slide));
 $('.controls output').innerHTML=num(slide+1)+'<i>/</i>'+num(slides.length);
}
feature(0);
arrows('.controls',feature);
const motion=matchMedia('(prefers-reduced-motion: no-preference)');
cover.onpointermove=e=>{
 if(!motion.matches||e.pointerType!=='mouse')return;
 cover.style.setProperty('--x',(0.5-e.clientX/innerWidth)*16+'px');
 cover.style.setProperty('--y',(0.5-e.clientY/innerHeight)*12+'px');
};
const pair=['sunset','night'].map(tag=>works.find(w=>w.compare===tag));
if(pair.every(Boolean)){
 const split=$('.split'),range=$('.split input');
 $('#compare').hidden=false;
 pair.forEach((item,i)=>{
  const img=new Image();img.loading='lazy';img.alt=item.alt;img.src=item.file;
  split.insertBefore(img,$('.handle'));
  document.querySelectorAll('.legend button')[i].onclick=()=>openWork(works.indexOf(item));
 });
 range.oninput=()=>split.style.setProperty('--pct',range.value+'%');
}
const gallery=works;
gallery.forEach((item,i)=>{
 const button=add(grid,'button','');
 button.className=item.wide?'wide':item.portrait?'portrait':'';
 if(item.tall)button.classList.add('tall');
 const img=new Image();
 img.alt=item.alt; img.loading='lazy'; img.decoding='async';
 img.onerror=()=>{img.onerror=null;img.src=item.file};
 img.src=item.preview?'previews/'+item.file:item.file;
 button.append(img);
 button.dataset.number=num(i+1);
 if(pair.every(Boolean)&&pair.includes(item))button.classList.add("paired");
 if(item.project.title&&!item.project.title.startsWith('['))add(button,'span',item.project.title);
 button.onclick=()=>openWork(i);
});
document.querySelectorAll('.switch button').forEach((button,i)=>button.onclick=()=>{
 grid.classList.toggle('single',!!i);
 document.querySelectorAll('.switch button').forEach(b=>b.setAttribute('aria-pressed',b===button));
});
function openWork(index){
 current=(index+gallery.length)%gallery.length;
 const {file,alt,project:p}=gallery[current];
 $('.stage img').src=file;
 if(motion.matches)$('.stage img').animate([{opacity:.35,transform:'scale(.99)'},{opacity:1,transform:'none'}],220);
 $('.stage img').alt=alt;
 $('.bar a').href=file;
 $('.bar output').textContent=num(current+1)+' / '+num(gallery.length);
 const info=$('#details');
 info.replaceChildren();
 if(p.title)add(info,'h2',p.title);
 fields(info,{'':p.description,Contributions:p.role,Software:p.software,Credits:p.credits});
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
arrows('.stage',d=>openWork(current+d));
$('.bar button').onclick=()=>dialog.close();
document.addEventListener('keydown',e=>{
 const delta={ArrowLeft:-1,ArrowRight:1}[e.key];
 if(e.target.type==="range"||!delta||e.altKey||e.metaKey)return;
 if(dialog.open)openWork(current+delta);
 else if(scrollY<$('header').offsetHeight/2)feature(delta);
});
for(const surface of [$('.stage'),$('#cover')]){
 let start;
 surface.ontouchstart=e=>start=e.touches[0];
 surface.ontouchend=e=>{
 const t=e.changedTouches[0],dx=start.clientX-t.clientX;
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(start.clientY-t.clientY)*2)
 dialog.open?openWork(current+Math.sign(dx)):feature(Math.sign(dx));
 };
}
