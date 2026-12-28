// Tout ce qui se voit en 3D : plateaux, peinture, billes, chapeaux, particules
import * as T from './three.js';
import {D} from './regles.js';

export const MONDES=[
 {nom:'Bonbons',a:'#8b6bff',b:'#ff7ac6',mur:'#6f4bff',socle:'#3a1f9e',sol:'#f3ecff',c:['#ff2f86','#12b4ff','#ffb300'],p:'bulle'},
 {nom:'Lagon',a:'#19d3c5',b:'#2b7bff',mur:'#0fb5b0',socle:'#06606e',sol:'#eafffb',c:['#ff8a00','#ff3d77','#7a4dff'],p:'bulle'},
 {nom:'Dunes',a:'#ffb457',b:'#ff5470',mur:'#ff7a4a',socle:'#a5322b',sol:'#fff4e6',c:['#2f6bff','#12c48b','#ffb300'],p:'poussiere'},
 {nom:'Banquise',a:'#8fdcff',b:'#5a7bff',mur:'#5fb4ff',socle:'#2456b8',sol:'#f4fbff',c:['#ff4b3e','#ff9f0a','#7a4dff'],p:'neige'},
 {nom:'Citron',a:'#ffe14d',b:'#ff9416',mur:'#ffb300',socle:'#b85f00',sol:'#fffceb',c:['#8a3cff','#ff2f86','#12b4ff'],p:'poussiere'},
 {nom:'Minuit',a:'#2c2a78',b:'#0b0b2e',mur:'#4a47c9',socle:'#17164a',sol:'#1c1b4d',c:['#2dffc4','#ff5fb8','#ffd23f'],p:'etoile'},
 {nom:'Verger',a:'#a6e368',b:'#23b37c',mur:'#48b84a',socle:'#1f6a35',sol:'#f7ffe9',c:['#ff2e4d','#8a3cff','#ff9f0a'],p:'feuille'},
 {nom:'Abysses',a:'#0a6fa8',b:'#052049',mur:'#0f86c4',socle:'#04304f',sol:'#0b2c4a',c:['#ffd23f','#ff5fb8','#2dffc4'],p:'bulle'},
 {nom:'Guimauve',a:'#ffb3dc',b:'#b59bff',mur:'#ff7dbd',socle:'#b0457f',sol:'#fff5fb',c:['#12a8ff','#ff8a00','#7a4dff'],p:'neige'},
 {nom:'Prairie',a:'#7fdcff',b:'#7be07a',mur:'#35bf62',socle:'#1c7440',sol:'#f6fff2',c:['#ff4fb4','#6a3cff','#ff9f0a'],p:'feuille'},
 {nom:'Volcan',a:'#7a1f2b',b:'#1c0a16',mur:'#8d3040',socle:'#38101d',sol:'#2c1220',c:['#ff7a1a','#ffd23f','#ff3d6e'],p:'braise'},
 {nom:'Automne',a:'#ffa24a',b:'#8c3b4a',mur:'#d9632f',socle:'#7a2c20',sol:'#fff3e2',c:['#0f9d8a','#c4214f','#ffb300'],p:'feuille'},
 {nom:'Néon',a:'#3a0f6b',b:'#0c0420',mur:'#6d1fd1',socle:'#220650',sol:'#180a36',c:['#ff2fd0','#1fe0ff','#e6ff3d'],p:'etoile'},
 {nom:'Porcelaine',a:'#c9d6ea',b:'#8ea6d6',mur:'#ffffff',socle:'#8fa3cf',sol:'#eef3fb',c:['#1f5bff','#ff4b3e','#ffb300'],p:'neige'},
 {nom:'Galaxie',a:'#4b1d8f',b:'#07051c',mur:'#8c5bff',socle:'#25105c',sol:'#150d33',c:['#ffcf3d','#38e8ff','#ff5fa8'],p:'etoile'}];

const R=.37,HM=.46;                       // rayon d'une bille, hauteur des murs
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const cv=document.getElementById('c3');
const ren=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});
ren.setClearColor(0,0);ren.toneMapping=T.NeutralToneMapping;ren.toneMappingExposure=1.02;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,1,200),monde=new T.Group();sc.add(monde);
export let pr=Math.min(devicePixelRatio||1,2);
// studio photo miniature : c'est lui qu'on voit briller dans les billes et la peinture
{const s=new T.Scene(),box=(w,h,x,y,z,i,c='#fff')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 s.add(new T.Mesh(new T.SphereGeometry(20,24,12),new T.MeshBasicMaterial({color:new T.Color('#b9b4d6').multiplyScalar(.62),side:T.BackSide})));
 box(9,5,-5,9,-6,6.5);box(4,4,8,8,3,3.2,'#ffe9d2');box(12,3,0,6,11,1.4,'#d8e6ff');box(3,8,-11,3,3,1.6,'#ffd6ee');
 const g=new T.PMREMGenerator(ren);sc.environment=g.fromScene(s,.035).texture;sc.environmentIntensity=.72;g.dispose()}
const sol=new T.DirectionalLight('#fff6ea',2.1);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);sol.shadow.bias=-.0006;sol.shadow.normalBias=.02;sol.shadow.radius=3;sc.add(sol,sol.target);
sc.add(new T.HemisphereLight('#ffffff','#c9b8ff',.55));const face=new T.DirectionalLight('#ffffff',.55);face.position.set(2,6,12);sc.add(face);

