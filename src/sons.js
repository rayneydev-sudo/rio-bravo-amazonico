// Banco de sons do jogo — Rio Bravo Amazônico. Tudo é modelado aqui (sem gravações de terceiros).
// Cada som é uma função que devolve as amostras; serve para o jogo e para gerar a demonstração em áudio.
export const SR=22050;
const TAU=Math.PI*2;
let semente=12345;const acaso=()=>{semente=(semente*16807)%2147483647;return semente/2147483647};
const entre=(a,b)=>a+acaso()*(b-a);
const buf=d=>new Float32Array(Math.ceil(d*SR));
const env=(t,d,at=.005,sol=d*.6)=>t<0||t>d?0:Math.min(1,t/at)*Math.min(1,(d-t)/sol);
/* soma "o" em "d" a partir de "quando" (segundos) */
function poe(d,o,quando=0,v=1){const i0=Math.floor(quando*SR);for(let i=0;i<o.length&&i0+i<d.length;i++)if(i0+i>=0)d[i0+i]+=o[i]*v;return d}
/* filtro de dois polos; a frequência pode variar no tempo */
function filtro(x,tipo,f,q=1){const y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0,b0,b1,b2,a0,a1,a2;
 for(let i=0;i<x.length;i++){if(i%32===0){const fr=Math.min(SR*.45,Math.max(20,typeof f==='function'?f(i/SR):f)),w=TAU*fr/SR,c=Math.cos(w),al=Math.sin(w)/(2*q);
   if(tipo==='pb'){b0=(1-c)/2;b1=1-c;b2=b0}else if(tipo==='pa'){b0=(1+c)/2;b1=-(1+c);b2=b0}else{b0=al;b1=0;b2=-al}a0=1+al;a1=-2*c;a2=1-al}
  const v=(b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}
 return y}
/* oscilador com frequência e volume variáveis */
function osc(d,f,a,forma='seno',fase=0){const o=buf(d);let p=fase;for(let i=0;i<o.length;i++){const t=i/SR;p+=(typeof f==='function'?f(t):f)/SR;const u=p%1;
  const s=forma==='seno'?Math.sin(u*TAU):forma==='serra'?2*u-1:forma==='quad'?(u<.5?1:-1):1-4*Math.abs(u-.5);o[i]=s*(typeof a==='function'?a(t):a)}return o}
function ruido(d,a){const o=buf(d);for(let i=0;i<o.length;i++)o[i]=(acaso()*2-1)*(typeof a==='function'?a(i/SR):a);return o}
/* eco de sala ou de mata */
function eco(x,mistura=.25,cauda=.8,tam=1){const n=x.length+Math.floor(cauda*SR),y=new Float32Array(n);
 for(const[atraso,g]of[[.0297,.77],[.0371,.74],[.0411,.71],[.0437,.68]]){const m=Math.floor(atraso*tam*SR),c=new Float32Array(n);let fil=0;
  for(let i=0;i<n;i++){const v=(i<x.length?x[i]:0)+(i>=m?fil*g:0);c[i]=v;if(i>=m)fil=fil*.35+c[i-m]*.65}
  for(let i=m;i<n;i++)y[i]+=c[i-m]*.25}
 const fim=Math.floor(.05*SR);for(let i=0;i<n;i++){y[i]=(i<x.length?x[i]:0)*(1-mistura*.5)+y[i]*mistura;if(i>n-fim)y[i]*=(n-i)/fim}return y}
function ajusta(x,pico=.9){let m=1e-6;for(const v of x)m=Math.max(m,Math.abs(v));const k=pico/m;for(let i=0;i<x.length;i++)x[i]*=k;return x}
/* emenda o fim no começo, para repetir sem estalo */
function laco(x,s=.4){const m=Math.floor(s*SR),y=x.slice(0,x.length-m);for(let i=0;i<m;i++){const k=i/m;y[i]=y[i]*Math.sqrt(k)+x[x.length-m+i]*Math.sqrt(1-k)}return y}

/* ---------- peças ---------- */
const sino=(f,d,v=1)=>{const o=buf(d);for(const[r,a,k]of[[1,1,3],[2.76,.45,5],[5.4,.2,8],[8.9,.08,11]])poe(o,osc(d,f*r,t=>a*Math.exp(-t*k/d)*Math.min(1,t/.002)),0,v);return o};
const madeira=(f,d=.22)=>{const o=buf(d);for(const[r,a]of[[1,1],[3.9,.35],[9.2,.12]])poe(o,osc(d,f*r,t=>a*Math.exp(-t*26*Math.sqrt(r))));poe(o,filtro(ruido(.02,t=>1-t/.02),'pf',f*5,1),0,.8);return o};
const bolha=(f,d=.09)=>osc(d,t=>f*(1+t*9),t=>Math.sin(Math.PI*t/d));
const agua=(d,forca=1)=>{const o=buf(d);poe(o,filtro(ruido(d,t=>Math.min(1,t/.012)*Math.exp(-t*4.5/d)),'pf',t=>2600-t/d*1900,.7),0,forca*2);
 poe(o,filtro(ruido(d,t=>Math.exp(-t*3/d)*Math.min(1,t/.06)),'pb',500),0,forca*1.5);for(let i=0;i<26;i++)poe(o,bolha(entre(280,1300),entre(.03,.09)),entre(.04,d*.8),entre(.08,.3)*forca);return o};
const baque=(f,d=.5)=>{const o=buf(d);poe(o,osc(d,t=>f*(.45+.55*Math.exp(-t*14)),t=>Math.exp(-t*8/d*.6)));poe(o,filtro(ruido(.09,t=>Math.exp(-t*50)),'pb',900),0,1.4);return o};
/* voz: pulsos da garganta passando por três ressonâncias (vogal) */
function voz(d,tom,vogal,{sopro=.15,vib=5,prof=.02,at=.05,sol=d*.4,rouco=0}={}){const fonte=buf(d);let p=0;
 for(let i=0;i<fonte.length;i++){const t=i/SR,f=(typeof tom==='function'?tom(t):tom)*(1+prof*Math.sin(TAU*vib*t)+(rouco?(acaso()-.5)*rouco:0));p+=f/SR;
  fonte[i]=((p%1)*2-1+(acaso()*2-1)*sopro)*env(t,d,at,sol)}
 const o=buf(d),v=typeof vogal==='function'?vogal:()=>vogal;
 for(let k=0;k<3;k++)poe(o,filtro(fonte,'pf',t=>v(t)[k],7),0,[1,.7,.35][k]*3);return o}
const A=[750,1150,2500],O=[450,800,2600],U=[330,700,2400],E=[500,1800,2500],I=[300,2200,3000];
const mescla=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*Math.min(1,Math.max(0,k)));
const tambor=(f,d,pele=.5)=>{const o=buf(d);poe(o,osc(d,t=>f*(1+.7*Math.exp(-t*30)),t=>Math.exp(-t*5/d)*Math.min(1,t/.003)));poe(o,osc(d,f*1.62,t=>.3*Math.exp(-t*14/d)));poe(o,filtro(ruido(.06,t=>Math.exp(-t*70)),'pb',1800),0,pele);return o};
const casco=v=>{const o=buf(.12);poe(o,madeira(entre(520,780),.1),0,v);poe(o,baque(entre(90,120),.1),0,v*.6);return o};

