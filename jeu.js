import {D,MIR,MODES,MAXL,PAR,niveau,debut,copie,peindre,plan} from './regles.js';
import {son,opt,reveil,reglages,ambiance} from './son.js';
import * as S from './scene.js';
const VERSION='3.2';
const $=s=>document.querySelector(s),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const NOM={g:'Glisse',m:'Miroir',c:'Couleurs',e:'Écho'},CLE={g:'gp_v1',m:'mi_v1',c:'co_v1',e:'ec_v1'};
const lis=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch(e){return d}};

// ---------- sauvegardes (mêmes emplacements qu'avant : rien n'est perdu) ----------
const SV={};for(const m of MODES)SV[m]=lis(CLE[m],{b:{},snd:1,vib:1});
const premier=!localStorage.getItem('bm_opt');
const O=lis('bm_opt',{son:1,mus:1,vib:1,chap:0,vu:0,jour:0,serie:0,rec:0});
if(premier&&[...MODES].some(m=>localStorage.getItem(CLE[m]))){O.son=[...MODES].some(m=>SV[m].snd===0)?0:1;O.vib=[...MODES].some(m=>SV[m].vib===0)?0:1}
const tg=window.Telegram&&Telegram.WebApp,inTG=!!(tg&&tg.initData),nuage=inTG&&tg.isVersionAtLeast&&tg.isVersionAtLeast('6.9')?tg.CloudStorage:null;
const ecris=(k,o)=>{const j=JSON.stringify(o);try{localStorage.setItem(k,j)}catch(e){}if(nuage)try{nuage.setItem(k,j,()=>{})}catch(e){}};
const optS=()=>ecris('bm_opt',O);
if(inTG)try{tg.ready();tg.expand();tg.disableVerticalSwipes&&tg.disableVerticalSwipes()}catch(e){}
if(nuage)try{nuage.getItems([...Object.values(CLE),'bm_opt'],(e,v)=>{if(e||!v)return;for(const m of MODES){let c;try{c=JSON.parse(v[CLE[m]])}catch(x){continue}const s=SV[m];for(const n in c.b||{}){const h=c.h&&c.h[n]?2:3,ici=s.b[n]?etoiles(m,+n):0,la=Math.min(brut(m,+n,c.b[n]),h);if(!s.b[n]||la>ici||(la===ici&&c.b[n]<s.b[n])){s.b[n]=c.b[n];s.h=s.h||{};if(h===2)s.h[n]=1;else delete s.h[n]}}ecris(CLE[m],s)}
  try{const c=JSON.parse(v.bm_opt);if(c.jour>O.jour){O.jour=c.jour;O.serie=c.serie}O.rec=Math.max(O.rec,c.rec||0);if(!O.chap)O.chap=c.chap||0;optS()}catch(x){}if(ecran==='accueil')accueil()})}catch(e){}

// ---------- étoiles, mondes, chapeaux ----------
const brut=(m,n,k)=>k<=PAR[m][n-1]?3:k<=PAR[m][n-1]+3?2:1;
const etoiles=(m,n)=>SV[m].b[n]?Math.min(brut(m,n,SV[m].b[n]),SV[m].h&&SV[m].h[n]?2:3):0;
const tot=m=>{let t=0;for(const n in SV[m].b)t+=etoiles(m,+n);return t},total=()=>[...MODES].reduce((t,m)=>t+tot(m),0),fait=m=>Object.keys(SV[m].b).length;
const BESOIN=w=>w*25,mondeDe=n=>Math.floor((n-1)/10),ouvert=(m,n)=>tot(m)>=BESOIN(mondeDe(n));
const suivant=m=>{for(let n=1;n<=MAXL;n++)if(ouvert(m,n)&&!SV[m].b[n])return n;for(let n=1;n<=MAXL;n++)if(ouvert(m,n)&&etoiles(m,n)<3)return n;return 1};
const chapOk=k=>total()>=S.CHAPEAUX[k][1];if(!chapOk(O.chap))O.chap=0;
const ETO='<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/></svg>';
const tri=k=>`<span class="tri">${[1,2,3].map(i=>`<i class="${i<=k?'ok':''}">${ETO}</i>`).join('')}</span>`;

