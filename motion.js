const reduce=matchMedia('(prefers-reduced-motion: reduce)'),ease='cubic-bezier(.2,.78,.15,1)'
let timer,filter=0,list=false
function stopPlay(){
 clearInterval(timer);timer=null
 $('#play').textContent='▶';$('.meter').classList.remove('running')
}
$('#play').onclick=()=>{
 if(timer)return stopPlay()
 $('#play').textContent='Ⅱ';$('.meter').classList.add('running')
 timer=setInterval(()=>hero(1),6500)
}
const obs=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 if(!reduce.matches)target.animate([{opacity:0,transform:'translateY(55px)',clipPath:'inset(0 0 20% 0)'},{opacity:1,transform:'none',clipPath:'inset(0)'}],{duration:900,easing:ease})
 obs.unobserve(target)
}),{threshold:.08})
function updateTools(){
 const cats=[t('All','Todo'),...new Set(P.map(p=>p[2][es]))]
 $('#filters').innerHTML=cats.map((c,m)=>'<button aria-pressed="'+(filter===m)+'">'+c+'</button>').join('')
 $('#filters').querySelectorAll('button').forEach((el,m)=>el.onclick=()=>{filter=m;layout()})
 $('#mode').textContent=list?t('⊞  Grid','⊞  Galería'):t('☰  List','☰  Lista')
 $('#grid').classList.toggle('list',list)
 $('#grid').querySelectorAll('button').forEach((el,m)=>{
 el.hidden=filter!==0&&P[m][2][es]!==cats[filter]
 el.dataset.num=pad(m+1)
 if(!el.dataset.ready){
 el.dataset.ready=1;obs.observe(el)
 const pair=P[m][3][0][1]
 if(pair!==undefined){
  const overlay=new Image()
  overlay.alt='';overlay.loading='lazy';overlay.src=src(pair);overlay.className='compare'
  el.querySelector('figure').append(overlay)
  el.classList.add('paired')
 }
 el.onpointermove=e=>{
 if(reduce.matches||e.pointerType!=='mouse')return
 const rect=el.getBoundingClientRect()
 el.style.setProperty('--reveal',100*(e.clientX-rect.left)/rect.width+'%');el.style.setProperty('--origin',100*(e.clientX-rect.left)/rect.width+'% '+100*(e.clientY-rect.top)/rect.height+'%')
 }
 }
 })
}
function layout(){
 if(document.startViewTransition&&!reduce.matches)document.startViewTransition(updateTools)
 else updateTools()
}
$('#mode').onclick=()=>{list=!list;layout()}
function dismiss(){
 indexPanel.hidden=true;tour.inert=false;$('#about').inert=false
 $('#projects').focus({preventScroll:true})
}
$('#projects').onclick=e=>{
 e.preventDefault();stopPlay()
 indexPanel.hidden=false;tour.inert=true;$('#about').inert=true
 indexPanel.scrollTop=0;$('#exitIndex').focus({preventScroll:true})
}
$('#exitIndex').onclick=dismiss
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!d.open&&!indexPanel.hidden)dismiss()})
const tour=$('#tour'),indexPanel=$('#work'),stageList=$('#scenes')
let panels=[],frame=0
function buildScenes(){
 syncScene.last=-1;stageList.innerHTML=P.map((p,m)=>{
  const parts=p[es].split(' '),last=parts.pop()
  return `<section class="scene" aria-label="${p[es]}">
   <div class="picture"><img alt="${p[es]}" src="${src(p[3][0][0])}" style="object-position:${m===0?28:50}% center" fetchpriority="${m?'auto':'high'}"></div>
   <div class="intro"><span class="tag category">${pad(m+1)} / ${p[2][es]}</span>
   <h1 style="--size:${Math.min(10.3,103/p[es].length)}vw">${parts.join(' ')} <em>${last}</em></h1>
   <button class="pill explore">${t('Explore project','Explorar proyecto')} ↗</button></div>
  </section>`
 }).join('')
 panels=Array.from(stageList.children)
 $('#strip').innerHTML=P.map((p,m)=>`<button aria-label="${p[es]}"><img alt="" src="${src(p[3][0][0])}"></button>`).join('')
 panels.forEach((el,m)=>{
  el.querySelector('button').onclick=el.querySelector('.picture').onclick=()=>show(m)
  $('#strip').children[m].onclick=()=>{stopPlay();jump(m)}
 })
 updateTools();syncScene()
}
function jump(m){
 haltGlide()
 const target=panels[m]||$('#about')
 target.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'})
}
function hero(n){jump((i+n+P.length)%P.length)}
function syncScene(){
 frame=0
 if(!panels.length)return
 const height=panels[0].getBoundingClientRect().height,pos=scrollY/height
 i=Math.max(0,Math.min(P.length-1,Math.round(pos)))
 panels.forEach((el,m)=>{
  const y=m-pos
  if(Math.abs(y)>1.15)return
  const p=reduce.matches?0:Math.min(1,Math.max(0,y))
  el.querySelector('.explore').style.pointerEvents=p>.235?'none':'auto'
  const reveal=Math.min(1,p/0.79)
  el.style.setProperty('--arrival', (reveal*reveal*(3-2*reveal)).toFixed(4))
  el.style.setProperty('--caption', Math.min(1,Math.max(0,(p-.025)/.32)).toFixed(4))
  el.style.setProperty('--action', Math.min(1,Math.max(0,(p-.015)/.23)).toFixed(4))
  el.style.setProperty('--enter',reduce.matches?0:Math.max(0,Math.min(1,y)).toFixed(4))
  el.style.setProperty('--leave',reduce.matches?0:Math.max(0,Math.min(1,-y)).toFixed(4))
 })
 document.querySelector('#strip').classList.toggle('inTransit',Math.abs(pos-i)>.14);const end=pos>P.length-.87
 $('#controls').hidden=end
 $('.meter div').style.width=Math.min(100,(pos+1)*100/P.length)+'%'
 if(syncScene.last===i && syncScene.lang===es)return
 syncScene.last=i;syncScene.lang=es
 if(end&&timer)stopPlay()
 for(const [m,el] of Array.from($('#strip').children).entries())el.setAttribute('aria-pressed',String(m===i))
 $('#num').textContent=pad(i+1)+' / '+pad(P.length)
 $('.meter div').style.width=Math.min(100,(pos+1)*100/P.length)+'%'
 $('#scroll').textContent='↓  '+(i===P.length-1?t('Profile','Perfil'):t('Scroll','Desliza'))
}
$('#scroll').onclick=e=>{e.preventDefault();stopPlay();jump(i+1)}
for(const selector of ['#profile','.up[href]','.brand']){
 $(selector).onclick=e=>{e.preventDefault();stopPlay();jump(selector==='#profile'?P.length:0)}
}
for(const event of ['wheel','touchstart','keydown','visibilitychange'])document.addEventListener(event,()=>{if(timer)stopPlay()},{passive:true})
for(const event of ['scroll','resize'])window.addEventListener(event,()=>{if(!frame)frame=requestAnimationFrame(syncScene)},{passive:true})
render()


