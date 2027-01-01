// Pessoas do jogo: corpo com rosto, cabelo e roupa; animadas na placa de vídeo (desenhadas em lote).
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import {id as TEMA} from './temas.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),CIMA=V(0,1,0);
function pinta(g,cor,parte){g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,c=new THREE.Color(cor),a=new Float32Array(n*3),p=new Float32Array(n).fill(parte);
 for(let i=0;i<n;i++)c.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.setAttribute('aParte',new THREE.BufferAttribute(p,1));return g}
/* parte: 0 tronco, 1 braço direito, 2 esquerdo, 3 perna direita, 4 esquerda, 5 cabeça */
function corpo(o){
 const l=[],poe=(g,cor,parte=0)=>l.push(pinta(g,cor,parte));
 const bola=(r,x,y,z,cor,parte,sx=1,sy=1,sz=1,w=8,h=6)=>{const g=new THREE.SphereGeometry(r,w,h);g.scale(sx,sy,sz);g.translate(x,y,z);poe(g,cor,parte)};
 const membro=(a,b,ra,rb,cor,parte)=>{const d=b.clone().sub(a),g=new THREE.CylinderGeometry(rb,ra,d.length(),8,1,true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(CIMA,d.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);poe(g,cor,parte);bola(rb,b.x,b.y,b.z,cor,parte,1,1,1,7,5)};
 const torno=(pts,cor,sz)=>{const g=new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),10);g.scale(1,1,sz);poe(g,cor)};
 const {pele,cabelo,blusa,calca,mulher}=o,larg=mulher?.9:1;
 for(const s of[1,-1]){const p=s>0?3:4,x=s*.052;
  membro(V(x,.49,0),V(x*1.05,.27,.004),.052*larg,.039,o.saia?pele:calca,p);membro(V(x*1.05,.27,.004),V(x*1.08,.04,0),.037,.026,o.curta||o.saia?pele:calca,p);
  bola(.034,x*1.08,.022,.022,o.sapato,p,.9,.65,1.6)}
 torno([[.04,.455],[.088*(mulher?1.08:1),.49],[.084*(mulher?1.04:1),.54]],o.vestido?blusa:calca,.7);
 torno(mulher?[[.082,.53],[.064,.6],[.092,.69],[.096,.745],[.06,.79],[.028,.805]]:[[.08,.53],[.076,.6],[.1,.69],[.11,.75],[.07,.79],[.03,.808]],blusa,.64);
 if(o.saia){const g=new THREE.CylinderGeometry(.078,.15,.26,12,1,true);g.scale(1,1,.75);g.translate(0,.4,0);poe(g,o.vestido?blusa:calca)}
 if(o.faixa){const g=new THREE.CylinderGeometry(.103*larg,.1*larg,.035,12,1,true);g.scale(1,1,.66);g.translate(0,.68,0);poe(g,o.faixa)}
 for(const s of[1,-1]){const p=s>0?1:2,om=V(s*.112*larg,.755,0),cot=V(s*.142,.61,-.004),mao=V(s*.155,.47,.018);
  bola(.04,om.x,om.y,om.z,blusa,p);membro(om,cot,.035,.027,blusa,p);membro(cot,mao,.025,.018,o.manga?blusa:pele,p);bola(.024,mao.x,mao.y-.016,mao.z,pele,p,.8,1.25,.9)}
 membro(V(0,.795,0),V(0,.85,.004),.032,.029,pele,5);
 bola(.066,0,.905,.004,pele,5,.95,1.14,.98,12,10);
 for(const s of[-1,1]){bola(.0115,s*.024,.916,.064,0xf4efe8,5,1.2,.8,.4,6,4);bola(o.zumbi?.011:.0065,s*.024,.916,.069,o.zumbi?0xff2a10:0x1c1210,5,1,1,.5,6,4);
  bola(.012,s*.025,.935,.063,cabelo,5,1.3,.3,.5,6,4);bola(.015,s*.063,.904,.002,pele,5,.5,1,.8,6,4)}
 bola(.011,0,.893,.069,pele,5,.9,1.2,.9,6,4);bola(.017,0,.868,.06,0x8f3b34,5,1.1,.32,.4,6,4);
 const calota=(r,ang,y,z,incl,cor)=>{const g=new THREE.SphereGeometry(r,14,8,0,Math.PI*2,0,ang);g.rotateX(incl);g.translate(0,y,z);poe(g,cor,5)};
 calota(.072,1.55,.922,-.002,-.5,cabelo);
 if(o.pelo==='longo'){bola(.064,0,.87,-.035,cabelo,5,1.12,1.35,.62);bola(.05,0,.79,-.055,cabelo,5,1.1,1.1,.45)}
 if(o.pelo==='rabo'){bola(.03,0,.93,-.075,cabelo,5);membro(V(0,.92,-.082),V(0,.79,-.1),.024,.012,cabelo,5)}
 if(o.pelo==='coque')bola(.038,0,.975,-.045,cabelo,5);
 if(o.bone){calota(.076,1.25,.936,0,-.12,o.bone);bola(.045,0,.955,.075,o.bone,5,1.1,.16,.9)}
 if(o.palha){const d=new THREE.CylinderGeometry(.128,.128,.008,14);d.translate(0,.955,0);poe(d,0xd9b66a,5);const c=new THREE.CylinderGeometry(.048,.072,.06,12);c.translate(0,.986,0);poe(c,0xd9b66a,5);const f=new THREE.CylinderGeometry(.069,.073,.016,12,1,true);f.translate(0,.968,0);poe(f,0x8a2b22,5)}
 if(o.zumbi){bola(.022,.035,.95,.052,0x5a0e0e,5,1.3,.7,.5);bola(.03,-.05,.66,.066,0x5a0e0e,0,1,1.4,.3);bola(.022,.04,.58,.06,0x2a1a10,0,1.4,.8,.3)}
 if(o.macaco){bola(.047,0,.877,.05,0xc29a72,5,1.05,.8,.75);for(const s of[-1,1]){bola(.03,s*.07,.915,0,pele,5,.55,1,.8);bola(.017,s*.078,.915,.012,0xc29a72,5,.4,.9,.7);bola(.01,s*.014,.89,.088,0x140c08,5)}
  bola(.03,0,.945,.05,pele,5,1.9,.45,.7);bola(.016,0,.858,.085,0x2a120c,5,1.6,.3,.4);bola(.07,0,.69,.045,0xa8825c,0,.9,1.25,.45);
  membro(V(0,.5,-.06),V(.02,.36,-.17),.022,.014,pele,0);membro(V(.02,.36,-.17),V(.07,.42,-.23),.014,.01,pele,0)}
 if(o.chapeu){const d=new THREE.CylinderGeometry(.13,.13,.01,14);d.translate(0,.962,0);poe(d,0x17101f,5);const c=new THREE.ConeGeometry(.075,.2,12);c.translate(0,1.06,0);poe(c,0x241438,5);const f=new THREE.CylinderGeometry(.062,.07,.025,12,1,true);f.translate(0,.98,0);poe(f,0xf07a10,5)}
 if(o.abobora){bola(.11,0,.915,.004,0xf0700c,5,1.08,.95,1,12,9);for(const s of[-1,1])bola(.02,s*.038,.937,.104,0xffe23a,5,1,1,.4,4,3);bola(.04,0,.878,.102,0xffe23a,5,1.3,.3,.4,8,4);bola(.016,0,1.025,0,0x3f6a18,5,.7,2,.7)}
 if(o.lencol){const g=new THREE.CylinderGeometry(.09,.2,.82,14,1,true);g.translate(0,.46,0);poe(g,0xf2f0ff);bola(.093,0,.9,0,0xf2f0ff,5,1,1.15,1,12,9);for(const s of[-1,1])bola(.018,s*.033,.92,.088,0x120a1e,5,.9,1.4,.4);bola(.02,0,.87,.09,0x120a1e,5,1,1.3,.4)}
 if(o.capa){const g=new THREE.CylinderGeometry(.11,.2,.55,12,1,true,Math.PI*.55,Math.PI*.9);g.translate(0,.5,-.01);poe(g,0x14060a);const c=new THREE.CylinderGeometry(.075,.1,.06,12,1,true,Math.PI*.6,Math.PI*.8);c.translate(0,.82,0);poe(c,0xb00f1a)}
 if(o.gorro){const c=new THREE.ConeGeometry(.072,.16,10);c.rotateZ(-.22);c.translate(.012,1.035,0);poe(c,0xd61f2c,5);const a=new THREE.CylinderGeometry(.072,.075,.028,12,1,true);a.translate(0,.958,0);poe(a,0xffffff,5);bola(.022,.035,1.11,0,0xffffff,5)}
 if(o.noel){bola(.055,0,.845,.048,0xffffff,5,1.05,1.1,.6);bola(.03,0,.875,.07,0xffffff,5,1.6,.35,.5)}
 return mergeGeometries(l)}

