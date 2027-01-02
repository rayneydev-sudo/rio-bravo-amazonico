// Temas do jogo (guia "Temas" do menu) — Rio Bravo Amazônico
// O tema escolhido fica guardado no aparelho; ao trocar, o jogo recarrega e monta tudo de novo com ele.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {presente,pinheiro,arvoreCaida,jacareNoel,guirlanda,papaiNoel} from './natal.js';

export const TEMAS={
 original:{letra:"'Lilita One'",nome:'Rio Amazônico',ic:'🌿',desc:'O jogo como ele é: várzea, botos, bois e festa.',premio:'⭐',coisas:'estrelas',
  ceu:['.82,.36,.16','.38,.30,.38','.05,.13,.33','.95,.48,.30'],nevoa:0xb8704e,sol:0xffc88a,hemi:[0xbfd8ff,0x3b3018,1.7],luz:[0xffd3a0,3.4],copa:70,fogo:null},
 zumbi:{letra:"'Creepster'",nome:'Noite dos Mortos-Vivos',ic:'🧟',desc:'Mata morta, caixões no rio, zumbis no porto e lua doente.',premio:'🧠',coisas:'cérebros',
  ceu:['.13,.22,.07','.06,.11,.09','.01,.025,.035','.20,.30,.12'],nevoa:0x34482c,sol:0x8fc27a,agua:0x14220e,hemi:[0x9fc0a0,0x1c2414,1.45],luz:[0xbfe0b0,1.9],
  veg:[.62,.72,.48],chao:[.55,.55,.42],copa:14,couro:0x6d7a4a,boto:[0x6f8a55,0x55704a,0x8a9a70],ave:[0x14140f,0x1d1d16],vaga:0x8dff5a,fogo:[0x7dff5a,0xc8ff9a,0xb060ff],
  lixo:['🪦','🧟','💀','🦇'],ola:'REFÚGIO DOS SOBREVIVENTES',chegada:'🧟 A resistência espera no porto. Silêncio: eles estão ouvindo.'},
 halloween:{letra:"'Creepster'",nome:'Halloween',ic:'🎃',desc:'Outono assombrado, barcos fantasmas, abóboras, bruxas e morcegos.',premio:'🎃',coisas:'abóboras',
  ceu:['.90,.33,.02','.30,.07,.30','.04,.01,.12','.55,.14,.45'],nevoa:0x5a2a58,sol:0xff9a3a,agua:0x1c0a2e,hemi:[0xc8a0ff,0x2a1408,1.6],luz:[0xffb060,2.4],
  veg:[1.9,.78,.22],veg2:[.95,.42,1.25],chao:[1,.62,.5],copa:55,boto:[0xf4f4ff,0xd8d0ff,0xffffff],ave:[0x1a0f24,0x2a1038],vaga:0xff9a1e,fogo:[0xff7a10,0xb050ff,0x70ff40],
  lixo:['🎃','👻','🕸️','🦇'],ola:'DOCES OU TRAVESSURAS?',chegada:'🎃 Festa de Halloween no porto!'},
 macacos:{letra:"'Rye'",nome:'Reino dos Macacos',ic:'🦍',desc:'Macacos mandam no rio: ruínas, gorilas, bananas e um planeta no céu.',premio:'🍌',coisas:'bananas',
  ceu:['.93,.62,.24','.55,.45,.30','.07,.22,.30','.98,.74,.42'],nevoa:0xb89a5a,sol:0xffd27a,agua:0x2c3a16,hemi:[0xffe8b0,0x33401a,1.75],luz:[0xffd080,3.4],
  veg:[1.18,1.06,.5],chao:[1.15,.92,.6],copa:95,boto:[0x8a7a5a,0x6e6248,0xa08c60],ave:null,vaga:0xffe27a,fogo:[0xffc21e,0xff6a1e,0x9ad13a],
  lixo:['🌴','🦍','🍌','🪐'],ola:'CIDADE TOMADA — SILÊNCIO',chegada:'🦍 A guarda dos macacos cerca as ruínas do porto!'},
 natal:{letra:"'Berkshire Swash'",nome:'Natal na Amazônia',ic:'🎄',desc:'Papai Noel ribeirinho: presentes pelo rio, luzes, renas e neve mágica.',premio:'🎁',coisas:'presentes',
  ceu:['.55,.22,.20','.12,.14,.34','.02,.05,.18','.80,.38,.22'],nevoa:0x4a4a74,sol:0xffd9a0,agua:0x0c1c34,hemi:[0xc4d4ff,0x33281c,1.75],luz:[0xffd9a8,2.5],
  veg:[.8,1.02,.92],chao:[1,.95,.9],copa:62,vaga:0xffd45a,fogo:[0xff2a2a,0x35d060,0xffd23f,0xffffff],
  lixo:['🎄','🎁','⭐','🔔'],ola:'FELIZ NATAL!',chegada:'🎅 O Natal chegou pelo rio!'}};