// ---------- indices : 3 par jour ----------
const indices=()=>{let h=null;try{h=JSON.parse(localStorage.getItem('bm_hint'))}catch(e){}const t=new Date().toDateString();return!h||h.d!==t?{d:t,n:3}:h},indS=h=>{try{localStorage.setItem('bm_hint',JSON.stringify(h))}catch(e){}};

// ---------- vibreur ----------
const vibre=k=>{if(!O.vib)return;try{if(inTG&&tg.HapticFeedback)k===3?tg.HapticFeedback.notificationOccurred('success'):tg.HapticFeedback.impactOccurred(k>1?'medium':'light');else navigator.vibrate&&navigator.vibrate(k===3?[18,40,26]:k>1?14:7)}catch(e){}};
let tn=0;const note=t=>{const n=$('#note');n.textContent=t;n.classList.add('on');clearTimeout(tn);tn=setTimeout(()=>n.classList.remove('on'),2200)};

// ---------- écrans, avec le vrai bouton retour du téléphone ----------
let ecran='',mode='g',neuve=false;
const FAIRE={accueil,niveaux,jeu(){},chapeaux,autres};
function montre(id,arg){ecran=id;for(const s of document.querySelectorAll('.ecr'))s.classList.toggle('on',s.id===id);$('#fin').classList.remove('on');document.body.dataset.e=id;if(id==='accueil'&&neuve)return location.reload();FAIRE[id](arg)}
function va(id,arg){history.pushState({id,arg:arg&&arg.m?null:arg,m:mode},'');montre(id,arg)}
const retour=()=>{son.retour();history.state&&history.state.id?history.back():montre('accueil')};
addEventListener('popstate',e=>{const s=e.state;if($('#regl').classList.contains('on'))$('#regl').classList.remove('on');P=null;if(!s||!s.id)return montre('accueil');mode=s.m||mode;s.id==='jeu'?history.back():montre(s.id,s.arg)});
history.replaceState(null,'');
const teinte=t=>{const s=document.documentElement.style;s.setProperty('--a',t.a);s.setProperty('--b',t.b);s.setProperty('--f',t.socle);s.setProperty('--p',t.c[0]);document.querySelector('meta[name=theme-color]').content=t.a;if(inTG)try{tg.setHeaderColor(t.a);tg.setBackgroundColor(t.b)}catch(e){}decor(t.p)};

// ---------- accueil ----------
const jourNo=()=>{const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5)};
function defi(){const j=jourNo();let a=(j*2654435761)>>>0;a=(a^a>>>13)>>>0;a=Math.imul(a,1540483477)>>>0;a=(a^a>>>15)>>>0;const m=MODES[j%4],n=(m==='g'?6:14)+(a%(m==='g'?50:46));return{m,n,fx:!!(a>>>9&1),fy:!!(a>>>10&1)}}
function accueil(){
  teinte(S.MONDES[0]);ambiance(0);const T=total();$('#tot b').textContent=T;
  for(const m of MODES){const c=$('#k'+m),f=fait(m);c.querySelector('.av i').style.width=(f/MAXL*100)+'%';c.querySelector('.av').hidden=!f;c.querySelector('em').textContent=f?tot(m)+'/450':'Nouveau';c.classList.toggle('neuf',!f)}
  const j=jourNo(),d=O.jour===j;$('#defi').classList.toggle('fait',d);$('#serie').textContent=O.jour>=j-1&&O.serie?O.serie:'';$('#defi').classList.toggle('feu',O.jour>=j-1&&O.serie>0);
  const n=S.CHAPEAUX.filter((c,k)=>k&&chapOk(k)).length;$('#bch i').hidden=n<=O.vu;
  S.accueil(O.chap);calezone();
}
function calezone(){if(ecran==='accueil'){const r=$('#hero').getBoundingClientRect();S.region(r.top,r.bottom)}else if(ecran==='jeu'){S.region($('#haut').getBoundingClientRect().bottom+8,$('#bas').getBoundingClientRect().top-12)}}
$('#hero').onclick=e=>{const i=S.touche(e.clientX,e.clientY);if(i>=0&&S.saute(i)){son.coucou(i);vibre(1)}};
for(const m of MODES)$('#k'+m).onclick=()=>{mode=m;son.clic();va('niveaux')};
$('#defi').onclick=()=>{const d=defi();mode=d.m;son.clic();va('jeu');lance(d.m,d.n,d)};
$('#tot').onclick=$('#bch').onclick=()=>{son.clic();va('chapeaux')};
$('#breg').onclick=()=>{son.clic();$('#regl').classList.add('on')};$('#regl').onclick=e=>{if(e.target.id==='regl'||e.target.closest('.ok')){son.retour();$('#regl').classList.remove('on');if(neuve)location.reload()}};
const regle=()=>{for(const k of['son','mus','vib'])$('#r'+k).setAttribute('aria-checked',O[k]?'true':'false');opt.son=!!O.son;opt.mus=!!O.mus;reglages()};
for(const k of['son','mus','vib'])$('#r'+k).onclick=()=>{O[k]=O[k]?0:1;optS();regle();son.clic();vibre(2)};regle();
for(const b of document.querySelectorAll('.ret'))b.onclick=retour;