const P=[0x8a5636,0xa86f48,0xc08a62,0x6e432c,0xd9a882,0x9b6441];
const MODELOS=[
 {pele:P[0],cabelo:0x15100e,blusa:0xc4161c,calca:0x31425f,sapato:0x2a2320,curta:false},
 {pele:P[1],cabelo:0x1d1411,blusa:0x1554c0,calca:0xc9b58c,sapato:0x6b4a33,curta:true,bone:0x10316e},
 {pele:P[2],cabelo:0x2b1a12,blusa:0xf2f0e8,calca:0x2f5580,sapato:0xeeeeea,mulher:true,pelo:'longo'},
 {pele:P[0],cabelo:0x140e0c,blusa:0xd9272e,calca:0xd9272e,sapato:0x7a4a2c,mulher:true,saia:true,vestido:true,pelo:'longo',faixa:0xf6f2ea},
 {pele:P[3],cabelo:0x0f0b0a,blusa:0x2f8f4e,calca:0x57504a,sapato:0x33261d,curta:true},
 {pele:P[4],cabelo:0x6a4a2a,blusa:0xf0b429,calca:0x2b2b33,sapato:0x8b2f2a,mulher:true,pelo:'rabo'},
 {pele:P[5],cabelo:0x9c968c,blusa:0xd8d2c2,calca:0x4a4038,sapato:0x2a2320,palha:true,manga:true},
 {pele:P[1],cabelo:0x20130f,blusa:0x7b3fa0,calca:0x223a66,sapato:0x5a3a28,mulher:true,saia:true,pelo:'coque'},
 {pele:P[3],cabelo:0x100c0b,blusa:0x1d6fd8,calca:0xf1ede2,sapato:0x1d2f55,mulher:true,pelo:'longo',curta:true},
 {pele:P[2],cabelo:0x18100d,blusa:0xe86a1c,calca:0x3b4a63,sapato:0x24201e,curta:true,bone:0xb3161d}];