export let id='original';
try{const s=localStorage.getItem('parintins-tema');if(TEMAS[s])id=s}catch(e){}
export const T=TEMAS[id];
export const tematico=id!=='original';
export function trocaTema(novo){try{localStorage.setItem('parintins-tema',novo);localStorage.removeItem('parintins-prologo')}catch(e){}location.reload()}

/* repinta uma textura: mantém o claro e escuro e o recorte, troca a cor */
export function tinge(canvas,cor){if(!cor)return canvas;const g=canvas.getContext('2d'),im=g.getImageData(0,0,canvas.width,canvas.height),d=im.data;
 for(let i=0;i<d.length;i+=4){const l=d[i]*.3+d[i+1]*.55+d[i+2]*.15;d[i]=Math.min(255,l*cor[0]);d[i+1]=Math.min(255,l*cor[1]);d[i+2]=Math.min(255,l*cor[2])}
 g.putImageData(im,0,0);return canvas}

/* ---------- peças em 3D ---------- */
const cache=new Map();
const M=(cor,brilho=0,rug=.75)=>{const k=cor+'_'+brilho+'_'+rug;if(!cache.has(k))cache.set(k,new THREE.MeshStandardMaterial({color:cor,roughness:rug,emissive:cor,emissiveIntensity:brilho}));return cache.get(k)};
const esfera=new THREE.SphereGeometry(1,14,10),caixa=new THREE.BoxGeometry(1,1,1);
function p(g,geo,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o}
const cil=(a,b,h,s=10)=>new THREE.CylinderGeometry(a,b,h,s),con=(r,h,s=10)=>new THREE.ConeGeometry(r,h,s);

export function abobora(r=.4){const g=new THREE.Group(),laranja=M(0xf0700c,.28),fogo=M(0xffd23f,1.6),preto=M(0x2a1200);
 for(let i=0;i<7;i++){const a=i*Math.PI*2/7;p(g,esfera,laranja,Math.cos(a)*r*.38,0,Math.sin(a)*r*.38,r*.68,r*.82,r*.68)}
 p(g,cil(r*.07,r*.12,r*.45,6),M(0x3f5a18),0,r*.92,0).rotation.z=.3;
 for(const f of[1,-1]){for(const s of[-1,1])p(g,con(r*.19,r*.26,3),fogo,s*r*.36,r*.2,f*r*1.02).rotation.z=0;
  p(g,caixa,fogo,0,-r*.3,f*r*1.03,r*.85,r*.17,r*.06);for(const x of[-.22,.18])p(g,caixa,preto,x*r,-r*.26,f*r*1.07,r*.1,r*.1,r*.04)}
 return g}
export function cranio(r=.2){const g=new THREE.Group(),osso=M(0xd9d4bc,.12),vaz=M(0xff2a1a,1.4);
 p(g,esfera,osso,0,0,0,r,r*1.05,r);p(g,caixa,osso,0,-r*.9,-r*.2,r*1.1,r*.6,r*1.1);
 for(const s of[-1,1])p(g,esfera,vaz,s*r*.38,-r*.05,-r*.88,r*.22,r*.22,r*.14);
 for(const x of[-.3,0,.3])p(g,caixa,M(0x3a362a),x*r,-r*.95,-r*.77,r*.1,r*.4,r*.04);return g}
export function cerebro(){const g=new THREE.Group(),rosa=M(0xff7fa6,.5,.45);
 for(const s of[-1,1]){p(g,esfera,rosa,s*.17,0,0,.2,.27,.14);for(let i=0;i<7;i++){const a=i*.9;const t=p(g,new THREE.TorusGeometry(.085,.032,6,10,4.4),rosa,s*.17+Math.cos(a)*.1,Math.sin(a)*.17,.11);t.rotation.z=a*2;p(g,t.geometry,rosa,t.position.x,t.position.y,-.11).rotation.z=a}}
 return g}
export function bananas(){const g=new THREE.Group(),am=M(0xffd21a,.55,.5);
 for(let i=-1;i<=1;i++){const b=new THREE.Group();const t=p(b,new THREE.TorusGeometry(.34,.085,8,16,2.3),am,0,.34,0);t.rotation.z=Math.PI*1.5-1.15;p(b,esfera,M(0x5a3c10),.31,.2,0,.05);b.position.set(i*.07,-.12+Math.abs(i)*.05,i*.09);b.rotation.z=i*.38;g.add(b)}
 p(g,cil(.04,.05,.18,6),M(0x6a5a18),-.3,.18,0).rotation.z=.6;return g}
export function cabecaMacaco(r=.2){const g=new THREE.Group(),pelo=M(0x3a2616),pele=M(0xb98a62),olho=M(0xffb020,.8),preto=M(0x140c08);
 p(g,esfera,pelo,0,0,0,r,r*1.08,r*.95);p(g,esfera,pele,0,-r*.35,-r*.72,r*.66,r*.5,r*.5);p(g,caixa,pelo,0,r*.34,-r*.82,r*1.25,r*.24,r*.3);
 for(const s of[-1,1]){p(g,esfera,pele,s*r*1.02,r*.05,0,r*.28,r*.34,r*.14);p(g,esfera,pele,s*r*.3,r*.08,-r*.86,r*.22,r*.2,r*.14);p(g,esfera,olho,s*r*.3,r*.08,-r*1,r*.09);p(g,esfera,preto,s*r*.14,-r*.26,-r*1.19,r*.07)}
 p(g,caixa,preto,0,-r*.56,-r*1.18,r*.62,r*.07,r*.05);return g}