/* ---------- os sons ---------- */
export const SONS={ /* interface */
 clique:()=>ajusta(madeira(620,.12),.5),
 /* pegar o prêmio */
 estrela:()=>{const o=buf(.6);[[1046,0],[1318,.06],[1568,.12]].forEach(([f,q])=>poe(o,madeira(f/2,.25),q,.8));poe(o,sino(2093,.45,.35),.12);poe(o,sino(2637,.4,.2),.18);return ajusta(eco(o,.25,.35),.8)},
 p_zumbi:()=>{const o=buf(.55);poe(o,filtro(ruido(.22,t=>env(t,.22,.01)),'pf',t=>500+t*5000,3),0,2.5);for(let i=0;i<9;i++)poe(o,bolha(entre(120,420),.06),entre(0,.2),.5);
  poe(o,voz(.3,t=>170-t*260,t=>mescla(U,A,t*5),{rouco:.2}),.18,.7);return ajusta(eco(o,.2,.25),.85)},
 p_halloween:()=>{const o=buf(.9);[1175,1397,1760,2331].forEach((f,i)=>poe(o,sino(f,.6,.5),i*.07));poe(o,osc(.5,t=>600+t*1500,t=>env(t,.5,.1)*.12),.1);return ajusta(eco(o,.45,.6,1.4),.75)},
 p_macacos:()=>{const o=buf(.6);poe(o,madeira(392,.2),0,1);poe(o,madeira(523,.2),.07,1);poe(o,voz(.14,t=>390+t*900,U,{sopro:.2,at:.02}),.13,.8);poe(o,voz(.18,t=>540+t*700,A,{sopro:.2,at:.02}),.29,1);return ajusta(eco(o,.2,.25),.85)},
 /* batida no obstáculo */
 batida:()=>{const o=buf(1.1);poe(o,baque(95,.6),0,1.2);poe(o,filtro(ruido(.25,t=>Math.exp(-t*22)*(acaso()<.5?1:.2)),'pf',1400,.8),0,2.2);
  [190,143,260].forEach((f,i)=>poe(o,madeira(f,.3),i*.035,.8));poe(o,agua(.85,.7),.07);return ajusta(eco(o,.18,.4),.95)},
 b_zumbi:()=>{const o=buf(1.3);poe(o,SONS.batida(),0,.9);poe(o,voz(.8,t=>120-t*55,t=>mescla(O,A,Math.sin(t*5)),{rouco:.25,sopro:.4}),.05,.6);return ajusta(o,.95)},
 b_halloween:()=>{const o=buf(1.5);poe(o,SONS.batida(),0,.9);poe(o,filtro(osc(.7,t=>85+40*Math.sin(t*9)+(acaso()-.5)*30,t=>env(t,.7,.05),'serra'),'pf',900,6),.1,.9);
  poe(o,voz(1,t=>700+260*Math.sin(t*3.5),U,{vib:7,prof:.05,at:.2}),.2,.25);return ajusta(eco(o,.3,.5),.95)},
 b_macacos:()=>{const o=buf(1.2);poe(o,SONS.batida(),0,.9);poe(o,tambor(70,.6,.8),0,.9);poe(o,voz(.45,t=>780+340*Math.sin(t*16),t=>mescla(A,I,t*3),{rouco:.15,at:.01}),.08,.55);return ajusta(eco(o,.2,.35),.95)},
 raspa:()=>{const o=buf(.8);poe(o,filtro(ruido(.6,t=>env(t,.6,.03)*(.5+.5*Math.sin(t*90))),'pf',t=>380+t*300,3),0,3);poe(o,madeira(120,.3),0,.9);return ajusta(eco(o,.15,.2),.8)},
 mergulho:()=>ajusta(eco(agua(.75,.8),.2,.3),.6),
 garcas:()=>{const o=buf(1.2);
  for(let k=0;k<2;k++){const q=k*.42+entre(0,.05); /* grasnado rouco e áspero da garça */
   poe(o,voz(.3,t=>420-t*300,t=>mescla(E,U,t*4),{rouco:.45,sopro:.35,at:.015,sol:.12}),q,.85);
   poe(o,filtro(ruido(.3,t=>env(t,.3,.03,.12)),'pb',650,3),q,.5)}
  for(let i=0;i<6;i++)poe(o,filtro(ruido(.14,t=>Math.sin(Math.PI*t/.14)),'pf',t=>700+500*Math.sin(t*20),1.6),.06+i*.17,entre(.3,.55)); /* bater de asas */
  return ajusta(eco(o,.35,.6,1.6),.6)},
 arara:()=>{const o=buf(1.6);
  for(let k=0;k<3;k++){const q=k*.45+entre(0,.04),f=entre(1500,1900); /* grito áspero descendo, como o real */
   const grit=buf(.38);poe(grit,filtro(osc(.38,t=>f*(1-t/.38*.45)*(1+.06*Math.sin(t*70)),t=>env(t,.38,.015,.1),'serra'),'pf',t=>1900-t*900,2.5),0,1);
   poe(grit,filtro(ruido(.38,t=>env(t,.38,.01,.1)*(.4+.6*Math.abs(Math.sin(t*46)))),'pf',1600,1.2),0,.8);
   poe(o,grit,q,1)}
  return ajusta(eco(o,.4,.9,1.8),.65)},
 botoS:()=>{const o=buf(.9); /* bafo pelo espiráculo + chiado curto */
  poe(o,filtro(ruido(.22,t=>env(t,.22,.012,.08)),'pf',t=>1400-t*1500,2),0,1.2);
  poe(o,osc(.3,t=>1250-t*1400,t=>env(t,.3,.02,.12)*.12),.05);
  poe(o,agua(.5,.45),.12);return ajusta(eco(o,.25,.4),.55)},
 capivara:()=>{const o=buf(1); /* grunhido curto de capivara assustada */
  for(const q of[.02,.3]){poe(o,voz(.2,t=>210-t*60,U,{rouco:.35,sopro:.3,at:.02}),q,.8);
   poe(o,filtro(ruido(.12,t=>env(t,.12,.01,.05)),'pb',500),q,.35)}return ajusta(eco(o,.3,.6,1.6),.5)},
 ariranhaS:()=>{const o=buf(1.1); /* assovios e tagarelice de ariranha */
  for(let i=0;i<5;i++){const f=entre(2400,3600),q=i*.16+entre(0,.03);
   poe(o,osc(.09,t=>f*(1-t/.09*.3),t=>env(t,.09,.01,.03)*.5),q);
   poe(o,osc(.07,t=>f*1.3,t=>env(t,.07,.008,.02)*.3),q+.05)}
  for(let i=0;i<7;i++)poe(o,filtro(ruido(.015,t=>Math.exp(-t*260)),'pf',2600),entre(.1,1),entre(.15,.4));
  return ajusta(eco(o,.35,.7,1.6),.5)},
 /* madeira velha gemendo: os destroços */
 rangido:()=>{const o=buf(1.8);for(const[q,f,d]of[[0,170,.7],[.55,118,.9]])poe(o,filtro(osc(d,t=>f*(1+.35*Math.sin(t*5))+(acaso()-.5)*40,t=>env(t,d,.12,.3)*(.6+.4*Math.sin(t*52)),'serra'),'pf',f*5,5),q,1.4);for(let i=0;i<7;i++)poe(o,madeira(entre(180,420),.12),entre(0,1.5),.35);return ajusta(eco(o,.3,.6),.75)},
 /* apitos: várias cornetas levemente desafinadas, com sopro de vapor */
 apito:(tipo='barco')=>{const[fs,d]={lancha:[[466,587,698],.75],barco:[[233,294,349],1.35],navio:[[98,123,147],2.1]}[tipo],o=buf(d);
  for(const f of fs)for(const det of[.994,1,1.007])poe(o,osc(d,t=>f*det*(1-.02*Math.exp(-t*18)),t=>env(t,d,.07,.3),'serra',det*7),0,.2);
  const s=filtro(o,'pb',tipo==='navio'?700:tipo==='barco'?1500:3000,.9);poe(s,filtro(ruido(d,t=>env(t,d,.04,.3)),'pf',fs[2]*4,1.5),0,.25);return ajusta(eco(s,.35,1.1,1.6),.85)},
 trovao:()=>{const d=3.6,o=buf(d);for(let i=0;i<14;i++)poe(o,filtro(ruido(.09,t=>Math.exp(-t*45)),'pa',900),entre(0,.35),entre(.3,1)*(i<4?1.4:.6));
  poe(o,filtro(ruido(d,t=>Math.min(1,t/.08)*Math.exp(-t*1.1)*(.6+.4*Math.sin(t*13+Math.sin(t*5)*3))),'pb',t=>700*Math.exp(-t*.8)+70),.1,6);poe(o,osc(2,t=>48-t*8,t=>env(t,2,.1,1.6)),.15,.8);return ajusta(eco(o,.3,1,2),1)},
 fogo:()=>{const o=buf(1.7);poe(o,osc(.45,t=>500+t*2600+60*Math.sin(t*90),t=>env(t,.45,.1,.1)*.18));poe(o,baque(75,.5),.46,1);
  for(let i=0;i<60;i++){const q=.52+Math.pow(acaso(),1.6)*1;poe(o,filtro(ruido(.012,t=>Math.exp(-t*400)),'pa',2500),q,entre(.15,.7)*(1.6-q))}return ajusta(eco(o,.3,.7,1.8),.75)},
 /* rio, chuva e motores (repetem sem parar) */
 rio:()=>{const d=9,o=buf(d);poe(o,filtro(ruido(d,t=>.5+.25*Math.sin(TAU*t/3.1)+.15*Math.sin(TAU*t/1.7)),'pb',420),0,.8);
  for(let i=0;i<34;i++){const q=entre(0,d-.6);poe(o,filtro(ruido(.45,t=>Math.pow(Math.sin(Math.PI*t/.45),3)),'pf',entre(500,1300),2),q,entre(.15,.5));for(let j=0;j<3;j++)poe(o,bolha(entre(300,900),.05),q+entre(.1,.4),entre(.03,.12))}return ajusta(laco(o),.7)},
 chuva:()=>{const d=5,o=buf(d);poe(o,filtro(ruido(d,1),'pa',1400),0,.35);poe(o,filtro(ruido(d,1),'pf',3200,.6),0,.5);
  for(let i=0;i<900;i++)poe(o,osc(.012,entre(1200,4800),t=>Math.exp(-t*420)),entre(0,d-.05),entre(.05,.5));return ajusta(laco(o),.8)},
 /* camas de fundo que repetem sem parar, uma para cada tema */
 floresta:()=>{const d=12,o=buf(d);
  poe(o,filtro(ruido(d,t=>.55+.3*Math.sin(TAU*t/4.7)+.18*Math.sin(TAU*t/1.9)),'pb',900,1.2),0,.5); /* folhas ao vento */
  poe(o,filtro(ruido(d,t=>.3+.2*Math.sin(TAU*t/3.3+2)),'pf',2600,.8),0,.16);
  for(const f of[4200,4700,5300])poe(o,osc(d,f,t=>(.05+.04*Math.sin(TAU*t*.7+f))*(.4+.6*Math.max(0,Math.sin(TAU*t/5.1+f)))),0,.2); /* cigarras */
  const pio=(f0,f1,q,dur,v)=>poe(o,osc(dur,t=>f0+(f1-f0)*t/dur,t=>env(t,dur,.012,dur*.4)*v),q);
  pio(2400,3100,.8,.14,.3);pio(3200,2400,1.05,.1,.22);pio(2700,3400,3.4,.12,.26);pio(3900,3000,7.8,.16,.2);pio(2100,2600,9.6,.12,.24);
  for(const q of[2.2,5.6,10.4])poe(o,filtro(osc(.16,entre(95,135),t=>env(t,.16,.02)*(.5+.5*Math.sin(TAU*30*t))),'pb',500),q,.5); /* sapos */
  for(let i=0;i<22;i++)poe(o,bolha(entre(400,1100),.05),entre(.3,d-.4),entre(.05,.16));
  return ajusta(laco(o,.7),.55)},
 terror:()=>{const d=12,o=buf(d);
  poe(o,filtro(osc(d,55,t=>.16+.07*Math.sin(TAU*t/7),'serra'),'pb',210),0,1); /* drone dissonante */
  poe(o,filtro(osc(d,58.3,t=>.1+.05*Math.sin(TAU*t/9+2),'serra'),'pb',260),0,.8);
  poe(o,osc(d,110,t=>.05+.03*Math.sin(TAU*t/11)),0,.5);
  poe(o,filtro(ruido(d,t=>.45+.35*Math.sin(TAU*t/5.3)+.2*Math.sin(TAU*t/2.1)),'pf',t=>430+300*Math.sin(TAU*t/6.1),4),0,1.1); /* vento que uiva */
  for(let i=0;i<9;i++){const q=i*1.32;poe(o,tambor(46,.4,.2),q,.5);poe(o,tambor(42,.35,.2),q+.23,.35)} /* coração distante */
  for(const[q,f]of[[1.2,96],[4.8,74],[8.6,112]])poe(o,voz(2.4,t=>f*(1-.18*t/2.4+.03*Math.sin(t*3)),t=>mescla(O,A,Math.sin(t*1.8)),{rouco:.22,sopro:.5,vib:2.6,at:.7,sol:1}),q,.34); /* gemidos */
  for(let i=0;i<10;i++)poe(o,madeira(entre(700,1500),.05),entre(.5,d-.5),entre(.1,.3));
  return ajusta(laco(o,.8),.6)},
 fundo_halloween:()=>{const d=12,o=buf(d); /* terror leve: vento, caixinha esparsa e coruja */
  poe(o,filtro(ruido(d,t=>.4+.25*Math.sin(TAU*t/6.7)),'pf',t=>520+180*Math.sin(TAU*t/4.3),3),0,.65);
  poe(o,filtro(ruido(d,.5),'pb',380),0,.18);
  [69,72,76,79,76,72,68,71,74,79,76,73].forEach((m,i)=>{if(i%2||acaso()<.7)poe(o,sino(440*Math.pow(2,(m-69)/12),1.4,.5),i*.92+entre(-.04,.05),.16)});
  poe(o,osc(.5,t=>365-25*t/.5,t=>env(t,.5,.08,.25)*.14),3.1);poe(o,osc(.28,t=>375,t=>env(t,.28,.06,.1)*.1),3.75);
  for(const f of[4400,4900])poe(o,osc(d,f,t=>.035*(Math.sin(TAU*13*t)>0.6?1:.15)*(.5+.5*Math.sin(TAU*t/4+f))),0,.5);
  return ajusta(laco(o,.7),.5)},
 fundo_macacos:()=>{const d=12,o=buf(d+1); /* a floresta do reino, com guaribas ao longe */
  poe(o,SONS.floresta(),0,.85);
  for(const[q,k]of[[1,1],[5.5,.9],[9.5,1.1]])poe(o,voz(1.8,t=>(92+20*Math.sin(t*2.6))*k,t=>mescla(U,O,Math.sin(t*3)),{rouco:.2,sopro:.5,at:.35}),q,.4);
  for(let i=0;i<4;i++)poe(o,voz(.15,t=>320+i*30+t*650,U,{sopro:.3,at:.02}),3.2+i*.2,.35);
  for(let i=0;i<4;i++)poe(o,voz(.15,t=>320+i*30+t*650,U,{sopro:.3,at:.02}),7.8+i*.2,.3);
  return ajusta(laco(o,.7),.55)},
 /* o "popopô" do motor regional: cada explosão é um estalo grave */
 motor:(tipo='barco')=>{const d=3,o=buf(d);
  if(tipo==='lancha'){ /* motor de popa dois-tempos: chiado alto, falhando de vez em quando */
   poe(o,filtro(osc(d,t=>118+22*Math.sin(TAU*t/2.7),t=>.5+.5*Math.pow(Math.max(0,Math.sin(TAU*31*t)),1.5),'serra'),'pf',t=>700+500*Math.sin(TAU*t/1.9),2),0,.9);
   poe(o,filtro(ruido(d,t=>(.55+.45*Math.sin(TAU*31*t+1))*(acaso()<.001?.15:1)),'pf',3400,1),0,.35);
   poe(o,filtro(osc(d,59,1,'serra'),'pb',240),0,.5);
   for(let i=0;i<96;i++){const q=i/32+entre(-.002,.002);if(acaso()<.06)continue;poe(o,filtro(ruido(.03,t=>Math.exp(-t*120)),'pf',2200,1.5),q,.5)}
  }else if(tipo==='barco'){ /* diesel do barco regional: batida grave e redonda, com corpo de madeira */
   const hz=10.5;
   for(let i=0;i<Math.round(d*hz);i++){const q=i/hz+entre(-.002,.002),forte=i%2?.8:1;
    poe(o,osc(.16,t=>92*(1+.55*Math.exp(-t*46)),t=>Math.exp(-t*26)),q,forte);
    poe(o,filtro(ruido(.05,t=>Math.exp(-t*75)),'pb',620),q,.85*forte);
    if(i%3===0)poe(o,madeira(entre(150,190),.12),q,.16)}
   poe(o,filtro(osc(d,47,1,'serra'),'pb',180),0,.3);
   poe(o,filtro(ruido(d,t=>.5+.3*Math.sin(TAU*hz*t)),'pb',210),0,.4);
  }else{ /* navio: dieselzão lento, vibração no casco e cavitação da hélice */
   const hz=6;
   for(let i=0;i<Math.round(d*hz);i++){const q=i/hz,forte=i%2?.85:1;
    poe(o,osc(.22,t=>58*(1+.4*Math.exp(-t*30)),t=>Math.exp(-t*16)),q,forte);
    poe(o,filtro(ruido(.09,t=>Math.exp(-t*38)),'pb',240),q,.7*forte)}
   poe(o,filtro(osc(d,t=>47+1.5*Math.sin(TAU*t/3),1,'serra'),'pb',150),0,.5);
   poe(o,filtro(osc(d,94,t=>.4+.3*Math.sin(TAU*t/1.3),'serra'),'pb',300),0,.25);
   poe(o,filtro(ruido(d,t=>.5+.5*Math.sin(TAU*hz*t+1.2)),'pf',t=>380+90*Math.sin(TAU*t/2.2),1.2),0,.3);
   poe(o,sino(196,1.2,.3),entre(.4,2.2),.06);
  }
  return ajusta(laco(o,.3),.82)},
 /* chegada ao porto: gente de verdade — vozes cruzadas, palmas e assobios */
 porto:()=>{const d=7,o=buf(d);
  /* o murmúrio de muita gente é feito de vozes somadas, não de um ruído só */
  for(let i=0;i<44;i++){const q=entre(0,d-1.4),f=entre(170,420),dur=entre(.5,1.5);
   poe(o,voz(dur,t=>f*(1+entre(-.05,.05)+t*.05),acaso()<.55?A:acaso()<.5?O:E,
    {sopro:.32,vib:entre(3.5,6.5),prof:.05,at:.14,sol:dur*.55,rouco:.03}),q,entre(.07,.18))}
  /* palmas: rajadas curtas de ruído agudo, mais juntas perto do meio */
  for(let i=0;i<130;i++){const u=.18+Math.pow(acaso(),.75)*.72;
   poe(o,filtro(ruido(.02,t=>Math.exp(-t*250)),'pf',entre(1500,3200),1),u*d,entre(.12,.34))}
  /* assobios e gritos avulsos por cima */
  for(let i=0;i<4;i++){const q=entre(.6,d-1.6),f=entre(900,1450);
   poe(o,osc(.3,t=>f*(1+.2*Math.sin(TAU*t*2.4)),t=>env(t,.3,.03,.18)),q,.1)}
  for(let i=0;i<8;i++){const q=entre(.3,d-1),f=entre(240,520);
   poe(o,voz(.45,t=>f*1.26,acaso()<.5?A:O,{vib:6.5,prof:.05,at:.04}),q,.14)}
  return ajusta(eco(o,.34,1.1),.8)},
 /* fim de viagem */
 torcida:()=>{const d=3.2,o=buf(d);poe(o,filtro(ruido(d,t=>env(t,d,.5,1.5)*(.8+.2*Math.sin(t*23))),'pf',1100,.6),0,1.6);
  for(let i=0;i<22;i++){const q=entre(0,1.6),f=entre(220,520);poe(o,voz(entre(.4,1),t=>f*(1+t*.25),acaso()<.5?E:A,{vib:entre(4,7),prof:.04,at:.1}),q,.13)}
  for(let i=0;i<50;i++)poe(o,filtro(ruido(.015,t=>Math.exp(-t*300)),'pf',1800,1),entre(.2,2.6),entre(.4,1));return ajusta(eco(o,.3,.6),.7)},
 derrota:(tema)=>{const o=buf(2.4),metal=(f,d,q)=>{const s=buf(d);for(const k of[.996,1.004])poe(s,osc(d,t=>f*k*(1+.012*Math.sin(t*30)),t=>env(t,d,.05,d*.4),'serra'),0,.4);poe(o,filtro(s,'pb',t=>1600-t*700),q)};
  if(tema==='halloween'||tema==='natal'){[440,415,392,311].forEach((f,i)=>poe(o,sino(f,1.1),i*.32,.7))}else{const k=tema==='zumbi'?.6:1;metal(311*k,.34,.1);metal(294*k,.34,.46);metal(277*k,.34,.82);metal(233*k,1.1,1.18)}
  if(tema==='macacos')[0,.35,.7,1.18].forEach(q=>poe(o,tambor(65,.6),q,.8));return ajusta(eco(o,.3,.8),.85)},
 /* ---------- ambiente: a mata e cada tema ---------- */
 bemtevi:()=>{const o=buf(1.3),pio=(f0,f1,d,q)=>{poe(o,osc(d,t=>f0+(f1-f0)*t/d,t=>env(t,d,.015,d*.35)),q);poe(o,osc(d,t=>(f0+(f1-f0)*t/d)*2,t=>env(t,d,.015)*.18),q)};pio(2100,2500,.16,0);pio(2700,2300,.1,.24);pio(3200,2000,.38,.4);return ajusta(eco(o,.45,.9,2),.45)},
 passaros:()=>{const o=buf(1.8);for(let i=0;i<9;i++){const f=entre(2200,4400),d=entre(.05,.14);poe(o,osc(d,t=>f+900*Math.sin(t*70),t=>env(t,d,.01)),i*.16+entre(0,.07),entre(.3,.8))}return ajusta(eco(o,.45,.8,2),.35)},
 sapos:()=>{const o=buf(1.8);for(let i=0;i<7;i++)poe(o,filtro(osc(.15,entre(105,150),t=>env(t,.15,.02)*(Math.sin(TAU*38*t)>0?1:.1),'quad'),'pf',entre(600,900),4),i*.22+(i%3)*.04,1);return ajusta(eco(o,.3,.5),.45)},
 guariba:()=>{const o=buf(2.8);for(const[q,k]of[[0,1],[.25,.84],[.9,1.12]])poe(o,voz(1.6,t=>(88+22*Math.sin(t*2.6))*k,t=>mescla(U,O,Math.sin(t*3)),{rouco:.2,sopro:.5,at:.35}),q,.7);return ajusta(eco(o,.5,1.2,2.4),.4)},
 zumbido:()=>{const d=2,o=buf(d),f=entre(78,110);poe(o,voz(d,t=>f*(1-t*.14),t=>mescla(O,A,Math.sin(t*2.4)),{rouco:.18,sopro:.45,vib:3,at:.35}));poe(o,voz(1.2,t=>f*1.5-t*30,U,{rouco:.25,sopro:.6,at:.3}),.6,.5);return ajusta(eco(o,.35,.8),.75)},
 corvo:()=>{const o=buf(1.3);[0,.34,.7].forEach(q=>poe(o,voz(.24,t=>520-t*600,[900,1500,2600],{rouco:.5,sopro:.7,at:.01}),q));return ajusta(eco(o,.45,.9,2),.5)},
 vento:()=>{const d=3.5,o=buf(d);poe(o,filtro(ruido(d,t=>env(t,d,1.2,1.5)),'pf',t=>420+260*Math.sin(t*1.7),5),0,3);return ajusta(o,.5)},
 coruja:()=>{const o=buf(1.6),uh=(d,q,v)=>poe(o,osc(d,t=>370-30*t/d,t=>env(t,d,.06,d*.4)),q,v);uh(.22,0,.8);uh(.14,.36,.6);uh(.6,.56,1);return ajusta(eco(o,.45,.9,2),.6)},
 lobo:()=>{const d=3,o=buf(d),f=t=>t<.7?250+t*430:550-(t-.7)*90;poe(o,voz(d,f,t=>mescla(U,O,t),{vib:5.5,prof:.025,at:.35,sol:1.1,sopro:.08}));poe(o,osc(d,f,t=>env(t,d,.4,1.2)*.35));return ajusta(eco(o,.55,1.6,2.4),.6)},
 bruxa:()=>{const o=buf(2);for(let i=0;i<9;i++)poe(o,voz(.13,t=>(620-i*28)*(1+.5*Math.sin(Math.PI*t/.13)),t=>mescla(I,E,i/9),{rouco:.12,sopro:.35,at:.012,sol:.05}),i*(.15-i*.003),1-i*.05);return ajusta(eco(o,.4,1,1.8),.6)},
 fantasma:()=>{const d=2.6,o=buf(d);for(const k of[1,1.007,1.5])poe(o,osc(d,t=>(330+120*Math.sin(t*2.2))*k*(1+.02*Math.sin(t*33)),t=>env(t,d,.8,1.2)*(k>1.2?.25:.6)));return ajusta(eco(o,.6,1.5,2.2),.45)},
 macaco:()=>{const o=buf(1.9);for(let i=0;i<4;i++)poe(o,voz(.17,t=>300+i*25+t*700,U,{sopro:.3,at:.02}),i*.24,.7);for(let i=0;i<4;i++)poe(o,voz(.2,t=>620+i*40+260*Math.sin(Math.PI*t/.2),A,{rouco:.15,at:.01}),.98+i*.2,.9);return ajusta(eco(o,.35,.9,1.8),.65)},
 cavalos:()=>{const o=buf(2.6);for(let i=0;i<9;i++)for(const[k,dq]of[[0,0],[1,.09],[2,.16]]){const q=i*.27+dq;poe(o,casco(.4+.6*Math.sin(Math.PI*(i+.5)/9)),q,k===2?1:.7)}
  poe(o,voz(1.1,t=>880-t*420+110*Math.sin(t*42),t=>mescla(I,A,t),{rouco:.12,sopro:.3,at:.04}),.8,.35);return ajusta(eco(o,.3,.7,1.6),.7)},
 guerra:()=>{const o=buf(2.4);[0,.3,.6,.75,.9,1.2,1.5,1.65,1.8].forEach((q,i)=>poe(o,tambor(i%3===0?58:84,.5,.7),q,i%3===0?1:.7));return ajusta(eco(o,.35,.9,1.8),.6)}
};
/* ---------- chegadas dramáticas ---------- */
Object.assign(SONS,{
 sinalizador:()=>{const d=1.8,o=buf(d);poe(o,filtro(ruido(d,t=>env(t,d,.03,1.3)),'pf',t=>1500+t*1700,1.4),0,1.7);poe(o,baque(150,.3),0,.8);return ajusta(eco(o,.3,.6),.65)},
 /* refúgio sitiado: sirene, coração disparado e a horda */
 cerco:()=>{const d=9,o=buf(d),f=t=>330+270*(.5-.5*Math.cos(t*2.1));poe(o,filtro(osc(d,f,t=>env(t,d,1,3),'serra'),'pb',1500),0,.28);
  for(let i=0;i<10;i++){const q=.3+i*.82;poe(o,tambor(52,.45),q,1);poe(o,tambor(46,.45),q+.24,.7)}
  for(const[q,k]of[[1.4,95],[3.1,78],[4.4,120],[6,88],[7.2,70]])poe(o,voz(1.7,t=>k*(1-t*.12),t=>mescla(O,A,Math.sin(t*2.6)),{rouco:.2,sopro:.5,vib:3,at:.4}),q,.4);
  poe(o,filtro(osc(d,55,t=>env(t,d,2,3),'serra'),'pb',220),0,.5);return ajusta(eco(o,.35,1.2,2),.85)},
 /* cerco da guarda: tambores de guerra que apertam, trompas e gritos */
 captura:()=>{const o=buf(9);let q=.1,p=.52,i=0;while(q<7){poe(o,tambor(i%4===0?52:i%4===2?70:88,.55,.6),q,i%4===0?1:.65);q+=p;p=Math.max(.17,p*.95);i++}
  const trompa=(f,d,q)=>{const s=buf(d);for(const k of[.995,1.005])poe(s,osc(d,t=>f*k*(1+.008*Math.sin(t*28)),t=>env(t,d,.12,d*.4),'serra'),0,.45);poe(o,filtro(s,'pb',t=>500+900*Math.min(1,t*3)),q,.8)};
  trompa(98,1.6,.4);trompa(98,.6,2.4);trompa(92.5,2,3.2);trompa(73.4,2.6,6.2);
  for(const q of[2.1,5.4,5.7])poe(o,voz(.3,t=>520+260*Math.sin(Math.PI*t/.3),A,{rouco:.18,at:.01}),q,.45);
  poe(o,tambor(46,1.4,.5),7.3,1.2);return ajusta(eco(o,.35,1.4,2.2),.9)}});