const meio=(c,k,t)=>new THREE.Color(c).lerp(new THREE.Color(k),t).getHex();
/* cópia sem a maquiagem do tema: sobreviventes e prisioneiros continuam gente */
const HUMANOS=MODELOS.map(m=>({...m}));
MODELOS.forEach((m,i)=>{
 if(TEMA==='zumbi')Object.assign(m,{zumbi:true,pele:[0x8fae68,0x7d9a78,0xa3b37a][i%3],blusa:meio(m.blusa,0x2e2a26,.6),calca:meio(m.calca,0x2a2620,.55),sapato:0x1a1612,bone:0,palha:false,cabelo:0x1c1a14});
 if(TEMA==='halloween'){const q=i%5;if(q===0||q===3)Object.assign(m,{chapeu:true,bone:0,palha:false,blusa:q?0x5a1f86:0x1c1424});if(q===1)Object.assign(m,{abobora:true,bone:0,blusa:0x1a1420,calca:0x1a1420});if(q===2)Object.assign(m,{lencol:true,pelo:null});if(q===4)Object.assign(m,{capa:true,pele:0xd9d4e0,cabelo:0x0c0808,blusa:0x14101a,calca:0x14101a,palha:false,bone:0})}
 if(TEMA==='natal'){if(i%5===2)Object.assign(m,{gorro:true,noel:true,blusa:0xd61f2c,calca:0xd61f2c,sapato:0x1a1412,bone:0,palha:false,faixa:0x1a1412,manga:true});else if(i%2===0||i===3)Object.assign(m,{gorro:true,bone:0,palha:false})}
 if(TEMA==='macacos'){const pelo=[0x3a2616,0x5a3a1e,0x241a14,0x6e4a28][i%4],couro=[0x6a4a24,0x40502a,0x7a3a1c,0x3e3428][(i>>1)%4];Object.assign(m,{macaco:true,pele:pelo,cabelo:pelo,blusa:couro,calca:meio(couro,0x1a120a,.35),sapato:pelo,mulher:false,saia:false,vestido:false,pelo:null,bone:0,palha:false,curta:true,manga:false,faixa:i%3?0:0xc8a04a})}});
