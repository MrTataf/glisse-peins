// Tous les sons sont fabriqués en direct : effets, petites voix des billes, musique
let ac=null,mix,sfx,mus,rev;
export const opt={son:true,mus:true};
export function reveil(){
  if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    mix=ac.createDynamicsCompressor();mix.threshold.value=-14;mix.ratio.value=5;mix.connect(ac.destination);
    sfx=ac.createGain();mus=ac.createGain();sfx.connect(mix);mus.connect(mix);
    // réverbération douce
    const n=ac.sampleRate*1.6,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3}
    rev=ac.createConvolver();rev.buffer=b;const g=ac.createGain();g.gain.value=.22;rev.connect(g).connect(mix);reglages();boucle()}
  if(ac.state==='suspended'&&!document.hidden)ac.resume();
}
export function reglages(){if(!ac)return;const t=ac.currentTime;sfx.gain.setTargetAtTime(opt.son?.9:0,t,.02);mus.gain.setTargetAtTime(opt.mus?.5:0,t,.15)}
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
function ton(f,dur,{type='sine',vol=.2,to=0,at=0,bus=sfx,echo=0,att=.004,filtre=0}={}){
  const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0006,t+dur);
  let s=o;if(filtre){const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.value=filtre;o.connect(q);s=q}
  s.connect(g);g.connect(bus);if(echo){const e=ac.createGain();e.gain.value=echo;g.connect(e).connect(rev)}o.start(t);o.stop(t+dur+.02);
}
let bruit;
function souffle(dur,f0,f1,vol,at=0){
  if(!bruit){bruit=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=bruit.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const t=ac.currentTime+at,s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=bruit;q.type='bandpass';q.Q.value=1.2;q.frequency.setValueAtTime(f0,t);q.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0006,t+dur);s.connect(q).connect(g).connect(sfx);s.start(t,Math.random()*.4);s.stop(t+dur);
}
const PENTA=[0,2,4,7,9],BASE=261.63;let cle=0;
const note=k=>BASE*2**((PENTA[((k%5)+5)%5]+12*Math.floor(k/5)+cle)/12);
const ok=()=>ac&&opt.son&&ac.state==='running';
export const son={
  // chaque case peinte joue la note suivante : une belle glissade fait une gamme
  case(k,pan){if(ok()){ton(note(5+Math.min(k,16)),.22,{type:'triangle',vol:.1,echo:.4});ton(note(10+Math.min(k,16)),.09,{vol:.035})}},
  glisse(len,grave){if(ok()){souffle(.08+len*.03,grave?500:900,grave?1100:2400,.07);}},
  choc(f){if(ok()){ton(170,.13,{type:'sine',vol:.28+.03*f,to:70});souffle(.05,1500,500,.09)}},
  mur(){if(ok()){ton(120,.1,{type:'triangle',vol:.2,to:85});voix([[330,250]],.12,.09)}},
  clic(){if(ok()){ton(520,.07,{type:'triangle',vol:.14,to:760})}},
  retour(){if(ok()){ton(620,.09,{type:'triangle',vol:.12,to:380})}},
  indice(){if(ok())[0,2,4].forEach((k,i)=>ton(note(k+10),.3,{type:'triangle',vol:.1,at:i*.06,echo:.6}))},
  etoile(i){if(ok()){[0,2,4].forEach((k,j)=>ton(note(k+5+i*2),.6,{type:'triangle',vol:.13,at:j*.02,echo:.7}));souffle(.25,3000,7000,.05)}},
  gagne(){if(ok()){[0,1,2,3,4,5,7].forEach((k,i)=>ton(note(k+5),.5,{type:'triangle',vol:.13,at:i*.065,echo:.6}));voix([[420,640],[560,820]],.17,.12,.1)}},
  cadeau(){if(ok()){[0,2,4,5,7,9,10].forEach((k,i)=>ton(note(k+5),.8,{vol:.12,at:i*.09,echo:.9}))}},
  coucou(i=0){const v=[[[400,620]],[[520,430],[480,700]],[[340,520],[520,360]],[[600,900]]][i%4];voix(v,.14,.13)}
};
// petite voix : deux formants qui glissent, comme un « oh ! » ou un « wii ! »
function voix(syl,dur,vol,at=0){if(!ok())return;syl.forEach(([a,b],i)=>{const t=ac.currentTime+at+i*dur*1.15,o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.setValueAtTime(vol,t+dur*.6);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  for(const[f1,f2,q,v]of[[480,900,5,1],[1100,2100,7,.5]]){const bq=ac.createBiquadFilter(),h=ac.createGain();bq.type='bandpass';bq.Q.value=q;bq.frequency.setValueAtTime(f1,t);bq.frequency.linearRampToValueAtTime(f2,t+dur);h.gain.value=v;o.connect(bq).connect(h).connect(g)}
  g.connect(sfx);o.start(t);o.stop(t+dur+.02)})}
// ---------- musique : kalimba, basse et nappe, jamais deux fois pareil ----------
const ACC=[[0,4,7,11],[9,0,4,7],[5,9,0,4],[7,11,2,5]];let pas=0,suiv=0,motif=[];
export function ambiance(monde){cle=[0,2,-3,5,-1,-5,3,-2,4,1,-4,-6,2,0,-3][monde%15]}
function boucle(){
  if(ac.state==='running'&&opt.mus){
    if(suiv<ac.currentTime)suiv=ac.currentTime+.06;
    while(suiv<ac.currentTime+.35){const at=suiv-ac.currentTime,mes=Math.floor(pas/16),s=pas%16,c=ACC[(mes>>0)%4],f=(st,o)=>65.41*2**((st+cle)/12+o);
      if(s===0){if(mes%2===0)motif=Array.from({length:16},(_,i)=>Math.random()<(i%4===0?.75:i%2===0?.45:.16)?Math.floor(Math.random()*6):-1);
        c.forEach((n,i)=>ton(f(n,1+(i>1?1:0)),2.9,{type:'sine',vol:.05,at,bus:mus,att:.7}))}
      if(s===0||s===6||s===10)ton(f(c[0],0),.5,{type:'triangle',vol:s?.13:.2,at,bus:mus,filtre:500});
      const k=motif[s];if(k>=0){const n=c[k%4]+(k>3?12:0);ton(f(n,2),.7,{type:'sine',vol:.13,at,bus:mus,echo:.55});ton(f(n,4),.08,{vol:.03,at,bus:mus})}
      pas++;suiv+=.165+(s%2?-.018:.018)}
  }
  setTimeout(boucle,90);
}