export function fantasma(e=1){const g=new THREE.Group(),lencol=M(0xf2f0ff,.45),preto=M(0x120a1e);
 p(g,esfera,lencol,0,.62*e,0,.34*e,.38*e,.34*e);p(g,cil(.33*e,.56*e,.72*e,14),lencol,0,.3*e,0);
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9;p(g,con(.14*e,.34*e,6),lencol,Math.cos(a)*.45*e,-.14*e,Math.sin(a)*.45*e).rotation.x=Math.PI}
 for(const f of[1,-1]){for(const s of[-1,1])p(g,esfera,preto,s*.13*e,.68*e,f*.3*e,.07*e,.1*e,.05*e);p(g,esfera,preto,0,.48*e,f*.34*e,.08*e,.12*e,.05*e)}
 return g}
export function lapide(e=1){const g=new THREE.Group(),pedra=M(0x7d857a);
 p(g,caixa,pedra,0,.34*e,0,.55*e,.68*e,.14*e);p(g,cil(.275*e,.275*e,.14*e,14),pedra,0,.68*e,0).rotation.x=Math.PI/2;
 p(g,caixa,M(0x2b3028),0,.62*e,.08*e,.07*e,.32*e,.02);p(g,caixa,M(0x2b3028),0,.68*e,.08*e,.22*e,.07*e,.02);p(g,caixa,M(0x4a3a24),0,.02,.18*e,.75*e,.12*e,.5*e);return g}

/* o que se pega no rio (no lugar da estrela) */
export const premio=()=>{const o={zumbi:cerebro,halloween:()=>abobora(.34),macacos:bananas,natal:()=>presente(.27,Math.floor(Math.random()*4))}[id]();if(id==='macacos')o.scale.setScalar(1.25);return o};
/* barquinho de filme de terror, atravessado no rio. v: 0 caveira remando, 1 barqueiro de capuz, 2 barco abandonado */
export function barquinho(v=0){const g=new THREE.Group(),mad=M(0x6e5648,.2),escura=M(0x34241c,.12),borda=M(0x9a7a5a,.25),osso=M(0xd9d4bc,.3),preto=M(0x120c18),
  luz=M(v===1?0x6dff5a:0xffb020,2.2),ferro=M(0x55505a,.2);
 const contorno=(c,l)=>{const s=new THREE.Shape();s.moveTo(-c,0);s.quadraticCurveTo(-c*.55,l,0,l);s.quadraticCurveTo(c*.55,l,c,0);s.quadraticCurveTo(c*.55,-l,0,-l);s.quadraticCurveTo(-c*.55,-l,-c,0);return s};
 const chapa=(forma,alt,m,y)=>{const o=p(g,new THREE.ExtrudeGeometry(forma,{depth:alt,bevelEnabled:false,curveSegments:10}),m,0,y,0);o.rotation.x=-Math.PI/2;return o};
 const oco=(c,l,ci,li)=>{const s=contorno(c,l);s.holes.push(contorno(ci,li));return s};
 chapa(contorno(1.05,.34),.08,escura,-.06);chapa(oco(1.18,.42,1.02,.31),.26,mad,0);chapa(oco(1.22,.45,1.03,.32),.05,borda,.26);
 for(const s of[-1,1]){const a=p(g,cil(.025,.07,.5,6),borda,s*1.23,.42,0);a.rotation.z=-s*.55;p(g,esfera,borda,s*1.37,.63,0,.065)}
 for(const x of[-.45,.45])p(g,caixa,borda,x,.2,0,.16,.05,.62);
 const lampiao=(x,y,z)=>{p(g,cil(.02,.025,y-.1,5),ferro,x,(y+.1)/2,z);p(g,caixa,ferro,x,y+.15,z,.19,.04,.19);p(g,caixa,luz,x,y+.04,z,.13,.17,.13);p(g,caixa,ferro,x,y-.07,z,.17,.04,.17)};
 const remo=(x,z,giro)=>{const r=new THREE.Group();p(r,cil(.022,.022,1,5),borda,0,0,0).rotation.x=Math.PI/2;p(r,caixa,borda,0,0,.58,.17,.03,.32);r.position.set(x,.3,z);r.rotation.set(.28,giro,0);g.add(r)};
 if(v===0){const c=cranio(.17);c.position.set(0,.82,0);c.rotation.y=Math.PI;g.add(c);p(g,cil(.035,.035,.45,6),osso,0,.45,0);
  for(let i=0;i<3;i++)p(g,new THREE.TorusGeometry(.13-i*.015,.022,5,12),osso,0,.56-i*.1,0).rotation.x=Math.PI/2;
  for(const s of[-1,1]){const b=p(g,cil(.025,.025,.45,5),osso,s*.18,.47,.13);b.rotation.set(-.9,0,s*.5)}
  remo(-.22,.42,-.35);remo(.22,.42,.35);lampiao(.86,.68,0);const a=abobora(.17);a.position.set(-.72,.35,0);g.add(a)}
 else if(v===1){const manto=M(0x241430,.18);p(g,con(.32,.92,12),manto,-.12,.62,0);p(g,esfera,manto,-.12,1.03,0,.19,.21,.19);
  for(const f of[-1,1]){p(g,esfera,preto,-.12,1.01,f*.13,.11,.13,.08);for(const s of[-1,1])p(g,esfera,luz,-.12+s*.045,1.04,f*.2,.028)}
  p(g,cil(.022,.022,1.6,5),borda,.24,.75,.1).rotation.z=-.12;const f=p(g,new THREE.TorusGeometry(.3,.025,4,12,2),M(0xc8ccd8,.4),.62,1.28,.1);f.rotation.z=.5;lampiao(.86,.66,0);lampiao(-.9,.48,0)}
 else{p(g,cil(.032,.045,1.35,6),escura,-.1,.72,0).rotation.z=.08;p(g,caixa,escura,-.14,1.24,0,.8,.05,.05);
  const vela=new THREE.Shape([[-.38,.5],[.38,.5],[.34,.02],[.2,.16],[.08,-.14],[-.08,.1],[-.22,-.08],[-.36,.12]].map(([a,b])=>new THREE.Vector2(a,b)));
  const pano=M(0xcfc8d8,.22);pano.side=THREE.DoubleSide;p(g,new THREE.ShapeGeometry(vela),pano,-.14,.73,.05);
  const a=abobora(.21);a.position.set(.62,.42,0);g.add(a);lampiao(-.88,.56,0);const c=cranio(.12);c.position.set(.2,.36,.05);c.rotation.z=.4;g.add(c)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=false});g.scale.setScalar(.85);return g}
