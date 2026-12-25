const root=document.documentElement
const languageLink=document.querySelector('#lang')
// Restore an explicit language preference on direct visits to the homepage.
if(root.lang==='en' && !document.referrer && !location.hash){
 try{
  if(localStorage.language==='fa')location.replace(languageLink.href)
 }catch{}
}
languageLink.addEventListener('click',()=>{
 languageLink.hash=location.hash
 try{localStorage.language=languageLink.hreflang}catch{}
})
function highlight(){
 const current=scrollY+innerHeight>=document.body.scrollHeight-2?'#contact':
 document.querySelector('#services').getBoundingClientRect().top<innerHeight*.45?'#services':'#home'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===current))
}
addEventListener('scroll',highlight)
highlight()

// Draw the isometric stack once, then composite it over the falling glyphs.
const canvas=document.querySelector('.intro canvas'), ctx=canvas.getContext('2d')
const layer=canvas.cloneNode(), c=layer.getContext('2d')
ctx.scale(2,2)
c.scale(2,2)
c.translate(275,250)
function path(points,color,width=1,fill){
 c.beginPath()
 points.forEach(([x,y])=>c.lineTo(x,y))
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
const glow=c.createRadialGradient(0,0,10,0,0,245)
glow.addColorStop(0,'#124cff44')
glow.addColorStop(1,'#124cff00')
c.fillStyle=glow;c.fillRect(-250,-250,500,500)
for(let x of [-215,215])for(let y of [-175,175]){
 path([[x-6,y],[x+6,y]],'#5597ff')
 path([[x,y-6],[x,y+6]],'#5597ff')
}
c.setLineDash([3,5])
for(let x of [-166,0,166])path([[x,-205],[x,205]],'#4e8dff66')
c.setLineDash([])
const planes=[]
function snapshot(){
 const plane=canvas.cloneNode()
 plane.getContext('2d').drawImage(layer,0,0)
 planes.push(plane)
 c.clearRect(-275,-250,550,500)
}
snapshot()
for(let y of [65,-10,-85]){
 c.save();c.translate(0,y)
 const top=[[-166,0],[0,-82],[166,0],[0,82],[-166,0]]
 for(let side of [-1,1]){
  const x=side*166
  path([[0,82],[x,0],[x,22],[0,104]],'#418aff',1,side===1?'#0a2e9b':'#06154f')
  for(let j=2;j<166;j+=3){
   const h=82-j*82/166
   path([[side*j,h],[side*j,h+20]],Math.random()<.2?'#699fff99':'#317aff50',1)
  }
  for(let k=0;k<4;k++){
   let x=side*(130+k*7)
   c.fillStyle='#b0d5ff';c.fillRect(x,92-Math.abs(x)*82/166,3,3)
  }
 }
 c.shadowColor='#0956ff';c.shadowBlur=23
 path(top,'#3377ff',2,'#071c68')
 c.shadowBlur=0
 for(let j=-155;j<=155;j+=5){
  const h=(166-Math.abs(j))*82/166
  for(let k=-h;k<h;k+=5){
   c.fillStyle=Math.random()<.12?'#81baff':'#236aff88'
   c.fillRect(j,k,1.35,1.35)
  }
 }
 for(let s of [-1,1])for(let j=0;j<=166;j+=16.6)
 path([[s*j,-82+j*82/166],[s*(j-166),j*82/166]],'#629aff44',.7)
 c.shadowBlur=9;path(top,'#8acaff',1.3)
 if(y===-85){
  c.lineJoin='round'
  path([[-54,0],[-26,-14]],'#e5f4ff',6)
  path([[-54,0],[-26,14]],'#e5f4ff',6)
  path([[54,0],[26,-14]],'#e5f4ff',6)
  path([[54,0],[26,14]],'#e5f4ff',6)
  path([[-11,22],[11,-22]],'#e5f4ff',6)
 }
 c.restore()
 snapshot()
}
const motion=matchMedia('(prefers-reduced-motion: no-preference)')

const rain=document.querySelector('#rain')
const ink=rain.getContext('2d')
const glyphs='01ABCDEF$#{}アイサスカキタ'
// Cache narrow trails so each frame only needs one draw per visible trail.
const trails=Array.from({length:24},()=>{
 const strip=document.createElement('canvas')
 strip.width=16
 strip.height=290+Math.floor(Math.random()*220)
 const brush=strip.getContext('2d')
 brush.font='12px monospace'
 for(let y=strip.height-3;y>0;y-=14){
  brush.globalAlpha=(y/strip.height)**1.6
  brush.fillStyle=y===strip.height-3?'#a1cfff':'#347aff'
  brush.fillText(glyphs[Math.floor(Math.random()*glyphs.length)],1,y)
 }
 return strip
})
let streams=[],rainTimer
function resizeRain(){
 rain.width=rain.clientWidth
 rain.height=rain.clientHeight
 streams=Array.from({length:Math.ceil(rain.width/13)},(_,i)=>({
  x:i*13,offset:Math.random(),speed:26+Math.random()*65,
  trail:trails[i%trails.length],opacity:.14+Math.random()*.25
 }))
 paintRain()
}
function paintRain(){
 ink.clearRect(0,0,rain.width,rain.height)
 const seconds=motion.matches?performance.now()/1000:0
 for(const s of streams){
  const cycle=s.trail.height+300
  const head=(s.offset*cycle+s.speed*seconds)%cycle
  ink.globalAlpha=s.opacity
  for(let y=Math.round(head)-s.trail.height;y<rain.height;y+=cycle){
   ink.drawImage(s.trail,s.x,y)
  }
 }
}
function runRain(){
 clearInterval(rainTimer)
 paintRain()
 if(motion.matches&&!document.hidden)rainTimer=setInterval(paintRain,50)
}
addEventListener('resize',resizeRain)
document.addEventListener('visibilitychange',runRain)
motion.addEventListener('change',runRain)
resizeRain()
runRain()

const boot=document.querySelector('#boot')
if(motion.matches && !location.hash && !document.referrer.startsWith(location.origin+'/')){
 const log=boot.querySelector('.log')
 const messages=[
  'Loading Linux kernel ...',
  'Mounting root file system',
  'Starting systemd-udevd',
  'Reached target Network',
  'Started OpenSSH server',
  'Starting IsatisStack UI',
  'Reached target Graphical Interface'
 ]
 for(const [i,message] of messages.entries()){
  const line=document.createElement('div')
  line.style.animationDelay=(i*210)+'ms'
  line.textContent=message
  log.append(line)
 }
 boot.addEventListener('close',enterSite,{once:true})
 boot.querySelector('button').onclick=()=>boot.close()
 boot.showModal()
 setTimeout(()=>boot.close(),2100)
}else enterSite()

function enterSite(){
const badge=document.querySelector('.layer-name')
const output=badge.querySelector('bdi')
const services=[...document.querySelectorAll('#services h3')].reverse()
const transforms=[]
let typing
function identify(index){
 if(index===target.active)return
 clearInterval(typing)
 target.active=index
 badge.hidden=!index
 if(!index)return
 const name=services[index-1].textContent
 output.dir=root.dir
 output.textContent=''
 const chars=Array.from(name)
 const type=()=>{
  output.textContent+=chars.shift()
  if(!chars.length)clearInterval(typing)
 }
 if(motion.matches){
  typing=setInterval(type,43)
  type()
 }else output.textContent=name
}
const target={x:0,y:0,spread:0,active:0}
const pose={x:0,y:0,spread:0}
const light=[0,0,0,0]
let frameId,started,visible=false

function draw(now){
 frameId=0
 started??=now
 const t=motion.matches?now-started:2000
 let moving=t<1100
 function ease(value,goal){
  if(!motion.matches)return 0
  if(Math.abs(value-goal)<.002)return goal
  moving=true
  return value+(goal-value)*.13
 }
 for(const key in pose)pose[key]=ease(pose[key],target[key])
 ctx.clearRect(0,0,550,500)
 planes.forEach((plane,i)=>{
  const progress=i?Math.min(1,Math.max(0,(t-i*170)/580)):1
  ctx.save()
  ctx.globalAlpha=progress
  if(i){
   light[i]=ease(light[i],i===target.active?1:0)
   const depth=i-2
   ctx.translate(275+pose.x*i*8,250-depth*36*pose.spread+pose.y*i*4-7*light[i])
   ctx.transform(1,.06*pose.x,0,1+.07*pose.y,0,0)
   ctx.translate(-275,-250)
  }
  const drop=-78*(1-progress)**3
  if(i){
   const matrix=ctx.getTransform().translate(0,drop)
   transforms[i]=matrix
   if(target.active===i){
    const anchor=matrix.transformPoint({x:275,y:240-(i-2)*75})
    badge.style.top=anchor.y/10+'%'
   }
  }
  ctx.drawImage(plane,0,drop,550,500)
  if(light[i]){
   ctx.globalCompositeOperation='lighter'
   ctx.globalAlpha=progress*light[i]*.65
   ctx.shadowColor='#147aff'
   ctx.shadowBlur=28
   ctx.drawImage(plane,0,drop,550,500)
  }
  ctx.restore()
 })
 if(moving)render()
}
function render(){
 if(visible&&!document.hidden&&!frameId)frameId=requestAnimationFrame(draw)
}
function resetStack(){
 identify(0)
 Object.assign(target,{x:0,y:0,spread:0})
 render()
}
function pointAtLayer(event){
 const bounds=canvas.getBoundingClientRect()
 const x=(event.clientX-bounds.left)*canvas.width/bounds.width
 const y=(event.clientY-bounds.top)*canvas.height/bounds.height
 // Test the visible diamonds front to back in each plane's own coordinates.
 for(let i=3;i>=1;i--){
  if(!transforms[i])continue
  const p=transforms[i].inverse().transformPoint({x,y})
  const dx=Math.abs(p.x-275)
  const dy=p.y-(240-(i-2)*75)
  const halfHeight=82*(1-dx/166)
  if(dx>166||dy< -halfHeight||dy>halfHeight+22)continue
  if(target.active!==i)badge.classList.toggle('right',x<550)
  identify(i)
  Object.assign(target,{x:(x-550)/416,y:(y-500)/424,spread:1})
  render()
  return
 }
 resetStack()
}
canvas.addEventListener('pointermove',event=>{
 if(event.pointerType!=='touch')pointAtLayer(event)
})
canvas.addEventListener('pointerleave',event=>{
 if(event.pointerType!=='touch')resetStack()
})
document.addEventListener('pointerdown',event=>{
 if(event.pointerType!=='touch')return
 if(event.target===canvas)pointAtLayer(event)
 else resetStack()
})
document.querySelector('#lang').addEventListener('click',resetStack)
canvas.addEventListener('pointercancel',resetStack)
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 render()
}).observe(canvas)
document.addEventListener('visibilitychange',render)
motion.addEventListener('change',resetStack)