// ---------- billes ----------
const G={corps:new T.SphereGeometry(R,40,28),oeil:new T.SphereGeometry(.098,18,14),pup:new T.SphereGeometry(.05,14,10),bou:new T.TorusGeometry(.052,.0145,8,16,Math.PI),oh:new T.SphereGeometry(.05,14,10),joue:new T.SphereGeometry(.045,10,8),paup:new T.TorusGeometry(.062,.017,8,14,Math.PI)};
const M={blanc:new T.MeshPhysicalMaterial({color:'#fff',roughness:.12,clearcoat:1}),noir:new T.MeshStandardMaterial({color:'#1d0f3f',roughness:.2}),joue:new T.MeshBasicMaterial({color:'#ff6f9f',transparent:true,opacity:.55})};
// spirale de verre qui tourne quand la bille roule
const spirale=(()=>{const c=mk(512,256),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,256);
  for(let k=0;k<4;k++){x.strokeStyle=k%2?'rgba(0,0,0,.07)':'rgba(0,0,0,.13)';x.lineWidth=k%2?14:30;x.beginPath();for(let y=-10;y<=266;y+=6){const X=k*128+64+Math.sin(y/256*Math.PI*2)*46+y*.25;y<0?x.moveTo(X,y):x.lineTo(X,y)}x.stroke()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t})();