/* no lugar do tronco (mesma largura, atravessado no rio) */
export function tronco(v){const g=new THREE.Group();
 if(id==='zumbi'){const mad=M(0x8a5a38,.22),escuro=M(0x3a2414,.1),ferro=M(0xc8c8b0,.3);
  const s=new THREE.Shape([[-1.15,-.2],[-.62,-.38],[1.15,-.25],[1.15,.25],[-.62,.38],[-1.15,.2]].map(([a,b])=>new THREE.Vector2(a,b)));
  const c=p(g,new THREE.ExtrudeGeometry(s,{depth:.34,bevelSize:.04,bevelThickness:.04}),mad,0,-.08,0);c.rotation.x=-Math.PI/2;
  p(g,caixa,escuro,0,.31,0,1.9,.05,.34);p(g,caixa,ferro,-.45,.36,0,.12,.04,.55);p(g,caixa,ferro,-.28,.36,0,.75,.04,.11);
  const mao=p(g,cil(.05,.07,.42,6),M(0x7f9a5c),.75,.45,.15);mao.rotation.z=-.5;for(let i=-1;i<=1;i++)p(g,caixa,M(0x7f9a5c),.9+i*.05,.68,.15+i*.07,.04,.17,.04).rotation.z=-.5}
 else if(id==='halloween')g.add(barquinho(v));
 else if(id==='natal')g.add(arvoreCaida());
 else{const pedra=M(0x9a8c6a),musgo=M(0x55702a);
  p(g,cil(.29,.29,2.2,12),pedra,0,.06,0).rotation.z=Math.PI/2;for(const x of[-1.12,-.5,.5,1.12])p(g,cil(.37,.37,.16,12),pedra,x,.06,0).rotation.z=Math.PI/2;
  p(g,esfera,musgo,.15,.3,0,.42,.09,.24);const c=cabecaMacaco(.22);c.position.set(-.1,.45,0);c.traverse(o=>{if(o.isMesh)o.material=M(0x8c8064)});g.add(c)}
 return g}
