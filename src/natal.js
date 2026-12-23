// Tema "Natal na Amazônia": peças em 3D e efeitos próprios do jogo (desenho original).
import * as THREE from 'three';

const cache=new Map();
const M=(cor,brilho=0,rug=.7)=>{const k=cor+'_'+brilho;if(!cache.has(k))cache.set(k,new THREE.MeshStandardMaterial({color:cor,roughness:rug,emissive:cor,emissiveIntensity:brilho}));return cache.get(k)};
const esfera=new THREE.SphereGeometry(1,12,9),caixa=new THREE.BoxGeometry(1,1,1);
function p(g,geo,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o}
const cil=(a,b,h,s=10)=>new THREE.CylinderGeometry(a,b,h,s),con=(r,h,s=10)=>new THREE.ConeGeometry(r,h,s);
const CORES=[0xff2a2a,0xffd23f,0x35d060,0x3a8cff,0xff70d0,0xffffff];

export function presente(r=.3,i=0){const g=new THREE.Group(),[a,b]=[[0xd61f2c,0xffd23f],[0x1e8a3c,0xffffff],[0x2458c8,0xffd23f],[0xffc21e,0xd61f2c]][i%4];
 p(g,caixa,M(a,.35),0,0,0,r*1.7,r*1.5,r*1.7);p(g,caixa,M(a,.35),0,r*.8,0,r*1.85,r*.28,r*1.85);
 p(g,caixa,M(b,.6),0,r*.05,0,r*.34,r*1.85,r*1.9);p(g,caixa,M(b,.6),0,r*.05,0,r*1.9,r*1.85,r*.34);
 for(const s of[-1,1]){const l=p(g,new THREE.TorusGeometry(r*.34,r*.11,6,12),M(b,.6),s*r*.3,r*1.15,0);l.rotation.y=.3*s;l.rotation.z=s*.55}
 return g}

export function pinheiro(e=1,bolas=14){const g=new THREE.Group(),verde=M(0x1d6b34,.18);
 p(g,cil(.09,.12,.35,6),M(0x5a3a1e),0,.17,0);
 [[.62,.75,.62],[.48,.68,1.05],[.33,.6,1.45]].forEach(([r,h,y])=>p(g,con(r,h,9),verde,0,y,0));
 for(let i=0;i<bolas;i++){const k=i/bolas,a=i*2.4,r=.56*(1-k*.85),y=.4+k*1.3;p(g,esfera,M(CORES[i%5],1),Math.cos(a)*r,y,Math.sin(a)*r,.055)}
 const est=p(g,new THREE.OctahedronGeometry(.14),M(0xffe23a,2),0,1.85,0);est.scale.z=.5;
 g.scale.setScalar(e);return g}

/* no lugar do tronco: árvore de Natal caída, atravessada no rio (mesma largura) */
export function arvoreCaida(){const g=new THREE.Group(),verde=M(0x1d6b34,.3);
 p(g,cil(.17,.2,.55,8),M(0x6a4324,.15),-1,.08,0).rotation.z=Math.PI/2;
 [[.46,.85,-.45],[.38,.8,.1],[.29,.7,.62]].forEach(([r,h,x])=>{const c=p(g,con(r,h,9),verde,x,.1,0);c.rotation.z=-Math.PI/2});
 for(let i=0;i<12;i++){const x=-.7+i*.14,r=.42*(1-i/16);p(g,esfera,M(CORES[i%5],1.1),x,.1+r*.8,Math.sin(i*2.2)*r*.7,.075)}
 p(g,new THREE.OctahedronGeometry(.2),M(0xffe23a,2),1.12,.16,0);return g}

export function gorro(r=.2){const g=new THREE.Group();
 const c=p(g,con(r,r*2,12),M(0xd61f2c,.35),0,r*.95,0);c.rotation.z=-.16;
 p(g,new THREE.TorusGeometry(r*.92,r*.24,8,16),M(0xffffff,.45),0,0,0).rotation.x=Math.PI/2;
 p(g,esfera,M(0xffffff,.45),r*.34,r*1.95,0,r*.3);return g}