// ---------- carte des niveaux ----------
function niveaux(){
  const m=mode,T=tot(m),n0=suivant(m);teinte(S.MONDES[mondeDe(n0)]);$('#nt').textContent=NOM[m];$('#ne b').textContent=T;const l=$('#nl');l.replaceChildren();
  for(let w=0;w<15;w++){const t=S.MONDES[w],op=T>=BESOIN(w),s=el('section','mo'+(op?'':' clos'));s.style.cssText=`--ma:${t.a};--mb:${t.b};--mf:${t.socle}`;let e=0;for(let i=1;i<=10;i++)e+=etoiles(m,w*10+i);
    s.append(el('h3','',`<span>${t.nom}</span><em>${op?`${e}/30 ${ETO}`:`<svg class="cad" viewBox="0 0 24 24"><path d="M7 10V8a5 5 0 0110 0v2h1a1.5 1.5 0 011.500 1.500v7A2.500 2.500 0 0117 21H7a2.500 2.500 0 01-2.500-2.500v-7A1.500 1.500 0 016 10zm2.200 0h5.600V8a2.800 2.800 0 00-5.600 0z"/></svg>${T}/${BESOIN(w)} ${ETO}`}</em>`));
    if(op){const g=el('div','gr');for(let i=1;i<=10;i++){const n=w*10+i,b=el('button',(SV[m].b[n]?'fini':'')+(n===n0?' ici':''),`${n}${SV[m].b[n]?tri(etoiles(m,n)):''}`);b.dataset.n=n;b.setAttribute('aria-label','Niveau '+n);g.append(b)}s.append(g)}else{s.append(el('div','jb',`<i style="width:${T/BESOIN(w)*100}%"></i>`))}
    l.append(s);if(!op&&w<14&&T<BESOIN(w)){const r=el('p','plus','···');if(w<13)l.append(r);break}}
  $('#njouer').innerHTML=`Jouer <span>${n0}</span>`;$('#njouer').onclick=()=>{son.clic();va('jeu');lance(m,n0)};
  requestAnimationFrame(()=>{const c=l.querySelector('.ici');if(c)l.scrollTop=c.closest('section').offsetTop-l.offsetTop-8});
}
$('#nl').onclick=e=>{const b=e.target.closest('button[data-n]');if(b){son.clic();va('jeu');lance(mode,+b.dataset.n)}};