/* no lugar do jacaré (cabeça voltada para +x; "rabo" é a parte que se mexe) */
export function bicho(){const g=new THREE.Group(),rabo=new THREE.Group();rabo.name='rabo';rabo.position.x=-.55;g.add(rabo);
 if(id==='natal')jacareNoel(g,rabo);
 else if(id==='zumbi'){const pele=M(0x86a860,.12),roupa=M(0x4a3f58),olho=M(0xff3020,1.6),sangue=M(0x6a1010);
  p(g,esfera,roupa,0,.02,0,.55,.24,.33);p(g,esfera,pele,.62,.22,0,.24,.26,.23);p(g,esfera,sangue,.83,.12,0,.06,.05,.1);p(g,esfera,M(0x2a2a18),.56,.42,0,.2,.09,.2);
  for(const s of[-1,1]){p(g,esfera,olho,.83,.27,s*.09,.04,.05,.05);const b=p(g,cil(.055,.085,.9,7),pele,.82,.17,s*.3);b.rotation.z=-1.25;
   for(let i=-1;i<=1;i++)p(g,caixa,pele,1.32,.3,s*.3+i*.05,.16,.03,.03);p(rabo,cil(.07,.1,.75,7),roupa,-.3,0,s*.13).rotation.z=Math.PI/2;p(rabo,esfera,pele,-.7,0,s*.13,.14,.07,.08)}
  g.scale.setScalar(1.05)}
 else if(id==='halloween'){const f=fantasma(1.15);f.rotation.y=Math.PI/2;f.position.y=.22;g.add(f);for(let i=0;i<3;i++)p(rabo,esfera,M(0xf2f0ff,.45),-i*.22,.1,0,.2-i*.05)}
 else{const pelo=M(0x3a2616),pele=M(0x8a6648);
  const c=cabecaMacaco(.34);c.rotation.y=-Math.PI/2;c.position.set(.5,.34,0);g.add(c);p(g,esfera,pelo,-.05,.02,0,.62,.3,.46);
  for(const s of[-1,1]){const b=p(g,cil(.11,.14,.85,8),pelo,.55,.12,s*.46);b.rotation.z=-1.35;b.rotation.y=s*.12;p(g,esfera,pele,1.02,.2,s*.5,.17,.11,.15);p(rabo,esfera,pelo,-.3,-.02,s*.2,.34,.13,.15)}}
 return g}
/* enfeite de proa no lugar da cabeça de boi */
export function carranca(){if(id==='natal')return guirlanda(.24);if(id==='macacos')return cabecaMacaco(.24);const g=new THREE.Group();
 if(id==='zumbi'){const c=cranio(.22);g.add(c);for(const s of[-1,1]){const o=p(g,cil(.03,.03,.7,6),M(0xd9d4bc,.12),0,-.12,.08);o.rotation.z=s*.9}}
 else{const a=abobora(.2);g.add(a);p(g,cil(.26,.26,.025,16),M(0x1a1024),0,.2,0);p(g,con(.13,.36,12),M(0x2a1644,.2),0,.4,0).rotation.z=.18}
 return g}
/* mascote gigante da festa no porto, no lugar do boi-bumbá */
export function mascote(){if(id==='natal')return papaiNoel();const g=new THREE.Group();
 if(id==='halloween'){const a=abobora(.55);a.position.y=1.05;g.add(a);p(g,con(.6,1,14),M(0x2a1644,.25),0,.4,0);p(g,cil(.62,.62,.04,18),M(0x1a1024),0,1.56,0);p(g,con(.32,.75,14),M(0x1a1024,.2),0,1.94,0);
  for(const s of[-1,1])p(g,cil(.05,.05,.8,6),M(0x4a2a10),s*.55,.8,0).rotation.z=s*-1.1}
 else{const zumbi=id==='zumbi',corpo=M(zumbi?0x4a3f58:0x3a2616,.15),pele=M(zumbi?0x86a860:0xb98a62,.2);
  p(g,esfera,corpo,0,.7,0,.52,.6,.36);const c=zumbi?cranio(.34):cabecaMacaco(.38);c.position.y=1.5;c.rotation.y=Math.PI;if(zumbi)c.traverse(o=>{if(o.isMesh&&o.material.color.getHex()===0xd9d4bc)o.material=pele});g.add(c);
  for(const s of[-1,1]){const b=p(g,cil(.09,.15,.95,8),zumbi?pele:corpo,s*(zumbi?.34:.68),zumbi?.95:.68,zumbi?.45:0);if(zumbi)b.rotation.x=Math.PI/2;else b.rotation.z=s*.35;p(g,cil(.14,.17,.5,8),corpo,s*.24,.18,0)}}
 return g}
/* enfeites fincados no porto e na beira do rio */
export function enfeite(i){
 if(id==='natal'){const g=new THREE.Group(),o=i%3===2?presente(.22,i):pinheiro(.7+(i%2)*.15,9);if(i%3===2)o.position.y=.2;g.add(o);return g}
 if(id==='zumbi')return lapide(1+(i%3)*.15);
 if(id==='halloween'){if(i%3===2){const f=fantasma(.8);f.position.y=.35;const g=new THREE.Group();g.add(f);return g}const a=abobora(.26+(i%2)*.1);a.position.y=.25;const g=new THREE.Group();g.add(a);return g}
 const g=new THREE.Group(),pedra=M(0x9a8c6a);p(g,caixa,pedra,0,.25,0,.5,.5,.5);const c=cabecaMacaco(.3);c.position.y=.82;c.rotation.y=Math.PI;if(i%2)c.traverse(o=>{if(o.isMesh)o.material=pedra});g.add(c);return g}

