// Barcos dos temas apocalípticos: destroços à deriva (Mortos-Vivos) e barcos roubados pelos macacos.
import * as THREE from 'three';
import {carranca} from './temas.js';

const mats=new Map();
const M=(cor,brilho=0)=>{const k=cor+'_'+brilho;if(!mats.has(k))mats.set(k,new THREE.MeshStandardMaterial({color:cor,roughness:.85,emissive:cor,emissiveIntensity:brilho}));return mats.get(k)};
const caixa=new THREE.BoxGeometry(1,1,1),bola=new THREE.SphereGeometry(1,10,8),tora=new THREE.CylinderGeometry(1,1,1,9);
const p=(g,geo,m,x,y,z,a=1,b=a,c=a)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(a,b,c);g.add(o);return o};

/* casco sujo, queimado, sem cor */
const velhos=new Map();
function envelhece(m){if(Array.isArray(m))return m.map(envelhece);
 if(!velhos.has(m)){const n=m.clone();if(n.color)n.color.multiply(new THREE.Color(0x66705a));if(n.emissive)n.emissive.setHex(0);velhos.set(m,n)}return velhos.get(m)}

function zumbi(){const g=new THREE.Group(),pele=M(0x93bd6c,.35),roupa=M(0x4a3f58,.15),olho=M(0xff3020,2);
 p(g,caixa,roupa,0,.48,0,.34,.5,.22);for(const s of[-1,1]){p(g,caixa,roupa,s*.1,.12,0,.12,.28,.12);
  p(g,caixa,pele,s*.2,.66,.3,.09,.09,.5);p(g,bola,olho,s*.07,.95,.17,.035)}
 p(g,bola,pele,0,.9,0,.19);return g}
function macaco(){const g=new THREE.Group(),pelo=M(0x4a301c,.25);
 p(g,bola,pelo,0,.34,0,.24,.3,.22);for(const s of[-1,1]){p(g,tora,pelo,s*.27,.68,0,.055,.5,.055).rotation.z=-s*.5;p(g,caixa,pelo,s*.12,.08,.03,.12,.2,.14)}
 const c=carranca();c.position.set(0,.82,.04);c.rotation.y=Math.PI;c.scale.setScalar(1.25);g.add(c);return g}

const fumacaM=new THREE.MeshBasicMaterial({color:0x6f756a,transparent:true,opacity:.34,depthWrite:false});

/* c já vem virado com a proa para quem chega; nas coordenadas do recreio, a proa é -z */
function recreio(c,pecas,z){
 for(const[i,o]of pecas.entries()){const k=o.clone();k.traverse(a=>{a.castShadow=false;if(z&&a.material)a.material=envelhece(a.material)});c.add(k)}
 const lugares=[[-.45,2.72,-1.2],[.4,2.72,.3],[-.2,2.72,1.4],[.1,.95,-2.75]];
 lugares.forEach(([x,y,zz],i)=>{const q=z?zumbi():macaco();q.name='tripulante'+i;q.position.set(x,y,zz);q.rotation.y=Math.PI+(i%2?.6:-.5);q.scale.setScalar(1.15);q.userData.y=y;c.add(q)});
 c.scale.setScalar(.6)}