// ---------- partie ----------
let P=null;
function lance(m,n,jour=null){
  const L=niveau(m,n,jour&&jour.fx,jour&&jour.fy),w=jour?jourNo()%15:mondeDe(n),th=S.MONDES[w];mode=m;
  P={L,m,n,jour,e:debut(L),coups:0,hist:[],anim:null,file:-1,fini:false,aide:false,fl:false,etat:[],k:0,ralenti:0};
  $('#fin').classList.remove('on');teinte(th);ambiance(w);$('#jt').textContent=jour?'Défi du jour':NOM[m]+' '+n;
  P.tuto=!jour&&n===1&&!SV[m].b[1];
  S.monte(L,th,O.chap);redessine();hud();calezone();montreAide();
  for(let i=0;i<L.billes.length;i++)S.bl[i].regarde(0,0);
}
function redessine(){P.e.P.forEach((p,k)=>S.pt[k].tout(p));P.e.pos.forEach((p,i)=>S.place(i,p));S.fantome(P.m==='e'&&P.e.last>=0?1:-1,P.e.last)}
function hud(){
  const c=P.coups,p=P.L.par,k=Math.min(c<=p?3:c<=p+3?2:1,P.aide?2:3);$('#jc').textContent=c+' / '+p;
  if(P.hk!==k){$('#je').innerHTML=tri(k);P.hk=k}
  $('#jp i').style.width=P.e.n/P.L.total*100+'%';$('#bann').disabled=!P.hist.length;$('#brec').disabled=!P.hist.length;const n=indices().n;$('#bind em').textContent=n;$('#bind').classList.toggle('vide',!n);
}
const surVoie=()=>{const s=P.L.sol,h=P.hist;let k=0;while(k<h.length&&k<s.length&&h[k].d===s[k])k++;return k};
function flecher(d){const pl=plan(P.L,P.e,d),l=[];P.L.billes.forEach((b,i)=>{if(!b.echo)l.push({i,d:pl.dir[i]})});S.fleches(l);P.fl=true}
function montreAide(){if(P.tuto&&!P.anim&&!P.fini){const k=surVoie();if(k===P.hist.length&&k<P.L.sol.length)return flecher(P.L.sol[k])}if(P.fl){S.fleches();P.fl=false}}
function joue(d){
  if(!P||P.fini||ecran!=='jeu')return;if(P.anim){P.file=d;return}
  const t=S.maintenant(),pl=plan(P.L,P.e,d);S.fleches();P.fl=false;S.sens(d);
  pl.dir.forEach((x,i)=>{if(!P.L.billes[i].echo)S.bl[i].regarde(D[x][0],D[x][1])});
  if(!pl.vagues.length){pl.dir.forEach((x,i)=>{if(!P.L.billes[i].echo)S.bl[i].tape(x,t)});son.mur();vibre(1);montreAide();return}
  P.hist.push({d,e:copie(P.e),c:P.coups});P.coups++;P.e.pos=pl.pos;P.e.last=pl.last;P.anim={v:pl.vagues,k:0};P.k=0;vague(t);hud();
}
function vague(t){const v=P.anim.v[P.anim.k];let l=0;for(const m of v){m.t=t;m.dur=.05+m.cells.length*.036;m.fait=0;m.fin=false;P.etat[m.i]='oh';S.bl[m.i].regarde(D[m.d][0],D[m.d][1]);l=Math.max(l,m.cells.length)}
  if(P.L.billes[v[0].i].echo)S.fantome();son.glisse(l,P.L.billes[v[0].i].echo)}
function avance(t){
  if(!P||!P.anim)return;const A=P.anim;let tous=true;
  for(const m of A.v[A.k]){if(m.fin)continue;const u=Math.min(1,(t-m.t)/m.dur),e=u**1.35,o=S.bl[m.i],b=o.pl.b,len=m.cells.length,[x0,z0]=o.pl.xz(m.de),dx=D[m.d][0],dz=D[m.d][1],x=x0+dx*e*len,z=z0+dz*e*len+o.pl.z;
    o.roule(x-o.g.position.x,z-o.g.position.z);o.pose(x,0,z);
    const n=Math.min(len,Math.floor(e*len+.55));for(;m.fait<n;m.fait++){const c=m.cells[m.fait];if(peindre(P.L,P.e,m.i,c)){o.pl.case_(P.e.P[P.L.billes[m.i].b],c);son.case(P.k++);const[a,q]=o.pl.xz(c);S.gicle(a,0,q+o.pl.z,o.col,2,.5)}}
    if(u>=1){m.fin=true;o.tape(m.d,t);P.etat[m.i]='';S.gicle(x+dx*.3,.05,z+dz*.3,o.col,5+Math.min(9,len),1,-dx*.7,-dz*.7);S.secoue(.05+len*.022);son.choc(Math.min(5,len/2));vibre(2)}else tous=false}
  hud();
  if(tous){A.k++;if(A.k<A.v.length)return vague(t);P.anim=null;if(P.m==='e')S.fantome(1,P.e.last);
    if(P.e.n===P.L.total)return gagne(A.v[A.k-1][0].i);
    if(P.file>=0){const d=P.file;P.file=-1;joue(d)}else montreAide()}
}
function annule(){if(!P||P.anim||P.fini||!P.hist.length)return false;const h=P.hist.pop();P.e=h.e;P.coups=h.c;P.file=-1;redessine();hud();montreAide();return true}
$('#bann').onclick=()=>{if(annule()){son.retour();vibre(1)}};
$('#brec').onclick=()=>{if(P&&!P.anim&&!P.fini&&P.hist.length){son.retour();const a=P.aide;lance(P.m,P.n,P.jour);P.aide=a;hud()}};
$('#bind').onclick=()=>{
  if(!P||P.anim||P.fini||P.fl)return;const h=indices();if(h.n<=0){son.mur();return note("Plus d'indice aujourd'hui")}
  const k=surVoie();if(k>=P.L.sol.length)return;while(P.hist.length>k)annule();h.n--;indS(h);P.aide=true;hud();flecher(P.L.sol[k]);son.indice();vibre(2)};