/* ---------- Natal ---------- */
{const guizo=(d=.12)=>{const o=buf(d);for(const f of[3150,4230,5380,6600])poe(o,osc(d,f*entre(.97,1.03),t=>Math.exp(-t*34)*Math.min(1,t/.002)),entre(0,.006),.3);poe(o,filtro(ruido(d,t=>Math.exp(-t*60)),'pa',5000),0,.25);return o};
 const nota=m=>440*Math.pow(2,(m-69)/12);
 /* melodias de domínio público: [nota, tempos] */
 const toca_=(o,mel,seg,ini,v,oitava=0)=>{let q=ini;for(const[m,d]of mel){if(m)poe(o,sino(nota(m+oitava),Math.max(.45,d*seg*1.6)),q,v);q+=d*seg}return q};
 /* "Jingle Bells" (J. Pierpont, 1857) */
 const JB=[[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[79,1],[79,1],[77,1],[74,1],[72,4]];
 /* "Noite Feliz" (F. Gruber, 1818) */
 const NF=[[67,1.5],[69,.5],[67,1],[64,3],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3]];
 Object.assign(SONS,{
  guizos:()=>{const o=buf(1.6);for(let i=0;i<9;i++)poe(o,guizo(),i*.15,i%2?.6:1);return ajusta(eco(o,.3,.6),.6)},
  p_natal:()=>{const o=buf(.8);for(let i=0;i<3;i++)poe(o,guizo(),i*.05,.7);[84,88,91].forEach((m,i)=>poe(o,sino(nota(m),.55),i*.07,.6));return ajusta(eco(o,.25,.5),.75)},
  b_natal:()=>{const o=buf(1.3);poe(o,baque(85,.55),0,1.2);poe(o,agua(.8),0,.45);for(let i=0;i<7;i++)poe(o,guizo(.16),.02+i*.06,1-i*.1);for(let i=0;i<8;i++)poe(o,sino(entre(1200,3200),.2),entre(.02,.4),.18);return ajusta(eco(o,.25,.6),.95)},
  hoho:()=>{const o=buf(1.8);[0,.42,.84].forEach((q,i)=>poe(o,voz(.34,t=>(150-i*14)*(1.12-t*.6),O,{sopro:.25,at:.02,vib:4}),q,1));for(let i=0;i<6;i++)poe(o,guizo(),.1+i*.22,.18);return ajusta(eco(o,.3,.7),.75)},
  natal_chegada:()=>{const s=.2,o=buf(10.5);toca_(o,JB,s,.2,.55);toca_(o,JB,s,.2,.2,-12);for(let i=0;i<48;i++)poe(o,guizo(),.2+i*s,i%2?.2:.45);for(let i=0;i<24;i++)poe(o,tambor(i%4?92:58,.4,.3),.2+i*s*2,i%4?.22:.5);return ajusta(eco(o,.25,1,1.6),.8)},
  noitefeliz:()=>{const s=.55,o=buf(14.5);toca_(o,NF,s,.2,.5);toca_(o,NF,s,.2,.22,-12);return ajusta(eco(o,.45,2,2.4),.65)},
  natal_fundo:()=>{const s=.24,o=buf(10);toca_(o,JB,s,.15,.34);toca_(o,JB,s,.15,.12,-12);
   for(let i=0;i<40;i++)poe(o,guizo(),.15+i*s*.8,i%2?.06:.14);
   poe(o,filtro(ruido(10,t=>.22+.1*Math.sin(TAU*t/5)),'pb',500),0,.3);
   return ajusta(laco(o,.6),.5)}});}