// Smooth wheel travel in CSS pixels. Touch and keyboard keep native scrolling.
let glideFrame=0, destination=0, position=0, previousTime=0, response=118
function haltGlide(){
 cancelAnimationFrame(glideFrame)
 glideFrame=0
}
function glide(now){
 const elapsed=Math.min(50,Math.max(1,now-previousTime))
 previousTime=now
 position+=(destination-position)*(-Math.expm1(-elapsed/response))
 const done=Math.abs(destination-position)<.45
 if(done)position=destination
 window.scrollTo({top:position,behavior:'instant'})
 glideFrame=done?0:requestAnimationFrame(glide)
}
window.addEventListener('wheel',e=>{
 if(!e.cancelable||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||reduce.matches||
    d.open||!indexPanel.hidden||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)){
  haltGlide();return
 }
 const delta=e.deltaY*(e.deltaMode===1?36:e.deltaMode===2?innerHeight:1)
 const limit=document.documentElement.scrollHeight-innerHeight
 if(!glideFrame||Math.abs(scrollY-position)>2){
  position=destination=scrollY
  previousTime=performance.now()-8
 }
 if((destination-position)*delta<0)destination=position
 destination=Math.max(0,Math.min(limit,destination+delta))
 response=e.deltaMode===0&&Math.abs(delta)<45?68:128
 e.preventDefault()
 if(!glideFrame)glideFrame=requestAnimationFrame(glide)
},{passive:false})
for(const type of ['touchstart','pointerdown','keydown','resize','blur','visibilitychange']){
 window.addEventListener(type,haltGlide,{capture:true,passive:true})
}
reduce.addEventListener('change',()=>{haltGlide();syncScene()})