// ---------- victoire ----------
function gagne(i){
  const{m,n,L,coups,jour}=P,moi=P;P.fini=true;S.fleches();S.fantome();S.onde(i,P.e.pos[i]);P.etat=L.billes.map(()=>'joie');son.gagne();vibre(3);
  L.billes.forEach((b,k)=>{const g=S.bl[k].g.position;S.bl[k].regarde(0,0);S.gicle(g.x,.2,g.z,S.bl[k].col,26,1.7)});
  const k=Math.min(brut(m,n,coups),P.aide?2:3),T0=total(),t0=tot(m);let plus=0;
  if(jour){const j=jourNo();if(O.jour!==j){O.serie=O.jour===j-1?O.serie+1:1;O.jour=j;O.rec=Math.max(O.rec,O.serie);const h=indices();h.n++;indS(h);plus=1;optS()}}
  else{const s=SV[m],v=etoiles(m,n);if(!s.b[n]||k>v||(k===v&&coups<s.b[n])){s.b[n]=coups;s.h=s.h||{};if(P.aide)s.h[n]=1;else delete s.h[n];ecris(CLE[m],s)}}
  const T=total(),t=tot(m),w=S.MONDES.findIndex((x,q)=>q&&t0<BESOIN(q)&&t>=BESOIN(q)),c=S.CHAPEAUX.findIndex((x,q)=>q&&T0<x[1]&&T>=x[1]),nx=n+1,peut=!jour&&nx<=MAXL&&ouvert(m,nx);
  $('#ft').textContent=k===3?'Parfait !':['Bravo !','Joli !','Bien joué !'][n%3];$('#fc').innerHTML=`${coups} coup${coups>1?'s':''}`+(k<3?` <small>${P.aide&&coups<=L.par?'avec indice':'minimum '+L.par}</small>`:'');
  const g=$('#fg');g.replaceChildren();
  if(jour)g.append(el('p','bon feu',`<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2.500-6.500C10 8.500 10.500 10 10.500 11 12.500 9 12.500 5 12 2z"/></svg><b>${O.serie}</b> jour${O.serie>1?'s':''}${plus?' &nbsp;·&nbsp; +1 indice':''}`));
  if(w>0)g.append(el('p','bon',`Monde ouvert : <b>${S.MONDES[w].nom}</b>`));
  if(c>0){const b=el('button','bon ch');b.append(S.portraits([c],220,()=>S.bl[0].col)[0],el('span','',`<small>Nouveau look</small><b>${S.CHAPEAUX[c][0]}</b>`),el('em','','Essayer'));calezone();b.onclick=()=>{O.chap=c;O.vu=Math.max(O.vu,c);optS();for(const o of S.bl)o.met(c);son.cadeau();b.querySelector('em').textContent='✓'};g.append(b)}
  if(!jour&&nx<=MAXL&&!peut)g.append(el('p','bon',`${NOM[m]} ${nx} : <b>${t}/${BESOIN(mondeDe(nx))}</b> ${ETO}`));
  $('#fs').innerHTML=tri(0);$('#fn').textContent=jour?'Accueil':peut?'Suivant':'Niveaux';
  $('#fn').onclick=()=>{son.clic();if(peut)lance(m,nx);else retour()};$('#fr').onclick=()=>{son.clic();lance(m,n,jour)};
  setTimeout(()=>{if(P!==moi||ecran!=='jeu')return;$('#fin').classList.add('on');confettis();const s=$('#fs').querySelectorAll('i');for(let q=0;q<k;q++)setTimeout(()=>{if(P===moi){s[q].classList.add('ok');son.etoile(q);vibre(2)}},300+q*260);if(c>0||w>0)setTimeout(()=>P===moi&&son.cadeau(),1200)},950);
}