/* no lugar do jacaré: o próprio jacaré, de gorro (cabeça para +x; "rabo" se mexe) */
export function jacareNoel(g,rabo){const couro=M(0x3f7a30,.15),barriga=M(0x9bb45a),olho=M(0xffe23a,1),preto=M(0x101008);
 p(g,esfera,couro,0,.02,0,.68,.22,.32);p(g,esfera,barriga,0,-.06,0,.6,.16,.28);p(g,esfera,couro,.62,.1,0,.3,.17,.23);p(g,caixa,couro,.98,.08,0,.52,.14,.24);
 for(const s of[-1,1]){p(g,esfera,couro,.7,.25,s*.12,.09);p(g,esfera,olho,.74,.28,s*.13,.055);p(g,esfera,preto,.785,.29,s*.135,.025);p(g,esfera,preto,1.22,.17,s*.06,.03);
  for(let i=0;i<4;i++){const d=p(g,con(.025,.09,4),M(0xffffff,.3),.82+i*.11,.0,s*.115);d.rotation.x=Math.PI}}
 const c=gorro(.17);c.position.set(.5,.3,0);c.rotation.z=.2;g.add(c);
 for(let i=0;i<5;i++){p(rabo,esfera,couro,-.1-i*.17,0,0,.17-i*.022,.13-i*.016,.19-i*.03);p(rabo,con(.05-i*.006,.13,4),couro,-.1-i*.17,.14-i*.018,0)}
 p(g,caixa,M(0xd61f2c,.35),.34,.14,0,.12,.14,.5);return g}

export function guirlanda(r=.24){const g=new THREE.Group();
 p(g,new THREE.TorusGeometry(r,r*.3,8,18),M(0x1d6b34,.25));
 for(let i=0;i<8;i++){const a=i*Math.PI/4;p(g,esfera,M(CORES[i%2?0:1],1),Math.cos(a)*r,Math.sin(a)*r,r*.3,r*.13)}
 for(const s of[-1,1]){const l=p(g,con(r*.3,r*.65,4),M(0xd61f2c,.5),s*r*.32,-r*.95,r*.35);l.rotation.z=s*Math.PI/2}
 p(g,esfera,M(0xd61f2c,.5),0,-r*.95,r*.35,r*.17);return g}

export function papaiNoel(){const g=new THREE.Group(),verm=M(0xd61f2c,.3),branco=M(0xf6f4ee,.35),pele=M(0xe0a585,.15),preto=M(0x1a1412);
 for(const s of[-1,1]){p(g,cil(.15,.17,.45,8),verm,s*.2,.3,0);p(g,esfera,preto,s*.2,.09,.07,.17,.12,.25);const b=p(g,cil(.1,.13,.7,8),verm,s*.55,1.05,0);b.rotation.z=s*(s>0?2.3:.5);p(g,esfera,preto,s*(s>0?.82:.71),s>0?1.3:.74,0,.11)}
 p(g,esfera,verm,0,.82,0,.48,.52,.42);p(g,new THREE.TorusGeometry(.46,.07,8,20),preto,0,.72,0).rotation.x=Math.PI/2;p(g,caixa,M(0xffd23f,.8),0,.72,.5,.17,.14,.05);
 p(g,esfera,pele,0,1.48,0,.27);p(g,esfera,branco,0,1.3,.17,.28,.27,.16);p(g,esfera,branco,0,1.44,.27,.17,.06,.08);p(g,esfera,M(0xd86a5a),0,1.5,.28,.06);
 for(const s of[-1,1])p(g,esfera,preto,s*.09,1.56,.25,.032);
 const c=gorro(.27);c.position.set(0,1.66,0);g.add(c);
 p(g,esfera,M(0x9a2430,.2),-.34,1.18,-.32,.34,.4,.3);const pr=presente(.11,1);pr.position.set(-.38,1.6,-.28);g.add(pr);return g}

/* trenó com quatro renas, olhando para +x */
export function treno(){const g=new THREE.Group(),verm=M(0xd61f2c,.7),ouro=M(0xffd23f,1.1),pelo=M(0x9a6a3a,.45),chifre=M(0xf0dcae,.6);
 p(g,caixa,verm,-1.6,.15,0,1.3,.5,.8);p(g,caixa,verm,-2.2,.6,0,.2,.6,.8);
 for(const z of[-.45,.45]){p(g,caixa,ouro,-1.55,-.28,z,1.8,.07,.07);p(g,new THREE.TorusGeometry(.22,.04,6,10,Math.PI*1.3),ouro,-.66,-.06,z).rotation.z=-Math.PI/2}
 const n=papaiNoel();n.scale.setScalar(.6);n.position.set(-1.7,.15,0);n.rotation.y=Math.PI/2;g.add(n);
 for(let i=0;i<4;i++){const r=new THREE.Group(),x=.3+Math.floor(i/2)*1.35,z=i%2?.35:-.35;
  p(r,esfera,pelo,0,0,0,.42,.22,.18);p(r,cil(.07,.1,.38,6),pelo,.36,.2,0).rotation.z=-.7;p(r,esfera,pelo,.52,.38,0,.17,.12,.11);
  for(const s of[-1,1]){const c=p(r,cil(.018,.026,.34,4),chifre,.48,.6,s*.09);c.rotation.x=s*.5;p(r,cil(.012,.018,.18,4),chifre,.57,.66,s*.13).rotation.z=-.9}
  [[.26,.5],[.14,-.3],[-.24,.4],[-.34,-.5]].forEach(([px,a])=>{const q=p(r,cil(.035,.025,.42,5),pelo,px,-.3,0);q.rotation.z=a});
  if(i===3)p(r,esfera,M(0xff1a10,3),.69,.39,0,.07);
  r.position.set(x,.2+Math.floor(i/2)*.12,z);g.add(r)}
 p(g,caixa,ouro,.4,.22,0,2.8,.025,.025);
 g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.material.fog=false}});return g}