/* =====================================================================
   AMAZÔNIA 1.0 — carimbó pau-e-corda + fauna real da várzea (v1.1)
   Tudo modelado aqui, sem gravação de terceiros: instrumentos do carimbó
   (curimbó, maracá, milheiro, reco-reco, banjo, flauta) e bichos da
   Amazônia (araponga, cricrió, uirapuru, arara, guariba, sapos, grilos,
   boto-vermelho e tucuxi).
   ===================================================================== */

/* ---------- instrumentos do carimbó ---------- */
/* curimbó: tronco escavado coberto de couro. O maior faz a marcação (grave),
   os dois menores fazem repique e virada (síncopes). A pele é batida com a mão. */
function curimbo(f=52,d=.6,forca=1,aberto=true){
 const o=buf(d);
 /* pele esticada: tom cai rápido depois do soco */
 poe(o,osc(d,t=>f*(1+(aberto?.55:.3)*Math.exp(-t*38)),t=>Math.exp(-t*(aberto?7.5:15)/d)*Math.min(1,t/.0018)),0,forca);
 poe(o,osc(d,t=>f*1.585,t=>forca*.22*Math.exp(-t*17/d)),0,1);
 /* tronco oco: modos inarmônicos da madeira */
 for(const[r,a,k]of[[2.36,.2,8],[3.83,.13,12],[6.09,.075,17]])poe(o,osc(d,f*r,t=>a*forca*Math.exp(-t*k/d)),0,1);
 /* mão encontrando o couro */
 poe(o,filtro(ruido(.045,t=>Math.exp(-t*80)),'pb',forca> .8?1500:1000),0,.45*forca);
 return o}