// ---------- chapeaux ----------
let POR=null;const COLS=['#ff2f86','#12b4ff','#ffb300','#17c98d'];
const portrait=k=>{if(!POR){POR=S.portraits(S.CHAPEAUX.length,220,i=>COLS[i%4]);calezone()}const c=document.createElement('canvas');c.width=c.height=220;c.getContext('2d').drawImage(POR[k],0,0);return c};
function chapeaux(){teinte(S.MONDES[0]);const T=total(),l=$('#cl');$('#ct b').textContent=T;l.replaceChildren(...S.CHAPEAUX.map(([nom,n],k)=>{const o=T>=n,b=el('button',(o?'':'clos')+(O.chap===k?' mis':''));b.append(portrait(k),el('b','',o?nom:`${n} ${ETO}`));b.disabled=!o;b.onclick=()=>{O.chap=k;optS();son.coucou(k);vibre(2);for(const x of l.children)x.classList.toggle('mis',x===b)};return b}));O.vu=S.CHAPEAUX.filter((c,k)=>k&&chapOk(k)).length;optS()}

// ---------- autres jeux (liste commune, lue en ligne) ----------
const EXCLUS=['glisse-peins','bong','bong-duel','pas-de-pitie','duel-du-jour','rien-ne-marette'];
$('#baut').onclick=()=>{son.clic();va('autres')};
async function autres(){const o=$('#al');o.scrollTop=0;if(o.querySelector('a'))return;try{const r=await(await fetch('../jeux/liste.json',{cache:'no-cache'})).json();o.replaceChildren(...r.filter(j=>j&&j.id&&!EXCLUS.includes(j.id)).map(j=>{const a=el('a'),i=new Image(),b=el('b'),t=el('i');a.href='https://mrtataf.github.io/'+encodeURIComponent(j.id)+'/';i.src='../jeux/'+encodeURIComponent(j.id)+'.jpg';i.alt='';i.loading='lazy';b.textContent=j.nom||'';t.textContent=j.mot||'';a.append(i,b,t);return a}))}catch(e){o.replaceChildren(el('p','plus','Pas de connexion'))}}
$('#ver').textContent='V'+VERSION;

// ---------- gestes : on peut enchaîner sans lever le doigt ----------
let g0=null;const zj=$('#jeu');
zj.addEventListener('pointerdown',e=>{if(e.target.closest('button')||$('#fin').classList.contains('on'))return;g0={x:e.clientX,y:e.clientY,id:e.pointerId,d:-1}});
addEventListener('pointermove',e=>{if(!g0||e.pointerId!==g0.id)return;const x=e.clientX-g0.x,y=e.clientY-g0.y,s=g0.d<0?22:46;if(x*x+y*y<s*s)return;const d=Math.abs(x)>Math.abs(y)?(x>0?1:3):(y>0?2:0);if(d!==g0.d){g0.d=d;joue(d)}g0.x=e.clientX;g0.y=e.clientY},{passive:true});
for(const t of['pointerup','pointercancel'])addEventListener(t,()=>g0=null);
addEventListener('keydown',e=>{const k={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3}[e.code];if(ecran!=='jeu')return;if($('#fin').classList.contains('on')){if(e.code==='Enter')$('#fn').click();return}if(k!==undefined){e.preventDefault();reveil();joue(k)}else if(e.code==='KeyZ'||e.code==='Backspace')$('#bann').click();else if(e.code==='KeyR')$('#brec').click()});
for(const t of['pointerdown','pointerup','touchend'])addEventListener(t,reveil,{capture:true,passive:true});
if(matchMedia('(pointer:coarse)').matches&&!inTG)addEventListener('click',e=>{const d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen&&!e.target.closest('input,textarea,select,a'))d.requestFullscreen({navigationUI:'hide'}).catch(()=>{})});