export const CHAPEAUX=[['Au naturel',0],['Oreilles de chat',10],['Casquette',25],['Bonnet marin',45],['Chapeau de fête',75],['Ciré jaune',110],['Hélice',150],['Casque audio',200],['Haut-de-forme',270],['Licorne',360],['Auréole',480],['Couronne',650],['Astronaute',900]];
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.45,...o});
function chapeau(k,col){
  const g=new T.Group(),a=(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(s);o.castShadow=true;g.add(o);return o};
  const cyl=(r1,r2,h,n=28)=>new T.CylinderGeometry(r1,r2,h,n),dome=(r,ph=Math.PI/2)=>new T.SphereGeometry(r,28,14,0,Math.PI*2,0,ph);
  if(k===1)for(const s of[-1,1]){a(new T.ConeGeometry(.12,.2,4),mat(col),s*.2,.32,.02,0,Math.PI/4,-s*.38);a(new T.ConeGeometry(.065,.12,4),mat('#ffd0e4'),s*.2,.315,.065,0,Math.PI/4,-s*.38)}
  if(k===2){a(dome(.33),mat('#2f6bff'),0,.12,-.02);const v=a(cyl(.2,.2,.03),mat('#1c48c4'),0,.14,.27);v.scale.set(1.2,1,1);a(new T.SphereGeometry(.035,10,8),mat('#fff'),0,.45,-.02)}
  if(k===3){for(let i=0;i<4;i++)a(new T.TorusGeometry(.325-i*i*.018,.045,8,28),mat(i%2?'#f7f7ff':'#1b3a7a'),0,.13+i*.075,-.01,Math.PI/2);a(dome(.2),mat('#1b3a7a'),0,.36,-.01);a(new T.SphereGeometry(.075,14,10),mat('#ff3b4e',{roughness:.9}),0,.53,-.01)}
  if(k===4){a(new T.ConeGeometry(.2,.42,28),mat('#ffd23f'),0,.5,0);for(let i=0;i<3;i++)a(new T.TorusGeometry(.17-i*.052,.018,8,24),mat(['#ff3d9a','#12b4ff','#7a4dff'][i]),0,.37+i*.11,0,Math.PI/2);a(new T.SphereGeometry(.06,12,10),mat('#ff3d9a'),0,.72,0)}
  if(k===5){a(dome(.3),mat('#ffc400',{roughness:.2}),0,.16,-.02);const b=a(cyl(.34,.46,.06),mat('#ffb000',{roughness:.2}),0,.16,-.06);b.rotation.x=.12}
  if(k===6){a(dome(.32),mat('#ff3d6e'),0,.13,-.01);a(cyl(.015,.015,.14),mat('#444'),0,.5,0);const h=new T.Group();for(let i=0;i<2;i++){const p=new T.Mesh(new T.SphereGeometry(.12,14,8),mat(i?'#12b4ff':'#ffd23f'));p.scale.set(1,.12,.32);p.position.x=i?.12:-.12;h.add(p)}h.position.y=.57;h.name='helice';g.add(h)}
  if(k===7){a(new T.TorusGeometry(.39,.03,10,28,Math.PI),mat('#26223f'),0,.02,0);for(const s of[-1,1]){a(cyl(.13,.13,.1),mat('#26223f'),s*.39,0,0,0,0,Math.PI/2);a(cyl(.09,.09,.13),mat('#ff3d9a'),s*.39,0,0,0,0,Math.PI/2)}}
  if(k===8){a(cyl(.36,.36,.035),mat('#231a3d',{roughness:.3}),0,.3,0);a(cyl(.23,.21,.34),mat('#231a3d',{roughness:.3}),0,.48,0);a(cyl(.222,.215,.07),mat('#ff3d6e'),0,.35,0)}
  if(k===9){a(new T.ConeGeometry(.07,.38,20),mat('#ffe9a8',{metalness:.5,roughness:.2}),0,.5,.06);for(let i=0;i<3;i++)a(new T.TorusGeometry(.055-i*.015,.011,6,16),mat('#ff9ad5'),0,.4+i*.09,.06,Math.PI/2);for(let i=0;i<5;i++)a(new T.SphereGeometry(.08,12,10),mat(['#ff7ac6','#8b6bff','#5ec8ff','#7be07a','#ffd23f'][i]),(i-2)*.11,.31-Math.abs(i-2)*.05,-.06)}
  if(k===10){const o=a(new T.TorusGeometry(.2,.032,12,32),new T.MeshStandardMaterial({color:'#ffe27a',emissive:'#ffb700',emissiveIntensity:.7,roughness:.2}),0,.55,0,Math.PI/2-.35);o.name='aureole'}
  if(k===11){const or=mat('#ffc62e',{metalness:.85,roughness:.22});a(new T.CylinderGeometry(.25,.23,.13,28,1,true),Object.assign(or,{side:T.DoubleSide}),0,.36,0);for(let i=0;i<7;i++){const t=i/7*Math.PI*2+.45;a(new T.ConeGeometry(.055,.16,12),or,Math.sin(t)*.24,.49,Math.cos(t)*.24);a(new T.SphereGeometry(.032,10,8),mat(['#ff3d6e','#12b4ff','#2dd68f'][i%3],{roughness:.1}),Math.sin(t)*.245,.36,Math.cos(t)*.245)}}
  if(k===12){a(new T.SphereGeometry(.47,32,22),new T.MeshPhysicalMaterial({color:'#dff3ff',transparent:true,opacity:.2,roughness:.03,clearcoat:1,depthWrite:false})).castShadow=false;a(new T.TorusGeometry(.33,.05,10,32),mat('#f4f4ff'),0,-.3,0,Math.PI/2);a(cyl(.012,.012,.2),mat('#999'),.25,.45,0,0,0,-.4);a(new T.SphereGeometry(.04,10,8),mat('#ff3b4e',{emissive:'#ff3b4e',emissiveIntensity:.8}),.29,.56,0)}
  return g;
}
export class Bille{
  constructor(col,{echo=false,chap=0}={}){
    this.g=new T.Group();this.sq=new T.Group();this.g.add(this.sq);this.echo=echo;this.col=col;
    const o=echo?{transparent:true,opacity:.42,depthWrite:false}:{};
    const cl=new T.Color(col).lerp(new T.Color('#fff'),.06);this.corps=new T.Mesh(G.corps,new T.MeshPhysicalMaterial({color:cl,emissive:cl,emissiveMap:spirale,emissiveIntensity:.3,map:spirale,roughness:.2,clearcoat:1,clearcoatRoughness:.05,...o}));this.corps.castShadow=!echo;this.sq.add(this.corps);
    if(echo){this.halo=new T.Mesh(new T.TorusGeometry(R+.05,.018,8,40),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.9}));this.halo.rotation.x=Math.PI/2;this.halo.position.y=-R+.05;this.g.add(this.halo)}
    this.f=new T.Group();this.sq.add(this.f);this.yeux=[];
    for(const s of[-1,1]){const y=new T.Group();y.position.set(s*.125,.05,.29);const b=new T.Mesh(G.oeil,M.blanc);b.scale.set(1,1.18,.62);const p=new T.Mesh(G.pup,M.noir),l=new T.Mesh(G.pup,new T.MeshBasicMaterial({color:'#fff'}));p.position.z=.05;p.scale.z=.6;l.scale.setScalar(.34);l.position.set(.018,.022,.036);p.add(l);y.add(b,p);y.p=p;y.b=b;
      const c=new T.Mesh(G.paup,M.noir);c.position.z=.05;c.visible=false;y.add(c);y.c=c;this.f.add(y);this.yeux.push(y);
      const j=new T.Mesh(G.joue,M.joue);j.scale.set(1,.6,.3);j.position.set(s*.23,-.075,.27);this.f.add(j)}
    this.bou=new T.Mesh(G.bou,M.noir);this.bou.rotation.z=Math.PI;this.bou.position.set(0,-.095,.352);this.f.add(this.bou);
    this.oh=new T.Mesh(G.oh,M.noir);this.oh.position.set(0,-.125,.335);this.oh.scale.set(.9,1.1,.4);this.oh.visible=false;this.f.add(this.oh);
    this.reg=V();this.vis=V();this.clin=2+Math.random()*3;this.choc=-9;this.cd=0;this.saut=0;this.t0=Math.random()*9;this.met(chap);
  }
  met(k){if(this.ch)this.f.remove(this.ch);this.ch=null;if(k){this.ch=chapeau(k,this.col);this.ch.traverse(o=>{if(o.isMesh&&this.echo){o.material=o.material.clone();o.material.transparent=true;o.material.opacity*=.5;o.castShadow=false}});this.f.add(this.ch)}}
  regarde(x,z){this.reg.set(x,0,z)}
  pose(x,y,z){this.g.position.set(x,y+R,z)}
  roule(dx,dz){const a=Math.hypot(dx,dz)/R;if(a)this.corps.quaternion.premultiply(Q.setFromAxisAngle(AX.set(dz,0,-dx).normalize(),a))}
  tape(d,t){this.choc=t;this.cd=d}
  maj(t,dt,etat=''){
    this.f.quaternion.copy(cam.quaternion);
    this.vis.lerp(this.reg,1-Math.exp(-dt*14));const vx=this.vis.x,vz=this.vis.z;this.f.rotateY(vx*.42);this.f.rotateX(vz*.34);
    for(const y of this.yeux){y.p.position.x=vx*.028;y.p.position.y=-vz*.034}
    this.clin-=dt;if(this.clin<0)this.clin=1.6+Math.random()*3.6;const f=this.clin<.12&&etat!=='joie';
    for(const y of this.yeux){const j=etat==='joie';y.b.visible=y.p.visible=!j;y.c.visible=j;y.scale.y=f?.12:1}
    this.oh.visible=etat==='oh';this.bou.visible=etat!=='oh';this.bou.scale.setScalar(etat==='joie'?1.5:1);
    const k=t-this.choc,q=k<.45?Math.exp(-k*7)*Math.cos(k*26)*.3:0,r=etat==='oh'?-.13:0,s=q+r,e=1+s*.55;
    this.cd%2?this.sq.scale.set(1-s,e,e):this.sq.scale.set(e,e,1-s);
    this.sq.position.y=(k>.5&&!etat?Math.max(0,Math.sin(t*2.1+this.t0))*.018:0)+this.saut;
    if(this.halo){this.halo.scale.setScalar(1+Math.sin(t*4)*.05)}
    if(this.ch){const h=this.ch.getObjectByName('helice');if(h)h.rotation.y=t*(etat==='oh'?30:5);const a=this.ch.getObjectByName('aureole');if(a)a.position.y=.55+Math.sin(t*2.4)*.03}
  }
  jette(){this.corps.material.dispose()}
}
const Q=new T.Quaternion(),AX=V();