const maraca=()=>{const o=buf(.16);
 /* cabaça com sementes: ruído granulado em duas faixas */
 poe(o,filtro(ruido(.16,t=>Math.exp(-t*11)*(.6+.4*Math.sin(TAU*46*t))),'pa',4200,1.1),0,1.5);
 poe(o,filtro(ruido(.1,t=>Math.exp(-t*26)),'pa',7600,1.4),0,.8);
 for(let i=0;i<14;i++)poe(o,filtro(ruido(.008,t=>Math.exp(-t*400)),'pa',entre(3000,9000)),entre(0,.13),entre(.1,.4));
 return ajusta(o,.55)};
const milheiro=()=>{const o=buf(.13);
 /* lata de milho (xeque-xeque): chocalho metálico agudo */
 for(const f of[5200,6900,8300,10500])poe(o,osc(.13,f*entre(.98,1.02),t=>Math.exp(-t*52)*Math.min(1,t/.0012)),entre(0,.004),.22);
 poe(o,filtro(ruido(.07,t=>Math.exp(-t*46)),'pa',6800,1.2),0,.7);
 return ajusta(o,.42)};
const reco=(raspa=.34)=>{const o=buf(raspa);
 /* reco-reco de bambu: vareta raspando os talhos */
 poe(o,filtro(ruido(raspa,t=>(.5+.5*Math.sin(TAU*34*t))*Math.min(1,t/.02)*Math.min(1,(raspa-t)/.06)),'pa',entre(1800,3200),1.6),0,1.7);
 for(let i=0;i<Math.round(raspa*26);i++)poe(o,filtro(ruido(.01,t=>Math.exp(-t*260)),'pa',entre(2200,4500)),i*.038+entre(0,.012),entre(.15,.5));
 return ajusta(o,.5)};