// ---------- décor du fond et confettis (un seul calque léger) ----------
const f2=$('#f2'),x2=f2.getContext('2d'),fx=$('#fx'),xf=fx.getContext('2d');let typ='bulle',gr=[],conf=[],calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
function decor(t){typ=t;const n={bulle:16,neige:42,etoile:60,feuille:14,braise:34,poussiere:22}[t]||16;gr=Array.from({length:n},()=>({x:Math.random(),y:Math.random(),s:Math.random(),v:Math.random(),a:Math.random()*6.28}))}
function fond(t,dt){const W=f2.width,H=f2.height,k=W/400;x2.clearRect(0,0,W,H);
  for(const p of gr){const m=typ==='bulle'||typ==='braise'?-1:typ==='etoile'?0:1;p.y+=m*dt*(.015+p.v*.04)*(typ==='braise'?2.2:1);p.x+=Math.sin(t*.5+p.a)*dt*.012;if(p.y<-.1)p.y=1.1;if(p.y>1.1)p.y=-.1;const x=p.x*W,y=p.y*H;x2.globalAlpha=1;
    if(typ==='bulle'){const r=(8+p.s*38)*k;x2.fillStyle='rgba(255,255,255,.09)';x2.beginPath();x2.arc(x,y,r,0,7);x2.fill();x2.fillStyle='rgba(255,255,255,.22)';x2.beginPath();x2.arc(x-r*.35,y-r*.38,r*.17,0,7);x2.fill()}
    else if(typ==='feuille'){x2.save();x2.translate(x,y);x2.rotate(p.a+Math.sin(t+p.a)*.9);x2.fillStyle='rgba(255,255,255,.2)';const r=(8+p.s*13)*k;x2.beginPath();x2.moveTo(-r,0);x2.quadraticCurveTo(0,-r*.9,r,0);x2.quadraticCurveTo(0,r*.9,-r,0);x2.fill();x2.restore()}
    else{const c=typ==='braise'?'255,150,60':'255,255,255',r=(typ==='etoile'?.7+p.s*1.6:typ==='neige'?1.6+p.s*4:1.4+p.s*3.4)*k;x2.fillStyle=`rgba(${c},${typ==='etoile'?.35+.5*Math.abs(Math.sin(t*(.4+p.v)+p.a)):.28+p.v*.4})`;x2.beginPath();x2.arc(x,y,r,0,7);x2.fill()}}}
function confettis(){if(calme)return;const W=fx.width=innerWidth,H=fx.height=innerHeight,c=[...S.MONDES[mondeDe(P.n)].c,'#fff','#ffd23f'];conf=Array.from({length:110},(_,i)=>({x:i%2?0:W,y:H*.62,vx:(i%2?1:-1)*(120+Math.random()*420),vy:-420-Math.random()*620,a:Math.random()*6,w:Math.random()*9,s:6+Math.random()*7,c:c[i%c.length],r:i%3}))}
function majConf(dt){if(!conf.length)return;xf.clearRect(0,0,fx.width,fx.height);conf=conf.filter(p=>p.y<fx.height+30);for(const p of conf){p.vy+=980*dt;p.vx*=1-dt*.9;p.vy=Math.min(p.vy,260);p.x+=p.vx*dt+Math.sin(p.a)*1.2;p.y+=p.vy*dt;p.a+=p.w*dt;xf.save();xf.translate(p.x,p.y);xf.rotate(p.a);xf.scale(1,Math.cos(p.a*1.7));xf.fillStyle=p.c;xf.beginPath();p.r?xf.roundRect(-p.s/2,-p.s/3,p.s,p.s/1.5,2):xf.arc(0,0,p.s/2,0,7);xf.fill();xf.restore()}if(!conf.length)xf.clearRect(0,0,fx.width,fx.height)}
let av=0;
function image(){const t=S.maintenant(),dt=Math.min(.05,t-av);av=t;if(!calme)fond(t,dt);majConf(dt);if(ecran==='jeu'){avance(t);S.rendu('jeu',P?P.etat:[])}else if(ecran==='accueil')S.rendu('accueil',[]);requestAnimationFrame(image)}
const redim=()=>{f2.width=Math.min(720,innerWidth);f2.height=Math.round(f2.width*innerHeight/innerWidth);S.taille();calezone();if(calme)fond(0,0)};
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(redim,90)});
document.fonts.load('700 30px Fredoka').finally(()=>{montre('accueil');redim();requestAnimationFrame(()=>{image();$('#noir').classList.add('ok')})});

// ---------- une nouvelle version s'installe au passage par l'accueil, jamais en pleine partie ----------
if('serviceWorker'in navigator&&location.protocol==='https:'){const w=navigator.serviceWorker;let avant=!!w.controller;w.addEventListener('controllerchange',()=>{if(!avant){avant=true;return}neuve=true;if(ecran==='accueil'&&!$('#regl').classList.contains('on'))location.reload()});w.register('sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{})}
if(location.hostname==='localhost')window.BM={S,joue,lance,va,montre,get P(){return P},SV,O,defi,portrait,set mode(m){mode=m}};