const BRUXA_SRC='__BRUXA__';/* silhueta gerada (artes/bruxa.png), embutida na montagem do HTML */
/* lua ou planeta no céu */
export function astro(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 const halo=(cor)=>{const q=g.createRadialGradient(128,128,50,128,128,127);q.addColorStop(0,cor);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,256,256)};
 const disco=(x,y,r,cor)=>{g.fillStyle=cor;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 if(id==='natal'){halo('rgba(255,235,180,.55)');disco(128,128,70,'#fff6d8');for(const[x,y,r]of[[105,105,14],[150,140,19],[118,162,9]])disco(x,y,r,'#ecdcae');
  g.fillStyle='#ffe9a0';for(const[x,y]of[[28,60],[220,44],[236,190],[40,200],[200,226]]){g.font='22px serif';g.fillText('✦',x,y)}}
 else if(id==='macacos'){halo('rgba(255,210,140,.45)');const anel=(a,b)=>{g.strokeStyle='#f7dca0';g.lineWidth=9;g.beginPath();g.ellipse(128,128,112,30,-.3,a,b);g.stroke();g.strokeStyle='#c8904e';g.lineWidth=4;g.beginPath();g.ellipse(128,128,96,23,-.3,a,b);g.stroke()};
  anel(Math.PI,Math.PI*2);const q=g.createLinearGradient(80,70,180,190);q.addColorStop(0,'#ffd08a');q.addColorStop(1,'#8a4a2e');disco(128,128,60,q);g.fillStyle='#a8603acc';for(const y of[100,122,150])g.fillRect(78,y,100,6);anel(0,Math.PI)}
 else{const z=id==='zumbi';halo(z?'rgba(170,255,120,.5)':'rgba(255,150,30,.55)');disco(128,128,70,z?'#d8f2b0':'#ffb347');
  for(const[x,y,r]of[[105,105,14],[150,140,19],[118,162,9],[155,95,8]])disco(x,y,r,z?'#a9c884':'#e08a24');
  if(!z){/* a bruxa desenhada, voando em frente à lua de Halloween */
   const im=new Image();im.onload=()=>{g.drawImage(im,43,44,170,168);t.needsUpdate=true};im.src=BRUXA_SRC;
   g.fillStyle='#12061c';for(const[bx,by,bs]of[[44,180,1],[202,74,.7],[214,176,.55],[36,88,.6],[120,30,.5]]){
    g.beginPath();g.moveTo(bx-10*bs,by);g.quadraticCurveTo(bx-3*bs,by-6*bs,bx,by-1);g.quadraticCurveTo(bx+3*bs,by-6*bs,bx+10*bs,by);
    g.quadraticCurveTo(bx+3*bs,by+2.5*bs,bx,by+1);g.quadraticCurveTo(bx-3*bs,by+2.5*bs,bx-10*bs,by);g.fill()}}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,fog:false,depthWrite:false,toneMapped:false}));s.position.set(100,96,-390);s.scale.setScalar(id==='macacos'?150:115);return s}


/* ---------- Reino dos Macacos: cidades tomadas, com posto de guarda e cavalaria (desenho próprio) ---------- */
function junta(g){const l=new Map();for(const o of[...g.children]){if(!o.isMesh)continue;o.updateMatrix();const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();(l.get(o.material)||l.set(o.material,[]).get(o.material)).push(q.applyMatrix4(o.matrix));g.remove(o)}
 for(const[m,q]of l){const o=new THREE.Mesh(mergeGeometries(q),m);o.castShadow=false;g.add(o)}return g}
let moldeCav=null;
/* cavalo com um macaco armado, olhando para +x; com tocha ou com lança e flâmula */
function montaCavaleiro(tocha){const g=new THREE.Group(),baio=M(0x4a2a18,.12),crina=M(0x160e08),couro=M(0x2a1c10,.1),manto=M(0x6a1a10,.2),pelo=M(0x2e1e12,.12),mad=M(0x8a6238,.15),ferro=M(0xb0b0a8,.3);
 p(g,esfera,baio,0,.62,0,.52,.27,.23);p(g,esfera,baio,.34,.66,0,.22,.27,.2);p(g,esfera,baio,-.36,.65,0,.23,.27,.22);
 p(g,cil(.11,.17,.52,8),baio,.55,.88,0).rotation.z=-.62;p(g,esfera,baio,.76,1.08,0,.19,.12,.11).rotation.z=-.5;p(g,esfera,crina,.9,.99,0,.07,.07,.08);
 for(const s of[-1,1])p(g,con(.035,.12,5),baio,.7,1.22,s*.06);for(let i=0;i<5;i++)p(g,esfera,crina,.4+i*.07,.86+i*.075,0,.07,.1,.045);
 p(g,con(.1,.55,7),crina,-.66,.55,0).rotation.z=-.55;p(g,caixa,manto,-.02,.83,0,.46,.1,.49);p(g,caixa,couro,-.02,.9,0,.3,.06,.3);
 p(g,esfera,pelo,0,1.16,0,.19,.29,.2);p(g,caixa,couro,.02,1.18,0,.34,.3,.38);p(g,caixa,manto,.19,1.18,0,.02,.22,.1);
 const c=cabecaMacaco(.17);c.position.set(.05,1.55,0);c.rotation.y=-Math.PI/2;c.updateMatrixWorld(true);for(const o of[...c.children])g.attach(o);
 for(const s of[-1,1]){const b=p(g,cil(.055,.07,.46,7),pelo,.2,1.17,s*.23);b.rotation.z=1.05;const coxa=p(g,cil(.08,.065,.4,7),pelo,.1,.84,s*.26);coxa.rotation.z=.9;p(g,cil(.05,.045,.3,7),couro,.22,.63,s*.27)}
 p(g,cil(.018,.018,tocha?.7:1.6,5),mad,.34,tocha?1.45:1.45,.28);
 if(tocha){p(g,con(.09,.26,7),M(0xff8a10,2),.34,1.93,.28);p(g,con(.05,.17,6),M(0xffe23a,2.2),.34,1.9,.28)}
 else{p(g,con(.045,.18,5),ferro,.34,2.34,.28);const f=p(g,caixa,manto,.14,2.08,.28,.38,.24,.015);f.name='';p(g,esfera,M(0xe8c070,.4),.14,2.08,.28,.055,.055,.02)}
 junta(g);
 [[.36,.14],[.36,-.14],[-.38,.14],[-.38,-.14]].forEach(([x,z],i)=>{const q=new THREE.Group();q.name='perna'+i;q.position.set(x,.56,z);p(q,cil(.06,.04,.54,7),baio,0,-.27,0);p(q,cil(.05,.06,.07,7),crina,0,-.54,0);junta(q);g.add(q)});
 return g}