/* banjo: corda pinçada (Karplus-Strong), o coração harmônico do carimbó */
function banjo(f,d=1.1,v=1){const N=Math.max(2,Math.round(SR/f)),linha=new Float32Array(N);
 for(let i=0;i<N;i++)linha[i]=acaso()*2-1;
 const o=buf(d);let idx=0;
 for(let i=0;i<o.length;i++){const a=linha[idx],b=linha[(idx+1)%N];o[i]=a*v;linha[idx]=(a+b)*.5*.9965;idx=(idx+1)%N}
 poe(o,filtro(ruido(.012,t=>Math.exp(-t*320)),'pa',f*6),0,.25); /* palheta */
 return o}
/* flauta de bambu: sopro + corpo, com vibrato leve */
function flauta(f,d=.42,v=1,vib=5){const o=buf(d);
 poe(o,osc(d,t=>f*(1+.006*Math.sin(TAU*vib*t)+.004*Math.sin(TAU*vib*2.3*t)),t=>Math.min(1,t/.045)*Math.min(1,(d-t)/.11)),0,v);
 poe(o,osc(d,f*2,t=>Math.min(1,t/.03)*Math.min(1,(d-t)/.1)*.16),0,v);
 poe(o,filtro(ruido(d,t=>Math.min(1,t/.05)*Math.min(1,(d-t)/.14)),'pf',f*2.6,.8),0,v*.16);
 return o}

/* ---------- fauna da várzea ---------- */
/* araponga-da-amazônia: o "martelo" da mata, som metálico altíssimo e curto */
const araponga=()=>{const d=1.5,o=buf(d);
 for(const q of[0,.55]){ /* duas batidas, a segunda mais fraca */
  const v=q?0.62:1;
  for(const[r,a]of[[1,1],[2.02,.5],[3.11,.28],[4.4,.12]])poe(o,osc(.42,t=>2620*r*(1-.05*t/.42),t=>a*v*Math.exp(-t*9)*Math.min(1,t/.0015)),q,1);
  poe(o,filtro(ruido(.03,t=>Math.exp(-t*160)),'pa',4200),q,.7*v)}
 return ajusta(eco(o,.5,1.4,2.6),.75)};
/* cricrió: assobio forte e repetido, marca de mata bem preservada */
const cricrio=()=>{const d=1.9,o=buf(d);
 for(let i=0;i<5;i++){const q=i*.33,f=entre(2550,2850);
  poe(o,osc(.19,t=>f*(1.06-.12*t/.19),t=>Math.min(1,t/.02)*Math.min(1,(.19-t)/.05)),q,1-i*.08);
  poe(o,osc(.19,t=>(f*.5),t=>Math.min(1,t/.02)*Math.min(1,(.19-t)/.05)*.12),q,1-i*.08)}
 return ajusta(eco(o,.45,1.1,2.2),.6)};
/* uirapuru: frase doce, parecida com flauta doce */
const uirapuru=()=>{const d=3.4,o=buf(d),frase=[[0,2380,.2],[.26,2700,.16],[.46,3050,.3],[.82,2700,.14],[1,2400,.22],[1.28,2150,.3],[1.7,2400,.18],[1.94,2700,.16],[2.14,3050,.34],[2.6,2700,.16],[2.8,2400,.28]];
 for(const[q,f,dur]of frase){
  poe(o,osc(dur,t=>f*(1+.02*Math.sin(TAU*6*t)),t=>Math.min(1,t/.025)*Math.min(1,(dur-t)/.07)),q,1);
  poe(o,osc(dur,f*2,t=>(t<.06?1:0)*.06),q,1)}
 return ajusta(eco(o,.55,1.8,2.8),.42)};
/* jacaré: estalo grave de aviso, corpo grande batendo na água */
const jacare=()=>{const o=buf(1.1);
 poe(o,osc(.5,t=>62*(1+.4*Math.exp(-t*20)),t=>Math.exp(-t*5)),0,1);
 poe(o,filtro(ruido(.3,t=>Math.exp(-t*9)),'pb',380),0,.9);
 poe(o,agua(.7,.5),.42,.7);
 return ajusta(eco(o,.3,.8,1.6),.55)};
/* boto-vermelho: cliques de ecolocalização + assobio curto */
const botoVermelho=()=>{const d=1.4,o=buf(d);
 for(let i=0;i<26;i++){const q=.05+i*.032;
  poe(o,filtro(ruido(.006,t=>Math.exp(-t*700)),'pf',entre(2400,5200),1.6),q,entre(.25,.7))}
 poe(o,osc(.42,t=>1150+620*Math.sin(TAU*.9*t),t=>Math.min(1,t/.05)*Math.min(1,(.42-t)/.12)*.5),.62,.7);
 poe(o,agua(.5,.35),.05,.35);
 return ajusta(eco(o,.4,.9,1.8),.5)};
/* tucuxi: só assobio de conversa, sem clique */
const tucuxi=()=>{const d=1.2,o=buf(d);
 poe(o,osc(.3,t=>2100+900*Math.sin(TAU*2.2*t),t=>Math.min(1,t/.03)*Math.min(1,(.3-t)/.08)),.02,1);
 poe(o,osc(.26,t=>3000-700*Math.sin(TAU*1.6*t),t=>Math.min(1,t/.03)*Math.min(1,(.26-t)/.07)),.42,.7);
 poe(o,osc(.34,t=>1700+1500*Math.sin(TAU*1.1*t),t=>Math.min(1,t/.04)*Math.min(1,(.34-t)/.1)),.78,.5);
 return ajusta(eco(o,.45,1,2),.45)};
