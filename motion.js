const reduce=matchMedia('(prefers-reduced-motion: reduce)'),ease='cubic-bezier(.2,.78,.15,1)'
let timer,filter=0,list=false
function shutter(n){
 const layer=$('#slices'),old=$('#cover')
 layer.replaceChildren()
 if(reduce.matches)return
 for(let q=0;q<5;q++){
  const piece=old.cloneNode()
  piece.removeAttribute('id');piece.alt=''
  let left=q*20,right=80-left
  const cut=v=>'inset('+(n>0?v:0)+'% '+right+'% '+(n>0?0:v)+'% '+left+'%)'
  layer.append(piece)
  piece.animate([{clipPath:cut(0)},{clipPath:cut(100)}],{duration:760,delay:(n>0?q:4-q)*65,easing:ease,fill:'both'}).onfinish=()=>piece.remove()
 }
}
function stopPlay(){
 clearInterval(timer);timer=null
 $('#play').textContent='▶';$('.meter').classList.remove('running')
}
$('#play').onclick=()=>{
 if(timer)return stopPlay()
 $('#play').textContent='Ⅱ';$('.meter').classList.add('running')
 timer=setInterval(()=>hero(1),6500)
}
function dress(){
 const title=$('h1'),words=title.textContent.split(' '),last=words.pop()
 title.innerHTML=words.join(' ')+' <em>'+last+'</em>'
 title.style.setProperty('--size',Math.min(10.3,103/title.innerText.length)+'vw')
 if(!reduce.matches && title.dataset.shown){
 title.animate([{transform:'translateY(40px)',opacity:0,filter:'blur(8px)'},{transform:'none',opacity:1,filter:'none'}],{duration:850,easing:ease})
 $('#cover').animate([{scale:'1.09'},{scale:'1'}],{duration:1700,easing:ease})
 }
 title.dataset.shown=1
 $('#cat').textContent=P[i][2][es]+'   /   '+t('Selected works','Obras seleccionadas')
 $('#strip').innerHTML=P.map((p,m)=>'<button aria-label="'+p[es]+'" aria-pressed="'+(m===i)+'"><img alt="" src="'+src(p[3][0][0])+'"></button>').join('')
 $('#strip').querySelectorAll('button').forEach((el,m)=>el.onclick=()=>{stopPlay();hero(m-i);$('#strip').children[m].focus({preventScroll:true})})
 $('.meter div').style.width=(i+1)/P.length*100+'%'
 $('#cover').onclick=()=>show(i)
 const preload=new Image();preload.src=src(P[(i+1)%P.length][3][0][0])
 updateTools()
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
$('#hero').onpointermove=e=>{
 if(reduce.matches||e.pointerType!=='mouse')return
 $('#cover').style.translate=(.5-e.clientX/innerWidth)*2+'% '+(.5-e.clientY/innerHeight)*2+'%'
}
window.addEventListener('scroll',()=>{
 if(scrollY>innerHeight*.5&&timer)stopPlay()
 if(!reduce.matches)$('#hero').style.setProperty('--drift',Math.min(scrollY,innerHeight)*.27+'px')
},{passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlay()})
render()