/* lista: [x,y,z,escala,giro, andaAté:[x,z], velocidade] */
export function cavalaria(G){moldeCav=moldeCav||[montaCavaleiro(false),montaCavaleiro(true)];
 const lista=[[-12,.9,-20.2,1,0,[-3,-20.2],.9],[13,.9,-20.4,1,0,[6,-20.4],.7],[4.2,.84,-10,.8,0,[4.2,-17.5],.6],
  [-1.6,.9,-19.6,1,-1.9],[1.4,.9,-19.6,1,-1.2],[2.9,.54,-6.6,.85,2.7],[5.3,.54,1.6,.85,2.4],[2.5,.54,2.8,.8,-2.6]];
 return lista.map(([x,y,z,e,giro,ate,vel],i)=>{const o=moldeCav[i%2].clone();o.position.set(x,y,z);o.scale.setScalar(e*1.4);o.rotation.y=giro;G.add(o);
  return{o,x,y,z,ate,vel,i,pernas:[0,1,2,3].map(k=>o.getObjectByName('perna'+k))}})}
export function patrulha(c,t){const o=c.o;
 if(!c.ate){const v=Math.max(0,Math.sin(t*.8+c.i*2.3)-.86)*4;o.rotation.z=v*.45;o.position.y=c.y+v*.14;c.pernas.forEach((q,k)=>q.rotation.z=k<2?v*1.8:-v*.45);return} /* de sentinela: às vezes empina */
 const dx=c.ate[0]-c.x,dz=c.ate[1]-c.z,d=Math.hypot(dx,dz),u=(t*c.vel/d+c.i*.37)%2,k=u<1?u:2-u,s=u<1?1:-1;
 o.position.set(c.x+dx*k,c.y+Math.abs(Math.sin(t*9+c.i))*.04,c.z+dz*k);o.rotation.y=Math.atan2(-dz*s,dx*s);
 c.pernas.forEach((q,j)=>q.rotation.z=Math.sin(t*9+c.i+(j===0||j===3?0:Math.PI))*.55)}
/* posto de guarda: torre de troncos, paliçada e tochas */
export function posto(){const g=new THREE.Group(),mad=M(0x6a4526,.14),escura=M(0x3a2414,.1),palha=M(0xa8843a,.15),pano=M(0x6a1a10,.25),fogo=M(0xff8a10,2);
 for(const x of[-.55,.55])for(const z of[-.45,.45])p(g,cil(.08,.1,2.6,6),mad,x,1.3,z);
 for(const s of[-1,1]){const a=p(g,cil(.035,.035,1.9,5),escura,0,.9,s*.46);a.rotation.z=s*.62}
 p(g,caixa,mad,0,2,0,1.5,.1,1.25);for(const z of[-.6,.6])p(g,caixa,escura,0,2.35,z,1.5,.07,.06);for(const x of[-.72,.72])p(g,caixa,escura,x,2.35,0,.06,.07,1.25);
 p(g,con(1.2,.75,4),palha,0,3.25,0).rotation.y=Math.PI/4;for(const x of[-.55,.55])p(g,cil(.04,.04,.7,5),mad,x,2.7,.45);
 const c=cabecaMacaco(.2);c.position.set(0,2.55,.3);c.rotation.y=Math.PI;g.add(c);p(g,esfera,M(0x2e1e12,.12),0,2.2,.3,.22,.25,.18);
 for(const s of[-1,1]){p(g,caixa,pano,s*.36,1.55,.56,.3,.8,.03);p(g,esfera,M(0xe8c070,.4),s*.36,1.65,.58,.09,.09,.02);p(g,con(.1,.3,7),fogo,s*.72,2.6,.6)}
 for(let i=-6;i<=6;i++){if(Math.abs(i)<2)continue;const h=.55+(i&1)*.12;p(g,cil(.07,.08,h,6),mad,i*.19,h/2,.75);p(g,con(.07,.16,6),escura,i*.19,h+.08,.75)}
 return g}