/* grilos e cigarras: o chiado que não para na beira do rio */
const grilos=()=>{const d=3.2,o=buf(d);
 for(let k=0;k<7;k++){const f=entre(4200,5600),rit=entre(22,31),q0=entre(0,.5);
  poe(o,osc(d,()=>f,t=>(Math.sin(TAU*rit*t)>0?1:.05)*(.55+.45*Math.sin(TAU*rit*.5*t))*Math.min(1,t/.3)*Math.min(1,(d-t)/.4)*.09,'quad'),q0,.6)}
 for(let i=0;i<40;i++)poe(o,filtro(ruido(.02,t=>Math.exp(-t*120)),'pa',entre(5000,9000)),entre(0,d-.1),entre(.05,.18));
 return ajusta(laco(o,.5),.4)};
const cigarras=()=>{const d=4,o=buf(d);
 for(const f of[4300,4750,5300,6100])poe(o,osc(d,f,t=>(.05+.035*Math.sin(TAU*t*.63+f*.01))*(.45+.55*Math.max(0,Math.sin(TAU*t/2.4+f*.002)))),0,.5);
 poe(o,filtro(ruido(d,t=>.16+.08*Math.sin(TAU*t/1.7)),'pa',3800,1.2),0,.5);
 for(let i=0;i<18;i++)poe(o,filtro(ruido(.03,t=>Math.exp(-t*90)),'pa',entre(4000,7000)),entre(0,d-.1),entre(.06,.2));
 return ajusta(laco(o,.6),.34)};
/* água lambendo a margem e igarapé */
const igarape=()=>{const d=2.6,o=buf(d);
 poe(o,filtro(ruido(d,t=>(.45+.3*Math.sin(TAU*t/1.9)+.15*Math.sin(TAU*t/.7))),'pb',620),0,.55);
 for(let i=0;i<9;i++)poe(o,agua(entre(.2,.5),entre(.2,.5)),entre(0,d-.6),.6);
 return ajusta(laco(o,.5),.42)};
const cachoeira=()=>{const d=3.4,o=buf(d);
 poe(o,filtro(ruido(d,1),'pa',2600,.7),0,1.1);
 poe(o,filtro(ruido(d,t=>.7+.3*Math.sin(TAU*t/2.3)),'pb',700),0,.9);
 for(let i=0;i<60;i++)poe(o,bolha(entre(200,900),.05),entre(0,d-.1),entre(.04,.14));
 return ajusta(laco(o,.6),.5)};

Object.assign(SONS,{
 /* instrumentos */
 curimbo_mar:()=>ajusta(eco(curimbo(48,.62,1,true),.2,.7),.95),
 curimbo_rep:()=>ajusta(curimbo(78,.36,.85,true),.8),
 curimbo_vir:()=>ajusta(curimbo(96,.28,.8,false),.7),
 maraca:()=>maraca(),
 milheiro:()=>milheiro(),
 reco_reco:()=>reco(.34),
 reco_curto:()=>reco(.16),
 banjo_do:()=>ajusta(banjo(196,1.4,1),.7),
 banjo_sol:()=>ajusta(banjo(392,1.1,1),.65),
 flauta_do:()=>ajusta(flauta(294,.4,1),.6),
 flauta_sol:()=>ajusta(flauta(392,.34,1),.6),
 /* fauna */
 araponga:()=>araponga(),
 cricrio:()=>cricrio(),
 uirapuru:()=>uirapuru(),
 jacare:()=>jacare(),
 botoVermelho:()=>botoVermelho(),
 tucuxi:()=>tucuxi(),
 grilos:()=>grilos(),
 cigarras:()=>cigarras(),
 igarape:()=>igarape(),
 cachoeira:()=>cachoeira()});

/* ---------- cama sonora do carimbó (menu e festa) ----------
   Compasso de 2 tempos a 104 BPM; a semicolcheia vale 0,1442 s.
   Curimbó grave na marcação, dois menores no repique, maracá e milheiro
   costurando, banjo nos acordes e a flauta levando a melodia. */
const S16=60/104/4;
const MEMO=new Map();
/* sintetiza uma peça uma única vez e reaproveita (a percussão repete muito) */
const vez=(k,f)=>{let v=MEMO.get(k);if(!v)MEMO.set(k,v=f());return v};
const CARIMBO_MEL=[[0,72,3],[3,76,2],[5,79,3],[8,76,3],[11,74,2],[13,72,3],[16,74,3],[19,77,2],[21,81,3],[24,79,3],[27,76,2],[29,74,3],
 [32,72,3],[35,76,2],[37,79,3],[40,81,3],[43,79,2],[45,76,3],[48,74,3],[51,72,2],[53,67,4],[56,72,3],[59,74,2],[61,76,3],
 [64,79,3],[67,81,2],[69,83,3],[72,81,3],[75,79,2],[77,76,3],[80,74,4],[84,72,4],[88,67,3],[91,72,5]];
const ACORDES=[[48,52,55],[45,48,52],[41,45,48],[43,47,50]]; /* C · Am · F · G */
function carimbo(nBars=12,festa=false){
 const d=nBars*8*S16,o=buf(d);
 const hz=m=>440*Math.pow(2,(m-69)/12);
 for(let b=0;b<nBars;b++){
  const t0=b*8*S16,comp=ACORDES[b%4];
  /* curimbó: marcação (grave) no 1, no contratempo e antes do 2 */
  poe(o,vez('c48a',()=>curimbo(48,.62,1,true)),t0,1);
  poe(o,vez('c48s',()=>curimbo(48,.5,1,false)),t0+3*S16,.55);
  poe(o,vez('c48a',()=>curimbo(48,.62,1,true)),t0+6*S16,.7);
  /* repique e virada dos dois tambores menores */
  poe(o,vez('c78',()=>curimbo(78,.32,1)),t0+2*S16,.7);
  poe(o,vez('c78',()=>curimbo(78,.32,1)),t0+5*S16,.55);
  poe(o,vez('c96',()=>curimbo(96,.26,1,false)),t0+4*S16,.6);
  poe(o,vez('c96',()=>curimbo(96,.26,1,false)),t0+7*S16,.5);
  if(festa&&b%4===3)poe(o,vez('c96',()=>curimbo(96,.26,1,false)),t0+7.5*S16,.8);
  /* maracá e milheiro */
  for(let i=0;i<8;i++){
   const q=t0+i*S16;
   poe(o,vez('mar',maraca),q,i%2?.5:.85);
   if(i%2)poe(o,vez('mil',milheiro),q,.55);
   if(festa&&i%4===3)poe(o,vez('mil',milheiro),q+.5*S16,.4)}
  /* reco-reco nos contratempos, alternando */
  if(b%2===0)poe(o,vez('reco3',()=>reco(.3)),t0+2*S16,.9);else poe(o,vez('reco1',()=>reco(.16)),t0+6*S16,.8);
  /* banjo em arpejo de colcheias */
  const arp=[0,1,2,1,0,2,1,2];
  for(let i=0;i<8;i++){const m=comp[arp[i]]+(i>3?12:0);poe(o,vez('b'+m,()=>banjo(hz(m),1.2,.9)),t0+i*S16,.55)}
  /* contrabaixo: raiz do acorde nos dois tempos */
  const baixo=vez('bx'+comp[0],()=>filtro(osc(.42,t=>hz(comp[0]-12)*(1+.06*Math.exp(-t*22)),t=>Math.exp(-t*5)*Math.min(1,t/.01)),'pb',420));
  for(const i of[0,4])poe(o,baixo,t0+i*S16,.85);
 }
 /* flauta: melodia (leva 1 com a segunda voz uma oitava abaixo) */
 for(const[q,m,dur]of CARIMBO_MEL){
  if(q>=nBars*8)break;
  poe(o,vez('f'+m+'_'+dur,()=>flauta(hz(m),dur*S16*.92,.85)),q*S16,1);
  poe(o,vez('fl'+m+'_'+dur,()=>flauta(hz(m-12),dur*S16*.9,.5)),q*S16,1)}
 if(festa){ /* final com virada de tambores */
  const q=(nBars-1)*8*S16;
  for(let i=0;i<4;i++){poe(o,vez('c96',()=>curimbo(96,.26,1,false)),q+6*S16+i*S16*.5,.9);poe(o,vez('c78',()=>curimbo(78,.32,1)),q+6.25*S16+i*S16*.5,.7)}
  poe(o,vez('c48f',()=>curimbo(48,.9,1,true)),q+7.5*S16,1.2);
  for(let i=0;i<10;i++)poe(o,vez('mil',milheiro),q+6*S16+i*.05*S16,.5)}
 return ajusta(eco(laco(o,.55),.16,.55,1),festa?.82:.7)}

