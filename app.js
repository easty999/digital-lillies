const $=id=>document.getElementById(id), scene=$('scene'),c=scene.getContext('2d')
const types=['Stargazer','Tiger','Oriental'],colors=['#ff55ae','#ff6847','#ffbd32','#b882ff','#48edff','#fff9ec']
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let s={type:0,n:3,color:colors[0],glow:70,particles:true},audio,playing=false,control,frame=0,preview=false
const layer=document.createElement('canvas'),lc=layer.getContext('2d'),random=rng(242)
layer.width=1080;layer.height=1020
const halo=document.createElement("canvas"),hc=halo.getContext("2d")
halo.width=360;halo.height=340
const sparks=Array.from({length:150},()=>[random(),random(),random(),random()])
function render(t=1){
 lc.setTransform(1.5,0,0,1.5,0,0);lc.clearRect(0,0,720,680);bouquet(lc,s,t)
 hc.clearRect(0,0,360,340)
 hc.filter='blur(7px)';hc.drawImage(layer,0,0,360,340)
 let pct=Math.round(t*100)
 $('progress').textContent='['+'|'.repeat(Math.round(t*12))+'.'.repeat(12-Math.round(t*12))+'] '+pct+'%'
 draw(performance.now())
}
function draw(ms){
 let w=scene.width,h=scene.height,k=Math.min(w/720,h/680)
 let time=reduced?0:ms/1000
 c.setTransform(k,0,0,k,w/2-360*k,h/2-340*k);c.clearRect(-w/k,-h/k,3*w/k,3*h/k)
 c.save();c.strokeStyle='#4e865a99';c.lineWidth=.85;c.setLineDash([4,6])
 c.beginPath();c.ellipse(360,351,331,133,-.35,0,tau);c.stroke();c.restore()
 for(let [x,y] of [[110,143],[607,510],[116,536],[591,101]]){
 stroke(c,[[x-6,y],[x+6,y]],'#74a480');stroke(c,[[x,y-6],[x,y+6]],'#74a480')
 }
 if(s.particles)for(let [x,y,r,q] of sparks){
 let px=(x-.5)*w/k+360,py=((y+10-time*.017*(1+r))%1-.5)*h/k+340
 if(py<52||py>633)continue
 c.globalAlpha=(.62+.36*sin(q*16+time*2))*Math.min(1,y*15+0.3)
 let color=q<.38?s.color:q<.82?'#6aff80':'#ffeb9d'
 if(r>.9)star(c,px,py,5+q*7,color)
 else{c.fillStyle=color;c.fillRect(px,py,r*2.4+.6,r*2.4+.6)}
 }
 c.globalAlpha=1;c.save();c.translate(360,636);c.rotate(.013*sin(time*1.25));c.translate(-360,-636)
 if(s.glow){
 c.globalAlpha=s.glow/130;c.drawImage(halo,0,0,720,680);c.globalAlpha=1
 }
 c.drawImage(layer,0,0,720,680);c.restore()
}
new ResizeObserver(()=>{
 const d=Math.min(devicePixelRatio,2);scene.width=scene.clientWidth*d;scene.height=scene.clientHeight*d;draw(performance.now())
}).observe(scene)
let last=0
function loop(now){if(now-last>40&&!playing){draw(now);last=now}requestAnimationFrame(loop)}
if(!reduced)requestAnimationFrame(loop)
function chime(){
 if(!audio||audio.state!=='running')return
 ;[523,659,784,1047].forEach((f,i)=>{
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.16
 o.frequency.value=f;o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.052,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1);o.start(t);o.stop(t+1)
 })
}
$('sound').onclick=async()=>{
 if(!audio)audio=new AudioContext()
 else if(audio.state==='running'){await audio.suspend();$('sound').lastChild.data=' SOUND OFF';return}
 await audio.resume();$('sound').lastChild.data=' SOUND ON';chime()
}
function stop(){control?.stop();cancelAnimationFrame(frame);playing=false}
function play(duration=2.6){
 stop();chime()
 if(reduced)return render()
 playing=true
 let start=performance.now(),prev=-1
 function update(v){if(v-prev>.028||v===1){render(v);prev=v}if(v>=1)playing=false}
 if(typeof window.Motion?.animate==='function'){
 control=Motion.animate(0,1,{duration,ease:'linear',onUpdate:update,onComplete:()=>update(1)})
 }else{
 function tick(now){update(Math.min(1,Math.max(0,(now-start)/1000/duration)));if(playing)frame=requestAnimationFrame(tick)}
 tick(start)
 }
}
types.forEach((name,i)=>{
 let btn=document.createElement('button'),icon=document.createElement('canvas')
 icon.width=116;icon.height=100
 lily(icon.getContext('2d'),58,54,.315,i===1?-.45:.15,i===1?.36:.12,i,colors[[0,1,5][i]],72)
 btn.append(icon,name);btn.onclick=()=>{s.type=i;s.color=colors[[0,1,5][i]];sync()};$('types').append(btn)
})
colors.forEach((col,i)=>{
 let btn=document.createElement('button');btn.style.background=col;btn.ariaLabel=['Pink','Coral','Gold','Violet','Cyan','Ivory'][i]
 btn.onclick=()=>{s.color=col;sync()};$('colors').insertBefore(btn,$('colors').lastElementChild)
})
function sync(){
 stop()
 ;[...$('types').children].forEach((b,i)=>b.classList.toggle('active',i===s.type))
 ;[...$('colors').children].forEach((b,i)=>b.classList.toggle('active',colors[i]===s.color||i===6&&!colors.includes(s.color)))
 $('custom').value=s.color;$('hex').value=s.color.toUpperCase();$('hex').style.color=s.color
 $('spec').textContent='FIG. 0'+(1+s.type)+' / '+types[s.type].toUpperCase()
 $('count').value='0'+s.n;$('minus').disabled=s.n===1;$('plus').disabled=s.n===5
 $('glow').value=s.glow;$('value').value=s.glow+'%'
 $('glow').style.background='linear-gradient(90deg,var(--g) '+s.glow+'%,#29362c 0)'
 $('particles').textContent=s.particles?'ON':'OFF';$('particles').classList.toggle('active',s.particles)
 $('particles').setAttribute('aria-pressed',s.particles);render()
}
$('minus').onclick=()=>{s.n--;sync()};$('plus').onclick=()=>{s.n++;sync()}
$('custom').oninput=e=>{s.color=e.target.value;sync()}
$('glow').oninput=e=>{s.glow=+e.target.value;sync()}
$('particles').onclick=()=>{s.particles=!s.particles;sync()}
$('random').onclick=()=>{
 let pick=n=>Math.floor(Math.random()*n)
 s={type:pick(3),color:colors[pick(6)],n:1+pick(5),glow:30+pick(71),particles:!!pick(2)};sync()
}
$('replay').onclick=()=>play()
function full(){document.body.classList.toggle('full')}
$('expand').onclick=full
onkeydown=e=>{if(e.key==='Escape')document.body.classList.remove('full')}
function tab(note){
 $('options').hidden=note;$('note').hidden=!note
 $('design').classList.toggle('active',!note);$('message').classList.toggle('active',note)
}
$('design').onclick=()=>tab(false);$('message').onclick=()=>tab(true)
$('body').oninput=()=>$('chars').value=$('body').value.length+'/220'
const dlg=document.querySelector('dialog'),letter=document.querySelector('article')
function modal(title,txt,share=false){
 dlg.querySelector('h2').textContent=title;dlg.querySelector('p').textContent=txt
 $('sharing').hidden=!share;dlg.showModal()
}
$('close').onclick=()=>dlg.close()
$('help').onclick=()=>modal('[ ? ] LILY.EXE','Pick a lily and customize the bouquet. Use MESSAGE to add a note, then GENERATE LINK. Paste the link into a DM.\n\nThe bouquet blooms when opened. Anyone with the link can read the note. No account or database is needed.')
const fields=['recipient','body','sender']
function note(){return fields.map(id=>$(id).value.trim())}
function encode(){
 let data=[s.type,s.color.slice(1),s.n,s.glow,+s.particles,...note()]
 return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
$('generate').onclick=()=>{
 $('url').value=location.href.split('#')[0]+'#l='+encode()
 $('copy').textContent='COPY LINK'
 modal('[ LINK READY ]',location.protocol==='file:'?'Local preview only. Open the published GitHub Pages site to make a link others can use.':'Paste this link into a DM. Anyone with the link can read your note.',true)
}
$('copy').onclick=async()=>{
 $('url').select()
 try{await navigator.clipboard.writeText($('url').value);$('copy').textContent='COPIED ✓'}
 catch{$('copy').textContent=document.execCommand('copy')?'COPIED ✓':'SELECT & COPY'}
}
function gift(show,local=false){
 preview=local;document.body.classList.toggle('gift',show);document.querySelector('aside').hidden=show;letter.hidden=!show
 if(show){
 let [to,msg,from]=note()
 letter.querySelector('h1').textContent=to?'For '+to:'For you'
 letter.querySelector('p').textContent=msg
 letter.querySelector('strong').textContent=from?'— '+from:''
 $('create').textContent=local?'← BACK TO EDITOR':'MAKE YOUR OWN ↗'
 play(3.2)
 }else sync()
 scrollTo(0,0)
}
$('view').onclick=$('preview').onclick=()=>{dlg.close();gift(true,true)}
$('create').onclick=()=>{if(preview)gift(false);else location.assign(location.href.split('#')[0]+'#new')}
function init(){
 if(location.hash.startsWith('#l=')){
 try{
 let raw=location.hash.slice(3).replaceAll('-','+').replaceAll('_','/')
 if(raw.length>3000)throw Error()
 let [type,col,n,glow,p,...txt]=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw),a=>a.charCodeAt(0))))
 if(![0,1,2].includes(type)||typeof col!=='string'||!(/^[a-f0-9]{6}$/i.test(col))||![1,2,3,4,5].includes(n)||!Number.isInteger(glow)||glow<0||glow>100||![0,1].includes(p)||txt.length!==3||txt.some((v,i)=>typeof v!=='string'||v.length>[40,220,40][i]))throw Error()
 s={type,n,glow,particles:!!p,color:'#'+col}
 fields.forEach((id,i)=>$(id).value=txt[i]);sync();gift(true);return
 }catch{modal('[ LINK ERROR ]','This flower link looks incomplete. Ask the sender to copy the full link again.')}
 }
 fields.forEach(id=>$(id).value='');$('body').oninput();tab(false);gift(false);play(1.25)
}
onhashchange=init;init()
