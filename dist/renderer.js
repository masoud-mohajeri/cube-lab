import {slotOf} from './orientation.js';
import {COLORS,VECTORS,axisOf,rotate,moveSpec} from './model.js';
const add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function shade(hex,k){return '#'+[1,3,5].map(i=>Math.round(clamp(parseInt(hex.slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,'0')).join('')}
function polygon(ctx,pts,r=0){ctx.beginPath();if(!r){ctx.moveTo(...pts[0]);pts.slice(1).forEach(p=>ctx.lineTo(...p));}else{for(let i=0;i<pts.length;i++){const p=pts[i],a=pts[(i+pts.length-1)%pts.length],b=pts[(i+1)%pts.length],v1=[p[0]+(a[0]-p[0])*r,p[1]+(a[1]-p[1])*r],v2=[p[0]+(b[0]-p[0])*r,p[1]+(b[1]-p[1])*r];if(i===0)ctx.moveTo(...v1);else ctx.lineTo(...v1);ctx.quadraticCurveTo(p[0],p[1],v2[0],v2[1]);}}ctx.closePath();}
function inside(p,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
export class Renderer{
 constructor(canvas,cube,onPick,onTurn){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.cube=cube;this.onPick=onPick;this.onTurn=onTurn;this.yaw=-.63;this.pitch=.49;this.zoom=1;this.width=0;this.height=0;this.hit=[];this.track=true;this.focus='all';this.targets=[];this.slots=[];this.dim=false;this.selected=null;this.preview=null;this.active=null;this.turnTool=false;this.drag=null;new ResizeObserver(()=>this.resize()).observe(canvas);this.bind();this.resize();}
 setCube(c){this.cube=c;this.draw();}
 resize(){const r=this.canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);this.width=r.width;this.height=r.height;if(!this.width||!this.height)return;this.canvas.width=Math.round(this.width*d);this.canvas.height=Math.round(this.height*d);this.ctx.setTransform(d,0,0,d,0,0);this.draw();}
 camera(v){return rotate(rotate(v,1,this.yaw),0,this.pitch)}
 project(v){const c=this.camera(v),n=this.cube.n,unit=Math.min(this.width/(n*1.94),this.height/(n*1.78))*this.zoom,dist=n*4.8,scale=unit*dist/(dist-c[2]);return [this.width*.51+c[0]*scale,this.height*.48-c[1]*scale,c[2]];}
 quad(center,normal,half){const a=axisOf(normal),b=(a+1)%3,c=(a+2)%3;return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const p=[...center];p[b]+=u*half;p[c]+=v*half;return p;})}
 draw(){if(!this.width||!this.height)return;const ctx=this.ctx,w=this.width,h=this.height,n=this.cube.n;ctx.clearRect(0,0,w,h);this.hit=[];
 const floor=this.project([0,-n/2-.2,0]);const scale=Math.min(w/(n*1.94),h/(n*1.78))*this.zoom;ctx.save();ctx.translate(floor[0],Math.min(h*.89,floor[1]+8));ctx.scale(1,.36);const grad=ctx.createRadialGradient(0,0,0,0,0,n*scale*.72);grad.addColorStop(0,'rgba(14,32,49,.24)');grad.addColorStop(.55,'rgba(14,32,49,.13)');grad.addColorStop(1,'rgba(14,32,49,0)');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,n*scale*.72,0,2*Math.PI);ctx.fill();ctx.restore();
 const faces=[],dist=n*4.8;const spec=this.active?.spec,angle=this.active?.angle||0;const highlight=this.active?.spec||this.preview;
 for(const q of this.cube.pieces){const moved=spec?.includes(q.p);const rot=p=>moved?rotate(p,spec.axis,angle):p;const chosen=this.selected===q.id;const target=this.targets.includes(q.id),slot=this.slots.length&&this.slots.includes(slotOf(q));const focus=chosen||target||slot||(!this.dim||q.stickers.length===1)&&(this.focus==='all'||(this.focus==='corner'&&q.stickers.length===3)||(this.focus==='edge'&&q.stickers.length===2)||(this.focus==='center'&&q.stickers.length===1));for(const normal of Object.values(VECTORS)){const center=add(q.p,mul(normal,.476)),normalWorld=rot(normal),camN=this.camera(normalWorld),camP=this.camera(rot(center));if(camN[2]*(dist-camP[2])-camN[0]*camP[0]-camN[1]*camP[1]<.02)continue;const body=this.quad(center,normal,.476).map(p=>this.project(rot(p)));const st=q.stickers.find(s=>s.normal.every((x,i)=>x===normal[i]));const sticker=st?this.quad(add(q.p,mul(normal,.485)),normal,.405).map(p=>this.project(rot(p))):null;faces.push({body,sticker,st,q,normal,depth:camP[2],light:clamp(.82+.21*normalWorld[1]+.10*normalWorld[2]-.07*normalWorld[0],.57,1.08),focus,highlight:this.track&&highlight?.includes(q.p)});}}
 const dark = document.body.classList.contains('dark');
 const bodyColor = dark ? '#ffffff' : '#273138';
 const seamColor = dark ? '#aeb6be' : '#10181c';
 faces.sort((a,b)=>a.depth-b.depth);for(const f of faces){polygon(ctx,f.body,.06);ctx.fillStyle=shade(bodyColor,f.light);ctx.fill();ctx.strokeStyle=seamColor;ctx.lineWidth=.8;ctx.stroke();if(f.sticker){polygon(ctx,f.sticker,.105);ctx.fillStyle=shade(COLORS[f.st.color],f.light*(f.focus?1:.49));ctx.fill();ctx.strokeStyle=f.highlight?'#32e1c5':'rgba(0,0,0,.18)';ctx.lineWidth=f.highlight?2.3:1.1;ctx.stroke();this.hit.push({poly:f.sticker,q:f.q,normal:f.normal});}}
 if(this.track&&highlight&&!this.active)this.arrow(highlight);
 if(this.selected||this.targets.length)this.drawPins();
 if(highlight)this.moveBadge(highlight);
 }
 // Use the largest visible sticker so a pin follows the piece through turns
 // without pointing through the cube when the piece moves behind it.
 drawPins(){
   const pins=new Map();
   for(const {q,poly} of this.hit){
     const selected=q.id===this.selected;
     const piece=this.targets.includes(q.id);
     const goal=!this.active&&this.slots.includes(slotOf(q));
     if(!selected&&!piece&&!goal)continue;
     const [a,b,c,d]=poly;
     const area=Math.abs((a[0]-c[0])*(b[1]-d[1])-(a[1]-c[1])*(b[0]-d[0]));
     if(area<30||area<=(pins.get(q.id)?.area??0))continue;
     const x=(a[0]+b[0]+c[0]+d[0])/4, y=(a[1]+b[1]+c[1]+d[1])/4;
     if(this.pick([x,y])?.q!==q)continue;
     const color=selected?'#69d6ff':piece?'#ffcc55':'#55edc9';
     const label=selected?'Picked':piece&&goal?'Here':piece?'Piece':'Goal';
     pins.set(q.id,{area,x,y,color,label,selected});
   }
   const ctx=this.ctx,used=[];
   ctx.save();
   ctx.font='bold 12px system-ui';
   ctx.textAlign='center';
   ctx.textBaseline='middle';
   ctx.lineCap='round';
   for(const {x,y,color,label,selected} of [...pins.values()].sort((a,b)=>a.y-b.y)){
     if(selected||this.targets.length===1){
       const right=x>=this.width/2||this.width<400;
       const edge=right?this.width-10:55;
       const sign=right?-1:1;
       const start=clamp(y+(y<this.height/2?-32:32),64,this.height-68);
       const top=[0,-32,32,-64,64].map(offset=>start+offset).find(row=>
         row>=60&&row<=this.height-60&&!used.some(p=>p.right===right&&Math.abs(p.top-row)<30)
       )??start;
       used.push({top,right});
       const end=edge+sign*58;
       ctx.beginPath();
       ctx.moveTo(x,y);
       ctx.lineTo(end+sign*12,top);
       ctx.lineTo(end,top);
       ctx.strokeStyle='#142936';
       ctx.lineWidth=4;
       ctx.stroke();
       ctx.strokeStyle=color;
       ctx.lineWidth=2;
       ctx.stroke();
       ctx.beginPath();
       ctx.roundRect(Math.min(edge,end),top-12,58,24,8);
       ctx.fillStyle='#142936';
       ctx.fill();
       ctx.fillStyle=color;
       ctx.fillText(label,edge+sign*29,top);
     }
     ctx.beginPath();
     ctx.arc(x,y,5,0,Math.PI*2);
     ctx.fillStyle=color;
     ctx.fill();
     ctx.strokeStyle='#142936';
     ctx.lineWidth=2.5;
     ctx.stroke();
   }
   ctx.restore();
 }
 moveBadge(spec){
   const ctx=this.ctx;
   const half=spec.token.endsWith('2');
   ctx.save();
   ctx.beginPath();
   ctx.roundRect(this.width-116,12,104,32,10);
   ctx.fillStyle='#142936';
   ctx.fill();
   ctx.textAlign='center';
   ctx.textBaseline='middle';
   ctx.fillStyle=half?'#ffcc55':'#fff';
   ctx.font='bold 16px monospace';
   ctx.fillText(spec.token.replace("'",'′')+' · '+(half?'180°':'90°'),this.width-64,28);
   ctx.restore();
 }
 arrow(s){const whole=s.layers.length===this.cube.n;if(!whole&&s.layers.length!==1)return;const axis=s.axis,aa=(axis+1)%3,bb=(axis+2)%3,h=(this.cube.n-1)/2,r=this.cube.n*.78,center=[0,0,0];center[axis]=whole?0:s.layers[0]+(s.layers[0]===0?0:Math.sign(s.layers[0])*.65);const dir=Math.sign(s.angle);let best=0,bestZ=-Infinity;
 for(let a=0;a<Math.PI*2;a+=Math.PI/12){let p=[...center];p[aa]=Math.cos(a)*r;p[bb]=Math.sin(a)*r;const proj=this.project(p);if(proj[2]>bestZ){bestZ=proj[2];best=a;}}
 const pts=[];for(let i=0;i<=24;i++){let p=[...center],a=best-dir*.65+dir*1.3*i/24;p[aa]=Math.cos(a)*r;p[bb]=Math.sin(a)*r;pts.push(this.project(p));}const ctx=this.ctx;ctx.save();ctx.strokeStyle=ctx.fillStyle=whole?'#9754dc':'#009a83';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(...pts[0].slice(0,2));for(const p of pts.slice(1))ctx.lineTo(...p.slice(0,2));ctx.stroke();const end=pts.at(-1),prev=pts.at(-3),a=Math.atan2(end[1]-prev[1],end[0]-prev[0]);ctx.beginPath();ctx.moveTo(end[0],end[1]);ctx.lineTo(end[0]-12*Math.cos(a-.48),end[1]-12*Math.sin(a-.48));ctx.lineTo(end[0]-12*Math.cos(a+.48),end[1]-12*Math.sin(a+.48));ctx.closePath();ctx.fill();ctx.restore();}
 view(name){const views={home:[-.63,.49],front:[0,0],right:[-Math.PI/2,0],left:[Math.PI/2,0],back:[Math.PI,0],top:[0,Math.PI/2],bottom:[0,-Math.PI/2]};if(!views[name])return;[this.yaw,this.pitch]=views[name];this.draw();}
 setZoom(f){this.zoom=clamp(this.zoom*f,.55,1.8);this.draw();}
 pick(p){return [...this.hit].reverse().find(x=>inside(p,x.poly));}
 position(e){const r=this.canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 bind(){const el=this.canvas;el.addEventListener('pointerdown',e=>{if(e.button!==0)return;const p=this.position(e);this.drag={start:p,last:p,hit:this.pick(p),turn:e.shiftKey||this.turnTool,moved:false};el.setPointerCapture(e.pointerId);});el.addEventListener('pointermove',e=>{if(!this.drag)return;const p=this.position(e),d=this.drag;if(Math.hypot(p[0]-d.start[0],p[1]-d.start[1])>5)d.moved=true;if(!d.turn){this.yaw+=(p[0]-d.last[0])*.009;this.pitch=clamp(this.pitch+(p[1]-d.last[1])*.009,-Math.PI/2,Math.PI/2);this.draw();}d.last=p;});el.addEventListener('pointerup',e=>{const d=this.drag;if(!d)return;this.drag=null;const p=this.position(e);if(!d.moved&&d.hit){this.selected=this.selected===d.hit.q.id?null:d.hit.q.id;this.onPick?.(this.selected?d.hit.q:null);this.draw();}else if(d.turn&&d.hit&&!this.active){this.dragTurn(d.hit,[p[0]-d.start[0],p[1]-d.start[1]]);}});el.addEventListener('pointercancel',()=>this.drag=null);el.addEventListener('wheel',e=>{e.preventDefault();this.setZoom(Math.exp(-e.deltaY*.001));},{passive:false});}
 dragTurn(hit,drag){const {q,normal}=hit,center=add(q.p,mul(normal,.5)),start=this.project(center),len=Math.hypot(...drag);if(len<14)return;let best=null;for(let axis=0;axis<3;axis++){if(axis===axisOf(normal))continue;for(const sign of [-1,1]){const to=this.project(rotate(center,axis,sign*.15)),d=[to[0]-start[0],to[1]-start[1]],l=Math.hypot(...d);if(l<1)continue;const sim=dot(d,drag)/(l*len);if(!best||sim>best.sim)best={axis,sign,sim};}}if(!best||best.sim<.35)return;const {axis,sign}=best,v=q.p[axis],h=(this.cube.n-1)/2;let letter,faceSign;if(v===h){letter=['R','U','F'][axis];faceSign=1;}else if(v===-h){letter=['L','D','B'][axis];faceSign=-1;}else if(v===0){letter=['M','E','S'][axis];faceSign=axis===2?1:-1;}if(letter)this.onTurn?.(letter+(sign===-faceSign?'':"'"));}
 animate(token,speed){const spec=moveSpec(token,this.cube.n);this.active={spec,angle:0};return new Promise(resolve=>{let progress=0,last=performance.now();const tick=now=>{progress=Math.min(1,progress+Math.max(0,now-last)*Math.max(.25,speed())/(Math.abs(spec.angle)>Math.PI/2?610:400));last=now;const ease=progress<.5?2*progress*progress:1-(-2*progress+2)**2/2;this.active.angle=spec.angle*ease;this.draw();if(progress<1)requestAnimationFrame(tick);else{this.cube.turn(token);this.active=null;this.draw();resolve();}};requestAnimationFrame(tick);});}
}