let geos=null,geosH=null;
const uT={value:0};
const ANIM=zumbi=>`attribute float aParte;attribute vec2 aAnim;uniform float uT;
vec3 giraX(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z);}
vec3 giraY(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z);}
vec3 giraZ(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);}
/* modos: 0 parado conversando, 1 acenando, 2 andando, 3 dançando, 4 atirando (mira e recua) */
vec3 mexe(vec3 v,float eNormal){
 float f=aAnim.x,m=aAnim.y,lado=(aParte==1.||aParte==3.)?1.:-1.;vec3 piv=vec3(0.);float ax=0.,ay=0.,az=0.;
 if(aParte==1.||aParte==2.){piv=vec3(lado*.112,.755,0.);
  ax=sin(uT*1.6+f*3.+lado)*.09;az=lado*.03;
  if(m==1.&&aParte==1.){float w=smoothstep(-.5,.1,sin(uT*.7+f*5.));az=mix(az,2.55+sin(uT*8.+f)*.38,w);ax*=1.-w;}
  if(m==2.)ax=lado*sin(uT*6.+f)*.5;
  if(m==3.){az=lado*(2.2+sin(uT*5.2+f+lado)*.55);ax=-.25;}
  if(m==4.){float rec=step(.93,fract(uT*1.9+f*1.37));ax=(aParte==1.?-1.48:-1.28)+rec*.07+sin(uT*2.2+f*3.)*.02;az=aParte==1.?-.12:.32;}}
${zumbi?' if(aParte==1.||aParte==2.){ax=-1.42+sin(uT*2.3+f+lado)*.16;az=lado*.05;}':''}
 if(aParte==3.||aParte==4.){piv=vec3(lado*.052,.49,0.);if(m==2.)ax=-lado*sin(uT*6.+f)*.5;if(m==4.)ax=lado*.3;}
 if(aParte==5.){piv=vec3(0.,.82,0.);ay=sin(uT*.55+f*4.)*.55*(m==2.?.3:1.);ax=sin(uT*1.1+f)*.05;if(m==4.){ay*=.2;ax=.1;}}
 vec3 q=eNormal>.5?v:v-piv;q=giraY(giraZ(giraX(q,ax),az),ay);
 if(eNormal>.5)return q;q+=piv;
 float alto=max(0.,q.y-.25);
 q.x+=sin(uT*(m==3.?5.2:1.05)+f*2.)*(m==3.?.045:.016)*alto;
 q.y+=m==2.?abs(cos(uT*6.+f))*.018:m==3.?abs(sin(uT*5.2+f))*.035:sin(uT*2.1+f)*.004*step(.55,q.y);
 return q;}`;
function fazMaterial(zumbi){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader=ANIM(zumbi)+'\n'+s.vertexShader
  .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=mexe(objectNormal,1.);')
  .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=mexe(transformed,0.);')};
 m.customProgramCacheKey=()=>'gente'+zumbi;return m}
const material=fazMaterial(TEMA==='zumbi'),materialH=TEMA==='zumbi'?fazMaterial(false):material;

const andando=[],O=new THREE.Object3D();
function coloca(mesh,i,p){O.position.set(p.x,p.y,p.z);O.rotation.set(0,p.ry||0,0);O.scale.setScalar(p.h);O.updateMatrix();mesh.setMatrixAt(i,O.matrix)}
/* lista: {x,y,z,h:altura,ry,modo,modelo,ate:[x,z],vel} — cria um lote por modelo dentro de "destino" */
export function povoa(destino,lista){
 geos=geos||MODELOS.map(corpo);
 const porModelo=new Map();lista.forEach((p,i)=>{const m=(p.modelo??i*7+3)%MODELOS.length+(p.humano?100:0);(porModelo.get(m)||porModelo.set(m,[]).get(m)).push(p)});
 for(const[m,l]of porModelo){
  const base=m>=100?(geosH=geosH||HUMANOS.map(corpo))[m-100]:geos[m],g=new THREE.BufferGeometry();for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);
  const anim=new Float32Array(l.length*2);l.forEach((p,i)=>{anim[i*2]=(p.x*7.31+p.z*3.17+i*1.93)%6.28;anim[i*2+1]=p.ate?2:p.modo||0});
  g.setAttribute('aAnim',new THREE.InstancedBufferAttribute(anim,2));
  const mesh=new THREE.InstancedMesh(g,m>=100?materialH:material,l.length);mesh.receiveShadow=true;mesh.frustumCulled=false;
  l.forEach((p,i)=>{coloca(mesh,i,p);if(p.ate){const dx=p.ate[0]-p.x,dz=p.ate[1]-p.z,d=Math.hypot(dx,dz);andando.push({mesh,i,p:{...p},x0:p.x,z0:p.z,dx:dx/d,dz:dz/d,d,s:(Math.abs(p.x*3.7+p.z)%1)*d,ida:i%2?1:-1,vel:p.vel||.45})}});
  destino.add(mesh)}}
export function animaGente(t,dt){
 uT.value=t;
 for(const a of andando){let v=true;for(let o=a.mesh.parent;o;o=o.parent)if(!o.visible){v=false;break}if(!v)continue;
  a.s+=a.vel*dt*a.ida;if(a.s>a.d){a.s=a.d;a.ida=-1}else if(a.s<0){a.s=0;a.ida=1}
  a.p.x=a.x0+a.dx*a.s;a.p.z=a.z0+a.dz*a.s;a.p.ry=Math.atan2(a.dx*a.ida,a.dz*a.ida);coloca(a.mesh,a.i,a.p);a.mesh.instanceMatrix.needsUpdate=true}}