export function destroco(type,pecas,TEMA){const g=new THREE.Group(),c=new THREE.Group(),z=TEMA==='zumbi';c.rotation.y=Math.PI;g.add(c);
 const mad=M(z?0x574a36:0x8a5a34,.18),escura=M(z?0x2c281c:0x55361c,.1);
 if(type==='recreio'){recreio(c,pecas,z);
  if(z){c.rotation.z=.11;c.position.y=-.1; /* adernado, fazendo água */
   for(const[x,y,zz,ry,rz]of[[.7,1.5,-1.4,.5,.9],[-.8,1.1,.6,-.3,-1.1],[.2,2.95,.9,1.1,1.45]]){const t=p(g,caixa,escura,x*.6,y*.9,zz*.6,.09,1.1,.09);t.rotation.set(0,ry,rz)}
   for(let i=0;i<6;i++){const f=p(g,bola,fumacaM,.15,1.5,-.2,.2);f.name='fumaca'+i}}}
 else if(z){ /* canoa rachada, meio afundada, com um morto agarrado */
  p(c,caixa,mad,0,.12,-.55,.8,.26,1).rotation.set(.12,.1,.18);p(c,caixa,mad,.1,.04,.65,.78,.26,.95).rotation.set(-.2,-.22,-.12);
  for(const[x,zz,a]of[[-.45,0,.7],[.5,.1,-.5],[0,.15,1.4]])p(c,caixa,escura,x,.2,zz,.08,.07,.85).rotation.y=a;
  const q=zumbi();q.name='tripulante0';q.position.set(0,.2,-.4);q.userData.y=.2;q.scale.setScalar(1.05);c.add(q);
  for(const s of[-1,1])p(c,caixa,escura,s*.75,.02,s*.6,.12,.08,.5).rotation.y=s}
 else{ /* balsa de toras tomada pelo bando */
  for(let i=-3;i<=3;i++){const l=p(c,tora,i&1?mad:escura,i*.27,.08,(i&1)*.1,.13,2-Math.abs(i)*.1,.13);l.rotation.x=Math.PI/2}
  for(const zz of[-.6,.6])p(c,caixa,escura,0,.23,zz,1.85,.06,.12);
  p(c,tora,mad,0,.8,0,.035,1.3,.035);p(c,caixa,M(0x8a1c10,.4),.3,1.26,0,.55,.34,.02);
  [[-.55,.2,-.45],[.55,.2,0],[-.15,.2,.55]].forEach(([x,y,zz],i)=>{const q=macaco();q.name='tripulante'+i;q.position.set(x,y,zz);q.rotation.y=i*2.1;q.userData.y=y;c.add(q)})}
 return g}

/* movimento de cada quadro: rumo, área de colisão e tripulação. o.larg e o.comp acompanham o ângulo do casco */
const BASE={recreio:[25,42],canoa:[17,28]};
export function navega(o,t,dt,TEMA){const g=o.m,u=g.userData;
 if(!u.partes){u.partes=[];u.fumaca=[];g.traverse(a=>{if(a.name.startsWith('tripulante'))u.partes.push(a);else if(a.name.startsWith('fumaca'))u.fumaca.push(a)})}
 if(o.lado===undefined)o.lado=Math.random()<.5?-1:1;
 const zumbis=TEMA==='zumbi';
 if(zumbis){const a=o.lado*((o.type==='canoa'?.95:.7)+Math.sin(t*.45+o.ph)*.2),[w,h]=BASE[o.type],s=Math.abs(Math.sin(a)),k=Math.cos(a);
  g.rotation.y=a;o.larg=w*k+h*s*(o.type==='canoa'?.6:1);o.comp=h*k+w*s;
  u.partes.forEach((q,i)=>{q.rotation.z=Math.sin(t*1.7+i*2)*.22;q.rotation.x=Math.sin(t*1.1+i)*.12});
  u.fumaca.forEach((f,i)=>{const v=(t*.35+i/u.fumaca.length)%1;f.position.set(.15+v*.7+Math.sin(v*7+i)*.12,1.45+v*2.2,-.2);f.scale.setScalar(.14+v*.38*(1-v*.4))})}
 else{u.partes.forEach((q,i)=>{const v=Math.max(0,Math.sin(t*7+i*1.9+o.ph));q.position.y=q.userData.y+v*.34;q.rotation.z=Math.sin(t*9+i)*.15});
  if(o.type==='canoa'){g.rotation.y=(t*.9+o.ph)*o.lado;o.larg=o.comp=30}
  else{ /* zigue-zague de uma margem à outra; perto do jogador o rumo trava, para dar tempo de desviar */
   if(o.y<300)o.v+=(180+Math.sin(t*1.15+o.ph)*80-o.x)*3*dt;
   g.rotation.y=Math.max(-.4,Math.min(.4,o.v/220));o.larg=25+Math.abs(g.rotation.y)*18}}}