const pontinho=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),q=g.createRadialGradient(16,16,0,16,16,16);
 q.addColorStop(0,'#fff');q.addColorStop(.4,'#fffc');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,32,32);return t=new THREE.CanvasTexture(c)}})();
function pontos(pos,cores,size,aditivo=true){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));if(cores)g.setAttribute('color',new THREE.BufferAttribute(cores,3));
 const o=new THREE.Points(g,new THREE.PointsMaterial({size,map:pontinho(),vertexColors:!!cores,transparent:true,depthWrite:false,fog:false,blending:aditivo?THREE.AdditiveBlending:THREE.NormalBlending}));o.frustumCulled=false;return o}

/* pisca-pisca em volta do convés de cada barco */
export function piscaPisca(modelo){const b=new THREE.Box3().setFromObject(modelo),cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2,
  rx=(b.max.x-b.min.x)*.53,rz=(b.max.z-b.min.z)*.46,alto=b.max.y-b.min.y,pos=[],cores=[],c=new THREE.Color();
 for(const h of[.16,.32,.47]){const y=b.min.y+alto*h,n=60;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a),z=Math.sin(a);
   pos.push(cx+Math.sign(x)*Math.pow(Math.abs(x),.35)*rx,y-Math.abs(Math.sin(i*1.6))*.06,cz+Math.sign(z)*Math.pow(Math.abs(z),.6)*rz);c.set(CORES[(i+(h>.25?2:0))%5]);cores.push(c.r,c.g,c.b)}}
 const o=pontos(new Float32Array(pos),new Float32Array(cores),.34);modelo.add(o);return o}

/* neve mágica de Natal caindo sobre a floresta + o trenó cruzando o céu */
export function ceuDeNatal(scene){
 const n=420,pos=new Float32Array(n*3),dados=[];
 for(let i=0;i<n;i++){dados.push([Math.random()*44-22,Math.random()*15,Math.random()*-55+9,.5+Math.random()*.8,Math.random()*7])}
 const neve=pontos(pos,null,.13,false);scene.add(neve);
 const voo=treno();voo.visible=false;scene.add(voo);
 const m=60,rp=new Float32Array(m*3),rc=new Float32Array(m*3),rastro=pontos(rp,rc,.45);scene.add(rastro);let ri=0;
 return(t,dt,ativo)=>{
  for(let i=0;i<n;i++){const d=dados[i];d[1]-=d[3]*dt;if(d[1]<0)d[1]+=15;pos[i*3]=d[0]+Math.sin(t*.8+d[4])*.5;pos[i*3+1]=d[1];pos[i*3+2]=d[2]}
  neve.geometry.attributes.position.needsUpdate=true;
  const k=(t%19)/7.5,passa=ativo&&k<1,sentido=Math.floor(t/19)%2?-1:1;voo.visible=passa;
  if(passa){voo.position.set(sentido*(-17+34*k),5.4+Math.sin(k*Math.PI)*2.2+Math.sin(t*3)*.15,-24);voo.rotation.set(0,sentido>0?0:Math.PI,Math.cos(k*Math.PI)*.18);voo.scale.setScalar(1.25)}
  for(let i=0;i<m;i++){rc[i*3]*=.95;rc[i*3+1]*=.94;rc[i*3+2]*=.9;rp[i*3+1]-=dt*.5}
  if(passa){rp[ri*3]=voo.position.x-sentido*3;rp[ri*3+1]=voo.position.y+Math.random()*.4-.2;rp[ri*3+2]=-24;rc[ri*3]=1;rc[ri*3+1]=.85;rc[ri*3+2]=.4;ri=(ri+1)%m}
  rastro.geometry.attributes.position.needsUpdate=rastro.geometry.attributes.color.needsUpdate=true}}

/* presentes voando do barco para o trapiche na chegada */
export function entrega(G,origem){const l=Array.from({length:7},(_,i)=>{const o=presente(.2,i);o.visible=false;G.add(o);return o});
 return t=>l.forEach((o,i)=>{const k=(t*.55+i/l.length)%1,de=origem(),x=2.3+(i*1.37)%3.4,z=-6+(i*2.3)%7;
  o.visible=true;o.position.set(de.x+(x-de.x)*k,2+(.9-2)*k+Math.sin(k*Math.PI)*2.6,de.z+(z-de.z)*k);o.rotation.set(k*6,k*9,0);o.scale.setScalar(k>.9?(1-k)*10:1)})}
