export const COLORS={U:'#f8d43e',D:'#f6f7f1',F:'#23b872',B:'#3478d7',R:'#ee4d4b',L:'#ff9649'};
export const VECTORS={R:[1,0,0],L:[-1,0,0],U:[0,1,0],D:[0,-1,0],F:[0,0,1],B:[0,0,-1]};
export const FACE_NAMES={R:'Right',L:'Left',U:'Upper',D:'Down',F:'Front',B:'Back'};
const axisMap={R:[0,1],L:[0,-1],U:[1,1],D:[1,-1],F:[2,1],B:[2,-1],M:[0,-1],E:[1,-1],S:[2,1],x:[0,1],y:[1,1],z:[2,1]};
export const rotate=(v,axis,a)=>{const c=Math.cos(a),s=Math.sin(a);const [x,y,z]=v;return axis===0?[x,c*y-s*z,s*y+c*z]:axis===1?[c*x+s*z,y,c*z-s*x]:[c*x-s*y,s*x+c*y,z]};
export const axisOf=(v)=>v.findIndex(x=>Math.abs(x)>.5);
export const round=v=>v.map(x=>Math.round(x*2)/2);
export const inverse=t=>t.endsWith('2')?t:t.endsWith("'")?t.slice(0,-1):t+"'";
export const invert=ts=>[...ts].reverse().map(inverse);
export function parse(source){const s=source.replace(/[’′`]/g,"'").replace(/[(),]/g,' ').trim();if(!s)return [];let rest=s;const result=[];while(rest){let m=rest.match(/^\s*((?:[RLUDFB]w|[RLUDFBMESxyzrludfb])(?:2'?|'2?)?)/);if(!m)throw Error('Invalid notation near “'+rest.slice(0,12)+'”. Use R, R\', R2, M, Rw or x.');let t=m[1].replace(/2'|'2/g,'2');if(/^[rludfb]/.test(t))t=t[0].toUpperCase()+'w'+t.slice(1);result.push(t);rest=rest.slice(m[0].length).trimStart();if(result.length>300)throw Error('Please use at most 300 moves.');}return result;}
export function moveSpec(token,n){const base=token.replace(/[2']/g,''),letter=base[0];let def=axisMap[letter];if(!def)throw Error('Unknown move '+token);const [axis,sign]=def,h=(n-1)/2;let layers;if('xyz'.includes(letter))layers=Array.from({length:n},(_,i)=>i-h);else if('MES'.includes(letter)){if(n%2===0)throw Error('M/E/S require an odd cube size.');layers=[0];}else if(base.endsWith('w'))layers=[sign*h,sign*(h-1)];else layers=[sign*h];const factor=token.endsWith('2')?2:token.endsWith("'")?-1:1;return {axis,sign,layers,angle:-sign*factor*Math.PI/2,token,includes:p=>layers.some(l=>Math.abs(p[axis]-l)<.01)};}
export class Cube{
 constructor(n=3){if(!Number.isInteger(n)||n<2||n>20)throw Error('Unsupported dimension');this.n=n;this.reset();}
 reset(){const h=(this.n-1)/2;this.pieces=[];for(let x=0;x<this.n;x++)for(let y=0;y<this.n;y++)for(let z=0;z<this.n;z++){const p=[x-h,y-h,z-h],stickers=[];for(const [f,v] of Object.entries(VECTORS))if(p[axisOf(v)]===h*v[axisOf(v)])stickers.push({normal:[...v],color:f});if(stickers.length)this.pieces.push({id:p.join(','),p,stickers});}return this;}
 copy(){const c=new Cube(this.n);c.pieces=structuredClone(this.pieces);return c}
 turn(token){const s=moveSpec(token,this.n);for(const q of this.pieces)if(s.includes(q.p)){q.p=round(rotate(q.p,s.axis,s.angle));q.stickers.forEach(st=>st.normal=round(rotate(st.normal,s.axis,s.angle)));}return this;}
 apply(tokens){for(const t of typeof tokens==='string'?parse(tokens):tokens)this.turn(t);return this;}
 face(f){const v=VECTORS[f],h=(this.n-1)/2;let a=Array(this.n*this.n).fill(null);for(const q of this.pieces){const st=q.stickers.find(s=>s.normal.every((x,i)=>x===v[i]));if(!st)continue;const [x,y,z]=q.p;let row,col;switch(f){case 'U':row=z+h;col=x+h;break;case 'D':row=h-z;col=x+h;break;case 'F':row=h-y;col=x+h;break;case 'B':row=h-y;col=h-x;break;case 'R':row=h-y;col=h-z;break;case 'L':row=h-y;col=z+h;break;}a[row*this.n+col]=st.color;}return a;}
 isSolved(){return Object.keys(VECTORS).every(f=>{const a=this.face(f);return a.every(x=>x===a[0])});}
 signature(){return Object.keys(VECTORS).map(f=>this.face(f).join('')).join('/')}
}
