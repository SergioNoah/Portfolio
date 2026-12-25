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
 const cats=[t('All','Todo'),...new Set(catalog.map(p=>p[2][es]))]
 $('#filters').innerHTML=cats.map((c,m)=>'<button aria-pressed="'+(filter===m)+'">'+(c==='AI'?'CG / AI':c)+'</button>').join('')
 $('#filters').querySelectorAll('button').forEach((el,m)=>el.onclick=()=>{filter=m;layout()})
 $('#mode').textContent=list?t('⊞  Grid','⊞  Galería'):t('☰  List','☰  Lista')
 $('#grid').classList.toggle('list',list);$('#grid').classList.toggle('aiOnly',cats[filter]==='AI')
 $('#grid').querySelectorAll('button').forEach((el,m)=>{
 el.hidden=filter!==0&&catalog[m][2][es]!==cats[filter]
 el.dataset.num=pad(m+1)
 if(!el.dataset.ready){
 el.dataset.ready=1;obs.observe(el)
 const pair=catalog[m][3][0][1]
 if(pair!=null){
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
 syncScene.last=-1;stageList.innerHTML=catalog.map((p,m)=>{
  const parts=p[es].split(' '),last=parts.pop()
  return `<section class="scene" aria-label="${p[es]}">
   <div class="picture"><img alt="${p[es]}" src="${src(p[3][0][0])}" style="object-position:${p[3][0][0]===14?28:50}% center" fetchpriority="${m?'auto':'high'}"></div>
   <div class="intro"><span class="tag category">${pad(m+1)} / ${p[2][es]==='AI'?'CG / AI':p[2][es]}</span>
   <h1 style="--size:${Math.min(10.3,103/p[es].length)}vw">${parts.join(' ')} <em>${last}</em></h1>
   <button class="pill explore">${t('Explore project','Explorar proyecto')} ↗</button></div>
  </section>`
 }).join('')
 panels=Array.from(stageList.children)
 $('#strip').innerHTML=catalog.map((p,m)=>`<button aria-label="${p[es]}"><img alt="" src="${src(p[3][0][0])}"></button>`).join('')
 panels.forEach((el,m)=>{
  el.querySelector('button').onclick=el.querySelector('.picture').onclick=()=>show(m,Number(el.dataset.view||0))
  $('#strip').children[m].onclick=()=>{stopPlay();jump(m)}
 })
 updateTools();syncScene();setupRotation()
}
function jump(m){
 haltGlide()
 const target=panels[m]||$('#about')
 target.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'})
}
function hero(n){jump((i+n+catalog.length)%catalog.length)}
function syncScene(){
 frame=0
 if(!panels.length)return
 const height=panels[0].getBoundingClientRect().height,pos=scrollY/height
 i=Math.max(0,Math.min(catalog.length-1,Math.round(pos)))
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
 document.querySelector('#strip').classList.toggle('inTransit',Math.abs(pos-i)>.14);const end=pos>catalog.length-.87
 $('#controls').hidden=end
 $('.meter div').style.width=Math.min(100,(pos+1)*100/catalog.length)+'%'
 if(syncScene.last===i && syncScene.lang===es)return
 panels[syncScene.last]?.classList.remove('is-current')
 panels[i].classList.add('is-current')
 syncScene.last=i;syncScene.lang=es
 if(end&&timer)stopPlay()
 for(const [m,el] of Array.from($('#strip').children).entries())el.setAttribute('aria-pressed',String(m===i))
 $('#num').textContent=pad(i+1)+' / '+pad(catalog.length)
 $('.meter div').style.width=Math.min(100,(pos+1)*100/catalog.length)+'%'
 $('#scroll').textContent='↓  '+(i===catalog.length-1?t('Profile','Perfil'):t('Scroll','Desliza'))
}
$('#scroll').onclick=e=>{e.preventDefault();stopPlay();jump(i+1)}
for(const selector of ['#profile','.up[href]','.brand']){
 $(selector).onclick=e=>{e.preventDefault();stopPlay();jump(selector==='#profile'?catalog.length:0)}
}
for(const event of ['wheel','touchstart','keydown','visibilitychange'])document.addEventListener(event,()=>{if(timer)stopPlay()},{passive:true})
for(const event of ['scroll','resize'])window.addEventListener(event,()=>{if(!frame)frame=requestAnimationFrame(syncScene)},{passive:true})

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
const stage=$('#stage')
let generation=0
function clearMotion(){
 generation++
 d.querySelectorAll('.flight,.outgoing').forEach(el=>el.remove())
 d.getAnimations({subtree:true}).forEach(a=>a.cancel())
}
function playMotion(node,frames,duration,delay=0){
 return node.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.76,.17,1)',fill:'backwards'})
}
function expand(source){
 clearMotion()
 const single=j>=P.length&&catalog.length-P.length===1
 $('#back').hidden=$('#forward').hidden=single
 if(reduce.matches)return
 const box=source.getBoundingClientRect(),to=stage.getBoundingClientRect()
 const w=source.naturalWidth||box.width,h=source.naturalHeight||box.height
 const fromScale=Math.max(box.width/w,box.height/h)
 const fit=Math.min(to.width/w,to.height/h)
 const x=parseFloat(getComputedStyle(source).objectPosition)/100||.5
 const startX=box.left+(box.width-w*fromScale)*x,startY=box.top+(box.height-h*fromScale)/2
 const endX=to.left+(to.width-w*fit)/2,endY=to.top+(to.height-h*fit)/2
 const flight=document.createElement('div'),img=new Image()
 flight.className='flight';flight.setAttribute('aria-hidden','true')
 img.src=source.currentSrc||source.src
 Object.assign(img.style,{width:w+'px',height:h+'px'})
 flight.append(img);d.append(flight)
 const frame=(a,b,s)=>'translate3d('+a+'px,'+b+'px,0) scale('+s+')'
 const crop='inset('+[box.top,innerWidth-box.right,innerHeight-box.bottom,box.left].map(v=>Math.max(0,v)+'px').join(' ')+')'
 playMotion(flight,[{clipPath:crop},{clipPath:'inset(0px)'}],820)
 playMotion(img,[{transform:frame(startX,startY,fromScale)},{offset:.38,transform:frame(endX-w*fit*.075,endY-h*fit*.075,fit*1.15)},{transform:frame(endX,endY,fit)}],1150)
 playMotion(flight,[{opacity:1},{opacity:0}],300,830).onfinish=()=>flight.remove()
 playMotion(d,[{backgroundColor:'transparent'},{backgroundColor:'#11120f'}],520)
 playMotion(stage,[{opacity:0},{opacity:1}],260,550)
 for(const row of d.querySelectorAll('.row'))playMotion(row,[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],490,610)
 revealSplit(780)
}
function revealSplit(delay){
 if($('#top').hidden||reduce.matches)return
 playMotion($('#top'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 50% 0 0)'}],760,delay)
 playMotion($('#split'),[{left:'0%',opacity:0},{left:'50%',opacity:1}],760,delay)
}
$('input').addEventListener('input',()=>{for(const el of [$('#top'),$('#split')])el.getAnimations().forEach(a=>a.cancel())})
function travel(dir){
 clearMotion()
 const seq=generation
 const outgoing=document.createElement('div')
 outgoing.className='outgoing';outgoing.setAttribute('aria-hidden','true')
 if(!reduce.matches){
  for(const id of ['#base','#top']){
   const original=$(id)
   if(original.hidden)continue
   const copy=original.cloneNode();copy.removeAttribute('id');outgoing.append(copy)
  }
  stage.append(outgoing)
 }
 k+=dir
 if(k<0||k>=catalog[j][3].length){
  const start=j>=P.length?P.length:0
  const count=start?catalog.length-P.length:P.length
  j=start+(j-start+dir+count)%count
  k=dir>0?0:catalog[j][3].length-1
 }
 view()
 if(reduce.matches)return
 const incoming=$('#base')
 Promise.allSettled([incoming.decode(),...($('#top').hidden?[]:[$('#top').decode()])]).then(()=>{
  if(seq!==generation||!d.open)return
  const edge=dir>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)'
  playMotion(outgoing,[{clipPath:'inset(0)',transform:'none'},{clipPath:edge,transform:'translateX('+(-dir*15)+'%) scale(1.14)'}],790).onfinish=()=>outgoing.remove()
  playMotion(incoming,[{transform:'translateX('+(dir*21)+'%) scale(1.28)'},{transform:'none'}],980)
  playMotion($('#caption'),[{opacity:0,transform:'translateX('+(dir*50)+'px)'},{opacity:1,transform:'none'}],540)
  revealSplit(390)
 })
}

function openAI(){
 if(location.hash!=='#ai')return
 $('#projects').click()
 filter=Array.from(new Set(catalog.map(p=>p[2][es]))).indexOf('AI')+1
 updateTools()
}
window.addEventListener('hashchange',openAI)
let idleTimer, pendingFrame=0, paused=reduce.matches, idleVersion=0
function updateRotation(el,n){
 const button=el.querySelector('.rotation')
 if(!button)return
 const count=catalog[n][3].length, v=Number(el.dataset.view||0)
 button.textContent=(paused?'▶ ':'Ⅱ ')+pad(v+1)+' / '+pad(count)
 button.title=paused?t('Resume images','Reanudar imágenes'):t('Pause images','Pausar imágenes')
 button.setAttribute('aria-label',button.title)
}
function setupRotation(){
 panels.forEach((el,n)=>{
  if(catalog[n][3].length<2)return
  const button=document.createElement('button')
  button.className='rotation'
  button.onclick=()=>{
   paused=!paused
   panels.forEach(updateRotation)
   restartIdle()
  }
  el.querySelector('.intro').append(button)
  updateRotation(el,n)
 })
 restartIdle()
}
function canRotate(n){
 if(paused||timer||document.hidden||d.open||!indexPanel.hidden||catalog[n][3].length<2)return false
 const box=panels[n].getBoundingClientRect()
 return Math.min(innerHeight,box.bottom)-Math.max(0,box.top)>=Math.min(innerHeight,box.height)*.5
}
function restartIdle(){
 idleVersion++
 clearTimeout(idleTimer)
 if(pendingFrame)return
 pendingFrame=requestAnimationFrame(()=>{
  pendingFrame=0
  const n=Math.max(0,Math.min(catalog.length-1,Math.round(scrollY/panels[0].getBoundingClientRect().height))), token=idleVersion
  if(!canRotate(n))return
  const el=panels[n],next=(Number(el.dataset.view||0)+1)%catalog[n][3].length
  const img=new Image()
  img.src=src(catalog[n][3][next][0])
  idleTimer=setTimeout(async()=>{
   try{await img.decode()}catch{if(token===idleVersion)restartIdle();return}
   if(token!==idleVersion||i!==n||!canRotate(n))return
   const prev=el.querySelector('.picture img')
   img.alt=catalog[n][es];img.style.objectPosition=catalog[n][3][0][0]===14&&next===0?'28% center':'center'
   prev.before(img)
   prev.alt='';prev.style.pointerEvents='none'
   if(reduce.matches)prev.remove()
   else prev.animate([{opacity:1},{opacity:0}],{duration:950,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>prev.remove()
   el.dataset.view=next
   updateRotation(el,n)
   restartIdle()
  },5000)
 })
}
for(const ev of ['pointermove','pointerdown','wheel','touchstart','keydown','scroll','resize','visibilitychange','pageshow','focus','click']){
 window.addEventListener(ev,restartIdle,{passive:true,capture:true})
}
d.addEventListener('close',restartIdle)
reduce.addEventListener('change',()=>{paused=reduce.matches;panels.forEach(updateRotation);restartIdle()})
render()
openAI()