const reveal=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.isIntersecting)continue
  const el=entry.target
  el.classList.replace('loading','ready')
  reveal.unobserve(el)
 }
})
function animate(selector,delay,step=0){
 document.querySelectorAll(selector).forEach((el,i)=>{
  el.style.setProperty('--delay',(delay+step*i)+'ms')
  el.classList.add('loading')
  reveal.observe(el)
 })
}
animate('.brand,nav a,#lang',0,65)
animate('.shell',100)
animate('.prompt',140)
animate('.stack-view',100)
animate('h1',650)
animate('.copy h2,.copy p,.actions a',790,105)
animate('.heading h2,footer',0)
animate('code',100)
animate('article,.links a',100,85)
document.querySelectorAll('article').forEach((card,i)=>{
 Array.from(card.children).forEach((el,j)=>{
  el.style.setProperty('--delay',(190+85*i+70*j)+'ms')
  el.classList.add('loading')
  reveal.observe(el)
 })
})
}

// Keep the highlight local so moving over the header does not repaint its children.
const reflections=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)')
for(const surface of document.querySelectorAll('article,.links a,.actions a,#lang,#boot button')){
 surface.addEventListener('pointermove',event=>{
  if(!reflections.matches)return
  const rect=surface.getBoundingClientRect()
  surface.style.setProperty('--light-x',(event.clientX-rect.left)+'px')
  surface.style.setProperty('--light-y',(event.clientY-rect.top)+'px')
 })
 surface.addEventListener('pointerleave',()=>{
  surface.style.removeProperty('--light-x')
  surface.style.removeProperty('--light-y')
 })
}

// Normalized path length keeps the light on the perimeter at any aspect ratio.
for(const surface of document.querySelectorAll('article,.links a,.actions a,button,#lang')){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('class','neon')
 svg.setAttribute('aria-hidden','true')
 svg.innerHTML='<rect width="100%" height="100%" pathLength="100"/>'
 surface.append(svg)
}