/* histórias próprias do jogo: abertura (pro) e final (epi) de cada tema; sons = [3ª fala, última fala] */
export const HISTORIAS={
 natal:{sons:['guizos','hoho'],botao:'🎅 Zarpar com os presentes',
  pro:(d,b)=>['Véspera de Natal. A floresta é fechada demais para o trenó descer.','Lá do alto, Papai Noel procurou quem conhece cada curva do rio…','…e encontrou o '+b+'.','Os presentes caíram na água, mas continuam boiando, à sua espera.','Seis cidades, milhares de crianças na janela.','Comandante '+d+', hoje o Natal vai de barco.','Ho, ho, ho! Boa viagem!'],
  epi:(d,b)=>['O último presente foi entregue antes da meia-noite.','Em cada cidade ribeirinha, uma criança abriu um sorriso.','Sobre o rio, o trenó deu uma volta só para agradecer.','Comandante '+d+', você salvou o Natal do Baixo Amazonas.','E o '+b+' ganhou um lugar na lista dos bons. Feliz Natal!']},
 original:{sons:['torcida','apito'],botao:'⚓ Soltar as amarras',
  pro:(d,b)=>['Junho chegou no Baixo Amazonas.','O rio está cheio, e cada porto se enfeita para a festa.','Em Parintins, os tambores já chamam o povo.','Mas sem barco não há festa: é pelo rio que tudo chega.','Seis cidades esperam por gente, encomendas e alegria.','Comandante '+d+', o '+b+' está pronto no trapiche.','Boa viagem!'],
  epi:(d,b)=>['Seis portos. Seis festas. Um só rio.','Em cada trapiche já se conhece o nome '+b+'.','As crianças acenam quando a proa aparece na curva.','Comandante '+d+', o Baixo Amazonas agradece.','O rio nunca é o mesmo duas vezes… até a próxima viagem!']},
 zumbi:{sons:['zumbido','lobo'],botao:'⚓ Assumir o leme',
  pro:(d,b)=>['A lua nasceu verde sobre o Amazonas.','Primeiro, os pássaros pararam de cantar.','Depois vieram os gemidos, do fundo da mata…','…e os mortos começaram a caminhar até os portos.','Nas seis cidades, quem escapou espera socorro pelo rio.','Só um barco ainda tem motor: o '+b+'.','Comandante '+d+', não pare. E não olhe para a água.'],
  epi:(d,b)=>['O último porto apareceu quando o céu já clareava.','Com o primeiro sol, a névoa verde se desfez.','Os mortos voltaram para o silêncio da mata.','Nas seis cidades, contam a história do '+b+'.','Comandante '+d+', você trouxe o amanhecer. Por enquanto…']},
 halloween:{sons:['coruja','bruxa'],botao:'🎃 Zarpar se tiver coragem',
  pro:(d,b)=>['Na noite de 31 de outubro, o rio mudou de cor.','As folhas ficaram laranja. A lua ficou enorme.','Do meio do igarapé, alguém chamou pelo nome…','Barcos que sumiram há cem anos voltaram a navegar.','As abóboras boiam acesas: quem as recolhe, quebra o feitiço.','Comandante '+d+', leve o '+b+' pelas seis cidades.','Doces ou travessuras?'],
  epi:(d,b)=>['A última abóbora se apagou no porto.','Os barcos fantasmas tocaram o apito e sumiram na neblina.','A bruxa deu uma volta na lua, só para se despedir.','Comandante '+d+', o feitiço sobre o rio foi quebrado.','Até o próximo 31 de outubro, '+b+'…']},
 macacos:{sons:['cavalos','guerra'],botao:'⚓ Assumir o leme',
  pro:(d,b)=>['Ninguém sabe dizer o dia exato.','Os rádios das comunidades ficaram mudos, um depois do outro.','Quando a névoa baixou sobre o Amazonas, ouviram-se cascos nas ruas…','…e quem montava os cavalos não era gente.','Seis cidades. Seis postos de guarda. Uma só lei: os macacos mandam.','Resta o comandante '+d+', no leme do '+b+'.','Atravesse o reino. Chegue vivo.'],
  epi:(d,b)=>['O sexto posto de guarda ficou para trás.','Pela primeira vez, os tambores de guerra se calaram.','O velho gorila do porto olhou o '+b+' e abaixou a lança.','Comandante '+d+', o reino agora sabe: o rio é de quem tem coragem.','Mas, lá na mata, alguém ainda afia as lanças…']}};