// ---------- plateau : contours arrondis taillés dans un bloc de bonbon ----------
function contours(b){
  const{w,h,g}=b,ar=new Map(),K=(x,y)=>y*(w+1)+x,add=(x,y,X,Y)=>{const k=K(x,y);if(!ar.has(k))ar.set(k,[]);ar.get(k).push([X,Y,X-x,Y-y])};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(g[y*w+x]){if(!g[(y-1)*w+x])add(x,y,x+1,y);if(!g[y*w+x+1])add(x+1,y,x+1,y+1);if(!g[(y+1)*w+x])add(x+1,y+1,x,y+1);if(!g[y*w+x-1])add(x,y+1,x,y)}
  const out=[];
  while(ar.size){let k0=ar.keys().next().value;for(const[k,l]of ar)if(l.length===1){k0=k;break}let x=k0%(w+1),y=k0/(w+1)|0,dx=0,dy=0;const pts=[];
    for(;;){const l=ar.get(K(x,y));if(!l)break;let i=0;if(l.length>1&&(dx||dy))i=l.findIndex(e=>e[2]===-dy&&e[3]===dx),i=i<0?0:i; // aux croisements en diagonale, on reste sur la même case
      const e=l.splice(i,1)[0];if(!l.length)ar.delete(K(x,y));if(e[2]!==dx||e[3]!==dy)pts.push([x,y]);dx=e[2];dy=e[3];x=e[0];y=e[1]}
    // le départ peut être au milieu d'un bord droit
    const n=pts.length,p=pts.filter((q,i)=>{const a=pts[(i+n-1)%n],c=pts[(i+1)%n];return!((a[0]===q[0]&&q[0]===c[0])||(a[1]===q[1]&&q[1]===c[1]))});
    let s=0;p.forEach((q,i)=>{const c=p[(i+1)%p.length];s+=q[0]*c[1]-c[0]*q[1]});out.push({p,trou:s<0})}
  return out;
}
function arrondi(o,p,r,X,Y){const n=p.length;p.forEach((q,i)=>{const a=p[(i+n-1)%n],c=p[(i+1)%n],u=(m)=>{const l=Math.hypot(m[0]-q[0],m[1]-q[1]),k=Math.min(r,l/2)/l;return[X(q[0]+(m[0]-q[0])*k),Y(q[1]+(m[1]-q[1])*k)]},A=u(a),C=u(c);i?o.lineTo(...A):o.moveTo(...A);o.quadraticCurveTo(X(q[0]),Y(q[1]),...C)});o.closePath();return o}
const PX=28;
class Plateau{
  constructor(b,th,coul,{bord=.42}={}){
    this.b=b;this.g=new T.Group();const{w,h}=b;this.w=w-2+2*bord;this.h=h-2+2*bord;const X=x=>x-w/2,Y=y=>h/2-y,dis=this.dis=[];
    const cadre=(m,z)=>{const s=new T.Shape();arrondi(s,[[1-m,1-m],[w-1+m,1-m],[w-1+m,h-1+m],[1-m,h-1+m]],z,X,Y);return s};
    const ext=(s,d,bv)=>{const g=new T.ExtrudeGeometry(s,{depth:d-2*bv,bevelEnabled:true,bevelSize:bv,bevelThickness:bv,bevelOffset:-bv,bevelSegments:3,curveSegments:6});g.rotateX(-Math.PI/2);g.translate(0,bv,0);dis.push(g);return g};
    const mm=new T.MeshPhysicalMaterial({color:th.mur,roughness:.34,clearcoat:.55,clearcoatRoughness:.22}),ms=new T.MeshStandardMaterial({color:th.socle,roughness:.5});dis.push(mm,ms);
    const haut=cadre(bord,.62),co=contours(b),iles=[];for(const c of co){if(!c.trou)haut.holes.push(arrondi(new T.Path(),c.p,.24,X,Y));else iles.push(arrondi(new T.Shape(),c.p,.24,X,Y))}
    const mur=new T.Mesh(ext([haut,...iles],HM,.075),mm);mur.castShadow=mur.receiveShadow=true;mur.position.y=.001;this.g.add(mur);
    const so=new T.Mesh(ext(cadre(bord,.62),.42,.1),ms);so.position.y=-.43;so.castShadow=so.receiveShadow=true;this.g.add(so);
    // sol : carreaux dessinés + peinture épaisse calculée dans la matière
    const f=mk(w*48,h*48),x=f.getContext('2d');x.scale(48,48);const base=new T.Color(th.sol),clair=base.getHSL({}).l>.5;x.fillStyle=th.sol;x.fillRect(0,0,w,h);
    for(let i=0;i<w*h;i++)if(b.g[i]){const cx=i%w,cy=i/w|0,t=b.tgt[i];x.fillStyle=clair?'rgba(70,40,140,.055)':'rgba(255,255,255,.06)';x.beginPath();x.roundRect(cx+.07,cy+.07,.86,.86,.2);x.fill();
      if(t>=0){x.fillStyle=coul[t];x.globalAlpha=clair?.2:.28;x.beginPath();x.roundRect(cx+.07,cy+.07,.86,.86,.2);x.fill();x.globalAlpha=1;x.beginPath();if(t===0)x.arc(cx+.5,cy+.5,.13,0,7);else if(t===1)x.roundRect(cx+.385,cy+.385,.23,.23,.04);else{x.moveTo(cx+.5,cy+.35);x.lineTo(cx+.65,cy+.62);x.lineTo(cx+.35,cy+.62)}x.fill()}}
    const map=new T.CanvasTexture(f);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const cc=mk(w,h),y=cc.getContext('2d');this.coul=coul;for(let i=0;i<w*h;i++){y.fillStyle=coul[Math.max(0,b.tgt[i])];y.fillRect(i%w,i/w|0,1,1)}
    const tc=new T.CanvasTexture(cc);tc.colorSpace=T.SRGBColorSpace;tc.minFilter=tc.magFilter=T.NearestFilter;tc.generateMipmaps=false;
    this.mc=mk(w*PX,h*PX);this.mx=this.mc.getContext('2d');this.mx.scale(PX,PX);this.mx.lineCap='round';this.mx.fillStyle=this.mx.strokeStyle='#fff';this.mt=new T.CanvasTexture(this.mc);this.mt.generateMipmaps=false;this.mt.minFilter=T.LinearFilter;
    this.u={uM:{value:this.mt},uC:{value:tc},uD:{value:new T.Vector2(1/(w*PX),1/(h*PX))},uN:{value:new T.Vector2(w,h)},uO:{value:new T.Vector3(0,0,-9)},uT:{value:0}};dis.push(map,tc,this.mt);
    const mf=new T.MeshStandardMaterial({map,roughness:.62});mf.onBeforeCompile=s=>{Object.assign(s.uniforms,this.u);
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D uM,uC;uniform vec2 uD,uN;uniform vec3 uO;uniform float uT;
float bh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}
float mq(vec2 q){return texture2D(uM,q).r;}`)
      .replace('#include <map_fragment>',`#include <map_fragment>
vec2 pq=vMapUv,dd=uD*1.7;float mL=mq(pq-vec2(dd.x,0)),mR=mq(pq+vec2(dd.x,0)),mD=mq(pq-vec2(0,dd.y)),mU=mq(pq+vec2(0,dd.y)),mA=mq(pq-dd),mB=mq(pq+dd),mE=mq(pq+vec2(dd.x,-dd.y)),mF=mq(pq+vec2(-dd.x,dd.y));
float ph=(mq(pq)*4.+2.*(mL+mR+mD+mU)+mA+mB+mE+mF)/16.;vec2 pc=pq*uN;float pn=bn(pc*2.6);
float pk=smoothstep(.40,.56,ph+(pn-.5)*.22);vec3 pcol=texture2D(uC,pq).rgb;
float on=length(pc-uO.xy)-uO.z;pcol+=(.28+pcol*.5)*exp(-on*on*1.6)*step(-8.,uO.z);
pcol*=.93+.14*bn(pc*1.1+7.);diffuseColor.rgb=mix(diffuseColor.rgb,pcol,pk);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.17,pk);')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec2 gr=vec2((mR+mE+mB)-(mL+mA+mF),(mU+mF+mB)-(mD+mA+mE))*.42;float e=.35;vec2 rp=vec2(bn(pc*3.+vec2(e,0))-bn(pc*3.-vec2(e,0)),bn(pc*3.+vec2(0,e))-bn(pc*3.-vec2(0,e)))*.09;gr=(gr*.9+rp)*max(pk,smoothstep(.1,.5,ph)*.4);
normal=normalize((viewMatrix*vec4(normalize(vec3(-gr.x,1.,gr.y)),0.)).xyz);}`)};
    const lw=w-1.6,lh=h-1.6,gg=new T.PlaneGeometry(lw,lh),uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*lw/w,.5+(uv.getY(i)-.5)*lh/h);const pl=new T.Mesh(gg,mf);pl.rotation.x=-Math.PI/2;pl.position.y=.004;pl.receiveShadow=true;this.g.add(pl);dis.push(mf,pl.geometry);
  }
  xz(p){return[(p%this.b.w)+.5-this.b.w/2,(p/this.b.w|0)+.5-this.b.h/2]}
  vide(){this.mx.globalCompositeOperation='source-over';this.mx.clearRect(0,0,this.b.w,this.b.h);this.mx.fillStyle='#000';this.mx.fillRect(0,0,this.b.w,this.b.h);this.mx.fillStyle='#fff';this.mt.needsUpdate=true}
  // tache d'une case, reliée à ses voisines de même couleur
  case_(P,c){const{w,tgt}=this.b,x=c%w,y=c/w|0,m=.05,X=this.mx,meme=k=>P[k]&&tgt[k]===tgt[c];X.beginPath();X.roundRect(x+m,y+m,1-2*m,1-2*m,.34);X.fill();
    if(meme(c+1))X.fillRect(x+.5,y+m,1,1-2*m);if(meme(c-1))X.fillRect(x-.5,y+m,1,1-2*m);if(meme(c+w))X.fillRect(x+m,y+.5,1-2*m,1);if(meme(c-w))X.fillRect(x+m,y-.5,1-2*m,1);
    for(const a of[-1,1])for(const b of[-w,w])if(meme(c+a)&&meme(c+b)&&meme(c+a+b))X.fillRect(x+(a>0?1:0)-.1,y+(b>0?1:0)-.1,.2,.2);this.mt.needsUpdate=true}
  tout(P){this.vide();for(let i=0;i<P.length;i++)if(P[i])this.case_(P,i)}
  jette(){for(const d of this.dis)d.dispose()}
}

// ---------- particules ----------
const NP=260,gp=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshPhysicalMaterial({roughness:.15,clearcoat:1}),NP),pa=[];gp.instanceMatrix.setUsage(T.DynamicDrawUsage);gp.frustumCulled=false;gp.castShadow=true;sc.add(gp);
for(let i=0;i<NP;i++)gp.setColorAt(i,new T.Color('#fff'));const MX=new T.Matrix4(),VS=V(),C1=new T.Color();
export function gicle(x,y,z,col,n,f=1,dx=0,dz=0){for(let i=0;i<n;i++){if(pa.length>=NP)pa.shift();const a=Math.random()*6.283,v=(.6+Math.random()*1.6)*f;pa.push({x,y:y+.1,z,vx:Math.cos(a)*v+dx*f*1.5,vy:(1.6+Math.random()*2.6)*Math.sqrt(f),vz:Math.sin(a)*v+dz*f*1.5,r:.03+Math.random()*.055,c:col,v:.6+Math.random()*.5})}}
function majPart(dt){for(let i=pa.length-1;i>=0;i--){const p=pa[i];p.v-=dt;if(p.v<=0){pa.splice(i,1);continue}p.vy-=11*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<p.r&&p.vy<0){p.y=p.r;p.vy*=-.35;p.vx*=.5;p.vz*=.5}}
  gp.count=pa.length;pa.forEach((p,i)=>{const s=p.r*Math.min(1,p.v*4);gp.setMatrixAt(i,MX.makeScale(s,s,s).setPosition(p.x,p.y,p.z));gp.setColorAt(i,C1.set(p.c))});gp.instanceMatrix.needsUpdate=true;if(gp.instanceColor)gp.instanceColor.needsUpdate=true}

// ---------- flèches (indice, écho) et miroir ----------
function chevron(col){const s=new T.Shape(),p=[[-.2,-.1],[0,.12],[.2,-.1],[.2,.06],[0,.28],[-.2,.06]];p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:2});g.rotateX(-Math.PI/2);return new T.Mesh(g,new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.45,roughness:.3}))}
const ANG=[0,-Math.PI/2,Math.PI,Math.PI/2];
const fl=[0,1,2].map(()=>{const g=new T.Group();for(let i=0;i<3;i++)g.add(chevron('#ffd21f'));g.visible=false;sc.add(g);return g}),fe=chevron('#ffffff');fe.visible=false;sc.add(fe);
const glace=new T.Mesh(new T.CapsuleGeometry(.09,1,8,20),new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.02,metalness:.9,clearcoat:1}));glace.rotation.z=Math.PI/2;glace.visible=false;glace.castShadow=true;monde.add(glace);
// Miroir : deux flèches opposées, chacune de la couleur de sa bille ; elles se retournent avec le geste
const inv=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(mk(256,256)),transparent:true,depthTest:false,depthWrite:false,toneMapped:false,side:T.DoubleSide}));inv.renderOrder=20;inv.visible=false;monde.add(inv);inv.material.map.colorSpace=T.SRGBColorSpace;
let invS=1,invT=1,invX=1,invP=0;
function dessineInv(c1,c2){const clair=[c1,c2].some(q=>{const k=new T.Color(q);return .21*k.r+.72*k.g+.07*k.b>.5});const c=inv.material.map.image,x=c.getContext('2d');x.clearRect(0,0,256,256);x.fillStyle='rgba(20,0,60,.28)';x.beginPath();x.arc(128,136,116,0,7);x.fill();x.fillStyle=clair?'#241452':'#fff';x.beginPath();x.arc(128,126,116,0,7);x.fill();
  x.lineWidth=23;x.lineCap=x.lineJoin='round';const f=(y,s,q)=>{x.strokeStyle=q;x.beginPath();x.moveTo(128-s*60,y);x.lineTo(128+s*58,y);x.moveTo(128+s*28,y-30);x.lineTo(128+s*60,y);x.lineTo(128+s*28,y+30);x.stroke()};f(86,1,c1);f(166,-1,c2);inv.material.map.needsUpdate=true}
export function sens(d){if(d===1||d===3){invT=d===1?1:-1;invP=1}}
const ombre=new T.Mesh(new T.PlaneGeometry(120,120),new T.ShadowMaterial({opacity:.26}));ombre.rotation.x=-Math.PI/2;ombre.receiveShadow=true;sc.add(ombre);

// ---------- cadrage ----------
let dim=[1,1],zone=[0,1],coins=[],pitch=.5,secousse=0;const CB=new T.Vector3();
export function taille(){const W=innerWidth,H=innerHeight;ren.setPixelRatio(pr);ren.setSize(W,H,false);cam.aspect=W/H;cadre()}
function cadre(){
  if(!coins.length)return;const W=innerWidth,H=innerHeight,[y0,y1]=zone,m=10,dir=V(0,Math.cos(pitch),Math.sin(pitch));cam.clearViewOffset();cam.aspect=W/H;cam.updateProjectionMatrix();
  let a=4,b=150,bb;const mes=d=>{cam.position.copy(dir).multiplyScalar(d);cam.lookAt(0,0,0);cam.updateMatrixWorld();let l=1e9,r=-1e9,t=1e9,o=-1e9;for(const c of coins){const p=CB.copy(c).project(cam),x=(p.x+1)/2*W,y=(1-p.y)/2*H;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);o=Math.max(o,y)}return{l,r,t,o}};
  for(let i=0;i<26;i++){const d=(a+b)/2;bb=mes(d);bb.r-bb.l>W-2*m||bb.o-bb.t>y1-y0?a=d:b=d}
  bb=mes(b);cam.setViewOffset(W,H,(bb.l+bb.r)/2-W/2,(bb.t+bb.o)/2-(y0+y1)/2,W,H);cam.userData.p=cam.position.clone();
}
export function region(y0,y1){zone=[y0,y1];cadre()}
function boite(w,h,haut){coins=[];for(const x of[-w/2,w/2])for(const z of[-h/2,h/2])for(const y of[-.42,haut])coins.push(V(x,y,z));
  const s=Math.max(w,h)/2+1.4,c=sol.shadow.camera;c.left=c.bottom=-s;c.right=c.top=s;c.near=1;c.far=60;c.updateProjectionMatrix();sol.position.set(-6.5,17,-3.5);ombre.position.y=-.44}

// ---------- scènes ----------
export let bl=[],pt=[];let t0=0,ent=0;
function vider(){for(const p of pt){monde.remove(p.g);p.jette()}for(const b of bl){monde.remove(b.g);b.jette()}pt=[];bl=[];pa.length=0;glace.visible=false;inv.visible=false;fleches();fantome();ONDE=null}
export const maintenant=()=>performance.now()/1000;
export function monte(L,th,chap){
  vider();const m=L.m==='m',ec=.86;pitch=.44;let z=0;const hs=[];
  L.bd.forEach((b,k)=>{const p=new Plateau(b,th,m?[th.c[k]]:L.m==='c'?th.c:[th.c[0]]);pt.push(p);monde.add(p.g);hs.push(p.h)});
  const H=hs.reduce((a,b)=>a+b,0)+(m?ec:0),W=Math.max(...pt.map(p=>p.w));z=-H/2;pt.forEach((p,k)=>{p.z=z+p.h/2;p.g.position.z=p.z;z+=p.h+ec});
  if(m){glace.visible=true;glace.scale.y=W*.8;glace.position.set(0,-.1,-H/2+hs[0]+ec/2);inv.visible=true;inv.position.set(0,-.1,-H/2+hs[0]+ec/2);invS=Math.min(1.55,Math.max(1.1,W*.2));invT=invX=1;invP=0;dessineInv(th.c[0],th.c[1])}
  L.billes.forEach(b=>{const o=new Bille(th.c[b.c],{echo:b.echo,chap});o.pl=pt[b.b];bl.push(o);monde.add(o.g)});
  boite(W,H,HM);ent=t0=maintenant();cadre();
}
export function place(i,p){const o=bl[i],[x,z]=o.pl.xz(p);o.pose(x,0,z+o.pl.z)}
export function accueil(chap){vider();pitch=1.12;const cs=['#ff2f86','#12b4ff','#ffb300','#17c98d'];cs.forEach((c,i)=>{const b=new Bille(c,{chap:i===1?chap:0});b.i=i;b.hx=(i-1.5)*.98;b.vy=0;b.y=2+i*.7;bl.push(b);monde.add(b.g)});boite(4.3,1,1.15);ombre.position.y=0;ent=-9;cadre()}
export function saute(i){const b=bl[i];if(b&&b.y<.1){b.vy=4.2;b.tour=1;return true}return false}
export function touche(x,y){let r=-1,m=60;bl.forEach((b,i)=>{const p=CB.copy(b.g.position).project(cam),d=Math.hypot((p.x+1)/2*innerWidth-x,(1-p.y)/2*innerHeight-y);if(d<m){m=d;r=i}});return r}
// indice : trois chevrons qui filent devant chaque bille
let FL=null;export function fleches(l=null){FL=l;fl.forEach((g,k)=>g.visible=!!(l&&l[k]))}
let FA=null;export function fantome(i=-1,d=-1){FA=i>=0&&d>=0?[i,d]:null;fe.visible=!!FA}
let ONDE=null;export function onde(i,p){const o=bl[i];ONDE={t:maintenant(),k:pt.indexOf(o.pl),x:(p%o.pl.b.w)+.5,y:o.pl.b.h-(p/o.pl.b.w|0)-.5}}
export function secoue(f){secousse=Math.min(.5,secousse+f)}
let tp=0,lent=0,nb=0;
export function rendu(mode,etats){
  const t=maintenant(),dt=Math.min(.05,t-tp||.016);tp=t;
  if(mode==='accueil'){for(const b of bl){b.vy-=11*dt;b.y+=b.vy*dt;if(b.y<0){if(b.vy<-1.2)b.tape(0,t);b.y=0;b.vy=b.vy<-1.6?-b.vy*.38:0;if(!b.vy&&Math.random()<dt*.16){b.vy=2.6+Math.random()*1.4}}
      b.sw=Math.sin(t*.9+b.i*1.7)*.05;const x=b.hx+b.sw;b.roule(x-(b.px??x),0);b.px=x;b.pose(x,b.y,0);if(Math.random()<dt*.5)b.regarde((Math.random()-.5)*1.6,(Math.random()-.4)*.9);b.sq.scale.set(1,1,1);b.maj(t,dt,b.y>.25?'joie':'')}}
  else{if(inv.visible){invX+=(invT-invX)*Math.min(1,dt*14);invP=Math.max(0,invP-dt*4);const k=invS*(1+.16*Math.sin(invP*Math.PI));inv.scale.set((Math.abs(invX)<.05?.05:invX)*k,k,1);inv.quaternion.copy(cam.quaternion)}const e=Math.min(1,(t-ent)/.55),k=1-(1-e)**3*(1-e*1.6*0),s=e<1?.72+.28*(1+2.2*(e-1)**3+1.2*(e-1)**2):1;monde.scale.setScalar(s);monde.position.y=e<1?(1-k)*-1.2:0;
    bl.forEach((b,i)=>{const c=Math.min(1,Math.max(0,(t-ent-.15-i*.08)/.4));b.saut=c<1?(1-c*c)*3:etats[i]==='joie'?Math.abs(Math.sin((t+i*.13)*7))*.34:0;b.maj(t,dt,etats[i])})}
  if(mode==='accueil'){monde.scale.setScalar(1);monde.position.y=0}
  for(const p of pt){p.u.uT.value=t;p.u.uO.value.z=-9}if(ONDE&&pt[ONDE.k])pt.forEach((p,k)=>p.u.uO.value.set(k===ONDE.k?ONDE.x:p.b.w/2,k===ONDE.k?ONDE.y:p.b.h/2,(t-ONDE.t)*13-1));
  if(FL)FL.forEach((f,k)=>{if(!f)return;const o=bl[f.i],g=fl[k];g.position.set(o.g.position.x,HM+.22,o.g.position.z);g.rotation.y=ANG[f.d];g.children.forEach((c,j)=>{const u=((t*1.1+j/3)%1);c.position.z=-.5-u*1.25;c.scale.setScalar(Math.sin(u*Math.PI)*1.25+.001)})});
  if(FA){const o=bl[FA[0]],[dx,dz]=D[FA[1]],u=.62+Math.sin(t*5)*.06;fe.position.set(o.g.position.x+dx*u,HM+.1,o.g.position.z+dz*u);fe.rotation.y=ANG[FA[1]]}
  majPart(dt);
  secousse*=Math.exp(-dt*9);if(cam.userData.p){cam.position.copy(cam.userData.p);cam.position.x+=Math.sin(t*61)*secousse*.16;cam.position.y+=Math.cos(t*53)*secousse*.12}
  ren.render(sc,cam);
  // sur un téléphone lent, on allège au lieu de saccader
  nb++;if(nb>40){lent=lent*.95+(dt>.026?1:0)*.05;if(lent>.6&&pr>1.1){pr=Math.max(1,pr-.35);lent=0;nb=0;taille()}else if(lent>.75&&ren.shadowMap.enabled&&pr<=1.1){sol.castShadow=false;lent=0;nb=-9999}}
}
// portraits des chapeaux pour la collection
export function portraits(n,px,col){const r=[],W=innerWidth,H=innerHeight,op=pr,env=monde.children.map(c=>c.visible),z=zone,c0=coins;monde.children.forEach(c=>c.visible=false);const fv=fe.visible,gv=fl.map(f=>f.visible);fe.visible=false;fl.forEach(f=>f.visible=false);const cnt=gp.count;gp.count=0;
  const c2=new T.PerspectiveCamera(24,1,.1,50),d=V(0,Math.cos(1.05),Math.sin(1.05));c2.position.copy(d).multiplyScalar(3.7).add(V(0,.47,0));c2.lookAt(0,.47,0);const oq=cam.quaternion.clone();cam.quaternion.copy(c2.quaternion);const oy=ombre.position.y,ov=ombre.visible;ombre.visible=false;
  ren.setPixelRatio(1);ren.setSize(px,px,false);const ms=monde.scale.x;monde.scale.setScalar(1);const mp=monde.position.y;monde.position.y=0;
  for(const k of Array.isArray(n)?n:Array(n).keys()){const b=new Bille(col(k),{chap:k});b.pose(0,0,0);b.clin=1;b.maj(0,.016,'');monde.add(b.g);ren.render(sc,c2);const c=mk(px,px);c.getContext('2d').drawImage(cv,0,0);r.push(c);monde.remove(b.g);b.jette()}
  monde.children.forEach((c,i)=>c.visible=env[i]);fe.visible=fv;fl.forEach((f,i)=>f.visible=gv[i]);gp.count=cnt;cam.quaternion.copy(oq);ombre.position.y=oy;ombre.visible=ov;monde.scale.setScalar(ms);monde.position.y=mp;pr=op;taille();return r}
export {ren,cam,sc,ombre};
