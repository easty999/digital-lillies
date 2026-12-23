// Procedural botanical illustration, in a 720 x 680 coordinate space.
const tau=Math.PI*2, {sin,cos,pow}=Math
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function stroke(c,pts,color,width=1){
 c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function star(c,x,y,r,col){
 c.fillStyle=col;c.beginPath()
 for(let i=0;i<8;i++){let l=i%2?r*.19:r;c.lineTo(x+l*cos(i*tau/8),y+l*sin(i*tau/8))}
 c.fill()
}
function lily(c,x,y,size,rot,tilt,kind,color,seed,bloom=1){
 const rand=rng(seed),rgb=color.match(/\w\w/g).map(h=>parseInt(h,16))
 const ink=(light,a=1)=>'rgba('+rgb.map(v=>Math.floor(light<=1?v*light:v+(255-v)*(light-1))).join(',')+','+a+')'
 c.save();c.translate(x,y);c.rotate(rot);c.scale(size,size)
 let opening=.12+.88*bloom
 for(let j of [0,2,4,5,1,3]){
  const angle=j*tau/6+(rand()-.5)*.24, dx=sin(angle),dy=-cos(angle)
  const length=(166+rand()*24)*(j%2?.94:1), breadth=[51,36,62][kind]*(j%2?1:.83)
  const twist=(rand()-.5)*63
  function point(t,u){
   let s=sin(Math.PI*t),w=breadth*pow(Math.max(0,s),.76)*(.7+.58*t)*(1+.045*sin(24*t+u*2))*u
   let d=length*t*opening+([8,30,-5][kind]-8)*sin(Math.PI*t)
   let off=w*(1-.48*t*t)+twist*t*t
   let height=-(53+tilt*34)*(1-.68*Math.max(0,dy))*sin(t*2.65)-115*(1-bloom)*t+pow(t,5)*[25,66,0][kind]+w*u*.35+8*s*sin(9*t+angle)*u
   return [d*dx-off*dy,(d*dy+off*dx)*(1-tilt)+height]
  }
  const trace=(u,n=60)=>Array.from({length:n+1},(_,i)=>point(i/n,u))
  c.beginPath();[...trace(-1),...trace(1).reverse()].forEach(p=>c.lineTo(...p))
  c.fillStyle=ink(.34);c.fill()
  // Longitudinal ridges, a dark midrib and bright, frilled margins.
  for(let i=0;i<155;i++){
   let u=(i-77)/77,a=Math.abs(u),shade=.5+.36*sin(a*3.6)+.83*a**7+.1*sin(21*u+angle)+rand()*.28
   let [ex,ey]=point(.9,u),g=c.createLinearGradient(0,0,ex,ey)
   g.addColorStop(0,'#fff989');g.addColorStop(.13,ink(.55));g.addColorStop(.35,ink(shade*.8));g.addColorStop(.78,ink(shade));g.addColorStop(1,ink(shade+.22))
   stroke(c,trace(u,32),g,1.65)
  }
  for(let i=0;i<125;i++){
   let u=rand()*2-1,t=rand()*.78
   stroke(c,Array.from({length:11},(_,k)=>point(t+(1-t)*k/10,u+.024*sin(t*6+k*.35))),ink(rand()<.45?.16:1.94,rand()*.46),.38+rand()*.65)
  }
  for(let u of [-1,1])stroke(c,trace(u),ink(1.76),1.15)
  stroke(c,trace(0),ink(1.58,.7),.9)
  for(let k=0;k<[54,105,8][kind];k++){
   let t=.16+rand()*.48,u=(rand()-.5)*1.5,[px,py]=point(t,u),r=(.45+rand()*1.7)*(kind===1?1.45:1)
   c.beginPath();c.ellipse(px,py,r,r*1.6,angle,0,tau);c.fillStyle=ink(.19,.9);c.fill()
   c.fillStyle=ink(1.7);c.fillRect(px,py+r,1,1)
  }
 }
 for(let i=0;i<7;i++){
  let a=i*tau/7,px=cos(a)*45,py=-64+sin(a)*27
  let line=Array.from({length:25},(_,k)=>{let t=k/24;return [px*t*t,py*t-10*sin(t*Math.PI)]})
  stroke(c,line,'#451328',4);stroke(c,line,'#fff59a',2)
  c.beginPath();c.ellipse(px,py,10,3.6,a*.5-.6,0,tau);c.fillStyle='#ffae17';c.fill();c.strokeStyle='#65191a';c.lineWidth=1;c.stroke()
  star(c,px-2,py-1,3,'#fffcb0')
 }
 c.restore()
}
function leaf(c,x,y,dx,dy,bend,w){
 for(let j=-24;j<=24;j++){
  let u=j/24
  let points=Array.from({length:46},(_,k)=>{let t=k/45,v=sin(Math.PI*t)
   return [x+dx*t+v*(bend+u*w),y+dy*t-35*v+v*u*w*Math.sign(dx)*.7]})
  stroke(c,points,j===0||Math.abs(j)===24?'#84ff8a':j<0?'hsl(139 94% '+(19+10*sin(j*1.8)+6*cos(j/5))+'%)':'hsl(135 86% '+(28+9*cos(j*2)+10*sin(j/7))+'%)',1.7)
 }
}
function bouquet(c,s,t){
 const layouts=[
 [[360,282,1.36,.15,.18]],
 [[259,254,1,-.32,.21],[467,338,.98,.32,.24]],
 [[366,225,1.04,.13,.15],[224,364,.86,-.42,.27],[492,384,.88,.42,.24]],
 [[277,190,.85,-.18,.17],[455,250,.89,.4,.2],[178,363,.7,-.52,.3],[398,411,.86,.05,.24]],
 [[228,252,.8,-.36,.2],[386,184,.79,.12,.14],[526,305,.78,.48,.23],[219,420,.72,-.3,.17],[418,430,.79,.28,.23]]
 ]
 const list=layouts[s.n-1]
 c.save();c.translate(360,636);c.scale(1,Math.min(1,t*2.1));c.translate(-360,-636)
 for(let [x,y] of list){
  for(let i=-5;i<=5;i++){
   c.beginPath();c.moveTo(360+i,636);c.bezierCurveTo(342+i,500,x+45+i,y+160,x+i,y)
   c.strokeStyle=['#12452b','#168a37','#97ff8a','#58fe6e','#28d851','#18b446','#0b782c','#08592b','#086527','#0c9d34','#48ed68'][i+5];c.lineWidth=1.7;c.stroke()
  }
 }
 for(let args of [[357,565,-204,-318,43,20],[363,526,190,-347,-62,19],[355,572,255,-185,-20,27],[350,531,-257,-143,15,24],[356,610,-218,-93,3,24],[361,603,177,-107,-32,21],[360,622,-98,-163,32,14],[354,580,71,-247,-50,12]])leaf(c,...args)
 c.restore()
 list.forEach(([x,y,z,a,d],i)=>{
 let b=Math.min(1,Math.max(0,(t-.21-i*.046)*1.68))
 if(b)lily(c,x,y,z*Math.sqrt(b),a,d,s.type,s.color,546+i*34,b)
 })
}