/* ---------- paisagem sonora por hora do dia ---------- */
function paisagem(hora='manha',dur=13){
 const o=buf(dur);
 const fundo=(f,vol,q=0,len=dur)=>poe(o,filtro(osc(len,f,t=>vol*(.75+.25*Math.sin(TAU*t/7.3+f))),'pb',900),q,1);
 /* base: mata respirando + água batendo na margem */
 poe(o,filtro(ruido(dur,t=>(.42+.22*Math.sin(TAU*t/6.1)+.12*Math.sin(TAU*t/2.3))*(.7+.3*Math.sin(TAU*t/dur))),'pb',hora==='noite'?520:780,1.1),0,.5);
 poe(o,filtro(ruido(dur,t=>(.3+.2*Math.sin(TAU*t/3.7))),'pf',2600,.8),0,.14);
 for(let i=0;i<26;i++)poe(o,agua(entre(.18,.42),entre(.15,.35)),entre(0,dur-.5),.5);
 if(hora==='manha'){
  poe(o,vez('cigarras',cigarras),0,.5);fundo(90,.05);
  poe(o,vez('cricrio',cricrio),1.2,.55);poe(o,vez('cricrio',cricrio),7.4,.45);poe(o,vez('cricrio',cricrio),12.6,.5);
  poe(o,vez('araponga',araponga),4.2,.45);poe(o,vez('araponga',araponga),13.4,.3);
  poe(o,vez('uirapuru',uirapuru),8.6,.6);
  poe(o,vez('igarape',igarape),10.8,.4);
 }else if(hora==='tarde'){
  poe(o,vez('cigarras',cigarras),0,.7);poe(o,vez('cigarras',cigarras),8,.6);fundo(110,.05);
  poe(o,vez('araponga',araponga),2.4,.55);poe(o,vez('araponga',araponga),9.8,.4);
  poe(o,vez('uirapuru',uirapuru),5.2,.4);
  poe(o,SONS.sapos(),11.2,.55);poe(o,SONS.sapos(),14,.35);
  poe(o,vez('igarape',igarape),3.6,.5);
 }else{
  poe(o,vez('grilos',grilos),0,.8);poe(o,vez('grilos',grilos),7.4,.7);fundo(58,.055);
  poe(o,SONS.sapos(),1.6,.6);poe(o,SONS.sapos(),6.2,.5);poe(o,SONS.sapos(),11,.55);
  poe(o,vez('tucuxi',tucuxi),3.4,.5);poe(o,vez('botoVermelho',botoVermelho),9.2,.45);
  poe(o,vez('igarape',igarape),13,.4);
 }
 return ajusta(laco(o,1.2),.5)}
export const PAISAGEM={manha:()=>paisagem('manha',13),tarde:()=>paisagem('tarde',13),noite:()=>paisagem('noite',13)};

/* ---------- o rio com vida própria (v1.1) ---------- */
/* tuiuiú (jaburu): chocalho grave de bico e a batida seca do bico */
const tuiuiu=()=>{const d=2.2,o=buf(d);
 poe(o,filtro(ruido(d,t=>Math.exp(-t*2.2)*(.5+.5*Math.sin(TAU*11*t))),'pb',420,1.2),0,.9);
 poe(o,osc(.5,t=>95*(1-.2*t),t=>Math.exp(-t*3)*Math.min(1,t/.03)),0,.5);
 for(let i=0;i<5;i++)poe(o,madeira(entre(700,1100),.06),.12+i*.14,.5);
 return ajusta(eco(o,.5,1.3,2.4),.45)};
/* voadeira passando longe: motor dois tempos com o tom caindo ao se afastar */
const voadeira=()=>{const d=5.5,o=buf(d);
 for(let i=0;i<Math.round(d*9);i++){const q=i/9,forca=Math.exp(-Math.pow((q-d*.45)/(d*.3),2));
  poe(o,osc(.14,t=>78*(1+.12*Math.exp(-t*20)),t=>Math.exp(-t*14)),q,.55*forca);
  poe(o,filtro(ruido(.08,t=>Math.exp(-t*30)),'pb',300),q,.35*forca)}
 poe(o,filtro(osc(d,t=>92-.004*t,t=>.12*Math.exp(-Math.pow((t-d*.45)/(d*.34),2)),'serra'),'pb',700),0,.5);
 poe(o,filtro(osc(d,t=>47-.002*t,t=>.22*Math.exp(-Math.pow((t-d*.45)/(d*.3),2))),'pb',240),0,.7);
 for(let i=0;i<3;i++)poe(o,agua(.5,.3),d*.35+i*.9,.4);
 return ajusta(eco(o,.55,1.6,2.8),.42)};
/* madeira estalando: casco de canoa e trapiche velho */
const madeira_estala=()=>{const d=.8,o=buf(d);
 for(const[r,a,k]of[[1,1,5],[2.61,.5,7],[4.7,.3,11]]){
  const f=entre(320,470);
  poe(o,osc(d,t=>f*r*(1+.05*Math.sin(TAU*9*t)),t=>a*Math.exp(-t*k)*Math.min(1,t/.004)))}
 poe(o,filtro(ruido(.03,t=>Math.exp(-t*120)),'pf',2200),0,.5);
 poe(o,filtro(ruido(.5,t=>.12*Math.exp(-t*4)),'pb',900),.1,.4);
 return ajusta(eco(o,.4,.8,1.8),.4)};
/* insetos da noite: chiado contínuo que emenda em loop */
const inseto_noite=()=>{const d=4.5,o=buf(d);
 for(const[f,rit]of[[5200,44],[6300,52],[7100,38]])poe(o,osc(d,()=>f,t=>(Math.sin(TAU*rit*t)>0?1:.08)*(.5+.5*Math.sin(TAU*rit*.25*t))*.06,'quad'),0,.6);
 poe(o,filtro(ruido(d,t=>.1+.06*Math.sin(TAU*t/2.7)),'pa',3600,1.1),0,.5);
 for(let i=0;i<26;i++)poe(o,filtro(ruido(.02,t=>Math.exp(-t*140)),'pa',entre(4200,8000)),entre(0,d-.1),entre(.05,.16));
 return ajusta(laco(o,.6),.3)};
/* boto respirando na superfície */
const boto_sopro=()=>{const d=1.1,o=buf(d);
 poe(o,filtro(ruido(.5,t=>Math.min(1,t/.03)*Math.exp(-t*5.5)),'pa',1800,.9),0,1.1);
 poe(o,osc(.4,t=>520-t*700,t=>Math.min(1,t/.05)*Math.exp(-t*6)*.25),.02,.7);
 poe(o,agua(.5,.4),.42,.5);
 return ajusta(eco(o,.4,.9,2),.45)};
/* remo entrando na água */
const remo=()=>{const d=.9,o=buf(d);
 poe(o,filtro(ruido(d,t=>Math.min(1,t/.05)*Math.exp(-t*3.4)*(1+.3*Math.sin(TAU*7*t))),'pf',t=>2200-t*1200,.9),0,1.2);
 poe(o,agua(.5,.6),.1,.7);
 for(let i=0;i<6;i++)poe(o,bolha(entre(300,800),.05),entre(.2,.7),.2);
 return ajusta(eco(o,.35,.7,1.6),.4)};
Object.assign(SONS,{
 tuiuiu:()=>tuiuiu(), voadeira:()=>voadeira(), madeira_estala:()=>madeira_estala(),
 inseto_noite:()=>inseto_noite(), boto_sopro:()=>boto_sopro(), remo:()=>remo()});

/* o que se ouve de vez em quando em cada tema */
export const AMBIENTE={original:['cricrio','araponga','uirapuru','bemtevi','passaros','sapos','guariba','botoVermelho','tucuxi','jacare','cigarras','igarape','tuiuiu','madeira_estala','remo'],zumbi:['zumbido','zumbido','corvo','vento','inseto_noite','madeira_estala'],halloween:['coruja','lobo','bruxa','fantasma','vento','inseto_noite'],macacos:['macaco','cavalos','guerra','guariba','passaros','arara'],natal:['guizos','guizos','hoho','sapos','passaros','inseto_noite']};
