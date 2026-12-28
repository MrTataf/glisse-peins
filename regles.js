// Règles pures des 4 jeux (aucun affichage ici)
import {NIV} from './niveaux.js';
export const D=[[0,-1],[1,0],[0,1],[-1,0]],MIR=[0,3,2,1];
export const MODES='gmce',MAXL=150;
export const PAR={};for(const m of MODES)PAR[m]=NIV[m].map(l=>l[1].length);

// recadre un plateau au plus près de ses cases, avec retournement éventuel (défi du jour)
function plateau(txt,fx,fy){
  let[w,b,rows]=txt.split('|');w=+w;let r=rows.split('/'),h=r.length,balls=b.split(',').map(Number).map(p=>[p%w,p/w|0]);
  if(fx){r=r.map(l=>[...l].reverse().join(''));balls=balls.map(([x,y])=>[w-1-x,y])}
  if(fy){r=r.slice().reverse();balls=balls.map(([x,y])=>[x,h-1-y])}
  let x0=99,x1=0,y0=99,y1=0;r.forEach((l,y)=>[...l].forEach((c,x)=>{if(c!=='#'){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}));
  const W=x1-x0+3,H=y1-y0+3,g=new Uint8Array(W*H),tgt=new Int8Array(W*H).fill(-2);let total=0;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=r[y][x];if(c==='#')continue;const i=(y-y0+1)*W+x-x0+1;g[i]=1;tgt[i]=c==='.'?-1:'abc'.indexOf(c);total++}
  return{w:W,h:H,g,tgt,total,balls:balls.map(([x,y])=>(y-y0+1)*W+x-x0+1)};
}
export function niveau(m,n,fx=false,fy=false){
  const[txt,s]=NIV[m][n-1],bd=txt.split('~').map(t=>plateau(t,fx,fy)),billes=[];
  bd.forEach((b,k)=>b.balls.forEach((p,i)=>billes.push({b:k,p,c:m==='m'?k:m==='c'?i:0,echo:m==='e'&&i===1})));
  const sol=[...s].map(c=>{c=+c;if(fx&&c%2)c=4-c;if(fy&&!(c%2))c=2-c;return c});
  return{m,n,bd,billes,par:sol.length,sol,total:bd.reduce((t,b)=>t+b.total,0)};
}
function glisse(b,p,d,obs){const s=D[d][1]*b.w+D[d][0],cells=[];while(b.g[p+s]&&!obs.includes(p+s)){p+=s;cells.push(p)}return{to:p,cells}}
// état : {pos, last, P:[peint par plateau], n}
export function debut(L){const e={pos:L.billes.map(b=>b.p),last:-1,P:L.bd.map(b=>new Uint8Array(b.w*b.h)),n:0};L.billes.forEach((b,i)=>peindre(L,e,i,b.p));return e}
export const copie=e=>({pos:e.pos.slice(),last:e.last,P:e.P.map(p=>p.slice()),n:e.n});
export function peindre(L,e,i,c){const b=L.billes[i],B=L.bd[b.b],t=B.tgt[c];if(e.P[b.b][c]||(L.m==='c'&&t!==i))return false;e.P[b.b][c]=1;e.n++;return true}
// un geste : renvoie les vagues de mouvements, jouées l'une après l'autre
export function plan(L,e,d){
  const pos=e.pos.slice(),vagues=[],dir=pos.map(()=>d);
  if(L.m==='e'){
    const a=glisse(L.bd[0],pos[0],d,[pos[1]]);if(a.cells.length)vagues.push([{i:0,de:pos[0],cells:a.cells,d}]);pos[0]=a.to;
    if(e.last>=0){const b=glisse(L.bd[0],pos[1],e.last,[pos[0]]);if(b.cells.length)vagues.push([{i:1,de:pos[1],cells:b.cells,d:e.last}]);pos[1]=b.to}
  }else{
    const v=[],w=L.bd[0].w,k=i=>(pos[i]%w)*D[d][0]+(pos[i]/w|0)*D[d][1],ord=pos.map((_,i)=>i);if(L.m==='c')ord.sort((a,b)=>k(b)-k(a));
    for(const i of ord){const b=L.billes[i],dd=L.m==='m'&&b.b===1?MIR[d]:d;dir[i]=dd;const r=glisse(L.bd[b.b],pos[i],dd,L.m==='c'?pos.filter((_,j)=>j!==i):[]);if(r.cells.length)v.push({i,de:pos[i],cells:r.cells,d:dd});pos[i]=r.to}
    if(v.length)vagues.push(v);
  }
  return{pos,vagues,dir,last:L.m==='e'?d:-1};
}
export function jouer(L,e,d){const p=plan(L,e,d);if(!p.vagues.length)return false;for(const v of p.vagues)for(const m of v)for(const c of m.cells)peindre(L,e,m.i,c);e.pos=p.pos;e.last=p.last;return true}
