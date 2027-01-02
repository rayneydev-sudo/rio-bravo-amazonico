// Rio Bravo Amazônico — © 2026 Rayney da Silva Nascimento
import * as THREE from 'three';
import {Water} from 'three/examples/jsm/objects/Water.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import {povoa,animaGente} from './gente.js';
import {TEMAS,T,id as TEMA,tematico,trocaTema,tinge,premio,tronco,bicho,carranca,mascote,enfeite,astro,cavalaria,patrulha,posto,HISTORIAS,fantasma,cabecaMacaco,bananas,cranio,lapide,abobora} from './temas.js';
import {destroco,navega as deriva} from './apocalipse.js';
import {criaLanterna,olhos} from './lanterna.js';
import {piscaPisca,ceuDeNatal,entrega,pinheiro,papaiNoel,presente,guirlanda} from './natal.js';
import {SONS,SR,AMBIENTE,PAISAGEM} from './sons.js';
/* temas apocalípticos: a chegada ao porto segue o enredo, sem festa */
const APOCALIPSE=TEMA==='zumbi'||TEMA==='macacos';
const FOGUEIRAS=[[2,.54,-6.2],[6,.54,-1],[2,.54,1.8],[3.45,.84,-12.5],[5,.84,-15.5],[-7,.9,-19.6],[9.5,.9,-19.6]];
const TIROS=[];/* clarões e traços dos soldados (tema zumbi) */
const LETRA=T.letra+',sans-serif';

const $=id=>document.getElementById(id);
/* ---------- viradas do rio e ilhas que dividem o caminho ---------- */
/* O mundo é desenhado curvado: perto do barco fica reto e lá na frente vira. uCurva = [distância, força, 0] */
const uCurva=new Float32Array(3);
THREE.ShaderChunk.common+=`
uniform vec3 uCurva;
float caminhoP(float d){return 9.*sin(d*.028)+4.*sin(d*.017+2.);}
float curvaX(float wz){float z=clamp(wz,-180.,20.),D=uCurva.x;return uCurva.y*(caminhoP(D-z)-caminhoP(D)+(.252*cos(D*.028)+.068*cos(D*.017+2.))*z);}
`;
THREE.ShaderChunk.project_vertex=THREE.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;',
`#ifdef SEM_CURVA
mvPosition = modelViewMatrix * mvPosition;
#else
vec4 mundo_=modelMatrix*mvPosition;mundo_.x+=curvaX(mundo_.z);mvPosition=viewMatrix*mundo_;
#endif`);
for(const k in THREE.ShaderLib)THREE.ShaderLib[k].uniforms.uCurva={value:uCurva};
/* quanto o rio está virando num ponto do caminho (positivo = direita) */
const virada=d=>-9*.028*.028*Math.sin(d*.028)-4*.017*.017*Math.sin(d*.017+2);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=7;const rnd=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(seed/2147483647)*(a-b)};

/* ---------- renderizador, céu e luz ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true,stencil:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
const nitidezBase=Math.min(devicePixelRatio||1,1.5),nitidezAlta=Math.min(devicePixelRatio||1,2),anisoMaximo=renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():8;
let nivelGrafico=0,envBase=0,ambienteGrafico=null;
function perfilMaterial(m){
 if(!m)return m;
 const aniso=nivelGrafico>=2?anisoMaximo:nivelGrafico===1?Math.min(12,anisoMaximo):8;
 for(const pp of['map','bumpMap','normalMap','roughnessMap','metalnessMap','emissiveMap'])if(m[pp])m[pp].anisotropy=aniso;
 if(m.roughness!==undefined){if(m.userData._r0===undefined)m.userData._r0=m.roughness;m.roughness=Math.max(.06,m.userData._r0*(nivelGrafico>=2?.68:nivelGrafico===1?.86:1))}
 if(m.metalness!==undefined){if(m.userData._m0===undefined)m.userData._m0=m.metalness;if(m.userData._m0>.04)m.metalness=nivelGrafico>=2?Math.min(1,m.userData._m0*1.45+.05):nivelGrafico===1?Math.min(1,m.userData._m0*1.18+.02):m.userData._m0}
 if(m.emissiveIntensity!==undefined&&m.emissiveMap){if(m.userData._e0===undefined)m.userData._e0=m.emissiveIntensity;m.emissiveIntensity=m.userData._e0*(nivelGrafico>=2?.55:nivelGrafico===1?.8:1)}
 return m}
function ajustaMateriais(){const v=new Set();scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(m&&!v.has(m)){v.add(m);perfilMaterial(m)}});return v}
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(T.nevoa,45,150);if(tematico)scene.add(astro());
const camera=new THREE.PerspectiveCamera(60,1,.1,2000);
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;
 camera.fov=camera.aspect<.8?68:55;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

const sunDir=V(.35,.2,-1).normalize();
const sky=new THREE.Mesh(new THREE.SphereGeometry(700,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{s:{value:sunDir},noite:{value:0},chuva:{value:0},flash:{value:0},nevoa:{value:0},detalhe:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 s;uniform float chuva,flash,nevoa,noite,detalhe;varying vec3 d;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);
 vec3 c=mix(vec3(${T.ceu[0]}),vec3(${T.ceu[1]}),smoothstep(0.,.14,y));c=mix(c,vec3(${T.ceu[2]}),smoothstep(.1,.55,y));
 vec2 q=v.xz/(y+.12);float k=n(q*vec2(1.2,2.5))*.6+n(q*vec2(3.,6.))*.3+n(q*9.)*.1+detalhe*n(q*vec2(7.,15.))*.18;
 c=mix(c,vec3(${T.ceu[3]}),smoothstep(.52,.82,k)*smoothstep(.02,.12,y)*.75);
 float a=max(dot(v,s),0.);${tematico?'':'c+=vec3(1.,.55,.2)*pow(a,40.)*.5+vec3(1.,.8,.5)*smoothstep(.9993,.9997,a)*2.;'}
 vec3 t=mix(vec3(.19,.23,.28),vec3(.05,.07,.11),smoothstep(0.,.45,y))+(k-.5)*.14;t=mix(t,vec3(.1,.13,.15),nevoa*(1.-smoothstep(0.,.3,y)));
 c=mix(c,t,chuva);c=mix(c,vec3(.006,.011,.022)+(k-.5)*.012,noite*.93)+vec3(.55,.62,.8)*flash*.6;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));scene.add(sky);
scene.add(new THREE.HemisphereLight(...T.hemi));
const sun=new THREE.DirectionalLight(...T.luz);
sun.position.set(10,14,4);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-16,right:16,top:25,bottom:-20,near:1,far:60});
sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;
sun.target.position.set(0,0,-10);scene.add(sun,sun.target);

/* ---------- texturas geradas ---------- */
function tex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
const speckle=(base,cols,n,sw,sh)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(rnd(w),rnd(h),rnd(sw,1),rnd(sh,1))}};
const mat=(o)=>perfilMaterial(new THREE.MeshStandardMaterial({roughness:.85,...o}));
const veg=(t,c=T.veg)=>{if(c){tinge(t.image,c);t.needsUpdate=true}return t};
const barkT=tex(128,128,speckle('#6a4a30',['#3d2a1b','#8a6644','#54391f'],900,3,22));
const bark=mat({map:barkT,bumpMap:barkT,bumpScale:3});
/* chão da várzea: manchas macias e folhas de capim, sem emenda entre os ladrilhos */
const groundT=tex(512,512,(g,w)=>{g.fillStyle='#41602a';g.fillRect(0,0,w,w);
 const repete=(x,y,r,f)=>{for(const dx of[-w,0,w])for(const dy of[-w,0,w])if(x+dx>-r&&x+dx<w+r&&y+dy>-r&&y+dy<w+r)f(x+dx,y+dy)};
 for(let i=0;i<150;i++){const x=rnd(w),y=rnd(w),r=rnd(80,22),c=['47,82,26','92,122,42','112,92,54','70,104,34','128,140,62'][i%5],a=rnd(.55,.2);
  repete(x,y,r,(px,py)=>{const q=g.createRadialGradient(px,py,0,px,py,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(px-r,py-r,r*2,r*2)})}
 g.lineCap='round';for(let i=0;i<2600;i++){const x=rnd(w),y=rnd(w),a=rnd(6.29),l=rnd(11,4),c=`hsla(${rnd(100,58)},${rnd(52,30)}%,${rnd(44,20)}%,.75)`,e=rnd(2.6,1);
  repete(x,y,14,(px,py)=>{g.strokeStyle=c;g.lineWidth=e;g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+Math.cos(a)*l*.5+2,py+Math.sin(a)*l*.5,px+Math.cos(a)*l,py+Math.sin(a)*l);g.stroke()})}},8,55);
const skinT=tex(128,128,speckle('#66753c',['#3d4a22','#87935a','#a39a62'],1100,5,5),2,2);
const skin=mat({map:skinT,bumpMap:skinT,bumpScale:5,roughness:.65});
function leafTex(a,b){const t=tex(256,256,(g,w)=>{for(let i=0;i<420;i++){const r=Math.sqrt(rnd())*112,q=rnd(6.29);
 g.save();g.translate(w/2+Math.cos(q)*r,w/2+Math.sin(q)*r);g.rotate(rnd(6.29));
 g.fillStyle=`hsl(${rnd(a,b)},${rnd(65,40)}%,${rnd(38,13)}%)`;g.beginPath();g.ellipse(0,0,14,6,0,0,7);g.fill();g.restore()}});
 t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return veg(t,T.veg2&&a>130?T.veg2:T.veg)}

/* ---------- água ---------- */
const normals=(()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),im=g.createImageData(n,n);
 const waves=Array.from({length:24},()=>({kx:Math.round(rnd(9,-9)),ky:Math.round(rnd(9,-9)),p:rnd(6.29)}));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let dx=0,dy=0;for(const w of waves){const l=Math.hypot(w.kx,w.ky)||1,v=Math.cos(6.2832*(w.kx*x+w.ky*y)/n+w.p)/l;dx+=w.kx/l*v;dy+=w.ky/l*v}
  const nv=V(-dx*.3,-dy*.3,1).normalize(),i=(y*n+x)*4;im.data.set([nv.x*127+128,nv.y*127+128,nv.z*127+128,255],i)}
 g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
function montaAgua(res,base){
 const w=new Water(base?base.geometry:new THREE.PlaneGeometry(14,440,4,220),{textureWidth:res,textureHeight:res,waterNormals:normals,
  sunDirection:sunDir,sunColor:T.sol,waterColor:T.agua||0x5a3b16,distortionScale:1.6,fog:true});
 w.rotation.x=-Math.PI/2;w.position.z=-90;w.material.uniforms.size.value=3;w.material.uniforms.corr={value:0};w.frustumCulled=false;w.material.uniforms.uCurva={value:uCurva};
 w.material.vertexShader=w.material.vertexShader.replace('mirrorCoord = textureMatrix * mirrorCoord;','vec4 curvado_=mirrorCoord;curvado_.x+=curvaX(curvado_.z);mirrorCoord = textureMatrix * curvado_;').replace('gl_Position = projectionMatrix * mvPosition;','gl_Position = projectionMatrix * viewMatrix * curvado_;');
 w.material.fragmentShader='uniform float corr;\n'+w.material.fragmentShader.replace('getNoise( worldPosition.xz * size )','getNoise( ( worldPosition.xz - vec2( 0., corr ) ) * size )');
 if(base){w.material.uniforms.time.value=base.material.uniforms.time.value;w.material.uniforms.corr.value=base.material.uniforms.corr.value;w.material.uniforms.waterColor.value.copy(base.material.uniforms.waterColor.value);w.material.uniforms.sunColor.value.copy(base.material.uniforms.sunColor.value);w.material.uniforms.distortionScale.value=base.material.uniforms.distortionScale.value}
 return w}
let water=montaAgua(512);scene.add(water);

/* ---------- acabamento cinematográfico (v1.1) ----------
   Sol com halo, preenchimento quente nas sombras e bruma em camadas sobre o rio.
   Tudo barato: um sprite, uma luz sem sombra e três planos. */
const solTex=tex(256,256,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,2,w/2,w/2,w/2);
 r.addColorStop(0,'rgba(255,248,226,1)');r.addColorStop(.16,'rgba(255,228,175,.75)');r.addColorStop(.4,'rgba(255,192,122,.28)');r.addColorStop(1,'rgba(255,164,84,0)');
 g.fillStyle=r;g.fillRect(0,0,w,w)});
const solGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:solTex,transparent:true,opacity:.85,depthWrite:false,fog:false,color:0xffd7a0,blending:THREE.AdditiveBlending}));
solGlow.scale.set(215,215,1);solGlow.position.copy(sunDir).multiplyScalar(520);solGlow.userData.alvo=.85;scene.add(solGlow);
/* luz de preenchimento: tira o cinza das sombras do barco, sem gastar sombra */
const preenche=new THREE.DirectionalLight(T.sol,.16);preenche.position.copy(sunDir).multiplyScalar(-60);preenche.position.y=18;scene.add(preenche);
/* bruma: vapor de rio em três véus que derivam devagar */
const brumaTex=tex(256,256,(g,w)=>{const r=g.createRadialGradient(w/2,w/2,8,w/2,w/2,w/2);
 r.addColorStop(0,'rgba(255,255,255,.55)');r.addColorStop(.5,'rgba(255,255,255,.18)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});
const brumas=[];
for(let i=0;i<3;i++){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(170,28),new THREE.MeshBasicMaterial({map:brumaTex,transparent:true,opacity:.02,depthWrite:false,fog:false}));
 m.position.set(0,2.4+i*2.6,-72-i*26);m.rotation.x=-.05;
 m.userData={alvo:.05+i*.02,fase:i*2.1,vel:.42+i*.2,y:2.4+i*2.6};
 scene.add(m);brumas.push(m)}
function cine(dt){
 /* halo do sol: some com chuva e com a noite (aí vira luar) */
 const alvoSol=solGlow.userData.alvo*(1-chuva*.85)*(1-noite*.62);
 solGlow.material.opacity+=(alvoSol-solGlow.material.opacity)*Math.min(1,dt*1.6);
 solGlow.material.color.setHex(noite>.5?0xc2d6ff:0xffd7a0);
 solGlow.visible=solGlow.material.opacity>.02&&nivelGrafico>0;
 preenche.intensity=.16*(1-chuva*.55)*(1-noite*.6);
 for(let i=0;i<brumas.length;i++){
  const m=brumas[i],u=m.userData;
  m.position.x=Math.sin(t*u.vel+u.fase)*7;
  m.position.y=u.y+Math.sin(t*.37+u.fase)*.4;
  const alvo=u.alvo*(nivelGrafico>=2?1.7:nivelGrafico===1?1:.6)*(1-noite*.4)*(1+chuva*.6);
  m.material.opacity+=(alvo-m.material.opacity)*Math.min(1,dt*.9);
  m.visible=m.material.opacity>.004;
 }
}

/* ---------- margens ---------- */
for(const s of[-1,1]){
 const g=new THREE.PlaneGeometry(60,440,48,220);g.rotateX(-Math.PI/2);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const e=s*p.getX(i)+30; /* distância da água */
  p.setY(i,e<.1?-.6:Math.min(1.3,-.6+e*.55))}
 g.computeVertexNormals();
 const cores=[];for(let i=0;i<p.count;i++){const e=s*p.getX(i)+30,k=Math.max(0,1-e/2.2);cores.push(1+k*.55,1-k*.28,1-k*.2)}g.setAttribute('color',new THREE.Float32BufferAttribute(cores,3));
 const m=new THREE.Mesh(g,mat({map:groundT,roughness:1,vertexColors:true}));m.position.set(s*(5.8+30),0,-90);m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}

/* ---------- água viva ----------
   Quatro coisas baratas que fazem o rio deixar de ser um espelho perfeito:
   espuma na beira, esteira longa atrás da popa, a água abrindo na proa e
   marolas soltas. Nenhuma delas gasta um passe novo: são planos com textura. */
const espumaTex=tex(128,512,(g,w,h)=>{
 for(let i=0;i<1500;i++){const x=rnd(w),y=rnd(h);
  g.strokeStyle='rgba(255,251,243,'+rnd(.5,.04).toFixed(2)+')';g.lineWidth=rnd(2.2,.6);
  g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(14,2),y+rnd(1.1,-1.1));g.stroke()}
 for(let i=0;i<420;i++){const x=rnd(w),y=rnd(h),r=rnd(2.4,.6);
  g.fillStyle='rgba(255,253,248,'+rnd(.45,.06).toFixed(2)+')';g.beginPath();g.arc(x,y,r,0,6.29);g.fill()}
 /* a espuma mora na beira: some para o meio do rio */
 g.globalCompositeOperation='destination-in';
 const mk=g.createLinearGradient(0,0,w,0);
 mk.addColorStop(0,'rgba(0,0,0,0)');mk.addColorStop(.42,'rgba(0,0,0,.07)');
 mk.addColorStop(.78,'rgba(0,0,0,.8)');mk.addColorStop(1,'rgba(0,0,0,1)');
 g.fillStyle=mk;g.fillRect(0,0,w,h)},1,5);
const espumaMat=new THREE.MeshBasicMaterial({map:espumaTex,transparent:true,depthWrite:false,opacity:.7});
const espumas=[];
for(const s of[-1,1]){
 const g=new THREE.PlaneGeometry(2,440,1,140);
 const p=g.attributes.position;
 /* beira não é reta: a linha de espuma serpenteia o rio inteiro */
 for(let i=0;i<p.count;i++){const z=p.getY(i);p.setX(i,p.getX(i)+Math.sin(z*.093)*.3+Math.sin(z*.031+1.7)*.48+Math.sin(z*.017)*.6)}
 g.rotateX(-Math.PI/2);g.computeBoundingSphere();
 const m=new THREE.Mesh(g,espumaMat);
 m.position.set(s*6.15,.06,-90);m.frustumCulled=false;
 if(s<0)m.scale.x=-1;
 scene.add(m);espumas.push(m)}

/* ---------- encontro das águas ----------
   O cartão-postal da região: a água preta do Negro correndo ao lado da barrenta
   sem se misturar. Uma faixa com borda irregular, que a curva do rio acompanha. */
const negroT=tex(256,512,(g,w,h)=>{
 g.fillStyle='rgba(18,26,26,1)';g.fillRect(0,0,w,h);
 for(let i=0;i<1800;i++){const y=rnd(h),x=rnd(w),l=rnd(26,6);
  g.strokeStyle='rgba('+(28+rnd(26)|0)+','+(38+rnd(26)|0)+','+(40+rnd(26)|0)+','+rnd(.5,.08).toFixed(2)+')';
  g.lineWidth=rnd(2.4,.5);g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y+rnd(2.4,-2.4));g.stroke()}
 /* a borda do encontro: água revoltada, clara, mas estreita */
 for(let i=0;i<320;i++){const x=w-rnd(26,0),y=rnd(h);
  g.fillStyle='rgba('+(196+rnd(50)|0)+','+(186+rnd(50)|0)+','+(166+rnd(50)|0)+','+rnd(.5,.06).toFixed(2)+')';
  g.beginPath();g.arc(x,y,rnd(2.6,.5),0,6.29);g.fill()}
 g.globalCompositeOperation='destination-in';
 const mk=g.createLinearGradient(0,0,w,0);
 mk.addColorStop(0,'rgba(0,0,0,.96)');mk.addColorStop(.86,'rgba(0,0,0,.94)');
 mk.addColorStop(1,'rgba(0,0,0,0)');
 g.fillStyle=mk;g.fillRect(0,0,w,h)},1,1);
const encontro=new THREE.Mesh(new THREE.PlaneGeometry(9.2,320,1,80),
 new THREE.MeshBasicMaterial({map:negroT,transparent:true,depthWrite:false,opacity:0}));
encontro.rotation.x=-Math.PI/2;encontro.position.set(2.4,.048,0);encontro.visible=false;encontro.frustumCulled=false;
scene.add(encontro);

/* ---------- vegetação ---------- */
const place=(g,x,y,z,rx=0,ry=0,rz=0,s=1)=>{g=g.clone();g.scale(s,s,s);g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')));g.translate(x,y,z);return g};
function foliageMat(map){return new THREE.MeshLambertMaterial({map,alphaTest:.5,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.18})}
const leaves=[foliageMat(leafTex(115,85)),foliageMat(leafTex(135,100))];
const card=new THREE.PlaneGeometry(1,1);
function canopyTree(h,mi){const trunk=[place(new THREE.CylinderGeometry(.13,.3,h,8),0,h/2,0)];
 for(let i=0;i<3;i++)trunk.push(place(new THREE.CylinderGeometry(.04,.1,1.8,5),Math.cos(i*2.1)*.5,h-.3,Math.sin(i*2.1)*.5,0,-i*2.1,-.8));
 const cr=[];for(let i=0;i<T.copa;i++){const q=rnd(6.29),r=Math.sqrt(rnd())*2.1,y=rnd(1.5,-1);
  cr.push(place(card,Math.cos(q)*r,h+y,Math.sin(q)*r,rnd(.6,-.9),rnd(6.29),rnd(6.29),rnd(1.9,1.1)))}
 return[[mergeGeometries(trunk),bark],[mergeGeometries(cr),leaves[mi]]]}
const frondMat=foliageMat((()=>{const t=tex(128,512,(g)=>{g.strokeStyle='#6f8a2c';g.lineWidth=5;g.beginPath();g.moveTo(64,512);g.lineTo(64,10);g.stroke();
 for(let y=20;y<490;y+=11)for(const s of[-1,1]){g.strokeStyle=`hsl(${rnd(105,75)},55%,${rnd(34,18)}%)`;g.lineWidth=7;g.beginPath();g.moveTo(64,y+25);g.quadraticCurveTo(64+s*35,y,64+s*62*Math.sin(3.1*(y/520+.03)),y-12);g.stroke()}});return t})());
veg(frondMat.map);veg(groundT,T.chao);
function palm(h){const trunk=place(new THREE.CylinderGeometry(.09,.15,h,8),0,h/2,0);const f=[];
 for(let i=0;i<10;i++){const g=new THREE.PlaneGeometry(1,2.8,1,8),p=g.attributes.position;
  for(let j=0;j<p.count;j++){const u=(p.getY(j)+1.4)/2.8;p.setXYZ(j,p.getX(j),u*1.1-u*u*1.8,-u*2.4)}
  g.computeVertexNormals();f.push(place(g,0,h,0,0,i*.628,0,rnd(1.15,.8)))}
 return[[trunk,bark],[mergeGeometries(f),frondMat]]}
const bush=(()=>{const a=[];for(let i=0;i<22;i++)a.push(place(card,rnd(.8,-.8),rnd(.8,.1),rnd(.8,-.8),rnd(.5,-.5),rnd(6.29),rnd(6.29),rnd(1.1,.6)));return[[mergeGeometries(a),leaves[0]]]})();
const protos=[canopyTree(3.6,0),canopyTree(4.8,1),palm(4.2),palm(5.4),canopyTree(2.8,1)];
const LEN=189,forest=[];
function plant(parts,x,z,s,shadow,nivel=0){const g=new THREE.Object3D();g.userData={parts,sombra:shadow,nivel};
 g.position.set(x,.5,z);g.scale.setScalar(s);g.rotation.y=rnd(6.29);forest.push(g)}
for(let i=0;i<54;i++){const z=26-i*3.5;for(const s of[-1,1]){
 plant(protos[Math.floor(rnd(5))],s*rnd(9.8,7.6),z+rnd(1,-1),rnd(1.15,.85),true);
 plant(protos[Math.floor(rnd(2))],s*rnd(17,11.5),z+rnd(2,-2),rnd(1.6,1.2),false);
 plant(bush,s*rnd(7.6,6.5),z+rnd(1.7,-1.7),rnd(1.1,.6),false)}}
/* detalhe por qualidade: a média ganha mais mata; a alta, a floresta cheia com sombras na margem. Na leve nada disto é desenhado. */
{const seedMata=seed;
 for(let i=0;i<54;i++){const z=26-i*3.5;for(const s of[-1,1]){
  plant(protos[Math.floor(rnd(5))],s*rnd(13,9.5),z+rnd(1.6,-1.6),rnd(1.25,.8),false,1);
  plant(bush,s*rnd(7.4,6.7),z+rnd(1.5,-1.5),rnd(1.05,.55),false,1);
  plant(protos[2+Math.floor(rnd(2))],s*rnd(11,8.5),z+rnd(1.8,-1.8),rnd(1.2,.8),true,2);
  plant(protos[Math.floor(rnd(2))],s*rnd(19,15.5),z+rnd(2,-2),rnd(1.55,1.15),false,2)}}
 seed=seedMata}
/* ---------- a mata sem trabalho por quadro ----------
   Antes, a cada quadro: ordenação das ~540 árvores por distância, uma matriz
   recalculada por árvore e o buffer inteiro reenviado para a placa de vídeo —
   além de desenhar árvores que a névoa já escondia (o nevoeiro fecha em 150 m e
   a mata tem 189 m).
   Agora cada lote é um InstancedMesh com as matrizes FIXAS (duas cópias, uma
   deslocada de LEN, o que dá o laço do rio de graça) e o deslocamento é uma
   propriedade do objeto: por quadro só se escreve `position.z` e `count`.
   O `count` vem de uma busca binária numa lista de alturas já ordenada, então
   só é desenhado o pedaço da mata que está dentro da névoa. Custo por quadro:
   ~20 escritas de número, nenhum upload de matriz. */
/* ---------- impostores: a árvore distante vira cartão pintado ----------
   A partir de 90 m (no leve, no médio e no modo turbo) a árvore deixa de ser
   dezenas de cartões de copa e passa a ser DUAS faces cruzadas com a própria
   arte da copa pintada numa única textura — 4 triângulos no lugar de até 140.
   A silhueta e a cor são as mesmas; quem disfarça a troca é a névoa. */
let IMPOSTOR_DIST = 90;   /* no turbo os cartões começam mais perto (70 m) */
let impostorLigado = false;
const cartoes = new Map();        /* parts -> {mat, fit} */
const texturasCartao = new Map(); /* material -> textura pintada */
const lotesCartao = [];           /* {o, zs, mats, perto, n1, n2} */
/* uma geometria só para todos os cartões: duas faces cruzadas de 1×1 com a base
   em y=0. O tamanho de cada árvore entra na matriz da instância. */
const cartaoUnit = (() => {
  const a = new THREE.PlaneGeometry(1, 1); a.translate(0, .5, 0);
  const b = a.clone(); b.rotateY(Math.PI / 2);
  return mergeGeometries([a, b]);
})();
function texturaCartao(mat) {
  if (texturasCartao.has(mat)) return texturasCartao.get(mat);
  const img = mat.map && mat.map.image;
  let t = null;
  if (img && img.width) {
    const cw = 96, ch = 160;
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const g2 = cv.getContext('2d');
    g2.fillStyle = '#4a3524';                             /* tronco */
    g2.beginPath(); g2.moveTo(cw * .43, ch); g2.lineTo(cw * .46, ch * .30);
    g2.lineTo(cw * .54, ch * .30); g2.lineTo(cw * .57, ch); g2.closePath(); g2.fill();
    for (let k = 0; k < 7; k++) {                         /* copa: a mesma textura da árvore */
      const r = cw * (.26 + Math.random() * .16);
      const x = cw * .5 + (Math.random() - .5) * cw * .5;
      const y = ch * (.30 + Math.random() * .36);
      g2.save(); g2.translate(x, y); g2.rotate((Math.random() - .5) * .5);
      g2.drawImage(img, -r, -r * .9, r * 2, r * 1.8); g2.restore();
    }
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  }
  const saida = t ? new THREE.MeshLambertMaterial({map: t, alphaTest: .45, side: THREE.DoubleSide,
    emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .14}) : null;
  texturasCartao.set(mat, saida);
  return saida;
}
function cartaoDe(parts) {
  if (cartoes.has(parts)) return cartoes.get(parts);
  let c = null;
  const i = protos.indexOf(parts);                        /* bush não tem cartão */
  if (i >= 0) {
    const mat = texturaCartao(parts[parts.length - 1][1]); /* material da copa */
    if (mat) {
      const caixa = new THREE.Box3();
      for (const [g] of parts) { g.computeBoundingBox(); caixa.union(g.boundingBox) }
      const W = Math.max(.7, caixa.max.x - caixa.min.x), H = Math.max(1.4, caixa.max.y - caixa.min.y);
      const fit = new THREE.Matrix4().makeScale(W, H, 1);
      fit.premultiply(new THREE.Matrix4().makeTranslation(0, caixa.min.y, 0));
      c = {mat, fit};
    }
  }
  cartoes.set(parts, c);
  return c;
}
const lotesMata = [], NEBLINA_MAX = 160;
/* até esta distância a mata é desenhada inteira; daqui para lá ela é ralada */
const PERTO_MATA = 92;
let ordemMata = forest.filter(g => (g.userData.nivel || 0) <= nivelGrafico);
let passoMata = 0, mataDesl = 0, mataQ = 0, nivelMata = -1;

function montaMata() {
  for (const o of lotesMata) { if (o.parent) o.parent.remove(o); o.dispose(); }
  lotesMata.length = 0;
  const lotes = new Map(), porCartao = new Map();
  for (const t of ordemMata) {
    const u = t.userData;
    const perto = Math.abs(t.position.x) < 11.2;          /* faixa que tapa o barco no menu */
    t.updateMatrix();
    const cartao = impostorLigado ? cartaoDe(u.parts) : null;
    if (cartao) {
      let l2 = porCartao.get(cartao.mat.uuid);
      if (!l2) { l2 = {mat: cartao.mat, perto: false, zs: [], mats: []}; porCartao.set(cartao.mat.uuid, l2); }
      const encaixe = t.matrix.clone().multiply(cartao.fit);   /* tamanho da árvore na matriz */
      l2.zs.push(t.position.z, t.position.z - LEN);
      l2.mats.push(encaixe, encaixe.clone());
    }
    for (const [geo, mat] of u.parts) {
      const k = geo.uuid + mat.uuid + (u.sombra ? 1 : 0) + (perto ? 1 : 0);
      let l = lotes.get(k);
      if (!l) { l = {geo, mat, sombra: u.sombra, perto, cartao: !!cartao, zs: [], mats: []}; lotes.set(k, l); }
      l.zs.push(t.position.z); l.zs.push(t.position.z - LEN);
      l.mats.push(t.matrix.clone()); l.mats.push(t.matrix.clone());
    }
  }
  const m = new THREE.Matrix4(), desl = new THREE.Matrix4().makeTranslation(0, 0, -LEN);
  /* no aparelho mais fraco, uma árvore em cada três some depois dos 92 m: é onde a
     névoa já pesa e o olho não conta árvore. Um lote só (nenhum desenho extra) e
     as matrizes seguem ordenadas por distância, então a conta da névoa continua igual. */
  const ralar = turbo;   /* o ralo do longe também é só do turbo */
  for (const l of lotes.values()) {
    /* ordena por altura decrescente: as primeiras instâncias são as mais próximas,
       então "desenhar as N primeiras" = "desenhar o que está dentro da névoa" */
    const idx = l.zs.map((_, i) => i).sort((a, b) => l.zs[b] - l.zs[a]);
    const fim = ralar ? idx.filter(i => l.zs[i] > -PERTO_MATA || ((i >> 1) % 3)) : idx;
    const o = new THREE.InstancedMesh(l.geo, l.mat, fim.length);
    o.castShadow = l.sombra && nivelGrafico >= 1;
    o.userData = {sombra: l.sombra, perto: l.perto, cartao: l.cartao, zs: new Float32Array(fim.length)};
    o.frustumCulled = false;
    o.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    for (let i = 0; i < fim.length; i++) {
      o.userData.zs[i] = l.zs[fim[i]];
      m.copy(l.mats[fim[i]]); if (fim[i] % 2) m.premultiply(desl);
      o.setMatrixAt(i, m);
    }
    o.instanceMatrix.needsUpdate = true;
    o.count = fim.length;
    scene.add(o); lotesMata.push(o);
  }
  /* os cartões: um lote por protótipo, com as matrizes reescritas a cada quadro
     só para a faixa que está entre a névoa e a distância do cartão */
  for (const l of lotesCartao) { if (l.o.parent) l.o.parent.remove(l.o); l.o.dispose() }
  lotesCartao.length = 0;
  const ralarC = turbo;      /* o mesmo ralo do longe vale para os cartões */
  for (const l of porCartao.values()) {
    const idx = l.zs.map((_, i) => i)
      .filter(i => !ralarC || l.zs[i] > -PERTO_MATA || ((i >> 1) % 3))
      .sort((a, b) => l.zs[b] - l.zs[a]);
    const o = new THREE.InstancedMesh(cartaoUnit, l.mat, idx.length);
    o.castShadow = false; o.frustumCulled = false;
    o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    o.visible = false;
    scene.add(o);
    const zs = new Float32Array(idx.length);
    for (let i = 0; i < idx.length; i++) zs[i] = l.zs[idx[i]];
    lotesCartao.push({o, perto: l.perto, zs,
      mats: idx.map(i => ({m: l.mats[i], copia: i % 2 === 1}))});
  }
}
/* quantas instâncias estão dentro da névoa (zs vem em ordem decrescente) */
function dentroDaNevoa(zs, limite) {
  let lo = 0, hi = zs.length;
  if (hi === 0 || zs[0] <= limite) return 0;
  if (zs[hi - 1] > limite) return hi;
  while (lo < hi) { const md = (lo + hi) >> 1; if (zs[md] > limite) lo = md + 1; else hi = md; }
  return lo;
}
const _MC = new THREE.Matrix4(), _DC = new THREE.Matrix4().makeTranslation(0, 0, -LEN);
function desenhaMata() {
  mataQ++;
  const nevoa = scene.fog ? scene.fog.far : 150;
  const limite = -(nevoa + 6) - mataDesl;      /* névoa relativa à posição das instâncias */
  const limitePerto = -IMPOSTOR_DIST - mataDesl;
  const noMenu = state === 'menu', chegando = gate.visible && gate.position.z > -60;
  for (const o of lotesMata) {
    o.position.z = mataDesl;
    o.count = dentroDaNevoa(o.userData.zs, o.userData.cartao ? limitePerto : limite);
    o.visible = o.count > 0 && !(o.userData.perto && (noMenu || chegando));
  }
  if (!impostorLigado) return;
  /* a faixa do cartão: da distância do cartão até o fim da névoa */
  for (const l of lotesCartao) {
    const n1 = dentroDaNevoa(l.zs, limite), n2 = dentroDaNevoa(l.zs, limitePerto);
    const q = Math.max(0, n1 - n2);
    l.o.position.z = mataDesl;               /* o lote anda junto: um número por quadro */
    l.o.count = q;
    l.o.visible = q > 0 && !(l.perto && (noMenu || chegando));
    if (!q) continue;
    /* as matrizes só são reescritas quando o conjunto muda (algumas vezes por
       segundo): o resto do tempo basta mover o lote junto com o rio */
    if (n1 === l.n1 && n2 === l.n2) continue;
    l.n1 = n1; l.n2 = n2;
    for (let i = n2; i < n1; i++) {
      const e = l.mats[i];
      _MC.copy(e.m); if (e.copia) _MC.premultiply(_DC);
      l.o.setMatrixAt(i - n2, _MC);
    }
    l.o.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- barco regional ---------- */
const mesh=(g,m,x=0,y=0,z=0,parent)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent&&parent.add(o);return o};
/* junta peças soltas (as do casco, por exemplo) numa malha por material:
   o mesmo barco que gastava ~90 desenhos passa a gastar ~10 */
function fundePecas(lista){const porMat=new Map(),solhas=[];
 for(const o of lista){if(!o||!o.isMesh||Array.isArray(o.material))continue;
  if(o.material.transparent||o.material.alphaTest>0){const c=o.clone();c.castShadow=c.receiveShadow=false;solhas.push(c);continue}
  let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  if(!q.attributes.uv)q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(q.attributes.position.count*2),2));
  if(!q.attributes.normal)q.computeVertexNormals();
  o.updateMatrix();q.applyMatrix4(o.matrix);
  const l=porMat.get(o.material)||(porMat.set(o.material,[]),porMat.get(o.material));l.push(q)}
 const saida=solhas.slice();for(const[ma,l]of porMat){const g=mergeGeometries(l);if(!g)continue;
  const o=new THREE.Mesh(g,ma);o.castShadow=o.receiveShadow=false;saida.push(o)}
 return saida}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
/* junta as peças paradas de um grupo (uma por material): o mesmo desenho com bem menos trabalho */
function funde(g,fora){const l=new Map();for(const o of[...g.children]){if(!o.isMesh||o.isInstancedMesh||o===fora)continue;o.updateMatrix();
  (l.get(o.material)||l.set(o.material,[]).get(o.material)).push(o.geometry.clone().applyMatrix4(o.matrix));g.remove(o)}
 for(const[m,p]of l)mesh(mergeGeometries(p),m,0,0,0,g)}
const teamMat=mat({color:0xd3222a,roughness:.45,side:THREE.DoubleSide}),white=mat({color:0xf0ece0,roughness:.55}),dark=mat({color:0x1b262b,roughness:.2,metalness:.5}),wood=mat({color:0xa87445});
const boat=new THREE.Group();scene.add(boat);
// Barco regional de linha: casco longo, três conveses, redes, coletes e pneus
const casco=new THREE.Group(),C=c=>mat({color:c,roughness:.7});
const orange=C(0xff6a10),tire=C(0x202020),skinP=C(0x9a6440),blue=C(0x1668b8),deck=C(0x9c6b45);
const cloths=[0x1839b8,0xc92a2a,0x2f9e44,0xf2b705,0x8e2c8f,0x0c8599,0xe8590c].map(c=>mat({color:c,side:THREE.DoubleSide,roughness:.95}));
const bx3=(w,h,d,m,x,y,z)=>mesh(box(w,h,d),m,x,y,z,casco);
const cyl=(r,h,m,x,y,z)=>mesh(new THREE.CylinderGeometry(r,r,h,6),m,x,y,z,casco);
const tabuas=(base,risco,n,sujo)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let i=0;i<n;i++){const y=i*h/n;g.fillStyle=risco;g.fillRect(0,y,w,2);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,y+2,w,1);
  for(let k=0;k<3;k++){g.fillStyle=risco;g.fillRect(rnd(w),y,1,h/n)}}
 for(let i=0;i<900;i++){g.fillStyle=`rgba(90,65,35,${rnd(.1,.02)})`;g.fillRect(rnd(w),rnd(h),rnd(3,1),rnd(sujo,1))}};
const cascoT=tex(256,256,tabuas('#f3efe4','#b9b2a0',8,14),1,2.9),cascoM=mat({side:THREE.DoubleSide,map:cascoT,bumpMap:cascoT,bumpScale:1.5,roughness:.5});
deck.map=tex(256,256,tabuas('#e2b584','#6a4526',12,6),2,2);deck.color.set(0xd8b890);
const telhaT=tex(256,64,(g,w,h)=>{for(let x=0;x<w;x+=16){const d=g.createLinearGradient(x,0,x+16,0);d.addColorStop(0,'#bfc3c4');d.addColorStop(.5,'#ffffff');d.addColorStop(1,'#aeb2b3');g.fillStyle=d;g.fillRect(x,0,16,h)}
 for(let i=0;i<120;i++){g.fillStyle=`rgba(140,90,40,${rnd(.18,.04)})`;g.fillRect(rnd(w),rnd(h),rnd(3,1),rnd(12,2))}},2,1);
const telhado=mat({map:telhaT,bumpMap:telhaT,bumpScale:2,roughness:.4,metalness:.25});
const listras=tex(64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);for(let y=0;y<64;y+=8){g.fillStyle=y%16?'#b8b8b8':'#777';g.fillRect(0,y,64,3)}},3,2);
for(const m of cloths)m.map=listras;
/* cascos modelados por estações: popa reta, proa fina, alta e inclinada */
const perfil=u=>u<.05?.93+u*1.4:u<.58?1:Math.pow(Math.max(0,1-Math.pow((u-.58)/.42,2)),.8);
function pontoCasco(H,u,y,k,rec){const zf=H.zf+rec;return[H.W*k*perfil(u),y+H.sheer*Math.pow(u,4)*Math.min(1,Math.max(0,y)/H.h+.15),H.zs+(zf-H.zs)*u]}
function faixa(H,a,b,m,dest,u0=0,u1=1,fora=0,uvNome){const N=44;for(const sd of[-1,1]){const p=[],uv=[],ix=[];
 for(let i=0;i<=N;i++){const s=i/N,u=u0+(u1-u0)*s;for(const[j,n]of[a,b].entries()){const q=pontoCasco(H,u,n[0],n[1],n[2]);p.push(sd*(q[0]+fora),q[1],q[2]);uv.push(uvNome?(sd>0?s:1-s):u*5,uvNome?j:j*(b[0]-a[0])*3)}}
 for(let i=0;i<N;i++){const k=i*2;sd>0?ix.push(k,k+2,k+1,k+1,k+2,k+3):ix.push(k,k+1,k+2,k+1,k+3,k+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();mesh(g,m,0,0,0,dest)}}
function laje(pts,y,esp,m,dest){const s=new THREE.Shape();pts.forEach(([x,z],i)=>s[i?'lineTo':'moveTo'](x,-z));const g=new THREE.ExtrudeGeometry(s,{depth:esp,bevelEnabled:false});g.rotateX(-Math.PI/2);return mesh(g,m,0,y,0,dest)}
const fundoM=mat({color:0x23262a,roughness:.5,metalness:.25}),dentro=mat({color:0x4a3a2e,roughness:.9});
function monta(H,dest){const h=H.h,niv=[[-.14,.72,.45],[h*.3,.93,.2],[h*.44,.95,.15],[h*.9,1,0],[h,1.025,-.02]],cor=[fundoM,teamMat,cascoM,teamMat];
 for(let i=0;i<4;i++)faixa(H,niv[i],niv[i+1],cor[i],dest);
 const borda=[];for(let i=0;i<=40;i++){const q=pontoCasco(H,i/40,h,1,0);borda.push([q[0],q[2]])}
 /* convés acompanhando a curva da proa */
 const p=[],uv=[],ix=[];for(let i=0;i<=40;i++){const q=pontoCasco(H,i/40,h-.01,1,0);p.push(-q[0],q[1],q[2],q[0],q[1],q[2]);uv.push(-q[0],q[2],q[0],q[2])}
 for(let i=0;i<40;i++){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();mesh(g,deck,0,0,0,dest);
 /* espelho de popa */
 const t=new THREE.Shape(),w=perfil(0)*H.W;t.moveTo(-w*.72,-.14);t.lineTo(w*.72,-.14);t.lineTo(w,h);t.lineTo(-w,h);mesh(new THREE.ShapeGeometry(t),cascoM,0,0,H.zs,dest)}
/* contorno de convés: popa reta e frente arredondada */
function contorno(w,zf,zb,r){const a=[[-w,zb],[-w,zf+r]];for(let i=1;i<14;i++){const t=Math.PI-i*Math.PI/14;a.push([w*Math.cos(t),zf+r-r*Math.sin(t)])}a.push([w,zf+r],[w,zb]);return a}
function barra(a,b,esp,alt,m,dest){const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),o=mesh(box(esp,alt,l+esp*.5),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,dest);o.quaternion.setFromUnitVectors(V(0,0,1),d.normalize())}
function grade3(pts,dest,{alt=.25,fecha=true,passo=.1,cor=white,topo=white}={}){const q=pts.map(p=>p.length===3?p:[p[0],p[2]??0,p[1]]);if(fecha)q.push(q[0]);
 for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(l/passo));
  barra([a[0],a[1]+alt,a[2]],[b[0],b[1]+alt,b[2]],.032,.026,topo,dest);barra([a[0],a[1]+alt*.52,a[2]],[b[0],b[1]+alt*.52,b[2]],.015,.014,cor,dest);
  for(let k=0;k<n;k++){const u=k/n;mesh(box(.014,alt,.014),cor,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+alt/2,a[2]+(b[2]-a[2])*u,dest)}}}
const noNivel=(pts,y)=>pts.map(([x,z])=>[x,y,z]);
function proaGrade(H,dest,u0){for(const sd of[-1,1]){const a=[];for(let i=0;i<=12;i++){const q=pontoCasco(H,u0+(1-u0)*i/12,H.h,1,0);a.push([sd*q[0]*.97,q[1],q[2]])}grade3(a,dest,{fecha:false,alt:.22})}}
function pneus(H,dest,z0,z1,p,r=.12){for(const sd of[-1,1])for(let z=z0;z<=z1;z+=p){const u=(H.zs-z)/(H.zs-H.zf),x=sd*(H.W*perfil(u)+.04),y=H.h*.55+H.sheer*Math.pow(u,4);
 const m=mesh(new THREE.TorusGeometry(r,r*.42,8,16),tire,x,y,z,dest);m.rotation.y=Math.PI/2+sd*(u>.62?(u-.62)*1.6:0);barra([x,y+r,z],[x*.99,y+.32,z],.012,.012,tire,dest)}}
/* passageiros: quem está na borda olha para o rio; os da popa olham para trás, acenam e dançam */
function person(x,y,z,i,dest=casco){const borda=Math.abs(x)>.6;
 (dest.userData.gente=dest.userData.gente||[]).push({x,y,z,h:.48+((i*5)%7-3)*.008,ry:(borda?Math.sign(x)*Math.PI/2:0)+Math.sin(i*4.7+x*9)*.45,modo:APOCALIPSE?0:[0,1,0,3,0,1,0][i%7],modelo:i})}
function hammock(x,y,z,m){const g=new THREE.PlaneGeometry(.22,.62,3,8),q=g.attributes.position;g.rotateX(-Math.PI/2);
 for(let i=0;i<q.count;i++){const u=q.getZ(i)/.31,v=q.getX(i)/.11;q.setY(i,u*u*.22+v*v*.05);q.setX(i,q.getX(i)*(1-.75*u*u*u*u))}
 g.computeVertexNormals();mesh(g,m,x,y,z,casco)}
function balsa(x,y,z,l,dest){const m=mesh(new THREE.CapsuleGeometry(.12,l,4,12),orange,x,y,z,dest);m.rotation.x=Math.PI/2;for(const d of[-l*.3,l*.3])mesh(new THREE.TorusGeometry(.122,.012,5,16),tire,x,y,z+d,dest)}
function boiaRedonda(x,y,z,dest){for(let k=0;k<4;k++){const m=mesh(new THREE.TorusGeometry(.1,.032,8,8,Math.PI/2),k%2?white:boiaV,x,y,z,dest);m.rotation.set(0,Math.PI/2,k*Math.PI/2)}}
const boiaV=C(0xd92b1f),lamp=mat({color:0xfff2c0,emissive:0xffc860,emissiveIntensity:1.6}),ferro=mat({color:0x34383b,metalness:.7,roughness:.45}),corda=C(0xc9b183),lona=mat({color:0xe8941f,roughness:.95,side:THREE.DoubleSide});
const varal=(a,b,n,dest)=>{for(let i=0;i<=n;i++){const u=i/n,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*.14,z=a[2]+(b[2]-a[2])*u;
 mesh(new THREE.SphereGeometry(.012,4,3),corda,x,y,z,dest);const t=mesh(new THREE.ConeGeometry(.05,.13,3),i%2?white:teamMat,x,y-.07,z,dest);t.rotation.x=Math.PI;t.scale.z=.2}};
function mastro3(x,y,z,dest){mesh(new THREE.CylinderGeometry(.018,.03,1.15,8),white,x,y+.57,z,dest);barra([x-.32,y+.8,z],[x+.32,y+.8,z],.02,.02,white,dest);
 mesh(new THREE.SphereGeometry(.05,10,8),white,x,y+1.17,z,dest);mesh(box(.34,.05,.07),white,x,y+.55,z,dest);for(const s of[-.3,.3]){mesh(new THREE.CylinderGeometry(.006,.006,.55,4),ferro,x+s,y+1.07,z,dest);mesh(new THREE.SphereGeometry(.025,6,5),lamp,x+s,y+.8,z,dest)}}
/* nome pintado acompanhando a curva do casco */
const nomeC=document.createElement('canvas');nomeC.width=1024;nomeC.height=96;
const nomeT=new THREE.CanvasTexture(nomeC);nomeT.colorSpace=THREE.SRGBColorSpace;nomeT.anisotropy=8;
const nomeM=new THREE.MeshLambertMaterial({map:nomeT,transparent:true,polygonOffset:true,polygonOffsetFactor:-2});
function nomes(H,dest,u0,u1){u0=.6;u1=.93; /* o nome vai na proa */
 const h=H.h;faixa(H,[h*.45,.956,.148],[h*.89,1,.003],nomeM,dest,u0,u1,.012,true)}
function junta(origem,destino){origem.updateMatrixWorld(true);const g=new Map();origem.traverse(o=>{if(o.isMesh){const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrixWorld);if(!q.attributes.uv)q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count*2),2));(g.get(o.material)||g.set(o.material,[]).get(o.material)).push(q)}});
 for(const[m,l]of g)mesh(mergeGeometries(l),m,0,0,0,destino);
 if(origem.userData.gente)povoa(destino,origem.userData.gente)}
const mBarco=new THREE.Group(),mLancha=new THREE.Group(),mNavio=new THREE.Group();boat.add(mBarco,mLancha,mNavio);
const pecas=[];

{ /* barco de linha, no estilo dos recreios que vão para Parintins */
 const H={W:.92,zs:2.45,zf:-3.2,h:.44,sheer:.4},c=casco;monta(H,c);proaGrade(H,c,.71);pneus(H,c,-.45,2.2,.42);
 function andar(y,pts,zf,zb,w){ /* convés aberto: colunas, grades, redes, coletes e gente */
  for(const sd of[-1,1])for(let z=zf;z<=zb+.01;z+=(zb-zf)/8){bx3(.035,.68,.035,white,sd*w,y+.34,z)}
  grade3(noNivel(pts,y),c);let i=Math.round(y*7);
  for(let z=zf+.55;z<zb-.25;z+=.68)for(const x of[-.6,-.2,.2,.6])hammock(x*w/.88,y+.22,z+(i%3)*.06,cloths[i++%7]);
  for(let z=zf+.1;z<zb;z+=.17)for(const x of[-.45,0,.45])bx3(.3,.055,.13,orange,x*w/.88,y+.61,z);
  for(let k=0;k<7;k++)person((k%2?1:-1)*(w-.09),y,zf+.25+k*(zb-zf)/7,k+Math.round(y*3))}
 andar(.45,[[-.88,2.3],[-.88,-1.55],[.88,-1.55],[.88,2.3]],-1.55,2.3,.87);
 bx3(1.5,.66,.5,white,0,.78,-1.5);for(const x of[-.5,0,.5])bx3(.24,.46,.03,x?dark:wood,x,x?.83:.69,-1.76);
 const l1=contorno(.95,-2.15,2.38,.7),l2=contorno(.91,-1.98,2.32,.7);
 laje(l1,1.11,.07,white,c);laje(contorno(.965,-2.17,2.4,.71),1.085,.035,teamMat,c);
 andar(1.18,l1,-1.35,2.3,.9);
 bx3(1.35,.62,.45,white,0,1.5,-1.35);for(const x of[-.45,0,.45])bx3(.26,.3,.03,dark,x,1.55,-1.58);
 laje(l2,1.82,.07,white,c);laje(contorno(.925,-2.0,2.34,.71),1.795,.035,teamMat,c);
 grade3(noNivel(l2,1.89),c);
 /* cabine de comando arredondada */
 laje(contorno(.66,-1.72,-.55,.48),1.89,.26,white,c);laje(contorno(.65,-1.71,-.55,.47),2.15,.25,dark,c);
 contorno(.66,-1.72,-.55,.48).forEach(([x,z],i)=>{if(i%2)bx3(.035,.25,.035,white,x,2.275,z)});
 laje(contorno(.78,-1.92,-.45,.55),2.4,.07,white,c);laje(contorno(.79,-1.93,-.44,.56),2.385,.028,teamMat,c);
 /* toldo de popa com balsas */
 for(const sd of[-1,1])for(const z of[.1,.75,1.45,2.15])bx3(.03,.66,.03,white,sd*.78,2.22,z);
 laje(contorno(.86,-.05,2.28,.2),2.54,.06,white,c);laje(contorno(.87,-.06,2.29,.2),2.525,.026,teamMat,c);
 for(const x of[-.55,.55])balsa(x,2.72,.32,.3,c);
 mastro3(0,2.47,-.85,c);
 for(let k=0;k<6;k++)person([-.5,.35,-.1,.55,-.35,.2][k],1.89,.25+k*.34,k,c);
 /* chaminé, lona, carga, âncoras, cordas, escada e bandeirinhas */
 mesh(new THREE.CylinderGeometry(.1,.13,.55,14),teamMat,0,2.86,.28,c);mesh(new THREE.CylinderGeometry(.11,.11,.08,14),fundoM,0,3.16,.28,c);
 for(const[sd,z]of[[1,-.2],[-1,1.0]]){const g=new THREE.PlaneGeometry(.75,.5,8,5),q=g.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,Math.sin(q.getX(i)*17)*.025+q.getY(i)*-.06*sd);g.computeVertexNormals();const m=mesh(g,lona,sd*.945,.92,z,c);m.rotation.y=Math.PI/2}
 for(let k=0;k<12;k++)bx3(.22,.17,.2,k%3===2?blue:wood,(k%3-1)*.27,.53+(k>8?.17:0),-2.15+Math.floor(k%9/3)*.22);
 for(const sd of[-1,1]){const x=sd*.3;mesh(new THREE.CylinderGeometry(.018,.018,.28,6),ferro,x,.82,-2.65,c);mesh(new THREE.TorusGeometry(.09,.02,6,12,Math.PI),ferro,x,.74,-2.65,c).rotation.z=Math.PI;
  for(let i=0;i<4;i++)mesh(new THREE.TorusGeometry(.09-i*.015,.018,5,14),corda,sd*.45,.65+i*.015,-2.3,c).rotation.x=Math.PI/2;
  for(const[y,z]of[[.7,.3],[.7,1.75],[1.43,-.5],[1.43,1.2],[2.14,.4],[2.14,1.8]])boiaRedonda(sd*.95,y,z,c);
  for(const y of[1.07,1.78])for(const z of[-.9,.4,1.7])mesh(new THREE.SphereGeometry(.028,8,6),lamp,sd*.89,y,z,c);
  varal([0,3.55,-.85],[sd*.8,2.65,.1],9,c);varal([sd*.85,2.62,.1],[sd*.85,2.62,2.25],13,c)}
 for(let i=0;i<8;i++)bx3(.34,.025,.09,deck,.55,.5+i*.085,2.74-i*.062);for(const x of[.37,.73])bx3(.025,.86,.025,white,x,.8,2.53).rotation.x=-.63;
 junta(c,mBarco);pecas.push(...mBarco.children);nomes(H,mBarco,.55,.87)}

{ /* lancha a jato: comprida, baixa, janelas escuras contínuas e faixas */
 const H={W:.64,zs:1.9,zf:-2.7,h:.42,sheer:.1},L=new THREE.Group();monta(H,L);proaGrade(H,L,.76);
 const prisma=(pts,w,m)=>{const s=new THREE.Shape();pts.forEach(([z,y],i)=>s[i?'lineTo':'moveTo'](-z,y));const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.rotateY(Math.PI/2);return mesh(g,m,-w/2,0,0,L)};
 prisma([[1.55,.42],[-1.65,.42],[-1.05,.95],[1.55,.95]],1.06,white);
 prisma([[1.45,.6],[-1.47,.6],[-1.19,.84],[1.45,.84]],1.08,dark);
 for(let z=-.8;z<=1.3;z+=.3)mesh(box(1.09,.25,.035),white,0,.72,z,L);
 prisma([[1.56,.47],[-.5,.47],[-1.1,.57],[1.56,.53]],1.095,teamMat);
 laje(contorno(.57,-1.13,1.68,.25),.95,.06,white,L);laje(contorno(.58,-1.14,1.69,.26),.935,.025,teamMat,L);
 for(const sd of[-1,1]){for(const z of[-.45,.4,1.25]){const m=mesh(new THREE.CapsuleGeometry(.055,.4,4,8),boiaV,sd*.42,1.07,z,L);m.rotation.x=Math.PI/2}
  mesh(box(.22,.34,.26),fundoM,sd*.28,.42,2.08,L);mesh(box(.24,.1,.28),white,sd*.28,.63,2.08,L);mesh(box(.07,.4,.07),fundoM,sd*.28,.1,2.1,L)}
 grade3([[-.5,.42,1.55],[-.5,.42,1.86],[.5,.42,1.86],[.5,.42,1.55]],L,{fecha:false});
 for(let k=0;k<3;k++)person(-.3+k*.3,.42,1.7,k+2,L);
 mastro3(0,1.0,-.85,L);junta(L,mLancha);nomes(H,mLancha,.5,.84)}

{ /* navio ferry: três conveses fechados com janelões, pátio de proa e solário */
 const H={W:1.14,zs:2.75,zf:-3.65,h:.82,sheer:.3},N=new THREE.Group(),b=(w,h,d,m,x,y,z)=>mesh(box(w,h,d),m,x,y,z,N);monta(H,N);proaGrade(H,N,.7);pneus(H,N,-.3,2.4,.65,.13);
 let y=.82,i=0;for(const[w,zf,zb]of[[1.08,-2.05,2.65],[1.02,-1.8,2.55],[.96,-1.55,2.4]]){const zc=(zf+zb)/2,len=zb-zf,fr=contorno(w,zf,zb,.55);
  laje(contorno(w-.14,zf+.14,zb-.12,.42),y,.55,dentro,N);
  for(const sd of[-1,1]){b(.045,.17,len-.55,white,sd*w,y+.085,zc+.27);b(.045,.11,len-.55,white,sd*w,y+.5,zc+.27);
   for(let z=zf+.55;z<=zb+.01;z+=(len-.55)/7)b(.055,.55,.13,white,sd*w,y+.275,z);
   for(let k=0;k<6;k++){const z=zf+.75+k*(len-.6)/6;if((k+i)%3)person(sd*(w-.07),y+.02,z,k+i,N);else hammock3(sd*(w-.06),y+.26,z,cloths[(k+i)%7],N)}
   boiaRedonda(sd*(w+.04),y+.11,zb-.5,N)}
  const curva=fr.slice(1,-1);for(let k=0;k<curva.length-1;k++){const a=curva[k],q=curva[k+1];barra([a[0],y+.09,a[1]],[q[0],y+.09,q[1]],.045,.18,white,N);barra([a[0],y+.5,a[1]],[q[0],y+.5,q[1]],.045,.11,white,N);if(k%2==0)b(.07,.55,.07,white,a[0],y+.275,a[1])}
  for(let x=-w;x<=w+.01;x+=w/3)b(.11,.55,.05,white,x,y+.275,zb);
  laje(contorno(w+.1,zf-.18,zb+.08,.64),y+.55,.06,white,N);laje(contorno(w+.11,zf-.19,zb+.09,.65),y+.53,.028,teamMat,N);
  y+=.61;i++}
 grade3(noNivel(contorno(1.04,-1.72,2.46,.62),y),N);
 laje(contorno(.68,-1.45,-.35,.45),y,.22,white,N);laje(contorno(.67,-1.44,-.35,.44),y+.22,.23,dark,N);
 contorno(.68,-1.45,-.35,.45).forEach(([x,z],k)=>{if(k%2)b(.035,.23,.035,white,x,y+.335,z)});
 laje(contorno(.8,-1.65,-.22,.52),y+.45,.07,white,N);laje(contorno(.81,-1.66,-.21,.53),y+.43,.028,teamMat,N);
 for(const sd of[-1,1])for(const z of[.55,1.35,2.15])b(.035,.6,.035,white,sd*.82,y+.3,z);
 laje(contorno(.92,.4,2.3,.2),y+.6,.06,teamMat,N);
 for(const sd of[-1,1])balsa(sd*.55,y+.78,.68,.25,N);
 for(let k=0;k<8;k++)person(((k%3)-1)*.45,y,.5+k*.23,k,N);
 mesh(new THREE.CylinderGeometry(.16,.2,.7,16),teamMat,0,y+.95,.08,N);mesh(new THREE.CylinderGeometry(.18,.18,.12,16),fundoM,0,y+1.33,.08,N);
 mastro3(0,y+.52,-.9,N);
 for(const sd of[-1,1]){varal([0,y+1.6,-.9],[sd*.9,y+.65,.45],10,N);varal([sd*.92,y+.66,.4],[sd*.92,y+.66,2.3],14,N)}
 junta(N,mNavio);nomes(H,mNavio,.54,.86)}
/* embarcação temática: casco forte de navio vestido conforme o tema atual
   (o jogo recarrega ao trocar de tema, então só existe o modelo do tema em uso) */
const mTema=mNavio.clone(true);boat.add(mTema);
mTema.traverse(o=>{if(!o.isMesh)return;const mm=[].concat(o.material).map(m=>m&&m.clone?m.clone():m);o.material=mm.length===1?mm[0]:mm});
const _corTema=new THREE.Color();
function tingeTema(cor,quanto,op=1,emis=0){_corTema.setHex(cor);mTema.traverse(o=>{if(!o.isMesh)return;
 for(const mm of[].concat(o.material)){if(!mm||!mm.color)continue;mm.color.lerp(_corTema,quanto);
  if(mm.roughness!==undefined)mm.roughness=1;
  if(op<1){mm.transparent=true;mm.opacity=Math.min(mm.opacity===undefined?1:mm.opacity,op);mm.depthWrite=false}
  if(emis&&mm.emissive){mm.emissive.lerp(_corTema,.6);mm.emissiveIntensity=Math.max(mm.emissiveIntensity||0,emis)}}})}
const matT=(color,rough=.85,extra={})=>mat({color,roughness:rough,...extra});
const bxT=(w,h,d,m,x,y,z)=>mesh(box(w,h,d),m,x,y,z,mTema);
const cilT=(r,h,m,x,y,z,sg=10)=>mesh(new THREE.CylinderGeometry(r,r,h,sg),m,x,y,z,mTema);
const bolaT=(r,m,x,y,z,sx=1,sy=sx,sz=sx)=>{const o=mesh(new THREE.SphereGeometry(r,10,8),m,x,y,z,mTema);o.scale.set(sx,sy,sz);return o};
function miniGente(pele,roupa,cabeloR,pose={}){const g=new THREE.Group(),pm=matT(pele,.75),rm=matT(roupa,.95),hm=matT(cabeloR,.95),cm=matT(0x2b241c,1);
 mesh(new THREE.SphereGeometry(.105,10,8),pm,0,1.5,0,g);
 const cap=mesh(new THREE.SphereGeometry(.11,10,6,0,Math.PI*2,0,1.5),hm,0,1.54,-.005,g);cap.rotation.x=-.45;
 mesh(box(.05,.05,.05),pm,0,1.48,.1,g);
 mesh(box(.32,.6,.18),rm,0,1.05,0,g);
 for(const sd of[-1,1])mesh(box(.11,.72,.12),cm,sd*.09,.36,0,g);
 const braco=sd=>{const a=new THREE.Group();a.position.set(sd*.2,1.28,0);mesh(box(.085,.48,.085),rm,0,-.22,0,a);mesh(box(.075,.09,.075),pm,0,-.48,0,a);g.add(a);return a};
 const bd=braco(1),be=braco(-1),pd=pose.bd||[.15,-.12],pe=pose.be||[.15,.12];
 bd.rotation.set(pd[0],0,pd[1]);be.rotation.set(pe[0],0,pe[1]);g.userData={bd,be};return g}
function velaTema(x,y,z,w,h,m){const g=new THREE.PlaneGeometry(w,h,6,4),q=g.attributes.position;
 for(let i=0;i<q.count;i++){const py=q.getY(i);if(py<-h*.22)q.setY(i,py+Math.abs(Math.sin(q.getX(i)*4+x*3))*.13)}
 g.computeVertexNormals();const o=mesh(g,m,x,y,z,mTema);o.castShadow=false;return o}
function mastroTema(x,z,h,matMast,matVela,larg=1.6){cilT(.05,h,matMast,x,2.15+h/2,z,8);
 const v=velaTema(x,2.3+h*.53,z,larg,h*.6,matVela);
 const yr=mesh(new THREE.CylinderGeometry(.035,.035,larg*1.25,6),matMast,x,2.3+h*.82,z,mTema);yr.rotation.z=Math.PI/2;return v}
const ZNAV={tiros:[],bob:[]};const HALO_NEVOA=[];
if(TEMA==='zumbi'){tingeTema(0x77705f,.45);mTema.rotation.z=.03;
 const madT=matT(0x8a7a62,1),mad2=matT(0x5d4c36,1),saco=matT(0x8a7a58,1),ferroT=matT(0x2c2c30,.6,{metalness:.5}),escuroT=matT(0x2e2418,1),remendo=matT(0x74563c,.75,{metalness:.3}),pneuT=matT(0x17181a,.9),peleZ=matT(0x7d9a62,.9),olhoZ=matT(0xff2a12,.4,{emissive:0xff2a12,emissiveIntensity:1.2}),luzLamp=matT(0xffc46a,.3,{emissive:0xff9a2a,emissiveIntensity:2.2});
 /* lanternas penduradas e pneus como fenders, como no barco da arte */
 for(const sd of[-1,1]){
  for(const z of[-2.3,-.7,.9,2.5]){cilT(.035,1.5,mad2,sd*1.08,3.35,z,7);
   const g=new THREE.Group();g.position.set(sd*1.18,3.32,z);mTema.add(g);
   mesh(new THREE.CylinderGeometry(.014,.014,.4,6),ferroT,0,.22,0,g);
   mesh(box(.11,.16,.11),ferroT,0,-.02,0,g);mesh(box(.075,.11,.075),luzLamp,0,-.02,0,g);
   mesh(new THREE.ConeGeometry(.1,.07,6),ferroT,0,.09,0,g)}
  for(const z of[-2.2,-.6,1.1,2.6]){const t=mesh(new THREE.TorusGeometry(.21,.07,8,18),pneuT,sd*1.21,1.05,z,mTema);t.rotation.y=Math.PI/2;t.rotation.x=.12}}
 {const g=new THREE.Group();g.position.set(0,3.05,-3.25);g.scale.setScalar(1.3);mTema.add(g);
  mesh(new THREE.CylinderGeometry(.014,.014,.5,6),ferroT,0,.27,0,g);
  mesh(box(.11,.16,.11),ferroT,0,-.02,0,g);mesh(box(.075,.11,.075),luzLamp,0,-.02,0,g)}
 /* remendos de chapa enferrujada e tábuas partidas na proa */
 for(const sd of[-1,1])for(let i=0;i<4;i++){const rp=bxT(.72,.52,.05,i%2?remendo:escuroT,sd*1.17,.98,-2.5+i*1.65);rp.rotation.y=sd*Math.PI/2;rp.rotation.z=(i%3-1)*.12}
 for(let i=0;i<5;i++){const t=bxT(.16,1.25,.05,mad2,-.48+i*.24,1.55,-3.18);t.rotation.x=-.75-(i%2)*.18;t.rotation.z=(i-2)*.17}
 /* sacos de areia em posição e rede de pesca no parapeito */
 for(const sd of[-1,1]){for(let i=0;i<7;i++)bolaT(.17,saco,sd*1.06,2.8,-1.9+i*.62,1.25,.6,1);
  for(let i=0;i<6;i++)bolaT(.16,saco,sd*1.05,1.04,-2.1+i*.66,1.2,.55,1)}
 {const rede=mesh(new THREE.PlaneGeometry(1.5,1.05,6,4),new THREE.MeshStandardMaterial({color:0x4a4234,roughness:1,wireframe:true}),0,3.55,2.62,mTema);rede.rotation.set(.5,0,.08);
  const rede2=mesh(new THREE.PlaneGeometry(1.3,.9,6,4),new THREE.MeshStandardMaterial({color:0x4a4234,roughness:1,wireframe:true}),-1.13,2.1,-.9,mTema);rede2.rotation.set(.15,-Math.PI/2,.3)}
 /* entulho do convés: caixotes, barril tombado, rolos de corda e caixão */
 for(let i=0;i<6;i++){const e=bxT(.48,.3,.4,i%2?escuroT:mad2,-.66+(i%3)*.6,2.76,-1.2+i*.55);e.rotation.y=i*1.05;e.rotation.z=(i%4-1.5)*.12}
 for(const[x,z,ry]of[[.82,-2,.4],[-.85,.6,1.3]]){const b=cilT(.24,.62,madT,x,2.86,z,10);b.rotation.z=Math.PI/2;b.rotation.y=ry}
 for(const[x,z]of[[.6,.9],[-.5,1.7]]){const c=mesh(new THREE.TorusGeometry(.2,.05,7,16),mad2,x,2.66,z,mTema);c.rotation.x=Math.PI/2}
 {const ca=bxT(.62,.34,1.9,mad2,.5,2.8,2.3);ca.rotation.y=.18;const tp=bxT(.56,.06,1.84,madT,.45,2.99,2.24);tp.rotation.set(-.13,.18,.05)}




 /* soldados bem modelados em posição de tiro, atirando de dentro do barco (só o clarão) */
 const miraFlashM=new THREE.MeshBasicMaterial({color:0xffc860,fog:false,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false});
 function soldado(corUni=0x4a5138){const g=new THREE.Group();
  const uni=matT(corUni,.95),uni2=matT(0x353b2a,.95),peleS=matT(0x9a6a48,.7),couroS=matT(0x3a2c1e,.9),metalS=matT(0x22242a,.45,{metalness:.6}),madS=matT(0x5d4630,.9);
  const bxL=(w,h,d,m,x,y,z)=>mesh(box(w,h,d),m,x,y,z,g);
  for(const sd of[-1,1]){const perna=bxL(.13,.52,.15,uni,sd*.11,.42,sd>0?.05:-.04);perna.rotation.x=sd>0?-.14:.1;
   bxL(.13,.48,.14,uni2,sd*.11,.82,sd>0?.09:-.07);
   bxL(.14,.1,.26,couroS,sd*.11,.05,sd>0?.12:-.1)}
  bxL(.42,.6,.24,uni,0,1.12,0);
  bxL(.46,.42,.3,uni2,0,1.14,.01);
  for(let i=-1;i<=1;i++)bxL(.1,.13,.06,couroS,i*.13,.98,.18);
  bxL(.44,.09,.27,couroS,0,.82,.01);
  const cant=mesh(new THREE.CylinderGeometry(.05,.05,.16,8),metalS,.26,.8,-.05,g);cant.rotation.z=.3;
  bxL(.34,.46,.16,uni2,0,1.12,-.21);
  const rolo=mesh(new THREE.CylinderGeometry(.07,.07,.36,8),uni,0,1.42,-.21,g);rolo.rotation.z=Math.PI/2;
  mesh(new THREE.SphereGeometry(.125,12,10),peleS,0,1.58,.01,g);
  const cap=mesh(new THREE.SphereGeometry(.155,14,8,0,Math.PI*2,0,1.75),uni2,0,1.63,-.005,g);cap.scale.set(1,.82,1.08);cap.rotation.x=.12;
  const aba=mesh(new THREE.CylinderGeometry(.185,.185,.025,14),uni2,0,1.6,.01,g);aba.scale.z=1.12;
  mesh(box(.2,.035,.03),couroS,0,1.6,.125,g);
  for(const sd of[-1,1])mesh(box(.028,.028,.02),matT(0x141210,.4),sd*.048,1.57,.13,g);
  const bracoS=sd=>{const a=new THREE.Group();a.position.set(sd*.27,1.34,.02);g.add(a);
   mesh(box(.12,.36,.12),uni,0,-.16,0,a);
   const ante=new THREE.Group();ante.position.set(0,-.32,0);a.add(ante);
   mesh(box(.1,.3,.1),uni,0,-.13,.02,ante);
   mesh(box(.09,.1,.09),peleS,0,-.3,.05,ante);
   a.userData.ante=ante;return a};
  const bd=bracoS(1),be=bracoS(-1);
  bd.rotation.set(-1.32,0,-.18);be.rotation.set(-1.12,0,.42);
  bd.userData.ante.rotation.x=-.35;be.userData.ante.rotation.x=-.55;
  const rf=new THREE.Group();rf.position.set(.13,1.34,.42);rf.rotation.x=.04;g.add(rf);
  mesh(box(.07,.11,.7),metalS,0,0,.08,rf);
  mesh(box(.06,.13,.34),madS,-.01,-.05,-.32,rf);
  mesh(box(.05,.14,.1),metalS,0,-.12,.18,rf);
  const cano=mesh(new THREE.CylinderGeometry(.022,.022,.42,8),metalS,0,.02,.6,rf);cano.rotation.x=Math.PI/2;
  mesh(box(.03,.06,.03),metalS,0,.1,.3,rf);
  const fl=mesh(new THREE.SphereGeometry(.1,8,6),miraFlashM,0,.02,.86,rf);fl.castShadow=false;fl.visible=false;
  g.userData={bd,be,flash:fl};return g}
 const atira=(corpo,ph,vel)=>ZNAV.tiros.push({corpo,flash:corpo.userData.flash,traco:null,ph,vel,ry0:corpo.rotation.y,bd:corpo.userData.bd,ax0:corpo.userData.bd.rotation.x});
 const atProa=soldado();atProa.scale.setScalar(1);atProa.position.set(.12,1.32,-2.72);atProa.rotation.y=Math.PI-.18;mTema.add(atProa);atira(atProa,.1,1.5);
 const atBomb=soldado(0x51463a);atBomb.scale.setScalar(1);atBomb.position.set(-.92,2.62,-.5);atBomb.rotation.y=-Math.PI/2+.15;mTema.add(atBomb);atira(atBomb,.45,1.8);
 const atEstb=soldado(0x424a38);atEstb.scale.setScalar(1);atEstb.position.set(.92,2.62,1.55);atEstb.rotation.y=Math.PI/2-.2;mTema.add(atEstb);atira(atEstb,.8,1.65);
 const atBomb2=soldado(0x3d4436);atBomb2.position.set(-.92,2.62,1.55);atBomb2.rotation.y=-Math.PI/2-.12;mTema.add(atBomb2);atira(atBomb2,1.15,1.7);
 const atEstb2=soldado(0x55483a);atEstb2.position.set(.92,2.62,-.5);atEstb2.rotation.y=Math.PI/2+.18;mTema.add(atEstb2);atira(atEstb2,1.5,1.55);
 /* um sobrevivente abatido junto ao caixão do convés */
 const abatido=miniGente(0xa86f48,0x5c5040,0x1d1410,{bd:[.5,-.2],be:[.7,.35]});abatido.scale.setScalar(.98);abatido.position.set(.72,2.62,1.1);abatido.rotation.set(.32,-.7,0);mTema.add(abatido)}
else if(TEMA==='halloween'){tingeTema(0x1fd67a,.26,.82,.3);
 const mastM=matT(0x14251c,.7,{transparent:true,opacity:.9}),velaM=matT(0x9fe8bf,.6,{transparent:true,opacity:.34,side:THREE.DoubleSide,emissive:0x1d7a44,emissiveIntensity:.3,depthWrite:false}),luzT=matT(0x7dff9a,.3,{emissive:0x2aff66,emissiveIntensity:2.2});
 mastroTema(0,-2.6,2.6,mastM,velaM,1.6);mastroTema(0,-.6,3.3,mastM,velaM,2.0);mastroTema(0,1.5,2.4,mastM,velaM,1.4);
 for(const[x,y,z,e,r]of[[0,1.85,-3.05,.75,0],[-.85,2.9,.9,.6,.5],[.85,2.9,-1.2,.55,-.4],[0,3.85,1.95,.7,.2]]){const f=fantasma(e);f.position.set(x,y,z);f.rotation.y=r;f.traverse(o=>{if(o.isMesh)o.castShadow=false});mTema.add(f)}
 for(const[x,y,z]of[[0,1.3,-3.35],[-1.05,2.75,-2.3],[1.05,2.75,-2.3],[0,2.8,2.45]]){const a=abobora(.22);a.position.set(x,y,z);mTema.add(a);bolaT(.07,luzT,x,y+.5,z)}
 /* névoa verde escoando pelo casco: o efeito fantasmagórico da arte */
 const nevoaT=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');
  const gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(130,255,175,0.9)');gr.addColorStop(.55,'rgba(64,230,130,0.4)');gr.addColorStop(1,'rgba(40,200,110,0)');
  g.fillStyle=gr;g.fillRect(0,0,128,128);const tx=new THREE.CanvasTexture(cv);return tx})();
 for(const[x,y,z,s,op]of[[0,.7,-3.5,7.5,.48],[-1.7,.55,-1.7,6,.4],[1.7,.55,-1.5,6,.4],[-1.8,.85,1.3,6.5,.38],[1.8,.85,1.5,6.5,.38],[0,.95,3.3,7.5,.34],[0,2,-.4,8.5,.24]]){
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:nevoaT,color:0xffffff,transparent:true,opacity:op,depthWrite:false}));
  sp.position.set(x,y,z);sp.scale.set(s,s*.52,1);mTema.add(sp);
  HALO_NEVOA.push({sp,op,y0:y,ph:x*3.1+z*1.7})}
 {const tap=new THREE.Mesh(new THREE.PlaneGeometry(9.5,13.5),new THREE.MeshBasicMaterial({map:nevoaT,color:0x2fae62,transparent:true,opacity:.2,depthWrite:false}));
  tap.rotation.x=-Math.PI/2;tap.position.set(0,.16,0);mTema.add(tap);HALO_NEVOA.push({tap:tap.material})}}
else if(TEMA==='macacos'){tingeTema(0x4a3826,.5);mTema.rotation.z=-.02;
 const madT=matT(0x6e4e2e,1),mad2=matT(0x46331e,1),ferroT=matT(0x26241f,.6,{metalness:.5}),escuroT=matT(0x20180f,1),remendo=matT(0x77572f,.85),panoT=matT(0x7a6248,1,{side:THREE.DoubleSide}),pneuT=matT(0x17181a,.9),vermelhoT=matT(0x7a1f16,1,{side:THREE.DoubleSide}),bananaT=matT(0x77601e,1);
 /* barco de madeira do novo mundo: casco remendado, tábuas partidas e pneus */
 for(const sd of[-1,1]){
  for(let i=0;i<4;i++){const rp=bxT(.74,.54,.05,i%2?remendo:escuroT,sd*1.17,.98,-2.5+i*1.65);rp.rotation.y=sd*Math.PI/2;rp.rotation.z=(i%3-1)*.1}
  for(const z of[-2.2,-.6,1.2,2.7]){const t=mesh(new THREE.TorusGeometry(.21,.07,8,18),pneuT,sd*1.21,1.05,z,mTema);t.rotation.y=Math.PI/2}}
 for(let i=0;i<4;i++){const t=bxT(.16,1.1,.05,mad2,-.36+i*.24,1.5,-3.18);t.rotation.x=-.8-(i%2)*.15;t.rotation.z=(i-1.5)*.18}
 /* cobertura de lona no convés superior e torre de vigia na popa, como na arte */
 for(const sx of[-1,1])for(const sz of[-1,1])cilT(.04,1.5,madT,sx*.95,3.35,1.4+sz*.9,7);
 {const teto=mesh(new THREE.PlaneGeometry(2.2,1.9),panoT,0,4.18,1.4,mTema);teto.rotation.x=-Math.PI/2+.13}
 {for(const dx of[-.5,.5])for(const dz of[-.45,.45]){const l=cilT(.045,2.2,madT,dx,3.7,2.55+dz,7);l.rotation.z=dx*.1}
  bxT(1.35,.1,1.2,mad2,0,4.85,2.55);
  for(const dx of[-.6,.6])for(const dz of[-.5,.5])cilT(.03,.8,madT,dx,5.3,2.55+dz,6);
  const rf=bxT(1.55,.07,1.4,panoT,0,5.78,2.55);rf.rotation.z=.1;
  }
 /* cargas do bando no convés */
 for(let i=0;i<5;i++){const e=bxT(.55,.3,.45,i%2?mad2:escuroT,-.7+(i%3)*.65,2.76,-2+i*.8);e.rotation.y=i*1.2;e.rotation.z=(i%3-1)*.22}
 for(const[x,z]of[[.8,-1.9],[-.85,.3]]){const b=cilT(.24,.62,madT,x,2.86,z,10);b.rotation.z=Math.PI/2}
 for(let i=0;i<4;i++){const b=mesh(new THREE.TorusGeometry(.15,.04,6,12,2.2),bananaT,-.8+(i%2)*1.3,2.72,-.6+i*.85,mTema);b.rotation.set(1.2,i*1.3,.4)}
 for(const sd of[-1,1])for(let i=0;i<3;i++){const an=mesh(new THREE.TorusGeometry(.11,.028,6,12),ferroT,sd*1.08,2.15+i*.42,-2.7+i*.35,mTema);an.rotation.y=Math.PI/2}
}
else if(TEMA==='natal'){tingeTema(0x7a1e22,.16);
 const ouro=matT(0xffd23f,.35,{metalness:.65,emissive:0x7a5200,emissiveIntensity:.5});
 for(const sd of[-1,1]){bxT(.05,2.5,.55,ouro,sd*1.17,1.55,.15);bxT(.05,.35,4.6,ouro,sd*1.13,2.62,.15);
  for(const z of[-1.8,0,1.8]){const gu=guirlanda(.18);gu.position.set(sd*1.18,1.85,z);gu.rotation.y=sd>0?Math.PI/2:-Math.PI/2;mTema.add(gu)}}
 bxT(2.36,.06,.55,ouro,0,2.68,.15);
 for(const sd of[-1,1]){const l=mesh(new THREE.TorusGeometry(.28,.07,8,18),ouro,sd*.27,1.55,-3.48,mTema);l.rotation.y=sd*.5;l.rotation.x=.2}
 bolaT(.14,ouro,0,1.55,-3.55,1,.8,1);
 bxT(.72,.16,.72,matT(0x8a1f1f,.8),.55,1.62,-3.05);
 const santa=papaiNoel();santa.scale.setScalar(.95);santa.position.set(.55,1.7,-3.05);santa.rotation.y=-.2;mTema.add(santa);
 const arv=pinheiro(1.25,16);arv.position.set(-.35,2.62,-.75);mTema.add(arv);
 [[-.7,.2],[-.35,.55],[.35,.35],[.7,.15],[-.5,-.25],[.55,-.35]].forEach(([x,z],i)=>{const pr=presente(.22,i);pr.position.set(x,2.82,z);mTema.add(pr)})}

function animaTemaNavio(t){
 if(TEMA==='zumbi'){for(const b of ZNAV.bob){b.o.position.y=b.y0+Math.sin(t*1.4+b.ph)*b.amp;
   if(b.rzAmp)b.o.rotation.z=Math.sin(t*1.15+b.ph*2.3)*b.rzAmp}
  for(const q of ZNAV.tiros){const k=(t*q.vel+q.ph)%1,on=k<.09;
   q.flash.visible=on;if(on)q.flash.scale.setScalar(.7+Math.sin(k/.09*Math.PI)*2.2);
   if(q.traco)q.traco.visible=k>.015&&k<.11;
   q.corpo.rotation.y=q.ry0+Math.sin(t*.9+q.ph*7)*.09;
   if(q.bd)q.bd.rotation.x=q.ax0+(on?.1:0)+Math.sin(t*2.1+q.ph*9)*.02}}
 else if(TEMA==='halloween'){for(const n of HALO_NEVOA){
   if(n.tap){n.tap.opacity=.18+Math.sin(t*.6)*.05;continue}
   n.sp.material.opacity=n.op*(.72+.28*Math.sin(t*.7+n.ph));
   n.sp.position.y=n.y0+Math.sin(t*.45+n.ph)*.13;
   n.sp.material.rotation=Math.sin(t*.21+n.ph)*.18}}}
function hammock3(x,y,z,m,dest){const g=new THREE.PlaneGeometry(.16,.4,2,8),q=g.attributes.position;g.rotateX(-Math.PI/2);for(let i=0;i<q.count;i++){const u=q.getZ(i)/.2;q.setY(i,u*u*.18);q.setX(i,q.getX(i)*(1-.75*u*u*u*u))}g.computeVertexNormals();mesh(g,m,x,y,z,dest)}
const BARCOS={
 lancha:{g:mLancha,vidas:3,vel:310,dw:-8,dh:-10,mastro:[.42,1.55,1.5,.68],rastro:4.2,info:'Lancha: a mais rápida, estreita e de giro rápido · 3 vidas'},
 barco:{g:mBarco,vidas:3,vel:230,dw:0,dh:0,deitada:[2.66,1.5,1.12],rastro:4.8,info:'Barco: velocidade e giro equilibrados · 3 vidas'},
 navio:{g:mNavio,vidas:5,vel:170,dw:9,dh:10,deitada:[3.37,1.62,1.16],rastro:5.2,info:'Navio: largo, o mais lento e de giro lento · 5 vidas'},
 tema:{g:mTema,vidas:5,vel:170,dw:9,dh:10,deitada:[3.37,1.62,1.16],rastro:5.2,info:TEMA==='zumbi'?'🧟 O Sobrevivente: os sobreviventes atiram nos mortos-vivos ao redor do barco · 5 vidas':TEMA==='halloween'?'👻 Navio Fantasma Verde: casco espectral · 5 vidas':TEMA==='macacos'?'🦍 Destroço dos Macacos: navio tomado pelo bando, jaula e ruínas · 5 vidas':TEMA==='natal'?'🎁 Barco-Presente: Papai Noel na proa · 5 vidas':'Embarcação temática · 5 vidas'}};
const BOI={
 G:{nome:'GARANTIDO',fundo:'#c8101c',escuro:'#8e0710',couro:'#f7f4ee',sombra:'#c9c2b6',simbolo:'#d3101c',focinho:'#2b2224'},
 C:{nome:'CAPRICHOSO',fundo:'#0b55b4',escuro:'#063a80',couro:'#17161a',sombra:'#3a3842',simbolo:'#1769e0',focinho:'#6d5960'}};
function coracao(g,x,y,r){g.beginPath();g.moveTo(x,y+r);g.bezierCurveTo(x-r*1.5,y,x-r*.9,y-r*1.1,x,y-r*.35);g.bezierCurveTo(x+r*.9,y-r*1.1,x+r*1.5,y,x,y+r);g.fill()}
function estrela(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.42:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}
/* cabeça de boi de frente, desenho próprio */
function desenhaBoi(g,T,cx,cy,e){const B=BOI[T];g.save();g.translate(cx,cy);g.scale(e,e);g.lineJoin='round';
 for(const s of[-1,1]){g.save();g.scale(s,1);
  const ch=g.createLinearGradient(40,-90,170,-190);ch.addColorStop(0,'#f3e3bd');ch.addColorStop(.7,'#b98f52');ch.addColorStop(1,'#2a1c10');
  g.fillStyle=ch;g.beginPath();g.moveTo(42,-105);g.bezierCurveTo(120,-95,178,-130,160,-214);g.bezierCurveTo(148,-160,110,-138,52,-142);g.closePath();g.fill();
  g.fillStyle=B.couro;g.beginPath();g.moveTo(62,-84);g.bezierCurveTo(130,-100,185,-50,168,10);g.bezierCurveTo(128,4,96,-30,66,-44);g.fill();
  g.fillStyle=T==='G'?'#c98a6c':'#6b4650';g.beginPath();g.moveTo(92,-68);g.bezierCurveTo(132,-70,164,-38,158,-6);g.bezierCurveTo(132,-18,112,-42,92,-68);g.fill();g.restore()}
 const f=g.createRadialGradient(0,-60,20,0,0,200);f.addColorStop(0,B.couro);f.addColorStop(1,B.sombra);
 g.fillStyle=f;g.beginPath();g.moveTo(0,-140);g.bezierCurveTo(70,-142,88,-100,80,-46);g.bezierCurveTo(70,20,52,62,58,100);g.bezierCurveTo(62,150,30,168,0,168);g.bezierCurveTo(-30,168,-62,150,-58,100);g.bezierCurveTo(-52,62,-70,20,-80,-46);g.bezierCurveTo(-88,-100,-70,-142,0,-140);g.fill();
 g.fillStyle=B.focinho;g.beginPath();g.ellipse(0,126,56,40,0,0,7);g.fill();
 g.fillStyle='#000';for(const s of[-1,1]){g.beginPath();g.ellipse(s*25,120,11,15,s*.5,0,7);g.fill()
  ;g.fillStyle='#1a0e08';g.beginPath();g.ellipse(s*50,-24,17,11,s*.25,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(s*50-5,-28,4,0,7);g.fill();
  g.strokeStyle=B.sombra;g.lineWidth=6;g.beginPath();g.moveTo(s*28,-42);g.quadraticCurveTo(s*52,-55,s*72,-36);g.stroke();g.fillStyle='#000'}
 g.fillStyle='#fff';if(T==='G'){coracao(g,0,-82,37);g.fillStyle=B.simbolo;coracao(g,0,-82,29)}else{estrela(g,0,-82,43);g.fillStyle=B.simbolo;estrela(g,0,-82,32)}
 g.restore()}
const flagC=document.createElement('canvas');flagC.width=1024;flagC.height=640;
const flagT=new THREE.CanvasTexture(flagC);flagT.colorSpace=THREE.SRGBColorSpace;flagT.anisotropy=8;
const versoT=new THREE.CanvasTexture(flagC);versoT.colorSpace=THREE.SRGBColorSpace;versoT.anisotropy=8;versoT.wrapS=THREE.RepeatWrapping;versoT.repeat.x=-1;
function pintaBandeira(T){const g=flagC.getContext('2d'),B=BOI[T];
 const d=g.createLinearGradient(0,0,0,640);d.addColorStop(0,B.fundo);d.addColorStop(1,B.escuro);g.fillStyle=d;g.fillRect(0,0,1024,640);
 g.fillStyle='#fff';g.fillRect(0,170,1024,300);g.fillStyle='#e8b93c';for(const y of[158,470])g.fillRect(0,y,1024,12);
 g.beginPath();g.arc(512,315,208,0,7);g.fill();g.fillStyle=B.fundo;g.beginPath();g.arc(512,315,192,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(512,315,178,0,7);g.fill();
 g.fillStyle=B.fundo;g.beginPath();g.arc(512,315,168,0,7);g.fill();
 desenhaBoi(g,T,512,336,.77);
 for(const x of[165,859]){g.fillStyle=B.simbolo;T==='G'?coracao(g,x,320,82):estrela(g,x,320,98)}
 g.fillStyle='#fff';g.font='92px '+LETRA;g.textAlign='center';g.textBaseline='middle';g.fillText('BOI '+B.nome,512,568,980);
 g.font='58px '+LETRA;g.fillText('PARINTINS · AMAZONAS',512,82,980);
 /* trama do tecido */
 g.fillStyle='rgba(0,0,0,.06)';for(let y=0;y<640;y+=4)g.fillRect(0,y,1024,1);for(let x=0;x<1024;x+=4)g.fillRect(x,0,1,640);
 flagT.needsUpdate=versoT.needsUpdate=true}
const haste=new THREE.Group();boat.add(haste);
mesh(new THREE.CylinderGeometry(.026,.032,1.9,10),mat({color:0x8a5a2e,roughness:.4}),0,0,0,haste);
mesh(new THREE.SphereGeometry(.065,12,10),mat({color:0xe8b93c,metalness:.8,roughness:.25}),0,.98,0,haste);
const flagG=new THREE.PlaneGeometry(1.45,.9,36,18);flagG.translate(.725,0,0);
const pano=(map,side)=>new THREE.MeshStandardMaterial({map,side,roughness:.62,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.22});
const flag=new THREE.Group();boat.add(flag);
for(const m of[pano(flagT,THREE.FrontSide),pano(versoT,THREE.BackSide)])mesh(flagG,m,0,0,0,flag).frustumCulled=false;
function ondula(t){const p=flagG.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i);
 p.setZ(i,(Math.sin(u*5.5-t*7+v*1.6)*.13+Math.sin(u*11-t*12-v*3)*.035)*Math.min(1,u*.9))}p.needsUpdate=true;flagG.computeVertexNormals()}
/* cabeça de boi esculpida na proa e no teto da cabine */
const couroM=mat({color:0xffffff,roughness:.55}),simbM=mat({color:0xd3101c,roughness:.35}),chifreM=mat({color:0xe9d6a8,roughness:.3}),focM=mat({color:0x2b2224,roughness:.4}),olhoM=mat({color:0x0c0806,roughness:.1});
const coraS=new THREE.Shape();coraS.moveTo(0,-1);coraS.bezierCurveTo(-1.5,0,-.9,1.1,0,.35);coraS.bezierCurveTo(.9,1.1,1.5,0,0,-1);
const estS=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.45:1.1;estS[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
const testas=[];
function cabecaBoi(){const c=new THREE.Group(),bola=new THREE.SphereGeometry(1,18,14),parte=(m,x,y,z,a,b,d)=>{const o=mesh(bola,m,x,y,z,c);o.scale.set(a,b,d);return o};
 parte(couroM,0,0,0,.17,.2,.14);parte(couroM,0,-.15,-.07,.11,.14,.11);parte(focM,0,-.24,-.12,.1,.075,.08);parte(couroM,0,-.22,.06,.1,.2,.1);
 for(const s of[-1,1]){const curva=new THREE.QuadraticBezierCurve3(V(s*.1,.14,0),V(s*.37,.13,0),V(s*.34,.43,-.03));mesh(new THREE.TubeGeometry(curva,12,.028,8),chifreM,0,0,0,c);
  const ponta=mesh(new THREE.ConeGeometry(.028,.09,8),chifreM,s*.337,.47,-.033,c);
  const o=parte(couroM,s*.23,.03,.02,.12,.05,.035);o.rotation.z=-s*.5;parte(olhoM,s*.085,.02,-.135,.028,.022,.015);parte(olhoM,s*.04,-.23,-.19,.016,.022,.012)}
 for(const[forma,boi]of[[coraS,'G'],[estS,'C']]){const m=mesh(new THREE.ExtrudeGeometry(forma,{depth:.3,bevelEnabled:false}),simbM,0,.11,-.14,c);m.scale.setScalar(.055);m.rotation.y=Math.PI;m.userData.boi=boi;testas.push(m)}
 return c}
for(const[modelo,y,z,e]of[[mBarco,2.72,-1.55,1],[mBarco,1.0,-3.22,.7],[mLancha,.74,-2.15,.62],[mNavio,1.3,-3.68,.95],[mTema,1.3,-3.68,.95]]){if(modelo===mTema&&TEMA==='natal')continue;const c=tematico?carranca():cabecaBoi();c.position.set(0,y,z);c.scale.setScalar(e);modelo.add(c)}
if(TEMA==='natal')for(const modelo of[mBarco,mLancha,mNavio,mTema])piscaPisca(modelo);
const wakeT=tex(128,256,(g,w,h)=>{g.filter='blur(2px)';g.lineCap='round';for(let i=0;i<260;i++){const u=rnd(),s=rnd()<.5?-1:1,x=w/2+s*(14+u*42)+rnd(7,-7);
 g.strokeStyle=`rgba(235,215,185,${(1-u)*rnd(.4,.08)})`;g.lineWidth=rnd(3,1);g.beginPath();g.moveTo(x,u*h);g.lineTo(x+s*rnd(5,1),u*h+rnd(18,6));g.stroke()}});
const wake=new THREE.Mesh(new THREE.PlaneGeometry(2.8,5),new THREE.MeshBasicMaterial({map:wakeT,transparent:true,depthWrite:false}));
wake.rotation.x=-Math.PI/2;wake.position.set(0,.03,4.8);boat.add(wake);
/* a espuma curta é o que ferve junto da popa; a esteira longa é o que fica para trás */
const esteiraT=tex(128,512,(g,w,h)=>{
 g.clearRect(0,0,w,h);
 for(let i=0;i<900;i++){const v=Math.pow(rnd(),1.5),y=v*h,x=w/2+rnd(-1,1)*w*(.06+v*.4),c=1-v;
  g.strokeStyle='rgba(250,246,238,'+(c*rnd(.5,.05)).toFixed(2)+')';g.lineWidth=rnd(3,1)*(.4+v);
  g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(9,-9)*(.3+v),y+rnd(22,4));g.stroke()}},1,1);
const esteira=new THREE.Mesh(new THREE.PlaneGeometry(4.6,26),new THREE.MeshBasicMaterial({map:esteiraT,transparent:true,depthWrite:false,opacity:.5}));
esteira.rotation.x=-Math.PI/2;esteira.position.set(0,.025,16.5);boat.add(esteira);
/* quem é o dono e como se chama a embarcação (fica guardado no aparelho) */
let jogador={dono:'',barco:''};try{Object.assign(jogador,JSON.parse(localStorage.getItem('parintins-jogador'))||{})}catch(e){}
jogador.dono=String(jogador.dono||'').slice(0,40);jogador.barco=String(jogador.barco||'').slice(0,40);
const nomeBarco=()=>(jogador.barco||(team==='C'?'ESTRELA AZUL':'CORAÇÃO VERMELHO')).toUpperCase();
const placaC=document.createElement('canvas');placaC.width=512;placaC.height=128;
const placaT=new THREE.CanvasTexture(placaC);placaT.colorSpace=THREE.SRGBColorSpace;placaT.anisotropy=8;
function pintaPlaca(){const g=placaC.getContext('2d');g.fillStyle='#ffd23f';g.fillRect(0,0,512,128);g.fillStyle=team==='C'?'#0b4aa0':'#a5101a';g.fillRect(9,9,494,110);
 g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='76px '+LETRA;g.fillText(nomeBarco(),256,68,470);placaT.needsUpdate=true}
{const m=new THREE.MeshBasicMaterial({map:placaT,color:0xdddddd});
 /* [casco, largura, altura do apoio, posição ao longo do barco, inclinação] */
 for(const[g,w,y,z,a]of[[mLancha,.95,.5,-1.95,-1.35],[mBarco,1.75,3.08,.45,-.85],[mNavio,2,3.58,.75,-.85],[mTema,2,3.58,.75,-.85]]){const p=mesh(new THREE.PlaneGeometry(w,w/4),m,0,y,z,g);p.rotation.x=a;p.castShadow=false}if(APOCALIPSE)mTema.traverse(o=>{if(o.isMesh&&o.material===m)o.visible=false})}
function paintFlag(){const C=team==='C';pintaBandeira(team);
 couroM.color.set(C?0x1d1c22:0xf7f4ee);simbM.color.set(C?0x1f74f0:0xd3101c);focM.color.set(C?0x6d5960:0x2b2224);for(const m of testas)m.visible=m.userData.boi===team;
 const n=nomeC.getContext('2d');n.clearRect(0,0,1024,96);n.fillStyle=C?'#0f55c9':'#c4141c';n.font='78px '+LETRA;n.textAlign='center';n.textBaseline='middle';n.fillText(nomeBarco(),512,52,1000);nomeT.needsUpdate=true;pintaPlaca();teamMat.color.set(C?0x0f55c9:0xd3222a)}

/* ---------- obstáculos e estrelas ---------- */
const starShape=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.2:.46;starShape[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
const starG=new THREE.ExtrudeGeometry(starShape,{depth:.1,bevelSize:.04,bevelThickness:.04});
const gold=mat({color:0xffc62e,metalness:.7,roughness:.28,emissive:0x8a5a00});
const logEnd=mat({map:tex(128,128,(g)=>{g.fillStyle='#b88a55';g.fillRect(0,0,128,128);g.strokeStyle='#765030';g.lineWidth=3;for(let r=6;r<64;r+=9){g.beginPath();g.arc(64,64,r,0,7);g.stroke()}})});
const ball=new THREE.SphereGeometry(1,20,14),cone=new THREE.ConeGeometry(.055,.13,5);
const blob=(p,m,x,y,z,a,b,c)=>mesh(ball,m,x,y,z,p).scale.set(a,b,c);
/* as peças do casco já fundidas (uma vez só) para barquinhos e obstáculos */
let cachePecas=null;const pecasFusao=()=>cachePecas||(cachePecas=fundePecas(pecas));
const moldes={};
function makeThing(type){const v=type==='log'&&TEMA==='halloween'?Math.floor(Math.random()*3):0,k=type+v,g=(moldes[k]||(moldes[k]=molda(type,v))).clone();queueMicrotask(()=>g.traverse(o=>o.frustumCulled=false));
 if(type==='croc')g.userData.tail=g.getObjectByName('rabo');return g}
function molda(type,v){const g=new THREE.Group();
 if((type==='recreio'||type==='canoa')&&APOCALIPSE){const d=destroco(type,pecas,TEMA);if(TEMA==='macacos'){const e=new THREE.Mesh(new THREE.PlaneGeometry(1.7,3.4),new THREE.MeshBasicMaterial({map:wakeT,transparent:true,depthWrite:false}));e.rotation.set(-Math.PI/2,0,Math.PI);e.position.set(0,.03,type==='canoa'?-2.4:-3.9);if(type==='recreio')d.add(e)}return d}
 if(type==='recreio'||type==='canoa'){const c=new THREE.Group();c.rotation.y=Math.PI;g.add(c); /* proa virada para quem vem */
  if(type==='recreio'){for(const o of pecasFusao())c.add(o.clone());c.scale.setScalar(.6)}
  else{const m=cor=>new THREE.MeshLambertMaterial({color:cor}),p=(ge,ma,x,y,z)=>mesh(ge,ma,x,y,z,c),verde=m(0x1f8a63),mad=m(0x8a5a34),pele=m(0x9a6440);
   p(new THREE.BoxGeometry(.85,.3,2.1),verde,0,.2,0);p(new THREE.BoxGeometry(.9,.07,2.14),m(0xf2c230),0,.37,0);p(new THREE.BoxGeometry(.62,.04,1.9),mad,0,.4,0);
   for(const s of[-1,1])p(new THREE.ConeGeometry(.6,.9,4).rotateY(Math.PI/4).rotateX(s*Math.PI/2).scale(1,.36,1),verde,0,.2,s*1.5); /* proa e popa afiladas */
   for(const x of[-.38,.38])for(const z of[-.35,.75])p(new THREE.CylinderGeometry(.025,.025,.9,5),mad,x,.82,z);p(new THREE.BoxGeometry(.95,.08,1.35),m(0xd9534f),0,1.3,.2);
   for(const[z,cor]of[[-.75,0xf2b705],[.2,0x1769c2],[1.15,0xd3222a]]){p(new THREE.BoxGeometry(.3,.4,.22),m(cor),0,.66,z);p(new THREE.SphereGeometry(.13,10,8),pele,0,1,z)}
   p(new THREE.BoxGeometry(.22,.25,.3),m(0x333338),0,.55,1.55);p(new THREE.CylinderGeometry(.025,.025,.9,5),m(0x777777),0,.3,1.95).rotation.x=-.8;c.scale.setScalar(1.05)}
  const esteira=new THREE.Mesh(new THREE.PlaneGeometry(type==='canoa'?1.4:2,type==='canoa'?3:4),new THREE.MeshBasicMaterial({map:wakeT,transparent:true,depthWrite:false}));
  esteira.rotation.set(-Math.PI/2,0,Math.PI);esteira.position.set(0,.03,type==='canoa'?-3:-3.9);g.add(esteira);return g}
 if(tematico&&(type==='star'||type==='log'||type==='croc')){
  if(type==='croc'){const b=bicho();funde(b.getObjectByName('rabo'));if(TEMA!=='halloween')olhos(b);return b}
  g.add(type==='star'?premio():tronco(v));if(type==='star')g.scale.setScalar(1.25);return g}
 if(type==='star'){mesh(starG,gold,0,0,-.05,g);g.scale.setScalar(1.25)}
 else if(type==='log'){const l=mesh(new THREE.CylinderGeometry(.27,.31,2.3,14),[bark,logEnd,logEnd],0,.06,0,g);l.rotation.z=Math.PI/2;
  const b=mesh(new THREE.CylinderGeometry(.06,.1,.55,7),bark,.4,.36,0,g);b.rotation.z=-.6}
 else{ /* jacaré, cabeça voltada para +x */
  blob(g,skin,0,0,0,.85,.23,.36);blob(g,skin,.82,.05,0,.34,.17,.25);blob(g,skin,1.22,.02,0,.42,.09,.14);blob(g,skin,1.57,.05,0,.12,.09,.13);
  const tail=new THREE.Group();tail.name='rabo';tail.position.x=-.65;g.add(tail);
  const t=mesh(new THREE.ConeGeometry(.23,1.4,10),skin,-.65,0,0,tail);t.rotation.z=Math.PI/2;t.scale.z=.8;
  for(let i=0;i<9;i++)for(const s of[-.11,.11])mesh(cone,skin,.45-i*.13,.23-Math.abs(i-4)*.012,s,g);
  for(let i=0;i<6;i++)mesh(cone,skin,-.1-i*.19,.2-i*.028,0,tail);
  for(const s of[-.13,.13]){blob(g,skin,.93,.19,s,.1,.09,.09);blob(g,mat({color:0xd9b51f,roughness:.15,emissive:0x302500}),.99,.22,s*1.05,.055,.055,.055);
   blob(g,dark,1.035,.225,s*1.07,.02,.045,.018);blob(g,dark,1.62,.13,s*.4,.025,.02,.025);blob(g,skin,.4,-.08,s*3,.24,.08,.12)}
  const dente=mat({color:0xf2ead0,roughness:.4});
  for(let i=0;i<7;i++)for(const sd of[-1,1]){const x=1.02+i*.1,dt1=mesh(new THREE.ConeGeometry(.02,.075,5),dente,x,.045,sd*.105,g);dt1.rotation.z=Math.PI;dt1.castShadow=false;
   const dt2=mesh(new THREE.ConeGeometry(.015,.055,5),dente,x+.03,-.035,sd*.095,g);dt2.castShadow=false}
  const mand=mesh(ball,skin,1.28,-.075,0,g);mand.scale.set(.4,.05,.13);mand.rotation.z=-.1;
  for(const sd of[-1,1])blob(g,skin,.95,.24,sd*.13,.12,.05,.07);
  funde(tail);funde(g);olhos(g);g.scale.setScalar(.95)}
 return g}

/* ---------- chegada: um porto para cada fase ---------- */
/* o que o reflexo da água não precisa desenhar */
const foraDoReflexo=[];
const gate=new THREE.Group();scene.add(gate);
const FASES=[
 {nome:'Parintins',meta:2000,agua:0x8a6132,porto:'PORTO DE PARINTINS',ola:'BEM-VINDO A PARINTINS'},
 {nome:'Mocambo',meta:2200,agua:0x7a5429,porto:'PORTO DO MOCAMBO',ola:'BEM-VINDO AO MOCAMBO'},
 {nome:'Barreirinha',meta:2400,agua:0x664726,porto:'PORTO DE BARREIRINHA',ola:'BEM-VINDO A BARREIRINHA'},
 {nome:'Maués',meta:2600,agua:0x1d2320,porto:'PORTO DE MAUÉS',ola:'MAUÉS, TERRA DO GUARANÁ'},
 {nome:'Nhamundá',meta:2800,agua:0x14495a,porto:'PORTO DE NHAMUNDÁ',ola:'NHAMUNDÁ, ILHA BELA'},
 {nome:'Boa Vista do Ramos',meta:3000,agua:0x5a4522,porto:'PORTO DE BOA VISTA DO RAMOS',ola:'BOA VISTA DO RAMOS, TERRA DO MEL'}];
const cores=new Map(),Cp=(c,r=.8)=>{const k=c+'_'+r;if(!cores.has(k))cores.set(k,mat({color:c,roughness:r}));return cores.get(k)};
const portos=[];
function constroiPorto(n){
const F=FASES[n],G=new THREE.Group(),P=new THREE.Group();gate.add(G);seed=101+n*37;
const concreto=Cp(0x9a948a),piso=Cp(0x8a6f55),amarelo=Cp(0xf2b514,.6),azul=Cp(0x1769c2,.6),branco=Cp(0xeeeae0),vidro=Cp(0x2b2422,.3),telha=Cp(0xa8472c),grama=Cp(0x4d7a2b),pele=Cp(0x9a6440),pneu=Cp(0x222222),areia=Cp(0xe9d9ae,1),verm=Cp(0xa92b25);
const bx=(w,h,d,m,x,y,z)=>mesh(box(w,h,d),m,x,y,z,P),cl=(r,h,m,x,y,z,s=10,r2=r)=>mesh(new THREE.CylinderGeometry(r,r2,h,s),m,x,y,z,P);
const esf=(r,m,x,y,z)=>mesh(new THREE.SphereGeometry(r,12,9),m,x,y,z,P);
/* gente do porto e da cidade: quase todos olham para onde o barco está; alguns acenam, dançam ou passeiam */
const povo=[];const pessoa=(x,y,z,extra={})=>{const i=povo.length;povo.push({x,y,z,h:(i%9===4?.62:.9)+rnd(.05,-.05),ry:Math.atan2(-x,-z)+rnd(.6,-.6),modo:[0,1,0,0,3,0,1,0][i%8],modelo:(i*3+n)%10,...extra})};
const poste=(x,y,z)=>{cl(.045,2.6,azul,x,y+1.3,z,8);bx(.55,.05,.05,azul,x,y+2.6,z);for(const s of[-.27,.27])bx(.18,.09,.14,branco,x+s,y+2.55,z)};
const grade=(x,y,z0,z1,m=amarelo)=>{for(let z=z0;z<=z1;z+=.55)cl(.03,.5,m,x,y+.25,z,6);for(const h of[.28,.5])bx(.05,.05,z1-z0,m,x,y+h,(z0+z1)/2)};
const roupas=[Cp(0xd3222a),Cp(0x0f55c9),Cp(0xffffff),Cp(0x2f9e44),Cp(0xf2b705)];
const casa=(x,z,w,h,cor)=>{bx(w,h,2.2,Cp(cor),x,.9+h/2,z);const r=mesh(new THREE.CylinderGeometry(.001,1,.8,4),telha,x,h+1.3,z,P);r.rotation.y=Math.PI/4;r.scale.set(w*.75,1,1.7);
 for(let i=-w/2+.45;i<w/2-.2;i+=.65)bx(.32,.5,.05,vidro,x+i,1.55,z+1.12)};
const arco=(x,y,z,w,h,m)=>{bx(w,h,.08,m,x,y+h/2,z);mesh(new THREE.CircleGeometry(w/2,20,0,Math.PI),m,x,y+h,z+.045,P)};
const frontao=(w,h,m,x,y,z)=>{const e=new THREE.Shape();e.moveTo(-w/2,0);e.lineTo(w/2,0);e.lineTo(0,h);mesh(new THREE.ExtrudeGeometry(e,{depth:.3,bevelEnabled:false}),m,x,y,z,P)};
function igreja(cx,cz,parede,friso,torreNoMeio){bx(5,3.6,5,parede,cx,2.7,cz-2.5);frontao(5.2,1.5,parede,cx,4.5,cz-.2);
 for(const s of[-1,1]){const t=bx(3,.14,5,telha,cx+s*1.25,5.2,cz-2.7);t.rotation.z=-s*.53}
 for(const dx of[-1.6,0,1.6]){arco(cx+dx,.92,cz+.1,1.05,1.9,friso);arco(cx+dx,.92,cz+.17,.8,1.9,vidro)}
 for(const dx of[-2.45,2.45])bx(.18,3.6,.18,friso,cx+dx,2.7,cz+.1);
 const tx=torreNoMeio?cx:cx+3.1,tz=torreNoMeio?cz+.05:cz-.6;bx(1.3,7.4,1.3,parede,tx,4.6,tz);
 for(const y of[5.3,6.9,8.3])bx(1.46,.14,1.46,friso,tx,y,tz);
 for(const dx of[-.3,.3])arco(tx+dx,7.15,tz+.7,.28,.6,vidro);mesh(new THREE.CircleGeometry(.36,20),branco,tx,6.2,tz+.67,P);
 const c=mesh(new THREE.ConeGeometry(1,1.3,4),telha,tx,9,tz,P);c.rotation.y=Math.PI/4;cl(.035,.9,branco,tx,10,tz,6);bx(.45,.08,.08,branco,tx,10.1,tz)}
const letreiro=(txt,w,h,x,y,z,ry,fundo,cor)=>{if(APOCALIPSE&&/FEST|BOI /i.test(txt)){txt=TEMA==='zumbi'?'ZONA INTERDITADA':'PROIBIDO A HUMANOS';fundo='#2a0805';cor='#ff6a4a'}const t=tex(1024,Math.round(1024*h/w),(c,W,H)=>{c.fillStyle=fundo;c.fillRect(0,0,W,H);c.fillStyle=cor;c.textAlign='center';c.textBaseline='middle';c.font=`${H*.66}px ${LETRA}`;c.fillText(txt,W/2,H/2,W-30)});
 const o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3}),x,y,z,G);o.rotation.y=ry};
const palmeiras=l=>{for(const[x,z]of l)for(const[ge,m]of palm(3.8))mesh(ge,m,x,.9,z,P)};
const arvore=(x,z,e=1,y=.9)=>{for(const[ge,m]of protos[1]){const o=mesh(ge,m,x,y,z,P);o.scale.setScalar(e)}};
/* porto flutuante, ponte e orla (comuns a todos) */
bx(5,.62,13,concreto,4,.19,-2.5);bx(5,.04,13,piso,4,.52,-2.5);
for(const x of[1.56,6.44])bx(.14,.1,13,amarelo,x,.55,-2.5);
for(const z of[-8.95,3.95])bx(5,.1,.14,amarelo,4,.55,z);
for(let z=-8;z<=3.5;z+=1.25){const m=mesh(new THREE.TorusGeometry(.24,.09,8,16),n===1?branco:pneu,1.45,.2,z,P);m.rotation.y=Math.PI/2}
for(const z of[-7,-2,3]){if(n!==1&&!APOCALIPSE)poste(5.9,.54,z);cl(.09,.25,amarelo,1.85,.65,z)}
for(let i=0;i<22;i++)pessoa(2.1+rnd(3.6),.54,rnd(3,-8));
for(let i=0;i<9;i++){const x=2.3+(i%5)*.75;pessoa(x,.54,rnd(3,-8),{ate:[x+rnd(.3,-.3),rnd(3,-8)],vel:rnd(.6,.3)})}
bx(1.9,.18,10.4,piso,4.2,.75,-14);for(const x of[3.27,5.13]){bx(.1,.24,10.4,amarelo,x,.72,-14);grade(x,.84,-19,-9)}
for(let z=-18;z<-9;z+=3)bx(2.3,.7,.9,concreto,4.2,.3,z);
for(let i=0;i<8;i++){const x=3.55+(i%3)*.6;pessoa(x,.84,-9.5-i,i%2?{ate:[x,i%4===1?-18.5:-9.4],vel:rnd(.55,.3)}:{})}
/* a cidade: gente passeando na orla e conversando em duplas */
for(let i=0;i<20;i++){const x=rnd(17,-17),z=-19.5-(i%4)*.3;pessoa(x,.97,z,{ate:[Math.max(-19,Math.min(19,x+(i%2?7:-7))),z],vel:rnd(.6,.25)})}
for(let i=0;i<9;i++){const x=-16+i*4+rnd(1,-1),z=-20.7-rnd(.4);pessoa(x,.97,z,{ry:Math.PI/2,modo:0});pessoa(x+.45,.97,z,{ry:-Math.PI/2,modo:i%3?0:1})}
bx(70,1,38,concreto,0,.35,-38);bx(70,.08,38,n===4?areia:grama,0,.88,-38);bx(70,.1,2.6,n===4?areia:piso,0,.92,-20.3);
if(!APOCALIPSE)for(let x=-30;x<=30;x+=3.2)if(n||x<2||x>21)for(const[ge,m]of protos[x>0?1:0])mesh(ge,m,x+rnd(1,-1),.9,-38-rnd(5),P).castShadow=false;
if(n!==4&&n!==1&&!APOCALIPSE)for(let x=-18;x<=18;x+=4.5)if(Math.abs(x-4.2)>1.5)poste(x,.95,-19.4);
const atracados=[];
/* apocalipse: a cidade vira ruína — muros partidos, igreja destruída, destroços;
   zumbi: resistência atrás dos sacos atira na horda. macacos: torres de vigia e patrulhas */
if(APOCALIPSE){
 atracados.push([-4.6,-15,Math.PI/2,.8],[10.5,-6,0]);
 const parede=Cp(0x6f665b,1),parede2=Cp(0x59504a,1),queim=Cp(0x2c2824,1),escuroM=Cp(0x16120e,1),ferroR=Cp(0x46403a,.6),madR=Cp(0x4c3a26,1),sacoR=Cp(0x74664a,1);
 /* chão queimado por cima da praça */
 bx(66,.07,22,queim,0,.93,-28);
 /* muros partidos com escombros */
 for(let i=0;i<9;i++){const x=-25+i*6.2+((i*37)%3)-1.5,z=-24-(i%3)*4.5,h=[2.2,3.4,1.6,2.8,4.1,2,3.1,1.8,2.6][i];
  const w=bx(4.4,h,.4,i%2?parede:parede2,x,.92+h/2,z);w.rotation.y=((i*53)%36-18)/100;w.rotation.z=((i*29)%8-4)/100;
  const w2=bx(.4,h*.68,3,parede2,x+2.1,.92+h*.34,z+1.3);w2.rotation.y=.5+((i*31)%18)/100;
  bx(.95,1.15,.07,escuroM,x-.8,.92+h*.55,z+.23);
  const vg=bx(3.6,.15,.15,madR,x-.4,1.12,z+1.9);vg.rotation.set(.28,((i*41)%50)/100-.25,.1);
  for(let e=0;e<3;e++){const eb=bx(.75+(e%2)*.6,.34,.65,parede2,x-1.7+e*1.6,1.08,z+2.8);eb.rotation.y=e*1.25+i*.7;eb.rotation.z=(e-1)*.18}}
 /* igreja arruinada, torre partida e telhado desabado */
 {const cx=-7,cz=-35;bx(6.5,3.2,4.2,parede,cx,2.5,cz);
  const tor=bx(1.35,4.4,1.35,parede2,cx+3.6,3.1,cz+.4);tor.rotation.z=.05;
  const topo=bx(1.45,.6,1.45,queim,cx+4.9,1.2,cz+2);topo.rotation.set(.4,.7,.5);
  const td=bx(5.6,.14,3.2,queim,cx-.4,1.4,cz+3);td.rotation.x=.55;
  for(const dx of[-1.8,0,1.8])bx(.85,1.7,.08,escuroM,cx+dx,2.1,cz+2.12)}
 /* carroças queimadas estilhaçadas */
 const carroca=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,.92,z);g.rotation.y=ry;P.add(g);
  const c1=mesh(box(2.4,.06,.1),queim,.4,1.02,0,g);c1.rotation.z=.16;
  const c2=mesh(box(1.9,.06,.1),ferroR,.2,1.22,0,g);c2.rotation.z=-.12;
  for(const[rx,rz,tl]of[[1.35,.5,.5],[-1,.55,1.1]]){const r=new THREE.Group();r.position.set(rx,.52,rz);r.rotation.set(.35,tl,.2);g.add(r);
   mesh(new THREE.TorusGeometry(.5,.05,7,16),ferroR,0,0,0,r);
   for(let k=0;k<5;k++){const a=k/5*Math.PI*2;const rr=mesh(new THREE.CylinderGeometry(.03,.03,.92,5),madR,Math.cos(a)*.23,Math.sin(a)*.23,0,r);rr.rotation.z=a+Math.PI/2}}};
 carroca(9,-21.5,.7);carroca(-15,-24,2.2);
 /* troncos queimados e postes tortos */
 for(const[x,z,tilt]of[[-11,-22,-.14],[13.5,-23.5,.18],[-19,-20.5,.1],[18,-21,-.2]]){const t=cl(.12,2.4,queim,x,2.1,z,7);t.rotation.z=tilt}
 /* barricada de sacos ao longo da orla, com brecha na ponte */
 for(let x=-19;x<=19;x+=.56){if(Math.abs(x-4.2)<1.7)continue;const n2=2+(Math.abs(Math.round(x*7))%2);
  for(let j=0;j<n2;j++){const sb=bx(.52,.22,.36,sacoR,x+((j*29)%10)*.012,1.03+j*.21,-18.75+(Math.round(x*3)%2)*.14);sb.rotation.y=((Math.round(x*7)%10)-5)*.05}}
 /* barris enferrujados e caixas quebradas atrás da linha */
 for(const[x,z]of[[-9,-20.2],[-8.2,-20.6],[11,-20.4],[15,-20.8],[-14,-20.4]])cl(.3,.85,ferroR,x,1.35,z,10);
 for(const[x,z,r]of[[-12,-20.8,.4],[8,-21,1.1],[17,-20.6,2]]){const c=bx(.9,.6,.7,madR,x,1.22,z);c.rotation.set(.1,r,.08)}
 if(TEMA==='zumbi'){
  /* a resistência: soldados atrás dos sacos mirando e atirando na horda */
  const flashM=new THREE.MeshBasicMaterial({color:0xffc860,fog:false,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false});
  const tracoM=new THREE.MeshBasicMaterial({color:0xffe9a8,fog:false,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false});
  [[-11,-19.35],[-4.5,-19.3],[1.5,-19.35],[8,-19.3],[13.5,-19.35]].forEach(([x,z],i)=>{
   povo.push({x,y:.94,z,h:1.18,ry:0,modo:4,humano:true,modelo:i%10});
   const fz=z+.42,fy=1.66;
   const rifle=bx(.07,.1,.95,ferroR,x+.14,fy,fz+.5);rifle.rotation.x=.06;
   const coronha=bx(.07,.16,.4,madR,x+.14,fy-.06,fz+.08);coronha.rotation.x=.15;
   const fl=mesh(new THREE.SphereGeometry(.1,8,6),flashM,x+.14,fy+.02,fz+1.02,G);fl.castShadow=false;
   TIROS.push({m:fl,ph:i*.17,vel:2.2+i*.13,dur:.09,s:1,grow:true});
   const tr=mesh(new THREE.BoxGeometry(.025,.025,3.2),tracoM,x+.14,fy-.04,fz+2.6,G);tr.castShadow=false;
   TIROS.push({m:tr,ph:i*.17+.015,vel:2.2+i*.13,dur:.05,s:1,grow:false});
  });
  /* famílias sobreviventes em grupos silenciosos atrás da barricada */
  for(const[cx,cz]of[[-7,-21.5],[6.5,-21.8],[12,-21.2]]){const nn=4+(cx>0?1:0);
   for(let k=0;k<nn;k++)povo.push({x:cx+((k*37)%20)/10-1,y:.94,z:cz+((k*53)%10)/12-.4,h:k%4?.95:.68,ry:((k*29)%40-20)/100,modo:0,humano:true,modelo:(k*3+Math.round(Math.abs(cx)))%10})}
  /* a horda diante da barricada, dos dois lados da ponte */
  for(let i=0;i<16;i++){const lado=i%2?1:-1,x=4.2+lado*(3.4+(i*37)%11),z=-16.8+((i*53)%30)/10;
   if(i%3===0)povo.push({x,y:.94,z,h:1.15,ry:Math.PI+((i*29)%30-15)/100,modo:0,ate:[x,z-1.6],vel:.22,modelo:i%10});
   else povo.push({x,y:.94,z,h:1.15,ry:Math.PI+((i*29)%30-15)/100,modo:0,modelo:i%10})}
 } else {
  /* macacos: torres de vigia, patrulhas com lança e humanos escondidos nas ruínas */
  const torre=(x,z)=>{for(const[dx,dz]of[[-.7,-.6],[.7,-.6],[-.7,.6],[.7,.6]]){const l=cl(.07,2.6,madR,x+dx,2.2,z+dz,7);l.rotation.z=dx*.06}
   bx(1.9,.12,1.6,madR,x,3.55,z);
   const rf=bx(2.2,.08,1.9,queim,x,4.65,z);rf.rotation.z=.08;
   for(const[dx,dz]of[[-.85,-.7],[.85,-.7],[-.85,.7],[.85,.7]])cl(.05,1.05,madR,x+dx,4.1,z+dz,6)};
  torre(-12.5,-20.5);torre(14.5,-20.8);
  povo.push({x:-12.5,y:3.62,z:-20.5,h:1.5,ry:.2,modo:0,modelo:1});
  povo.push({x:14.5,y:3.62,z:-20.8,h:1.45,ry:-.3,modo:0,modelo:4});
  for(let i=0;i<8;i++){const x=-16+i*4.4;if(Math.abs(x-4.2)<2)continue;
   povo.push({x,y:.94,z:-19.6,h:1.3,ry:0,modo:0,ate:[x+(i%2?3:-3),-19.9],vel:.4,modelo:i%10});
   const sp=cl(.03,2.1,madR,x+.3,1.9,-19.35,6);sp.rotation.x=.18;
   const pt=mesh(new THREE.ConeGeometry(.06,.3,6),ferroR,x+.3,2.95,-19.5,P);pt.rotation.x=.18}
  for(const[x,z]of[[-9,-23],[3,-24],[10,-23.4],[-16,-25]])povo.push({x,y:.94,z,h:.72,ry:.6,modo:0,humano:true,modelo:2});
 }
}

if(n===0&&!APOCALIPSE){ /* Parintins, a partir de fotos: Catedral do Carmo, Mercado Municipal, Bumbódromo, terminal do porto e triciclos */
 atracados.push([-4.4,-8.5,0,.55]);
 const Y=.92,tijolos=(rx,ry)=>mat({roughness:.9,map:tex(128,128,(c,W,H)=>{c.fillStyle='#d8b49a';c.fillRect(0,0,W,H);for(let j=0;j<10;j++)for(let i=-1;i<6;i++){c.fillStyle=['#c4754a','#b96a42','#cb8053','#bd7048'][(i*3+j*5+40)%4];c.fillRect(i*25.6+(j%2)*12.8,j*12.8,24,11.2)}},rx,ry)});
 const tj=tijolos(1.1,1.1),tjT=tijolos(1.6,9),tjN=tijolos(6,4),escuro=Cp(0x8e4228),creme=Cp(0xe9c9a0),preto=Cp(0x241713),ferro=Cp(0x3b3f42,.5),telhaC=Cp(0xd8d4cc,.6);
 const grelha=mat({roughness:.8,map:tex(64,64,c=>{c.fillStyle='#2a1712';c.fillRect(0,0,64,64);c.strokeStyle='#c9a184';c.lineWidth=3;for(let i=-64;i<128;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i+64,64);c.moveTo(i,64);c.lineTo(i+64,0);c.stroke()}},2,7)});
 const meia=(r,m,x,y,z,t=.07)=>mesh(new THREE.TorusGeometry(r,t,6,20,Math.PI),m,x,y,z,P);
 /* --- catedral: fachada com empena, três grandes arcos recuados e a torre ao lado --- */
 {const cx=-1.7,cz=-25,arco3=(p,x,w,h)=>{const r=w/2;p.moveTo(x-r,.06);p.lineTo(x-r,h);p.absarc(x,h,r,Math.PI,0,true);p.lineTo(x+r,.06);p.closePath();return p};
  const fr=new THREE.Shape([[-3.2,0],[3.2,0],[3.2,5.3],[0,6.85],[-3.2,5.3]].map(([x,y])=>new THREE.Vector2(x,y)));
  const vaos=[[0,2.1,4],[-2.05,1,3.3],[2.05,1,3.3]];for(const[x,w,h]of vaos)fr.holes.push(arco3(new THREE.Path(),x,w,h));
  mesh(new THREE.ExtrudeGeometry(fr,{depth:.55,bevelEnabled:false}),tj,cx,Y,cz-.55,P);
  bx(6.3,5.2,.1,escuro,cx,Y+2.6,cz-.62);
  for(const[x,w,h]of vaos){meia(w/2+.05,escuro,cx+x,Y+h,cz+.02);for(const s of[-1,1])bx(.11,h,.08,escuro,cx+x+s*(w/2+.05),Y+h/2,cz+.02);
   mesh(new THREE.PlaneGeometry(w*.42,h*.62),grelha,cx+x,Y+1.15+h*.31,cz-.56,P);bx(w*.5,.95,.06,preto,cx+x,Y+.48,cz-.55)}
  bx(.8,.22,.07,grelha,cx,Y+3.35,cz-.54);
  for(const s of[-1,1]){const t=bx(3.6,.17,.72,escuro,cx+s*1.6,Y+6.12,cz-.26);t.rotation.z=-s*.451;bx(.16,5.3,.62,escuro,cx+s*3.16,Y+2.65,cz-.26)}
  bx(.05,.6,.05,ferro,cx,Y+7.15,cz-.2);bx(.34,.05,.05,ferro,cx,Y+7.27,cz-.2);
  for(let x=-1.2;x<=1.21;x+=.16)bx(.03,.55,.03,creme,cx+x,Y+.28,cz+.28);bx(2.5,.05,.04,creme,cx,Y+.55,cz+.28);
  /* nave comprida com janelas altas e telhado claro */
  bx(5.8,4.3,8.4,tjN,cx,Y+2.15,cz-4.8);
  for(const s of[-1,1]){const t=bx(3.2,.14,8.6,telhaC,cx+s*1.5,Y+4.75,cz-4.8);t.rotation.z=-s*.32;
   for(let k=0;k<9;k++){const z=cz-1.2-k*.9;bx(.2,4.3,.22,escuro,cx+s*2.95,Y+2.15,z);bx(.06,2.4,.34,preto,cx+s*2.93,Y+2,z-.45);const a=mesh(new THREE.CircleGeometry(.17,10,0,Math.PI),preto,cx+s*2.965,Y+3.2,z-.45,P);a.rotation.y=s*Math.PI/2}}
  /* torre: faixas claras, relógio, dois andares de sinos e a imagem no alto */
  const tx=cx+4.35,tz=cz-.9;bx(1.7,10.4,1.7,tjT,tx,Y+5.2,tz);
  for(const y of[1.5,3,4.3,5.3,6.3,7.55,9,10.4]){bx(1.82,.11,1.82,creme,tx,Y+y,tz)}
  for(const s of[-1,1])for(const q of[-1,1])bx(.16,10.4,.16,escuro,tx+s*.82,Y+5.2,tz+q*.82);
  const relogio3=(x,z,ry)=>{const g=mesh(new THREE.CircleGeometry(.5,28),Cp(0xf6f1e6),x,Y+6.95,z,P);g.rotation.y=ry;const a=mesh(new THREE.TorusGeometry(.5,.045,6,28),escuro,x,Y+6.95,z,P);a.rotation.y=ry;
   const h=mesh(box(.04,.34,.02),preto,x+Math.sin(ry)*.02,Y+7.08,z+Math.cos(ry)*.02,P);h.rotation.y=ry;const m=mesh(box(.26,.035,.02),preto,x+(ry?0:.1)+Math.sin(ry)*.02,Y+6.95,z+(ry?.1:0)+Math.cos(ry)*.02,P);m.rotation.y=ry};
  relogio3(tx,tz+.87,0);relogio3(tx-.87,tz,-Math.PI/2);
  for(const y of[7.8,9.2])for(const d of[-.46,0,.46]){for(const[x,z,ry]of[[tx+d,tz+.86,0],[tx-.86,tz+d,-Math.PI/2],[tx+.86,tz+d,Math.PI/2]]){
    const v=mesh(box(.3,.72,.03),preto,x,Y+y+.36,z,P);v.rotation.y=ry;const a=mesh(new THREE.CircleGeometry(.15,12,0,Math.PI),preto,x+Math.sin(ry)*.02,Y+y+.72,z+Math.cos(ry)*.02,P);a.rotation.y=ry;
    const t=mesh(new THREE.TorusGeometry(.17,.028,5,12,Math.PI),creme,x+Math.sin(ry)*.03,Y+y+.72,z+Math.cos(ry)*.03,P);t.rotation.y=ry;const g=mesh(box(.32,.04,.04),creme,x+Math.sin(ry)*.05,Y+y+.24,z+Math.cos(ry)*.05,P);g.rotation.y=ry}}
  bx(1.95,.22,1.95,escuro,tx,Y+10.55,tz);bx(1.5,.2,1.5,creme,tx,Y+10.75,tz);
  cl(.06,.55,Cp(0xf4f4f0),tx,Y+11.1,tz,8,.17);esf(.1,Cp(0xf4f4f0),tx,Y+11.45,tz);cl(.07,.06,amarelo,tx,Y+11.57,tz,8);
  /* praça da catedral */
  bx(10,.04,3.6,Cp(0xb98d74),cx+.6,Y+.03,cz+2);for(const s of[-1,1]){const v=bx(5,.045,.45,creme,cx+s*1.9,Y+.04,cz+2);v.rotation.y=s*.6}
  palmeiras([[cx-3.9,cz+1.2],[cx+3,cz+1.6]]);}
 /* --- Mercado Municipal (1937): laranja, pilastras, platibanda e toldos azuis --- */
 {const x=-8,z=-21.6,W=6,par=Cp(0xf28c3a),pil=Cp(0xd3b3ac),mold=Cp(0xf6a21c),toldo=Cp(0x1c2f8f,.6),porta=Cp(0x9a9c9e,.6);
  bx(W,2.5,4,par,x,Y+1.25,z-2);bx(W+.14,.2,4.14,pil,x,Y+.1,z-2);
  for(const y of[2.32,2.62])bx(W+.22,.1,4.22,mold,x,Y+y,z-2);bx(W,.5,.16,par,x,Y+2.9,z);bx(2.3,.36,.2,par,x+.7,Y+3.3,z);bx(2.5,.08,.24,mold,x+.7,Y+3.52,z);
  for(let i=0;i<=5;i++){const px=x-W/2+i*W/5;bx(.2,3.2,.1,pil,px,Y+1.6,z+.05);bx(.28,.12,.16,pil,px,Y+3.24,z+.05)}
  for(let i=0;i<5;i++){const px=x-W/2+(i+.5)*W/5;bx(.82,1.7,.04,mold,px,Y+.95,z+.02);bx(.6,1.5,.05,i%2?preto:porta,px,Y+.86,z+.035);bx(.62,.28,.05,ferro,px,Y+2,z+.035);
   if(i===1||i===3){const d=mesh(new THREE.SphereGeometry(.56,14,8,0,Math.PI,0,Math.PI/2),toldo,px,Y+1.66,z+.04,P);d.scale.set(1,.75,.8)}}
  for(let k=0;k<4;k++){const pz=z-.5-k;for(const s of[-1,1]){bx(.04,1.6,.55,preto,x+s*(W/2+.01),Y+.9,pz);bx(.1,2.6,.18,pil,x+s*(W/2+.03),Y+1.3,pz-.5)}}
  letreiro('MERCADO MUNICIPAL',2.1,.3,x+.7,Y+3.3,z+.12,0,'#f28c3a','#5a3a30');}
 /* --- terminal do porto: branco e amarelo com faixa azul e torre amarela --- */
 {const x=10.4,z=-22.2;bx(5.2,1.9,2.6,branco,x,Y+.95,z-1.3);bx(5.3,.42,2.7,azul,x,Y+1.78,z-1.3);bx(5.3,.3,2.7,amarelo,x,Y+.16,z-1.3);bx(5.4,.1,2.9,Cp(0x8d959c,.5),x,Y+2.05,z-1.3);
  for(let k=0;k<8;k++)bx(.36,.75,.04,vidro,x-2.25+k*.64,Y+.95,z+.01);bx(1,3.2,1,amarelo,x-2.6,Y+1.6,z-.6);bx(1.15,.12,1.15,branco,x-2.6,Y+3.25,z-.6);for(const y of[2.3,2.75])bx(.55,.2,.04,vidro,x-2.6,Y+y,z-.08)}
 /* --- casario antigo da orla --- */
 for(const[x,w,h,cor,z]of[[-18.3,2.6,2.5,0x3ca6a0,-22],[-15.6,2.6,3,0xe8c547,-22],[-13.6,1.3,2.3,0xd9534f,-22.4],[13,2.2,2.7,0x8ac44b,-22.2],[15.4,2.4,2.3,0xe58fb0,-22.2],[18,2.6,2.8,0x6aa0d8,-22.2]]){
  bx(w,h,2.4,Cp(cor),x,Y+h/2,z-1.2);bx(w+.1,.14,2.5,branco,x,Y+h,z-1.2);bx(w,.34,.14,Cp(cor),x,Y+h+.22,z-.07);bx(w+.06,.07,.2,branco,x,Y+h+.42,z-.07);
  const r=bx(w,.1,1.5,telha,x,Y+h+.28,z-1.5);r.rotation.x=-.22;
  for(let i=-w/2+.45;i<w/2-.2;i+=.68)for(const y of h>2.4?[.62,1.85]:[.62]){bx(.46,.92,.04,branco,x+i,Y+y,z+.01);bx(.34,y<1?.9:.74,.05,y<1?Cp(0x5a3524):vidro,x+i,Y+y-(y<1?.04:0),z+.02)}
  if(h>2.4){bx(w,.06,.35,branco,x,Y+1.28,z+.16);for(let i=-w/2+.1;i<w/2;i+=.22)bx(.025,.3,.025,ferro,x+i,Y+1.45,z+.31);bx(w,.03,.03,ferro,x,Y+1.62,z+.31)}}
 /* --- Bumbódromo: arena dividida ao meio, azul do Caprichoso e vermelha do Garantido --- */
 {const i0=P.children.length,j0=G.children.length,bxx=9,bz=-40,az=Cp(0x1656c4,.7),ve=Cp(0xc91f27,.7),az2=Cp(0x2f79e0,.7),ve2=Cp(0xe8434a,.7),cinza=Cp(0xc9ccd0,.7),N=28;
  cl(5,.1,cinza,bxx,Y+.06,bz,28);
  for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI*2,s=Math.sin(a),c=Math.cos(a),lado=s<0;if(c>.86)continue;
   const anel=(R,h,w,m,y,d=.3)=>{const o=bx(w,h,d,m,bxx+s*R*1.12,Y+y,bz+c*R*.92);o.rotation.y=Math.atan2(s/1.12,c/.92)};
   anel(5.9,3.4,1.5,i%2?branco:lado?az:ve,1.7,.3);anel(6.05,.26,1.55,lado?az:ve,3.45,.3);
   for(let k=0;k<4;k++)anel(4+k*.5,.3,1.1+k*.13,(k%2?lado?az2:ve2:lado?az:ve),.5+k*.75,.55)}
  for(const s of[-1,1]){const cor=s<0?az:ve;bx(3,4.6,.7,cor,bxx+s*2.3,Y+2.3,bz+5.4);bx(3.2,.18,.9,branco,bxx+s*2.3,Y+4.7,bz+5.4);
   for(let y=.7;y<4.4;y+=.75)bx(3.02,.07,.72,branco,bxx+s*2.3,Y+y,bz+5.4);
   const t=tex(256,256,c=>{c.fillStyle=s<0?'#1656c4':'#c91f27';c.fillRect(0,0,256,256);c.fillStyle=s<0?'#15161c':'#f6f2ea';c.beginPath();c.ellipse(128,150,46,66,0,0,7);c.fill();c.strokeStyle=s<0?'#f6f2ea':'#e8d9b0';c.lineWidth=15;c.lineCap='round';
    for(const k of[-1,1]){c.beginPath();c.moveTo(128+k*30,100);c.quadraticCurveTo(128+k*105,90,128+k*88,28);c.stroke()}
    c.fillStyle=s<0?'#3b8cff':'#d3101c';c.font='54px '+LETRA;c.textAlign='center';c.textBaseline='middle';c.fillText(s<0?'★':'♥',128,126)});
   mesh(new THREE.PlaneGeometry(2.3,2.3),new THREE.MeshLambertMaterial({map:t}),bxx+s*2.3,Y+3,bz+5.77,G)}
  for(const dz of[-2,1.6]){const a=mesh(new THREE.TorusGeometry(5.6,.09,6,40,Math.PI),ferro,bxx,Y+2.4,bz+dz,P);a.scale.y=.62}
  for(const[dx,dz]of[[-7,-3],[7,-3],[-6.6,3.6],[6.6,3.6]]){cl(.09,7,ferro,bxx+dx,Y+3.5,bz+dz,6);bx(.9,.5,.2,branco,bxx+dx,Y+7.1,bz+dz)}
  letreiro('BUMBÓDROMO',4.6,.7,bxx,Y+5.15,bz+5.8,0,'#f4f1e8','#1d1d24');
  for(const[pai,k]of[[P,i0],[G,j0]]){const B=new THREE.Group(),o=V(bxx,Y,bz);B.position.copy(o);B.scale.setScalar(1.35);for(const c of pai.children.slice(k)){c.position.sub(o);B.add(c)}pai.add(B)}}
 /* --- Cristo na praça da orla, bandeirinhas do festival e triciclos --- */
 bx(.9,1.6,.9,creme,-4.3,Y+.8,-20.2);bx(1.15,.14,1.15,branco,-4.3,Y+1.64,-20.2);cl(.17,1.5,branco,-4.3,Y+2.45,-20.2,10,.34);esf(.2,branco,-4.3,Y+3.37,-20.2);bx(1.6,.17,.17,branco,-4.3,Y+2.95,-20.2);
 for(let x=-17.6;x<=17.6;x+=4.4){if(APOCALIPSE||Math.abs(x-4.4)<1)continue;cl(.04,3.2,branco,x,Y+1.6,-19.75,6);
  for(let i=0;i<14;i++){const u=(i+.5)/14,t=mesh(new THREE.ConeGeometry(.11,.26,3),i%2?verm:azul,x+u*4.4,Y+3.15-Math.sin(u*Math.PI)*.35,-19.75,P);t.rotation.x=Math.PI;t.scale.z=.2}}
 for(const[x,z,cor,cap,ry]of[[-12.6,-21.1,0xc4272c,0x1c55c9,0],[-2.4,-20.6,0x2f8f4e,0xf2f0e8,Math.PI],[12.2,-21,0x1c55c9,0xc91f27,0]]){const d=ry?-1:1,m=Cp(cor),lona=Cp(cap,.6);
  bx(1.5,.1,.8,m,x,Y+.42,z);for(const dz of[-.4,.4]){bx(1.5,.05,.04,m,x,Y+.68,z+dz);for(const dx of[-.7,.7]){bx(.05,1.35,.05,m,x+dx,Y+1.1,z+dz)}}
  bx(1.75,.07,1,lona,x,Y+1.8,z);bx(1.5,.05,.8,branco,x,Y+1.75,z);bx(.3,.28,.7,m,x-d*.35,Y+.6,z);
  for(const[dx,dz]of[[d*.5,.46],[d*.5,-.46],[-d*.95,0]]){mesh(new THREE.TorusGeometry(.28,.045,6,18),pneu,x+dx,Y+.3,z+dz,P);mesh(new THREE.CircleGeometry(.05,8),branco,x+dx,Y+.3,z+dz+.05,P)}
  for(const dx of[-.72,.72]){const f=mesh(new THREE.ConeGeometry(.11,.85,5),Cp(0x3f8f34),x+dx,Y+1.1,z+.45,P);f.rotation.z=dx*.15}
  pessoa(x-d*.1,Y+.34,z-.12,{h:.72,ry:0,modo:1});pessoa(x+d*.35,Y+.34,z-.12,{h:.68,ry:0,modo:0});pessoa(x-d*1.05,Y+.16,z,{h:.82,ry:d*Math.PI/2,modo:0})}
 palmeiras([[-16.8,-20.7],[2.6,-21.3],[13.9,-20.6],[-19.5,-21]]);
}
/* pórtico, guarda-sol de palha, poste de lampião e terra do barranco */
const palha=(x,z)=>{cl(.04,1.2,piso,x,1.5,z,6);mesh(new THREE.ConeGeometry(.9,.55,10),Cp(0xb8934f,1),x,2.3,z,P);bx(.5,.05,.5,piso,x,1.45,z)};
const lampiao=(x,z)=>{const fe=Cp(0x1c1c20,.5);cl(.05,2.4,fe,x,2.1,z,8);bx(.6,.05,.05,fe,x,3.2,z);for(const dx of[-.3,0,.3]){const y=dx?3.35:3.55;bx(.15,.2,.15,Cp(0xffe2a0,.3),x+dx,y,z);mesh(new THREE.ConeGeometry(.14,.12,4),fe,x+dx,y+.16,z,P)}};
const bandeirolas=(x0,x1,y,z,c1,c2)=>{if(APOCALIPSE)return;for(let x=x0;x<x1-.1;x+=3){cl(.035,y-.9,branco,x,(y+.9)/2,z,6);for(let i=0;i<10;i++){const u=(i+.5)/10,t=mesh(new THREE.ConeGeometry(.11,.26,3),i%2?c1:c2,x+u*3,y-Math.sin(u*Math.PI)*.3-.12,z,P);t.rotation.x=Math.PI;t.scale.z=.2}}cl(.035,y-.9,branco,x1,(y+.9)/2,z,6)};
if(n===1&&!APOCALIPSE){ /* Mocambo do Arari: porto flutuante colorido, barranco e Mocambódromo */
 atracados.push([-4.6,-15,Math.PI/2],[9,-3,0]);
 for(const x of[2.1,5.9])for(let z=-8;z<=2;z+=2)cl(.06,2,verm,x,1.55,z,8);
 bx(4.6,.14,11,Cp(0x5d8fc0),4,2.62,-3);bx(4.75,.3,11.15,azul,4,2.45,-3);bx(1.4,1.5,2,amarelo,5.4,1.3,-7.4);
 const faixa=[azul,Cp(0xf07b16),amarelo,Cp(0xd3222a)];for(let i=0;i<12;i++)bx(.4,.36,.06,faixa[i%4],1.8+i*.4,2.45,2.62);
 for(const x of[2.1,5.9])for(let y=.75;y<2.4;y+=.24)esf(.14,y%.48<.24?Cp(0xf07b16,.4):amarelo,x+Math.sin(y*9)*.08,y,2.5);
 mesh(new THREE.TorusGeometry(.32,.11,8,18),Cp(0xf06010),6.52,.3,1,P).rotation.y=Math.PI/2;
 const terra=Cp(0xa0683a,1);for(const[x0,x1]of[[-28,2],[6.4,30]])bx(x1-x0,.7,.5,terra,(x0+x1)/2,.6,-18.9);
 /* cenário do Mocambódromo: fachada de igreja de festa, arco de luz e arquibancadas */
 const lilas=Cp(0xa9a0e0),claro=Cp(0xd9d4f6),roxo=Cp(0x5a3f9e);
 bx(9.4,.3,3.4,Cp(0x8d6a8f),-3,1.05,-26.6);
 bx(3.6,3,.8,lilas,-3,2.7,-28.2);frontao(3.9,1.3,lilas,-3,4.2,-27.9);arco(-3,1.2,-27.76,1.2,1.5,roxo);
 for(const s of[-1,1]){bx(1.3,4.2,.8,claro,-3+s*2.55,3.3,-28.2);mesh(new THREE.ConeGeometry(.9,1,4),roxo,-3+s*2.55,5.9,-28.2,P).rotation.y=Math.PI/4;
  bx(1.6,1.9,.6,lilas,-3+s*4,2.15,-28.3);for(const[dx,y]of[[s*2.55,2.2],[s*2.55,3.9],[s*4,1.9],[s*1.15,2.2]])arco(-3+dx,y,-27.72,.45,.55,roxo)}
 mesh(new THREE.TorusGeometry(2.7,.16,8,40,Math.PI),roxo,-3,4.6,-28.4,P);cl(.05,1,branco,-3,5.9,-27.9,6);bx(.5,.09,.09,branco,-3,6.1,-27.9);
 letreiro('MOCAMBÓDROMO',3.5,.5,-3,4.55,-27.5,0,'#fff','#5a3f9e');
 for(const s of[-1,1])for(let k=0;k<4;k++)bx(2.6,.4,.7,k%2?Cp(0xf07b16):branco,-3+s*7,1.1+k*.4,-25.5-k*.7);
 for(let i=0;i<30;i++){const s=i%2?1:-1,k=i%4;pessoa(-3+s*(6+rnd(2,0)),1.3+k*.4,-25.5-k*.7,{modo:i%3?3:1})}
 /* quadrilha dançando em roda */
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;pessoa(-3+Math.cos(a)*3.2,1.2,-26.3+Math.sin(a)*1.1,{modo:3,h:.85,ry:0})}
 [[8.5,-23,3,1.5,0xf0b36a],[13,-24,2.8,1.4,0x9fd08a],[-15,-23,3,1.5,0xeeeae0],[10,-30,3,1.6,0x7fb8d8]].forEach(c=>casa(...c));
 bandeirolas(-12,0,3.6,-20,Cp(0xf07b16),branco);
 arvore(-12,-27,1.5);arvore(8,-28,1.4);arvore(15,-27,1.2);palmeiras([[-13,-20.5],[6.8,-20.5],[12,-20.8]]);
}
if(n===2&&!APOCALIPSE){ /* Barreirinha: Matriz do Bom Socorro com galerias de arcos, gramado e Praça do Cristo */
 atracados.push([-4.8,-14,Math.PI/2],[9,-4,0],[11,-15,Math.PI/2]);
 const rv=Cp(0xc4515a),ve=Cp(0x9c2f35),cx=-3,z=-27;
 for(const[x0,x1]of[[-13,1.6],[6,30]])bx(x1-x0,.08,7,grama,(x0+x1)/2,.93,-22.6);
 bx(2.2,.08,7.2,concreto,cx,.96,-22.6);for(let k=0;k<3;k++)bx(4.4-k*.5,.14,.4,concreto,cx,1+k*.14,-24.3-k*.3);
 bx(5.2,3.4,3,rv,cx,2.9,z-1.6);frontao(5.4,1.5,rv,cx,4.6,z-.2);
 for(const s of[-1,1]){const t=bx(3.1,.12,.2,branco,cx+s*1.35,5.36,z+.12);t.rotation.z=-s*.51;
  bx(.3,4,.3,branco,cx+s*2.6,3.2,z+.05);mesh(new THREE.ConeGeometry(.24,.6,4),ve,cx+s*2.6,5.5,z+.05,P);
  arco(cx+s*1.65,2.95,z+.14,.6,.9,branco);arco(cx+s*1.65,3,z+.2,.42,.85,vidro)}
 /* torre central */
 bx(1.5,7,1.2,rv,cx,4.7,z+.1);for(const s of[-1,1])bx(.14,7,.14,branco,cx+s*.76,4.7,z+.72);
 for(const y of[4.7,6.3,7.4,8.2])bx(1.72,.13,1.42,branco,cx,y,z+.1);
 for(const dx of[-.3,.3]){arco(cx+dx,5,z+.72,.34,.8,branco);arco(cx+dx,5.05,z+.78,.22,.75,vidro);arco(cx+dx,7.5,z+.72,.26,.35,vidro)}
 mesh(new THREE.CircleGeometry(.44,24),branco,cx,6.85,z+.73,P);bx(.05,.3,.03,pneu,cx,6.98,z+.76);bx(.2,.05,.03,pneu,cx+.08,6.85,z+.76);
 bx(1,.9,.9,rv,cx,8.7,z+.1);bx(1.2,.12,1.1,branco,cx,9.18,z+.1);arco(cx,8.4,z+.57,.32,.35,vidro);
 mesh(new THREE.ConeGeometry(.75,1.4,4),ve,cx,9.95,z+.1,P).rotation.y=Math.PI/4;cl(.035,.8,branco,cx,11,z+.1,6);bx(.4,.07,.07,branco,cx,11.15,z+.1);
 /* galerias com arcos dos dois lados e à frente da porta */
 const arcada=(x0,x1,za,h)=>{const q=Math.round((x1-x0)/.95),w=(x1-x0)/q;
  bx(x1-x0+.2,.3,1.1,rv,(x0+x1)/2,.9+h+.12,za-.45);bx(x1-x0+.3,.1,1.2,branco,(x0+x1)/2,.9+h+.32,za-.45);bx(x1-x0,h,.1,ve,(x0+x1)/2,.9+h/2,za-1);
  for(let i=0;i<=q;i++){const x=x0+i*w;cl(.075,h,branco,x,.9+h/2,za,8);bx(.2,.3,.2,rv,x,1.05,za)}
  for(let i=0;i<q;i++){const t=mesh(new THREE.TorusGeometry(w/2-.05,.07,6,14,Math.PI),branco,x0+(i+.5)*w,.9+h-w/2,za,P)}};
 arcada(-11.6,-5.6,-26.6,1.7);arcada(-.4,5.6,-26.6,1.7);arcada(-5.5,-.5,-25.8,2);arco(cx,.95,z+.15,.9,1.3,vidro);
 /* Praça do Cristo, de frente para o Paraná do Ramos */
 const px=8.2;cl(1.7,.14,branco,px,1.02,-21.3,24);cl(1.1,.2,concreto,px,1.18,-21.3,24);bx(.8,1.3,.8,branco,px,1.9,-21.3);bx(1,.12,1,concreto,px,2.6,-21.3);
 cl(.16,1.5,branco,px,3.4,-21.3,12,.34);esf(.19,branco,px,4.32,-21.3);bx(1.9,.14,.14,branco,px,3.92,-21.3);for(const s of[-1,1])cl(.11,.6,branco,px+s*.45,3.8,-21.3,8,.07).rotation.z=s*1.57;
 const concha=mesh(new THREE.CylinderGeometry(2.2,2.2,2.4,20,1,true,0,Math.PI),new THREE.MeshStandardMaterial({color:0x8a5560,side:THREE.DoubleSide}),13,.95,-27,P);concha.rotation.z=Math.PI/2;concha.rotation.y=Math.PI/2;
 [[-16,-23,3.4,1.8,0x7fb8d8],[14,-22.5,3.6,1.8,0xeeeae0],[-15,-30,4,2,0xe8c547]].forEach(c=>casa(...c));
 for(const x of[-24,-15,-6,9,18])bx(8.8,.5,.4,Cp(0x7d6a55),x,.8,-18.9);for(const x of[-10,.8,6,12])lampiao(x,-19.8);
 arvore(-13,-29,1.2);arvore(8,-30,1.4);palmeiras([[-12.8,-20.8],[11.4,-20.6]]);
 letreiro('EU ♥ BARREIRINHA',4.6,.75,-6.2,1.5,-18.5,0,'#fff','#a92b25');
}
if(n===3&&!APOCALIPSE){ /* Maués: Matriz redonda azul, obelisco, praça pintada com o olho do guaraná */
 for(let i=0;i<4;i++)atracados.push([-13.5+i*2.1,-15.5,0,.55]);atracados.push([9,-4,0]);
 const az=Cp(0x8fd0ee),az2=Cp(0x4aa6d8),cx=-2.6,cz=-28;
 cl(4.4,1.9,az,cx,1.85,cz,32);cl(4.55,.18,branco,cx,2.85,cz,32);cl(4.5,.2,az2,cx,1,cz,32);
 cl(3,1.5,az,cx,3.65,cz,28);cl(3.14,.16,branco,cx,4.45,cz,28);cl(.7,.55,branco,cx,4.8,cz,28,3.05);cl(.05,1.1,branco,cx,5.6,cz,6);bx(.55,.09,.09,branco,cx,5.85,cz);
 for(let a=-1.35;a<=1.36;a+=.27){const s=Math.sin(a),c=Math.cos(a);
  const j=bx(.4,.75,.06,vidro,cx+s*4.41,1.9,cz+c*4.41);j.rotation.y=a;const k=bx(.34,.8,.06,vidro,cx+s*3.01,3.65,cz+c*3.01);k.rotation.y=a;
  const p=bx(.1,1.9,.14,branco,cx+Math.sin(a+.135)*4.42,1.85,cz+Math.cos(a+.135)*4.42);p.rotation.y=a+.135}
 bx(2.6,1.7,.5,Cp(0xf2c14e),cx,1.75,cz+4.45);arco(cx,.92,cz+4.72,.8,1,vidro);bx(3,.16,1,branco,cx,2.68,cz+4.6);
 /* obelisco sobre degraus redondos */
 for(let k=0;k<3;k++)cl(1.6-k*.4,.18,k%2?concreto:branco,cx,1+k*.18,-21.4,24);
 cl(.2,2.6,branco,cx,2.75,-21.4,4,.34).rotation.y=Math.PI/4;mesh(new THREE.ConeGeometry(.2,.35,4),branco,cx,4.22,-21.4,P).rotation.y=Math.PI/4;bx(.22,.5,.05,Cp(0x6b5a3a),cx,2.3,-21.13);
 /* piso colorido */
 const olho=tex(512,256,c=>{const g=['#2f7fc4','#e0a22a','#c4392f','#3f9a5a'];for(let i=0;i<64;i++){c.fillStyle=g[(i*7+(i>>3))%4];c.fillRect((i%16)*32,(i>>4)*64,32,64)}
  for(const[r,cor]of[[1,'#c4392f'],[.72,'#f4f1e8'],[.42,'#141414']]){c.fillStyle=cor;c.beginPath();c.ellipse(256,140,200*r,96*r,0,0,7);c.fill()}c.fillStyle='#fff';c.beginPath();c.arc(225,120,14,0,7);c.fill()});
 const chao=mesh(new THREE.PlaneGeometry(12,5.6),new THREE.MeshLambertMaterial({map:olho}),cx,.93,-21.4,G);chao.rotation.x=-Math.PI/2;
 for(const s of[-1,1]){const x=cx+s*5.6;for(const dx of[-.7,.7])for(const dz of[-.5,.5])cl(.06,1.6,branco,x+dx,1.7,-23+dz,8);for(let i=0;i<6;i++)bx(.1,.08,1.5,branco,x-.75+i*.3,2.55,-23)}
 for(let i=0;i<5;i++)bx(2.4,.16,.35,concreto,.6,.4+i*.14,-18.5-i*.3);
 cl(.12,1.8,Cp(0x5d7a2a),7,1.8,-21,8);for(const[dx,y]of[[0,3],[-.45,2.6],[.45,2.65]]){esf(.42,Cp(0xd1301f,.45),7+dx,y,-21);esf(.2,branco,7+dx,y,-20.62);esf(.1,pneu,7+dx,y,-20.44)}
 letreiro('TERRA DO GUARANÁ',3.4,.45,7,1.25,-20.3,0,'#c4392f','#fff');
 [[-13,-23,3.4,1.8,0xeeeae0],[-11,-30,3.5,2.2,0xf0c08a],[10,-24,3.4,2,0xeeeae0],[14,-28,3.4,1.6,0x8fd0c4],[7,-31,4,2.2,0xd9534f]].forEach(c=>casa(...c));
 bx(12,.3,2,areia,-13,.5,-18.6);arvore(-9,-24,.9);arvore(5.4,-28,1.1);palmeiras([[-16,-21],[-9.6,-20.5],[4.6,-22.5],[14,-20.8]]);
}
if(n===4&&!APOCALIPSE){ /* Nhamundá: ilha de areia branca, matriz, praça da fonte, letreiro colorido e tucunaré */
 atracados.push([-12.5,-14,Math.PI/2,.8],[9,-4,0]);
 bx(31,.5,3.2,areia,-28+14.5,.35,-17.8);bx(24,.5,3.2,areia,18.5,.35,-17.8);
 /* matriz branca de torre esguia */
 const br=Cp(0xf4f3ee),fr=Cp(0x2f7fc4);
 bx(4.6,2.8,4,br,-5,2.3,-29);frontao(4.8,1.5,br,-5,3.7,-27.2);for(const s of[-1,1]){const t=bx(2.8,.12,4,telha,-5+s*1.15,4.48,-29.2);t.rotation.z=-s*.56}
 for(const dx of[-1.4,0,1.4]){arco(-5+dx,.92,-26.86,.75,1.3,fr);arco(-5+dx,.92,-26.8,.55,1.3,vidro)}
 bx(.9,7.6,.9,br,-1.6,4.7,-27.4);for(let y=2.5;y<8;y+=1.1)bx(.14,.6,.04,vidro,-1.6,y,-26.93);bx(1.1,.14,1.1,fr,-1.6,8.55,-27.4);
 mesh(new THREE.ConeGeometry(.72,.9,4),fr,-1.6,9.05,-27.4,P).rotation.y=Math.PI/4;cl(.04,1.1,br,-1.6,10,-27.4,6);bx(.55,.08,.08,br,-1.6,10.2,-27.4);
 /* praça com a fonte do globo */
 const fx=5.6,fz=-24;cl(2.4,.06,fr,fx,.95,fz,32);cl(1.9,.08,grama,fx,.96,fz,32);cl(.9,.35,br,fx,1.1,fz,20);cl(.14,1.2,br,fx,1.85,fz,8);esf(.6,Cp(0x2f8fd4,.3),fx,2.9,fz);
 for(const r of[[0,0],[1.2,0],[0,1.2]]){const t=mesh(new THREE.TorusGeometry(.75,.035,6,32),Cp(0xd8c060,.4),fx,2.9,fz,P);t.rotation.set(r[0]+.3,r[1],0)}
 /* #EU ♥ NHAMUNDÁ em letras coloridas, com o tucunaré saltando ao lado */
 const lt=tex(1024,160,(c,W,H)=>{c.clearRect(0,0,W,H);c.font='128px '+LETRA;c.textBaseline='middle';c.textAlign='left';const s='#EU ♥ NHAMUNDÁ',k=['#1c3f8f','#3f9a2f','#d3222a','#fff','#e0651a','#fff','#1c6fc4','#d3222a','#2f9e44','#e0a21a','#7a3fb0','#e0651a','#1c6fc4','#d3222a'];
  const esc=Math.min(1,(W-24)/c.measureText(s).width);c.scale(esc,1);let x=10;[...s].forEach((l,i)=>{c.lineWidth=12;c.strokeStyle='#fff';c.strokeText(l,x,H/2+6);c.fillStyle=k[i]==='#fff'?'#d3222a':k[i];c.fillText(l,x,H/2+6);x+=c.measureText(l).width})});
 const lm=mesh(new THREE.PlaneGeometry(6.4,1),new THREE.MeshLambertMaterial({map:lt,transparent:true,alphaTest:.4,emissive:0xffffff,emissiveMap:lt,emissiveIntensity:.25}),-3.2,1.55,-19.5,G);lm.castShadow=false;bx(6.6,.14,.4,concreto,-3.2,1,-19.55);
 const tc=Cp(0xc9a21c,.45),tx=1.3,ty=2.3,tz=-19.7,peixe=new THREE.Group();peixe.position.set(tx,ty,tz);peixe.rotation.z=.75;P.add(peixe);
 const corpo=mesh(new THREE.SphereGeometry(1,16,10),tc,0,0,0,peixe);corpo.scale.set(.95,.4,.25);
 const cauda=mesh(new THREE.ConeGeometry(.42,.6,4),tc,-1.08,0,0,peixe);cauda.rotation.z=-Math.PI/2;cauda.scale.z=.3;
 for(const x of[-.35,.02,.4]){const f=mesh(new THREE.SphereGeometry(1,8,6),Cp(0x1f4a22),x,.08,0,peixe);f.scale.set(.08,.33,.27)}
 mesh(new THREE.SphereGeometry(.08,8,6),branco,.68,.1,.22,peixe);mesh(new THREE.SphereGeometry(.045,8,6),pneu,.69,.1,.29,peixe);mesh(new THREE.SphereGeometry(.12,8,6),verm,-.8,0,.12,peixe);
 cl(.1,1.3,concreto,tx-.2,1.4,tz-.1);
 /* barracas de palha, lampiões e o palco da festa */
 for(const[x,z]of[[-15,-18.6],[-12.2,-19.6],[-9.6,-18.5],[7.6,-18.6],[10.2,-19.7],[13,-18.5]]){palha(x,z);pessoa(x+.45,.95,z+.2);pessoa(x-.45,.95,z+.3)}
 for(const x of[-7.3,2.9,6.3])lampiao(x,-20.2);
 bx(5,.4,2.2,piso,11.5,1.1,-25);for(const x of[9.2,13.8])bx(.16,3.6,.16,concreto,x,2.9,-25.8);bx(4.8,.16,.16,concreto,11.5,4.7,-25.8);bx(4.4,2.4,.1,Cp(0x14222e),11.5,2.9,-26);
 letreiro('FESTA DO TUCUNARÉ',4.2,.6,11.5,4.15,-25.9,0,'#0c5b7a','#ffd23f');
 [[-14,-25,3,1.5,0x7fb8d8],[-11,-30,3.4,1.6,0xeeeae0],[15.5,-29,3,1.6,0xf0b36a],[9,-31,3.4,1.5,0x9fd08a]].forEach(c=>casa(...c));
 arvore(2,-29,1);arvore(-9.5,-26,.9);palmeiras([[-17,-19],[-10.8,-18.4],[9,-19.5],[11.7,-18.4],[16,-21]]);
 letreiro('PRAIA DA LIBERDADE',4.4,.55,9.4,1.4,-17.2,0,'#0c5b7a','#fff');
}
if(n===5&&!APOCALIPSE){ /* Boa Vista do Ramos: orla com muro de contenção, mel e os bois */
 atracados.push([-12.5,-14,Math.PI/2,.8],[9,-4,0]);
 for(let x=-30;x<=30;x+=2)if(Math.abs(x-4.2)>1.8){bx(1.96,1,.35,concreto,x,.6,-18.95);bx(.2,1.05,.45,branco,x-1,.6,-18.9)}
 for(let x=-24;x<=24;x+=.7)if(Math.abs(x-4.2)>1.5)cl(.03,.55,branco,x,1.3,-19.1,6);bx(21,.07,.07,branco,-8,1.6,-19.1);bx(18,.07,.07,branco,14.8,1.6,-19.1);
 igreja(-3,-27,Cp(0xf1e3b0),Cp(0x2f6fb0),false);
 cl(.85,1.7,Cp(0xe89a12,.25),2.2,1.95,-21.5,18);cl(.92,.25,Cp(0x7a4a1c),2.2,2.92,-21.5,18);
 for(let i=0;i<9;i++){const x=2.2+Math.cos(i*.7)*1.5,y=2.4+Math.sin(i*2.1)*.9,z=-21+Math.sin(i*.7)*.5;const b=esf(.17,amarelo,x,y,z);b.scale.x=1.4;bx(.07,.3,.3,pneu,x,y,z);esf(.11,branco,x,y+.2,z).scale.set(.7,.4,1)}
 for(let i=0;i<5;i++){const x=-13+i*1.1;bx(.6,.45,.6,Cp(0xa8763e),x,1.4,-21);bx(.75,.1,.75,Cp(0x6b4423),x,1.68,-21);bx(.08,.5,.08,Cp(0x6b4423),x,.95,-21)}
 [[-16,-25,3,1.6,0xd9534f],[-11,-26,3.4,1.8,0x8ac44b],[8.5,-24,3.4,1.7,0x6aa0d8],[13,-25,3,2,0xeeeae0]].forEach(c=>casa(...c));
 palmeiras([[-7,-21],[6,-21],[11,-20.5],[-17,-20.5]]);
 letreiro('TERRA DO MEL',2.6,.5,2.2,1.5,-20.4,0,'#fff3c4','#7a4a1c');
 letreiro('MINA DE OURO',3,.6,-10,3.4,-23,0,'#f2b705','#3a2600');letreiro('TIRA FAMA',3,.6,9.5,3.8,-23,0,'#0f55c9','#fff');
}
if(tematico){letreiro(T.ola,6.4,.8,-5.6,2.9,-19.6,0,TEMA==='macacos'?'#4a3210':'#14081e',TEMA==='zumbi'?'#9dff6a':'#ffb020');
 if(!APOCALIPSE)[[2,.54,-7.6],[5.9,.54,-4.4],[2,.54,-.4],[5.9,.54,.9],[6,.54,3.2],[2.1,.54,3.3],[-1.5,.9,-20],[-4,.9,-19.8],[-9,.9,-19.9],[-13,.9,-20],[8,.9,-19.8],[11.5,.9,-20],[15,.9,-19.9]].forEach(([x,y,z],i)=>{const e=enfeite(i);e.position.set(x,y,z);e.rotation.y=(i%3-1)*.3;if(z>-10)e.scale.multiplyScalar(.75);P.add(e)})}
if(TEMA==='macacos'){
 for(const[x,y,z,e]of[[-4.6,.9,-20.6,1.25],[5.7,.54,-4.2,1]]){const o=posto();o.position.set(x,y,z);o.scale.setScalar(e);if(x>0)o.rotation.y=-Math.PI/2;P.add(o)}
 letreiro('POSTO DA GUARDA · '+F.nome.toUpperCase(),5.6,.62,-4.6,5.4,-19.9,0,'#5a140c','#ffe0a0');
 letreiro('CIDADE TOMADA · HUMANOS, APRESENTEM-SE',5.8,.5,8.6,2.3,-19.5,0,'#1a0e06','#ffb020');
 G.userData.cav=cavalaria(G)}
/* apocalipse: barricadas, tochas, jaula; sobreviventes no cais e ninguém dançando */
if(APOCALIPSE){const mad=Cp(0x5a3c22),saco=Cp(0x8a7a50,1),ferro=Cp(0x33302c,.5);
 for(const h of povo){if(h.modo===3)h.modo=0;
  if(TEMA==='zumbi'){if(h.z>-18.6&&h.x>1&&h.x<7)h.humano=true;if(h.modo!==4&&!h.ate)h.modo=0}
  else if(h.modo!==4)h.modo=0}
 for(const[x,y,z]of FOGUEIRAS){cl(.2,.55,ferro,x,y+.28,z,10);if(TEMA==='macacos')cl(.05,1.2,mad,x,y+.9,z,6)}
 if(TEMA==='zumbi'){for(let k=0;k<3;k++)for(let i=0;i<5-k;i++)bx(.42,.2,.3,saco,3.45+i*.43+k*.21,.94+k*.2,-17.6);
  for(const[x,z,r]of[[-6,-19,.5],[-2.6,-19.2,-.4],[7.6,-19.1,.35],[10.8,-19,-.55]]){const a=bx(2,.16,.12,mad,x,1.4,z);a.rotation.z=r;const b=bx(2,.16,.12,mad,x,1.4,z);b.rotation.z=-r*1.3}}
 else{const jx=5.3,jz=-3.2;bx(1.8,.1,1.4,mad,jx,.6,jz);bx(1.8,.1,1.4,mad,jx,1.9,jz);
  for(let i=0;i<=8;i++){const x=jx-.85+i*.2125;for(const z of[jz-.66,jz+.66])cl(.028,1.3,mad,x,1.25,z,6)}
  for(let i=1;i<6;i++){const z=jz-.66+i*.22;for(const x of[jx-.85,jx+.85])cl(.028,1.3,mad,x,1.25,z,6)}
  for(let i=povo.length-1;i>=0;i--){const h=povo[i];if(Math.abs(h.x-jx)<1.3&&Math.abs(h.z-jz)<1.1&&h.y<.7)povo.splice(i,1)}
  for(const[dx,dz]of[[-.45,-.2],[.1,.25],[.5,-.15]])povo.push({x:jx+dx,y:.65,z:jz+dz,h:.85,ry:-Math.PI/2+dx,modo:dz>0?1:0,humano:true,modelo:povo.length%10})}}
/* junta por material */
P.updateMatrixWorld(true);const g=new Map();P.traverse(o=>{if(o.isMesh){const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrixWorld);(g.get(o.material)||g.set(o.material,[]).get(o.material)).push(q)}});
for(const[m,l]of g){const o=mesh(mergeGeometries(l),m,0,0,0,G);o.castShadow=false}
for(const[x,z,r,e=1]of atracados){const k=new THREE.Group();for(const o of pecasFusao())k.add(o.clone());k.position.set(x,0,z);k.rotation.y=r;k.scale.setScalar(e);G.add(k)}
for(const x of[2,6])mesh(new THREE.CylinderGeometry(.07,.07,3.4,8),azul,x,n===1?2.8:2.2,-6,G);
const py=n===1?4.3:3.6;
letreiro(F.porto,4.6,.7,4,py,-5.9,0,'#0f55c9','#fff');
letreiro(F.porto,6,.45,1.49,.24,-2,-Math.PI/2,'#e8e2d2','#111');
letreiro(F.porto,4.8,.45,4,.24,4.01,0,'#e8e2d2','#111');
if(n!==2&&n!==4)letreiro(TEMA==='zumbi'?'SOBREVIVENTES: NÃO FAÇAM BARULHO':TEMA==='macacos'?'TODA CARGA SERÁ REVISTADA':F.ola,5.2,.6,-5.4,n?1.45:.55,n?-18.5:-18.93,0,'#ffd23f','#072c20');
povoa(G,povo);
return G}
const corAguaAlvo=new THREE.Color(FASES[0].agua);
function mostraPorto(n){if(!portos[n]){portos[n]=constroiPorto(n);ajustaMateriais()}portos.forEach((g,i)=>g&&(g.visible=i===n));corAguaAlvo.set(T.agua||FASES[n].agua)}

/* ---------- fogos ---------- */
const fogos=[];let prox=0;
function sinal(){somSinal();const n=70,pos=new Float32Array(n*3),vel=[];const o=V(rnd(6,2),1.2,gate.position.z-rnd(14,2));
 for(let i=0;i<n;i++){o.toArray(pos,i*3);const k=i/n;vel.push(V(rnd(.25,-.25),3+k*5,rnd(.25,-.25)))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xff2a12,size:.4,map:gotaT,transparent:true,fog:false,depthWrite:false,blending:THREE.AdditiveBlending}));
 scene.add(m);fogos.push({m,vel,age:0})}
function fogo(){if(APOCALIPSE)return;somFogo();const n=90,pos=new Float32Array(n*3),vel=[];const o=V(rnd(9,-7),rnd(13,8),gate.position.z-rnd(30,18));
 for(let i=0;i<n;i++){o.toArray(pos,i*3);vel.push(V(rnd(1,-1),rnd(1,-1),rnd(1,-1)).normalize().multiplyScalar(rnd(4,2.5)))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const m=new THREE.Points(g,new THREE.PointsMaterial({color:(festas[fase]?festas[fase].fogo:[0xff2a35,0x2f7dff,0xffd23f])[Math.floor(rnd(3))],size:.28,transparent:true,fog:false,depthWrite:false,blending:THREE.AdditiveBlending}));
 scene.add(m);fogos.push({m,vel,age:0})}
function animaFogos(dt){if(state==='atracar'||state==='win'){prox-=dt;if(prox<=0){fogo();prox=TEMA==='zumbi'?rnd(2.6,1.6):rnd(.6,.25)}}
 for(let i=fogos.length-1;i>=0;i--){const f=fogos[i],p=f.m.geometry.attributes.position;f.age+=dt;
  f.vel.forEach((v,j)=>{v.y-=2*dt;v.multiplyScalar(1-dt*.7);p.setXYZ(j,p.getX(j)+v.x*dt,p.getY(j)+v.y*dt,p.getZ(j)+v.z*dt)});p.needsUpdate=true;
  f.m.material.opacity=Math.max(0,1-f.age/1.8);if(f.age>1.8||state==='menu'||state==='play'||state==='sair'){scene.remove(f.m);f.m.geometry.dispose();f.m.material.dispose();fogos.splice(i,1)}}}

/* ---------- mata de várzea: plantas da beira, palafitas, aves e vento ---------- */
const vento={uT:{value:0},uF:{value:.05},uB:{value:new THREE.Vector3(0,0,0)}};
function balanca(m,k,base=0){m.onBeforeCompile=sh=>{sh.uniforms.uT=vento.uT;sh.uniforms.uF=vento.uF;sh.uniforms.uB=vento.uB;
 sh.vertexShader='uniform float uT,uF;uniform vec3 uB;\n'+sh.vertexShader.replace('#include <begin_vertex>',
 `#include <begin_vertex>
 float pz=clamp((position.y-${base.toFixed(2)})*${k.toFixed(2)},0.,1.4),fase=position.x*.9+position.z*.7;
 vec4 lugar=vec4(position,1.);
 #ifdef USE_INSTANCING
 lugar=instanceMatrix*lugar;
 #endif
 vec3 wp=(modelMatrix*lugar).xyz;float perto=clamp(1.-length(vec2(wp.x-uB.x,(wp.z-uB.y-1.5)*.45))/5.5,0.,1.)*uB.z;
 transformed.x+=sign(wp.x-uB.x)*perto*pz*(.45+.2*sin(uT*7.+wp.z*2.));
 transformed.x+=(sin(uT*1.9+fase)+.4*sin(uT*4.3+fase*2.))*uF*pz;transformed.z+=cos(uT*1.4+fase)*uF*pz*.5;`)};m.customProgramCacheKey=()=>'v'+k+'_'+base;return m}
for(const m of[...leaves,frondMat])balanca(m,.22,1);
if(T.couro)skin.color.set(T.couro);
const capimT=tex(256,256,(g,w,h)=>{g.lineCap='round';for(let i=0;i<190;i++){const x=rnd(236,20),a=rnd(190,70),d=rnd(46,-46);g.strokeStyle=`hsl(${rnd(96,62)},${rnd(65,42)}%,${rnd(46,22)}%)`;g.lineWidth=rnd(5,2);g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x+d*.25,h-a*.7,x+d,h-a);g.stroke()}});
const aningaT=tex(256,256,g=>{g.translate(128,128);const gr=g.createLinearGradient(-90,-90,90,90);gr.addColorStop(0,'#5f9a35');gr.addColorStop(1,'#1f5220');g.fillStyle=gr;
 g.beginPath();g.moveTo(0,-120);g.bezierCurveTo(95,-70,120,40,55,112);g.quadraticCurveTo(20,110,0,60);g.quadraticCurveTo(-20,110,-55,112);g.bezierCurveTo(-120,40,-95,-70,0,-120);g.fill();
 g.strokeStyle='#a9cc72';g.lineWidth=4;g.beginPath();g.moveTo(0,60);g.lineTo(0,-112);for(let y=40;y>-80;y-=28){g.moveTo(0,y);g.lineTo(62,y-26);g.moveTo(0,y);g.lineTo(-62,y-26)}g.stroke()});
const embT=tex(256,256,g=>{g.translate(128,128);for(let i=0;i<9;i++){g.save();g.rotate(i*Math.PI*2/9);g.fillStyle=i%2?'#6f9e54':'#8fb56a';g.beginPath();g.ellipse(0,-64,21,60,0,0,7);g.fill();g.strokeStyle='#cfe0a8';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(0,-112);g.stroke();g.restore()}});
const regiaT=tex(256,256,g=>{g.fillStyle='#4f8a2f';g.beginPath();g.moveTo(128,128);g.arc(128,128,122,.14,Math.PI*2-.14);g.fill();g.strokeStyle='#8a3b2a';g.lineWidth=9;g.beginPath();g.arc(128,128,118,.16,Math.PI*2-.16);g.stroke();
 g.strokeStyle='#86b955';g.lineWidth=2;for(let i=1;i<22;i++){const a=i*Math.PI*2/22;g.beginPath();g.moveTo(128,128);g.lineTo(128+Math.cos(a)*112,128+Math.sin(a)*112);g.stroke()}});
[capimT,aningaT,embT,regiaT].forEach(x=>veg(x));
const capimM=balanca(foliageMat(capimT),.9,.3),aningaM=balanca(foliageMat(aningaT),.35,.5),embM=balanca(foliageMat(embT),.18,1.2),
 regiaM=new THREE.MeshLambertMaterial({map:regiaT,alphaTest:.5}),florM=mat({color:0xf6dbe8,emissive:0x3a2030}),casca=mat({color:0xb7b4a2}),cipo=mat({color:0x56492f}),acaiT=mat({color:0x74705c}),cacho=mat({color:0x2c0f33});
/* faixas de margem: 8 de cada lado, com as peças juntas por material (leve para o celular) */
let beiraZ=0;
/* Pétala de vitória-régia tem 5 cm: não precisa de 520 triângulos. Eram 46.800
   triângulos só de flor por margem (54% do peso dela). A bola de açaí, idem. */
const petala=new THREE.SphereGeometry(1,7,5),baga=new THREE.SphereGeometry(1,6,4);
const faixas=[],BAIXO=[capimM,aningaM,regiaM,florM];
/* A margem é montada inteira e fundida: uma malha por material por lado (antes eram
   nove grupos de dez malhas, ~180 chamadas de desenho). Duas cópias deslocadas por
   LEN fecham o laço do rio, e o custo cai para um punhado de desenhos. */
for(const s of[-1,1]){
 const lotes=new Map();
 for(let n=0;n<9;n++){const off=30-n*21;
 const poe=(m,g,x,y,z,rx=0,ry=0,rz=0,e=1)=>(lotes.get(m)||lotes.set(m,[]).get(m)).push(place(g,x,y,z+off,rx,ry,rz,e));
 const haste=(m,a,b,r0,r1)=>{const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),g=new THREE.CylinderGeometry(r1,r0,d.length(),6);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));poe(m,g,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)};
 for(let i=0;i<42;i++){const x=s*rnd(7.6,6.55),z=rnd(10.5,-10.5),e=rnd(1.15,.55),q=rnd(3.14);for(const r of[q,q+1.57])poe(capimM,card,x,.05+e*.45+(Math.abs(x)-5.8)*.45,z,0,r,0,e)}
 for(let i=0;i<55;i++){const x=s*rnd(11.6,7.2),z=rnd(10.5,-10.5),e=rnd(.62,.28),y=Math.min(1.3,-.6+(Math.abs(x)-5.8)*.55),q=rnd(3.14);for(const r of[q,q+1.57])poe(capimM,card,x,y+e*.42,z,0,r,0,e)}
 for(let k=0;k<3;k++){const x=s*rnd(6.9,6.1),z=rnd(9.5,-9.5);for(let i=0;i<9;i++){const px=x+rnd(.6,-.6),pz=z+rnd(.8,-.8),y=rnd(1.55,.75);haste(cipo,[x,.3,z],[px,y,pz],.025,.018);poe(aningaM,card,px,y+.12,pz,rnd(.1,-.9),rnd(6.29),rnd(.4,-.4),rnd(.75,.42))}}
 for(let k=0;k<2;k++){const x=s*rnd(8.6,6.8),z=rnd(9,-9)+(k?4:-4);for(let i=0;i<4;i++){const bx0=x+rnd(.25,-.25),bz=z+rnd(.25,-.25),h=rnd(5,3.3),tx=bx0+rnd(.9,-.9),tz=bz+rnd(.9,-.9);
   haste(acaiT,[bx0,.4,bz],[tx,h,tz],.07,.045);for(let f=0;f<7;f++){const g=new THREE.PlaneGeometry(.55,1.5,1,6),p=g.attributes.position;for(let j=0;j<p.count;j++){const u=(p.getY(j)+.75)/1.5;p.setXYZ(j,p.getX(j),u*.75-u*u*1.15,-u*1.35)}g.computeVertexNormals();poe(frondMat,g,tx,h,tz,0,f*.9+rnd(.4),0,rnd(1.1,.8))}
   if(i%2)poe(cacho,baga,tx,h-.3,tz,0,0,0,.14)}}
 {const x=s*rnd(9,7.4),z=rnd(9,-9),h=rnd(4.4,3);haste(casca,[x,.4,z],[x+rnd(.3,-.3),h,z],.1,.06);
  for(const[dx,dy,dz]of[[0,.5,0],[.8,.1,.3],[-.7,0,-.4],[.2,-.3,-.9],[-.3,.2,.8]]){haste(casca,[x,h-.5,z],[x+dx,h+dy,z+dz],.045,.025);for(let i=0;i<3;i++)poe(embM,card,x+dx+rnd(.35,-.35),h+dy+rnd(.2,0),z+dz+rnd(.35,-.35),-1.57+rnd(.5,-.5),rnd(6.29),0,rnd(.95,.65))}}
 if(n%4===(s>0?1:3)){const x=s*11.5,z=rnd(3,-3);haste(casca,[x,.3,z],[x,8.2,z],.55,.3);for(let i=0;i<6;i++){const a=i*1.05;haste(casca,[x+Math.cos(a)*1.3,.4,z+Math.sin(a)*1.3],[x,2.1,z],.16,.1)}
  for(let i=0;i<7;i++){const a=i*.9,px=x+Math.cos(a)*2.6,pz=z+Math.sin(a)*2.6,py=rnd(9.6,8.6);haste(casca,[x,7.6,z],[px,py,pz],.14,.05);for(let k=0;k<14;k++)poe(leaves[k%2],card,px+rnd(1.2,-1.2),py+rnd(.6,-.3),pz+rnd(1.2,-1.2),rnd(.4,-1),rnd(6.29),rnd(6.29),rnd(1.8,1.1))}}
 for(let i=0;i<7;i++){const x=s*rnd(8.6,6.7),z=rnd(10,-10),y=rnd(3.4,2.2);haste(cipo,[x,y,z],[x+rnd(.2,-.2),.6,z+rnd(.3,-.3)],.012,.012)}
 {const x=s*rnd(5.1,4.15),z=rnd(8,-8);for(let i=0;i<7;i++){const px=x+rnd(.55,-.55),pz=z+rnd(2.8,-2.8),e=rnd(2.05,1.05);
  /* a prancha flutua ACIMA da onda (mar alto passa de 10 cm) — antes ficava em 4,5 cm
     e a água a cobria: era por isso que as vitórias-régias não apareciam */
  poe(regiaM,card,px,.13+i*.004,pz,-1.57,rnd(6.29),0,e);
  if(i%2===0)for(let f=0;f<5;f++)poe(florM,petala,px+Math.cos(f*1.26)*.12,.29,pz+Math.sin(f*1.26)*.12,0,0,0,.085)}}
 }
 const G=new THREE.Group();G.userData.lado=s;
 for(const[m,l]of lotes){const o=new THREE.Mesh(mergeGeometries(l),m);o.userData.alto=!BAIXO.includes(m);o.receiveShadow=true;o.frustumCulled=false;G.add(o)}
 /* o barro da beira: uma faixa chapada acima da linha da água, com um fio mais escuro
    no encontro com o rio. Sem ela a margem era só capim saindo da água — casa e bicho
    ficavam escondidos atrás do capim, sem chão onde pisar. */
 {const barro=mat({color:0x9a7f56,roughness:.95}),lodo=mat({color:0x6d5a3c,roughness:1});
  const p1=new THREE.Mesh(new THREE.PlaneGeometry(3.1,LEN+2,1,1),barro);
  p1.rotation.x=-Math.PI/2;p1.position.set(s*6.35,.06,0);p1.userData.alto=true;p1.receiveShadow=true;p1.frustumCulled=false;G.add(p1);
  const p2=new THREE.Mesh(new THREE.PlaneGeometry(.8,LEN+2,1,1),lodo);
  p2.rotation.x=-Math.PI/2;p2.position.set(s*5.05,.045,0);p2.userData.alto=true;p2.receiveShadow=true;p2.frustumCulled=false;G.add(p2)}
 const G2=G.clone();G2.userData.lado=s;
 scene.add(G);scene.add(G2);faixas.push({a:G,b:G2,lado:s})}
/* palafitas de ribeirinhos, com canoa e morador que acena */
const casas=[];
for(const[s,z0,cor]of[[-1,-14,0x2f7fb5],[1,-38,0x3f9a5c],[-1,-62,0xc4592f],[1,-86,0xd9a520],[-1,-110,0x2f7fb5],[1,-134,0xc4592f],[-1,-158,0x3f9a5c],[1,-182,0xd9a520]]){
 /* a casa é toda de tábuas: em vez de 30 caixinhas soltas, uma malha por material */
 const C0=new THREE.Group(),lotesC=new Map();
 const poeC=(m,g,x,y,z,rz=0)=>((lotesC.get(m)||lotesC.set(m,[]).get(m)).push(place(g,x,y,z,0,0,rz,1)));
 const b=(w,h,d,m,x,y,z,rz=0)=>poeC(m,box(w,h,d),x,y,z,rz);
 const par=mat({color:cor,roughness:.9}),jan=mat({color:0x2a2018,emissive:0xffb45a,emissiveIntensity:0}),tab=mat({color:0x8a6a48});
 for(const x of[-.7,0,.7])for(const z of[-1,1])b(.09,1.1,.09,tab,x,.55,z);b(1.9,.1,2.6,tab,0,1.1,0);b(1.4,1,1.7,par,s*.2,1.65,-.25);
 for(const sd of[-1,1])b(.95,.06,2.1,telhado,s*.2+sd*.41,2.38,-.25,-sd*.52);
 for(const z of[-.7,.15])b(.04,.36,.34,jan,s*.2-s*.71,1.75,z);for(const z of[-1.2,-.4,.4,1.2])b(.05,.42,.05,tab,-s*.9,1.35,z);b(.05,.05,2.5,tab,-s*.9,1.56,0);
 for(let i=0;i<5;i++)b(.34,.05,.5,tab,-s*(1.05+i*.16),1.05-i*.21,1);
 for(const[m,l]of lotesC){const o=new THREE.Mesh(mergeGeometries(l),m);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;C0.add(o)}
 const canoa=mesh(new THREE.SphereGeometry(1,14,8,0,6.29,Math.PI/2,Math.PI/2),tab,-s*1.75,.2,-.4,C0);canoa.scale.set(.32,.22,1.15);canoa.material=mat({color:0x6a4a30,side:THREE.DoubleSide});
 funde(C0,canoa);povoa(C0,[{x:-s*.72,y:1.15,z:.75,h:.8,ry:0,modo:1,modelo:casas.length+2}]);
 const braco=new THREE.Group();
 C0.position.set(s*5.85,0,z0);C0.scale.setScalar(1.3);scene.add(C0);casas.push({g:C0,braco,jan,s,canoa})}
/* garças, tuiuiús e araras: um modelo por espécie, baseado nos animais reais */
const pena=mat({color:T.ave?T.ave[0]:0xf7f7f2,roughness:.6,side:THREE.DoubleSide}),bicoA=mat({color:0xf2a81c,roughness:.45}),bicoP=mat({color:0x17181c,roughness:.35}),bicoC=mat({color:0xe9dcc0,roughness:.4}),pernaP=mat({color:0x191b1e,roughness:.6}),gargP=mat({color:0xd92323,roughness:.5});
function ave(tipo){
 const arara=tipo==='azul'||tipo==='vermelha',tuiuiu=tipo==='tuiuiu';
 const C=tuiuiu?{corpo:T.ave?T.ave[0]:0xf7f7f2,asa:T.ave?T.ave[0]:0xf1f2e8,ponta:T.ave?T.ave[0]:0x2a2c30,cauda:0x24262a,bico:bicoP}
  :arara?(tipo==='azul'?{corpo:T.ave?T.ave[0]:0x1c66d8,asa:T.ave?T.ave[1]:0x2a76e8,ponta:T.ave?T.ave[1]:0x123a8a,cauda:0x123a8a,bico:bicoP,troca:0x2a76e8,anel:0xf2c230}
   :{corpo:T.ave?T.ave[0]:0xd0231e,asa:T.ave?T.ave[0]:0xd0231e,ponta:T.ave?T.ave[1]:0xf2b705,cauda:0xb01a18,bico:bicoC,troca:0xf2b705,ponta2:0x1c66d8,anel:0xe9dcc0})
  :{corpo:T.ave?T.ave[0]:0xf7f7f2,asa:T.ave?T.ave[0]:0xf1f2e8,ponta:T.ave?T.ave[0]:0xe6e8da,cauda:T.ave?T.ave[0]:0xe9ebdf,bico:bicoA};
 const corpoM=mat({color:C.corpo,roughness:.62,side:THREE.DoubleSide}),asaM=mat({color:C.asa,roughness:.65,side:THREE.DoubleSide}),pontaM=mat({color:C.ponta,roughness:.6,side:THREE.DoubleSide}),caudaM=mat({color:C.cauda,roughness:.65,side:THREE.DoubleSide});
 const g=new THREE.Group(),p=(m,x,y,z,a,b,c,pa=g)=>{const o=mesh(ball,m,x,y,z,pa);o.scale.set(a,b,c);return o};
 p(corpoM,0,0,.02,.145,.13,arara?.26:.34);
 p(corpoM,0,.03,-.17,.115,.105,.17);
 if(!arara)p(corpoM,0,.1,-.04,.1,.07,.22);
 /* pescoço em curva: garça em S, tuiuiú negro e robusto, arara curto */
 const pescoco=new THREE.Group();pescoco.position.set(0,.05,-.24);g.add(pescoco);
 const pts=arara?[[0,0,0],[0,.1,-.07],[0,.17,-.13],[0,.2,-.2]]:[[0,0,0],[0,.12,-.13],[0,.24,-.07],[0,.34,-.17],[0,.38,-.26]];
 const curva=new THREE.CatmullRomCurve3(pts.map(q=>V(q[0],q[1],q[2])));
 const pescM=tuiuiu?bicoP:corpoM;
 mesh(new THREE.TubeGeometry(curva,14,arara?.05:.042,8),pescM,0,0,0,pescoco);
 if(tuiuiu){const faixa=mesh(new THREE.TorusGeometry(.058,.02,6,14),gargP,0,.17,-.11,pescoco);faixa.rotation.x=1.05;faixa.castShadow=false}
 const cabeca=new THREE.Group();cabeca.position.set(0,pts[pts.length-1][1],pts[pts.length-1][2]);pescoco.add(cabeca);
 const cabM=tuiuiu?pescM:corpoM;
 p(cabM,0,.01,-.03,arara?.062:.058,arara?.06:.052,arara?.085:.1,cabeca);
 for(const sd of[-1,1]){
  const e=p(olhoM,sd*(arara?.055:.05),.035,-.07,.016,.016,.016,cabeca);e.castShadow=false;
  if(arara){const face=mat({color:0xf5efe2,roughness:.55});const fc=p(face,sd*.05,.005,-.055,.018,.042,.058,cabeca);fc.castShadow=false;
   const anel=mesh(new THREE.TorusGeometry(.026,.007,6,12),mat({color:C.anel,roughness:.4}),sd*.062,.035,-.07,cabeca);anel.rotation.y=Math.PI/2;anel.castShadow=false}
 }
 if(arara){ /* bico forte e curvo, como o real */
  const sup=mesh(new THREE.ConeGeometry(.045,.17,8),C.bico,0,-.005,-.155,cabeca);sup.rotation.x=-Math.PI/2-.4;sup.scale.set(.78,1,1);
  const pontaB=mesh(new THREE.ConeGeometry(.026,.13,7),C.bico===bicoC?bicoP:C.bico,0,-.075,-.225,cabeca);pontaB.rotation.x=Math.PI-.5;pontaB.scale.set(.75,1,1);
  const inf=mesh(new THREE.ConeGeometry(.03,.11,7),tipo==='azul'?bicoP:bicoC,0,-.055,-.13,cabeca);inf.rotation.x=-Math.PI/2+.25;inf.scale.set(.7,1,1);
 }else{ /* adaga da garça; bicão preto do tuiuiú */
  const len=tuiuiu?.36:.24,rr=tuiuiu?.034:.017;
  const bk=mesh(new THREE.CylinderGeometry(.0025,rr,len,7),C.bico,0,.015,-.08-len/2,cabeca);bk.rotation.x=-Math.PI/2;
  if(tuiuiu){const lb=mesh(new THREE.CylinderGeometry(.002,rr*.7,len*.9,6),C.bico,0,-.025,-.07-len*.45,cabeca);lb.rotation.x=-Math.PI/2+.1}
 }
 const cauda=new THREE.Group();cauda.position.set(0,.03,arara?.24:.3);g.add(cauda);
 if(arara){ /* cauda muito longa em leque, com ponta de outra cor */
  for(const[fan,comp,lar]of[[0,.95,.065],[-.09,.8,.05],[.09,.8,.05]]){
   const sg=new THREE.Group();sg.rotation.y=fan;cauda.add(sg);
   mesh(new THREE.BoxGeometry(lar,.012,comp*.55),corpoM,0,0,comp*.27,sg);
   mesh(new THREE.BoxGeometry(lar*.75,.01,comp*.5),pontaM,0,0,comp*.72,sg);
  }
 }else p(caudaM,0,0,.13,.11,.025,.18,cauda);
 /* asa com ponta articulada e primárias recortadas */
 function formaAsa(sd){
  const w=new THREE.Group();w.position.set(sd*.07,.07,-.02);w.userData.sd=sd;g.add(w);
  const s1=new THREE.Shape();s1.moveTo(0,.13);s1.quadraticCurveTo(sd*.22,.17,sd*.44,.1);s1.lineTo(sd*.46,-.1);s1.quadraticCurveTo(sd*.24,-.16,0,-.1);s1.lineTo(0,.13);
  const i1=mesh(new THREE.ShapeGeometry(s1,6),asaM,0,0,0,w);i1.rotation.x=-Math.PI/2;
  if(C.troca){const sc=new THREE.Shape();sc.moveTo(sd*.06,.09);sc.quadraticCurveTo(sd*.24,.12,sd*.4,.04);sc.lineTo(sd*.4,-.045);sc.quadraticCurveTo(sd*.2,-.09,sd*.06,-.05);sc.lineTo(sd*.06,.09);
   const cp=mesh(new THREE.ShapeGeometry(sc,5),mat({color:C.troca,roughness:.6,side:THREE.DoubleSide}),0,.012,0,w);cp.rotation.x=-Math.PI/2;cp.castShadow=false}
  const pontaG=new THREE.Group();pontaG.position.set(sd*.44,0,.01);w.add(pontaG);w.userData.ponta=pontaG;
  const L=arara?.42:(tuiuiu?.62:.5);
  const s2=new THREE.Shape();s2.moveTo(0,.1);s2.quadraticCurveTo(sd*L*.55,.1,sd*L,.01);s2.lineTo(sd*L*.84,-.05);s2.lineTo(sd*L*.7,-.015);s2.lineTo(sd*L*.56,-.065);s2.lineTo(sd*L*.42,-.02);s2.lineTo(0,-.09);s2.lineTo(0,.1);
  const i2=mesh(new THREE.ShapeGeometry(s2,6),pontaM,0,0,0,pontaG);i2.rotation.x=-Math.PI/2;
  if(C.ponta2){const st=new THREE.Shape();st.moveTo(sd*L*.62,.055);st.quadraticCurveTo(sd*L*.85,.045,sd*L,.01);st.lineTo(sd*L*.84,-.05);st.lineTo(sd*L*.7,-.015);st.lineTo(sd*L*.62,.055);
   const tp=mesh(new THREE.ShapeGeometry(st,4),mat({color:C.ponta2,roughness:.6,side:THREE.DoubleSide}),0,.006,0,pontaG);tp.rotation.x=-Math.PI/2;tp.castShadow=false}
  return w;
 }
 const asas=[formaAsa(-1),formaAsa(1)];
 const pernas=[];
 if(!arara)for(const sd of[-1,1]){ /* pernas longas: garça em pé; no voo arrastam atrás */
  const leg=new THREE.Group();leg.position.set(sd*.07,-.09,.08);g.add(leg);pernas.push(leg);
  const th=mesh(new THREE.CylinderGeometry(.034,.024,.2,6),corpoM,0,-.07,.015,leg);th.rotation.x=.3;
  const sh=mesh(new THREE.CylinderGeometry(.012,.009,.3,5),pernaP,0,-.28,.06,leg);sh.rotation.x=.15;
  const foot=new THREE.Group();foot.position.set(0,-.43,.09);leg.add(foot);
  for(const a of[-.55,0,.55]){const toe=mesh(new THREE.CylinderGeometry(.008,.005,.15,5),pernaP,Math.sin(a)*.055,0,-.055,foot);toe.rotation.order='YXZ';toe.rotation.y=a;toe.rotation.x=Math.PI/2}
 }else for(const sd of[-1,1]){ /* patas curtas e fortes, recolhidas no voo */
  const leg=new THREE.Group();leg.position.set(sd*.06,-.11,.05);g.add(leg);pernas.push(leg);
  const th=mesh(new THREE.CylinderGeometry(.02,.014,.13,5),pernaP,0,-.04,.03,leg);th.rotation.x=.7}
 funde(g);g.userData={asas,pernas,pescoco,cabeca,cauda};scene.add(g);return g}
const garcas=[...Array(14)].map((_,i)=>{const tipo=i%4===3?'tuiuiu':'garca',g=ave(tipo),s=i%2?1:-1;g.scale.setScalar(1.45);
 g.scale.setScalar(tipo==='tuiuiu'?1.5:1.18);const y0=tipo==='tuiuiu'?.68:.54;
 g.userData={...g.userData,s,tipo,voo:0,fase:rnd(6.28),x:s*rnd(5.5,5.05),y0};g.position.set(g.userData.x,y0,-6-i*19);return g});
const araras=['vermelha','azul','vermelha','azul','vermelha'].map((tipo,i)=>{const g=ave(tipo);
 g.scale.setScalar(.92+(i%3)*.06);g.rotation.order='YXZ';g.userData={...g.userData,i,tipo,fase:i*1.93,grito:true};return g});
const vagaG=new THREE.BufferGeometry(),vaga=[...Array(130)].map((_,i)=>[(i%2?1:-1)*rnd(9,5),rnd(2.6,.4),rnd(10,-60),rnd(6.29)]),vagaP=new Float32Array(390);vagaG.setAttribute('position',new THREE.BufferAttribute(vagaP,3));
const vagaM=new THREE.PointsMaterial({color:T.vaga||0xd9ff6a,size:.11,transparent:true,depthWrite:false,fog:false}),vagas=new THREE.Points(vagaG,vagaM);vagas.frustumCulled=false;scene.add(vagas);
/* esconde o que ficaria dentro do porto ou na frente da câmera do menu */
/* livre = o bicho aparece agora? além de não atrapalhar o porto, ele precisa estar
   dentro da névoa: o que passou para trás ou ficou longe demais não é desenhado */
const virado=()=>gate.rotation.y?-1:1,livre=(z,meio)=>{const d=(z-gate.position.z)*virado(),dc=z-camera.position.z;
 /* dc é a distância em profundidade: negativa para a frente (para onde o rio corre),
    positiva para trás da câmera. Antes o sinal estava trocado e isto escondia
    justamente a margem inteira — casas, capim, vitórias-régias e bichos da beira. */
 /* atrás da câmera ou longe demais: bicho e casa pequena não pagam a conta além daqui */
 if(dc>8||dc<-Math.min(scene.fog.far*.42,70))return false;
 return!(gate.visible&&d<14+meio&&d>-75-meio)};
function animaMata(dt,flow){vento.uT.value+=dt*(1+chuva);vento.uF.value=.04+chuva*.13+mar*.14;
 const bxm=boat.position.x,anda=(o,l=30)=>{o.position.z+=flow*dt;if(o.position.z>l){o.position.z-=LEN;return true}return false};
 beiraZ=(beiraZ+flow*dt)%LEN;
 {const menuB=state==='menu';
  for(const par of faixas){const a=par.a,b=par.b;
   a.position.z=beiraZ;b.position.z=beiraZ-LEN;a.visible=b.visible=true;
   if(par.menu!==menuB){par.menu=menuB;
    for(const g of[a,b])for(const o of g.children)o.visible=!(menuB&&par.lado>0&&o.userData.alto)}}}
 for(const c of casas){anda(c.g);const z=c.g.position.z,perto=z>-22&&z<6;c.g.visible=livre(z,2)&&!(state==='menu'&&c.s>0&&z>-20&&z<14);c.braco.rotation.x=perto?Math.sin(t*9)*.7:2.8;c.jan.emissiveIntensity=noite*2.2+chuva*.4}
 for(const g of garcas){const u=g.userData;if(anda(g,30)){u.voo=0;u.s=Math.random()<.5?-1:1;u.x=u.s*rnd(4.95,4.5);u.y0=u.tipo==='tuiuiu'?.68:.54;g.position.x=u.x;g.position.y=u.y0;g.rotation.z=0}
  if(!u.voo&&state==='play'&&g.position.z>-17&&g.position.z<2){u.voo=.001;if(Math.abs(u.x-bxm)<4.5)somGarca()}
  const fq=u.tipo==='tuiuiu'?4.6:6.8,ap=(a,b,k)=>a+(b-a)*Math.min(1,k);
  if(u.voo){u.voo+=dt;const k=u.voo,planar=k>1.4&&Math.sin(t*.45+u.fase)>.55,amp=planar?.08:.8;
   for(const a of u.asas){const sd=a.userData.sd;a.rotation.z=ap(a.rotation.z,-sd*.05+sd*Math.sin(t*fq+u.fase)*amp,dt*8);
    if(a.userData.ponta){a.userData.ponta.rotation.z=sd*Math.sin(t*fq-1.05+u.fase)*amp*.55;a.userData.ponta.rotation.y=ap(a.userData.ponta.rotation.y,0,dt*5)}}
   for(const l of u.pernas)l.rotation.x=ap(l.rotation.x,-1.3,dt*4); /* pernas esticadas para trás no voo */
   u.pescoco.rotation.x=ap(u.pescoco.rotation.x,u.tipo==='tuiuiu'?-.5:.65,dt*3); /* tuiuiú voa de pescoço esticado; garça encolhe */
   u.cabeca.rotation.y=ap(u.cabeca.rotation.y,0,dt*4);u.cabeca.rotation.x=Math.sin(t*fq+u.fase)*.05;
   g.position.x=u.x+u.s*Math.min(4.5,k*1.5);g.position.y=u.y0+Math.min(11,k*2.3);g.position.z-=dt*(flow*.45+1.5);
   g.rotation.y=-u.s*.7;g.rotation.z=-u.s*.3;
  }else{
   for(const a of u.asas){const sd=a.userData.sd;a.rotation.z=-sd*(1.25+Math.sin(t*1.1+u.fase)*.03);
    if(a.userData.ponta)a.userData.ponta.rotation.y=-sd*.85}
   for(const l of u.pernas)l.rotation.x=ap(l.rotation.x,0,dt*3);
   u.pescoco.rotation.x=ap(u.pescoco.rotation.x,Math.max(0,Math.sin(t*.37+u.fase*2.7)-.93)*9*.5,dt*2.5); /* bica a água de vez em quando */
   u.cabeca.rotation.y=Math.sin(t*.21+u.fase*3)*.55;u.cabeca.rotation.x=0;
   g.position.y=u.y0+Math.sin(t*1.3+u.fase)*.012;g.rotation.y=u.s*.9;g.rotation.z=0}
  g.visible=livre(g.position.z,1)&&g.position.y<12}
 for(const g of araras){const u=g.userData,c=(t*1.5+u.fase*6)%54;
  g.visible=c<32&&chuva<.3;
  if(c>=32)u.grito=true;else if(g.visible&&c<1.2&&u.grito&&Math.random()<dt*3){u.grito=false;toca('arara',.38,{rate:vario(.12)})}
  if(!g.visible)continue;
  const amp=Math.sin(t*.4+u.fase*2)>.35?.1:.92; /* bate e planeia */
  g.position.set(-17+c*1.12,5.5+Math.sin(t*.9+u.fase)*.35-u.i*.22+(c>26?(c-26)*.1:0)+Math.sin(c*.4+u.fase)*.4,-23-u.i*1.7+Math.sin(t*.5+u.fase)*1.3);
  g.rotation.set(Math.sin(t*1.3+u.fase)*.05,-Math.PI/2,Math.sin(t*.6+u.fase)*.18);
  for(const a of u.asas){const sd=a.userData.sd;a.rotation.z=sd*Math.sin(t*8.2+u.fase)*amp-sd*.04;
   if(a.userData.ponta){a.userData.ponta.rotation.z=sd*Math.sin(t*8.2-1.1+u.fase)*amp*.6;a.userData.ponta.rotation.y=0}}
  if(u.cauda)u.cauda.rotation.y=Math.sin(t*2.1+u.fase)*.1;
  if(u.cabeca)u.cabeca.rotation.y=Math.sin(t*.8+u.fase)*.15}
 vagas.visible=noite>.2;if(vagas.visible){vagaM.opacity=noite;vaga.forEach((v,i)=>{v[2]+=flow*dt;if(v[2]>12)v[2]-=72;vagaP.set([v[0]+Math.sin(t*1.3+v[3])*.4,v[1]+Math.sin(t*2+v[3]*2)*.25,v[2]],i*3)});vagaG.attributes.position.needsUpdate=true}}
let ultimaGarca=0;function somGarca(){if(t-ultimaGarca<2.5)return;ultimaGarca=t;toca('garcas',.55,{rate:vario()})}

/* ---------- bichos da mata e da beira: capivaras, preguiças, macacos e ariranhas ---------- */
const esf=(m,x,y,z,a,b,c,pa)=>{const o=mesh(ball,m,x,y,z,pa);o.scale.set(a,b,c);return o};
/* cada tema colore os bichos novos do seu jeito: pelo, garganta e brilho dos olhos */
const PALETA_BICHO={
 original:{cap:[0x7a5a3c,0x8a6a44,0x6a4c30],preg:0x70704e,mac:[0x6e4a28,0x5a3a1e,0x8a5f30],ara:0x4a3421,garg:0xe8dfca,olho:[0x14100c,.15]},
 natal:{cap:[0x8a6238,0x96683c,0x7a552e],preg:0x77744e,mac:[0x7a5636,0x64452a,0x8a6238],ara:0x54382a,garg:0xd92323,olho:[0x14100c,.15]},
 macacos:{cap:[0x8a6a34,0x966f36,0x7d5f2c],preg:0x7d6438,mac:[0x6e4a28,0x3a2616,0x8a5f30],ara:0x3e2a1a,garg:0xf2b514,olho:[0x14100c,.15]},
 zumbi:{cap:[0x5f6a52,0x525e48,0x68745a],preg:0x4a5242,mac:[0x3a352c,0x2e2a24,0x454036],ara:0x2e2a22,garg:0x9aa48a,olho:[0xff2a1a,2.2]},
 halloween:{cap:[0x5a4468,0x4e3a5c,0x644c72],preg:0x46385a,mac:[0x352a44,0x2a2138,0x403352],ara:0x2e2438,garg:0xff8a1e,olho:[0xff8a1e,2.2]}};
const PB=PALETA_BICHO[TEMA]||PALETA_BICHO.original;
const olhoBicho=mat({color:PB.olho[0],roughness:.15,emissive:PB.olho[0],emissiveIntensity:PB.olho[1]});
function capivara(esc,cor){
 const g=new THREE.Group(),pelo=mat({color:cor,roughness:.95}),pelo2=mat({color:new THREE.Color(cor).multiplyScalar(.62).getHex(),roughness:.95}),escuro=mat({color:0x241708,roughness:.5});
 esf(pelo,0,.36,.02,.30,.27,.46,g); /* corpo em forma de barril */
 esf(pelo,0,.43,.2,.25,.21,.28,g);
 const cab=new THREE.Group();cab.position.set(0,.46,-.44);g.add(cab);
 esf(pelo,0,.02,-.05,.19,.185,.22,cab); /* cabeça grande e maciça */
 esf(pelo,0,-.04,-.22,.155,.13,.17,cab); /* focinho largo e quadrado */
 const foc=esf(escuro,0,-.01,-.38,.065,.04,.03,cab);foc.castShadow=false;
 for(const sd of[-1,1]){const e=esf(olhoBicho,sd*.115,.1,-.17,.028,.028,.028,cab);e.castShadow=false;
  const or=esf(pelo2,sd*.145,.17,.02,.05,.032,.06,cab);or.rotation.z=-sd*.35}
 const dente=mesh(new THREE.BoxGeometry(.09,.028,.05),mat({color:0xe8dcc0,roughness:.5}),0,-.12,-.3,cab);dente.castShadow=false;
 if(TEMA==='natal'){const gorro=mesh(new THREE.ConeGeometry(.1,.18,10),mat({color:0xc81f26,roughness:.7}),0,.25,-.02,cab);gorro.rotation.x=-.18;
  const ab=mesh(new THREE.TorusGeometry(.095,.028,6,14),mat({color:0xf5f0e6,roughness:.8}),0,.165,-.02,cab);ab.rotation.x=Math.PI/2-.18;
  const pom=esf(mat({color:0xf5f0e6,roughness:.9}),0,.345,-.05,.035,.035,.035,cab);pom.castShadow=false}
 if(TEMA==='macacos'){const col=mesh(new THREE.TorusGeometry(.165,.022,6,16),mat({color:0xf2b514,metalness:.75,roughness:.3}),0,-.03,.1,cab);col.rotation.x=.18}
 for(const sx of[-1,1])for(const sz of[-1,1]){mesh(new THREE.CylinderGeometry(.05,.042,.34,7),pelo2,sx*.19,.17,sz*.27,g);mesh(new THREE.BoxGeometry(.11,.05,.15),pelo2,sx*.19,.03,sz*.27-.03,g)}
 esf(pelo2,0,.42,.47,.06,.05,.06,g); /* cauda rudimentar */
 g.scale.setScalar(esc);g.userData.cabeca=cab;return g;
}
const capivaras=[];
for(let i=0;i<4;i++){
 const grp=new THREE.Group(),s=i%2?1:-1,n=3+Math.floor(Math.random()*3),cabecas=[];
 for(let j=0;j<n;j++){const c=capivara(j?(.6+Math.random()*.3):1,PB.cap[j%3]);
  c.position.set((j-(n-1)/2)*.6+(Math.random()-.5)*.25,0,(Math.random()-.5)*.8);
  c.rotation.y=s*Math.PI/2+(Math.random()-.5)*.7; /* de perfil para o rio, pastando */
  grp.add(c);cabecas.push(c.userData.cabeca)}
 if(TEMA==='halloween'){esf(mat({color:0xe06a10,roughness:.7}),s*1.05,.1,-1,.17,.13,.17,grp);
  const talo=mesh(new THREE.ConeGeometry(.035,.12,6),mat({color:0x3f6a2a,roughness:.9}),s*1.05,.26,-1,grp);talo.rotation.z=.3}
 const x=s*(7.3+Math.random()*.9);
 grp.position.set(x,-.6+(Math.abs(x)-5.8)*.55,-12-i*42-Math.random()*8);
 grp.userData={s,x,cabecas,fase:Math.random()*6.28,fugindo:false};
 scene.add(grp);capivaras.push(grp)}
function preguica(){
 const g=new THREE.Group(),pelo=mat({color:PB.preg,roughness:1}),pelo2=mat({color:new THREE.Color(PB.preg).multiplyScalar(.72).getHex(),roughness:1}),pele=mat({color:0x9a8564,roughness:.8}),escuro=mat({color:0x241a12,roughness:.6});
 const br=mesh(new THREE.CylinderGeometry(.045,.055,1.35,7),bark,0,.55,0,g);br.rotation.z=Math.PI/2;
 for(let i=0;i<4;i++){const lf=mesh(card,leaves[i%2],(Math.random()-.5)*1.15,.68+Math.random()*.16,(Math.random()-.5)*.55,g);lf.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);lf.scale.setScalar(1.35);lf.castShadow=false}
 if(TEMA==='natal')for(let i=0;i<7;i++){const cc=[0xff2a2a,0xffd23f,0x35d060][i%3];const luz=esf(mat({color:cc,roughness:.3,emissive:cc,emissiveIntensity:1.6}),-.55+i*.18,.66,i%2?.14:-.14,.028,.028,.028,g);luz.castShadow=false}
 const corpo=new THREE.Group();corpo.position.set(0,.3,0);g.add(corpo);
 esf(pelo,0,-.2,.02,.21,.26,.29,corpo); /* corpo pendurado de barriga para cima */
 const cab=new THREE.Group();cab.position.set(0,-.34,-.22);corpo.add(cab);
 esf(pelo,0,0,0,.125,.115,.13,cab);
 esf(pele,0,-.02,-.09,.095,.085,.06,cab);
 for(const sd of[-1,1]){const e=esf(olhoBicho,sd*.048,.015,-.135,.02,.032,.014,cab);e.castShadow=false;
  const fita=mesh(new THREE.BoxGeometry(.016,.07,.01),escuro,sd*.048,-.05,-.145,cab);fita.rotation.x=.25;fita.castShadow=false}
 const nariz=esf(escuro,0,-.045,-.155,.028,.02,.018,cab);nariz.castShadow=false;
 for(const sx of[-1,1])for(const sz of[-1,1]){ /* quatro membros longos em gancho no galho */
  const mg=new THREE.Group();mg.position.set(sx*.16,-.08,sz*.13);corpo.add(mg);
  const seg=mesh(new THREE.CylinderGeometry(.032,.026,.36,6),pelo2,0,.15,0,mg);seg.rotation.z=-sx*.12;
  const gancho=mesh(new THREE.TorusGeometry(.065,.018,5,9,Math.PI),pelo2,sx*.03,.33,0,mg);gancho.rotation.y=Math.PI/2;
  for(let k2=0;k2<3;k2++){const gar=mesh(new THREE.ConeGeometry(.008,.05,4),escuro,sx*.03+(k2-1)*.025,.27,sz*.05,mg);gar.rotation.x=Math.PI;gar.castShadow=false}
 }
 g.userData={corpo,cabeca:cab,fase:Math.random()*6.28};g.scale.setScalar(1.15);return g;
}
const preguicas=[];
for(let i=0;i<3;i++){const g=preguica(),s=i%2?1:-1;g.position.set(s*(8.6+Math.random()*1.8),2.5+Math.random()*.7,-16-i*52-Math.random()*10);g.rotation.y=Math.random()*6.28;scene.add(g);preguicas.push(g)}
function macaco(esc,cor,comGalho){
 const g=new THREE.Group(),pelo=mat({color:cor,roughness:.9}),pelo2=mat({color:0x2e2016,roughness:.9}),pele=mat({color:0xc9a06a,roughness:.7}),escuro=mat({color:0x1a120c,roughness:.4});
 if(comGalho){const br=mesh(new THREE.CylinderGeometry(.04,.05,1.5,7),bark,0,.02,0,g);br.rotation.z=Math.PI/2;
  for(let i=0;i<3;i++){const lf=mesh(card,leaves[i%2],(Math.random()-.5)*1.3,.3+Math.random()*.2,(Math.random()-.5)*.4,g);lf.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);lf.scale.setScalar(1.2);lf.castShadow=false}}
 esf(pelo,0,.24,.02,.155,.19,.21,g); /* corpo sentado no galho */
 esf(pelo,0,.3,.1,.14,.15,.13,g);
 const cab=new THREE.Group();cab.position.set(0,.46,-.1);g.add(cab);
 esf(pelo,0,.02,0,.115,.11,.115,cab);
 esf(pele,0,0,-.09,.085,.09,.045,cab); /* cara clara de macaco-prego */
 esf(pele,0,-.06,-.13,.05,.04,.05,cab);
 for(const sd of[-1,1]){const e=esf(olhoBicho,sd*.04,.03,-.135,.017,.017,.012,cab);e.castShadow=false;
  esf(pelo2,sd*.105,.03,.01,.045,.05,.02,cab); /* orelhas redondas */
  const tufo=mesh(new THREE.ConeGeometry(.03,.09,5),pelo2,sd*.07,.13,-.01,cab);tufo.rotation.z=-sd*.5}
 if(TEMA==='natal'){const gorro=mesh(new THREE.ConeGeometry(.085,.15,9),mat({color:0xc81f26,roughness:.7}),0,.16,-.01,cab);gorro.rotation.x=-.15;
  const pom=esf(mat({color:0xf5f0e6,roughness:.9}),0,.25,-.03,.03,.03,.03,cab);pom.castShadow=false}
 const braco=new THREE.Group();braco.position.set(.15,.36,-.03);g.add(braco);
 mesh(new THREE.CylinderGeometry(.028,.022,.34,6),pelo,0,.17,0,braco); /* braço levantado */
 if(TEMA==='macacos'){const band=mesh(new THREE.TorusGeometry(.036,.013,6,12),mat({color:0xf2b514,metalness:.75,roughness:.3}),0,.24,0,braco);band.rotation.x=Math.PI/2}
 esf(pelo2,.02,.36,0,.035,.03,.04,braco);
 const b2=mesh(new THREE.CylinderGeometry(.028,.022,.3,6),pelo,-.17,.18,-.02,g);b2.rotation.z=.25;
 for(const sd of[-1,1]){const leg=mesh(new THREE.CylinderGeometry(.035,.025,.24,6),pelo,sd*.12,.08,-.1,g);leg.rotation.x=1.1;
  const pe=esf(pelo2,sd*.12,.03,-.22,.035,.025,.06,g);pe.castShadow=false}
 const rabo=new THREE.Group();rabo.position.set(0,.2,.2);g.add(rabo);
 const curvaR=new THREE.CatmullRomCurve3([[0,0,0],[0,.04,.16],[0,.2,.28],[0,.36,.24],[0,.42,.08],[0,.34,-.02]].map(q=>V(q[0],q[1],q[2])));
 mesh(new THREE.TubeGeometry(curvaR,16,.02,6),pelo2,0,0,0,rabo); /* cauda enrolada */
 g.scale.setScalar(esc);g.userData={cabeca:cab,rabo,braco};return g;
}
const macacos=[];
for(let i=0;i<3;i++){
 const grp=new THREE.Group(),s=i%2?1:-1;
 const adulto=macaco(1,PB.mac[i%3],true);adulto.position.set(-.28,.03,0);adulto.rotation.y=s*Math.PI/2+(Math.random()-.5)*.5;grp.add(adulto);
 const filh=macaco(.55,PB.mac[(i+1)%3],false);filh.position.set(.34,.03,.08);filh.rotation.y=-s*Math.PI/2+(Math.random()-.5)*.6;grp.add(filh);
 grp.position.set(s*(7.9+Math.random()*1.6),1.7+Math.random()*.8,-20-i*48-Math.random()*10);
 grp.userData={s,fase:Math.random()*6.28,partes:[adulto.userData,filh.userData]};
 scene.add(grp);macacos.push(grp)}
function ariranha(){
 const g=new THREE.Group(),pelo=mat({color:PB.ara,roughness:.38}),escuro=mat({color:0x20140a,roughness:.3}),garg=mat({color:PB.garg,roughness:.6,emissive:PB.garg,emissiveIntensity:(TEMA==='zumbi'||TEMA==='halloween')?.7:.06});
 const corpo=new THREE.Group();g.add(corpo);
 esf(pelo,0,0,0,.17,.155,.5,corpo); /* corpo longo e liso */
 const cab=new THREE.Group();cab.position.set(0,.04,-.48);corpo.add(cab);
 esf(pelo,0,.01,-.04,.125,.115,.16,cab);
 esf(pelo,0,-.02,-.18,.095,.075,.12,cab);
 const nariz=esf(escuro,0,-.01,-.29,.045,.03,.03,cab);nariz.castShadow=false;
 const patch=esf(garg,0,-.075,-.14,.085,.038,.12,cab);patch.castShadow=false; /* garganta branca, marca da ariranha */
 for(const sd of[-1,1]){const e=esf(olhoBicho,sd*.075,.055,-.14,.02,.02,.02,cab);e.castShadow=false;esf(pelo,sd*.105,.08,.03,.03,.028,.03,cab)}
 const cauda=new THREE.Group();cauda.position.set(0,0,.46);corpo.add(cauda);
 const cf=mesh(new THREE.ConeGeometry(.085,.78,8),pelo,0,0,.36,cauda);cf.rotation.x=Math.PI/2;cf.scale.set(1.5,1,.35); /* cauda achatada de remo */
 const remos=[];
 for(const sx of[-1,1])for(const sz of[-1,1]){const rv=new THREE.Group();rv.position.set(sx*.15,-.04,sz*.26);rv.userData={sx,sz};corpo.add(rv);remos.push(rv);
  const pd=esf(pelo,sx*.09,-.02,0,.09,.025,.15,rv);pd.rotation.y=-sx*.2}
 g.userData={corpo,cabeca:cab,cauda,remos};return g;
}
const ariranhas=[];
for(let i=0;i<3;i++){
 const grp=new THREE.Group(),partes=[];
 const lider=ariranha();grp.add(lider);partes.push(lider.userData);
 const me=ariranha();me.position.set(.55,.01,.85);me.scale.setScalar(.8);grp.add(me);partes.push(me.userData);
 const peq=ariranha();peq.position.set(-.5,.01,1.6);peq.scale.setScalar(.65);grp.add(peq);partes.push(peq.userData);
 const s=i%2?1:-1;
 grp.position.set(s*5,-.12,-10-i*46);
 grp.userData={s,x:s*(4.8+Math.random()*.7),fase:Math.random()*6.28,partes};
 scene.add(grp);ariranhas.push(grp)}

/* os bichos da beira: poucos desenhos perto, nenhum longe, e fora do reflexo */
const faunaBeira=[].concat(garcas,araras,capivaras,preguicas,macacos,ariranhas);
for(const g of faunaBeira){foraDoReflexo.push(g);g.traverse(o=>{if(o.isMesh)o.castShadow=false})}
/* a margem inteira fica fora do espelho da água: o reflexo que se vê de verdade
   é o do céu e da mata alta, e cada peça da beira custa uma chamada de desenho */
for(const par of faixas)foraDoReflexo.push(par.a,par.b);
for(const c of casas)foraDoReflexo.push(c.g);

function animaBichos(dt,flow){
 const anda=(o,l=32)=>{o.position.z+=flow*dt;if(o.position.z>l){o.position.z-=189;return true}return false};
 const ap=(a,b,k)=>a+(b-a)*Math.min(1,k);
 for(const g of capivaras){const u=g.userData;
  g.position.z+=(u.fugindo?flow*.85:flow)*dt;
  if(g.position.z>32){u.s=Math.random()<.5?-1:1;u.x=u.s*(6.3+Math.random()*.7);u.fugindo=false;g.position.set(u.x,-.6+(Math.abs(u.x)-5.8)*.55,g.position.z-189)}
  if(!u.fugindo&&state==='play'&&g.position.z>-16&&g.position.z<6){u.fugindo=true;toca('capivara',.45,{rate:vario(.1)})} /* assustada, escorrega para a água */
  if(u.fugindo){u.x=ap(u.x,6.35*Math.sign(u.x),dt*1.4);g.position.x=u.x;g.position.y=ap(g.position.y,-.14,dt*2);
   for(const c of u.cabecas)c.rotation.x=ap(c.rotation.x,.18,dt*2.5); /* cabeça erguida, nadando */
  }else for(let j=0;j<u.cabecas.length;j++){const c=u.cabecas[j];c.rotation.x=ap(c.rotation.x,-.12-Math.max(0,Math.sin(t*.33+u.fase+j*1.7))*.55,dt*2.5)}
  g.visible=livre(g.position.z,2)}
 for(const g of preguicas){const u=g.userData;
  if(anda(g)){const s2=Math.random()<.5?-1:1;g.position.x=s2*(8.6+Math.random()*1.8);g.position.y=2.5+Math.random()*.7;g.rotation.y=Math.random()*6.28}
  u.corpo.rotation.z=Math.sin(t*.13+u.fase)*.07;u.corpo.rotation.x=Math.sin(t*.09+u.fase*2)*.04; /* lentidão de preguiça */
  u.cabeca.rotation.y=Math.sin(t*.08+u.fase*3)*.5;u.cabeca.rotation.x=Math.sin(t*.05+u.fase)*.12;
  g.visible=livre(g.position.z,1)}
 for(const g of macacos){const u=g.userData;
  if(anda(g)){const s2=Math.random()<.5?-1:1;g.position.x=s2*(7.9+Math.random()*1.6);g.position.y=1.7+Math.random()*.8}
  u.partes.forEach((pt,j)=>{pt.cabeca.rotation.y=Math.sin(t*.27+u.fase+j*2)*.5;
   pt.rabo.rotation.x=Math.sin(t*1.4+u.fase+j)*.14;pt.rabo.rotation.y=Math.sin(t*.9+u.fase)*.1;
   pt.braco.rotation.z=Math.sin(t*1.8+u.fase+j)*.22});
  u.somT=(u.somT||0)-dt;if(u.somT<=0&&state==='play'&&g.position.z>-15&&g.position.z<3){u.somT=6+Math.random()*7;toca('macaco',.32,{rate:vario(.15)})}
  g.visible=livre(g.position.z,1.5)}
 for(const g of ariranhas){const u=g.userData;
  g.position.z+=flow*.88*dt;
  if(g.position.z>32){u.s=Math.random()<.5?-1:1;u.x=u.s*(4.8+Math.random()*.7);g.position.z-=189}
  const merg=Math.max(0,Math.sin(t*.21+u.fase*2)-.94)*7;
  g.position.set(u.x+Math.sin(t*.45+u.fase)*.35,-.12+Math.sin(t*1.6+u.fase)*.03-merg*.55,g.position.z);
  g.rotation.y=Math.sin(t*.45+u.fase)*.15;
  u.somT=(u.somT===undefined?3:u.somT-dt);if(u.somT<=0&&g.visible){u.somT=5+Math.random()*8;toca('ariranhaS',.3,{rate:vario(.2)})}
  u.partes.forEach((pt,j)=>{pt.corpo.rotation.y=Math.sin(t*2.6+u.fase+j)*.12;
   pt.cauda.rotation.y=Math.sin(t*2.6-1+u.fase+j)*.3;pt.cabeca.rotation.y=Math.sin(t*.9+u.fase+j)*.2;
   for(const rv of pt.remos)rv.rotation.x=Math.sin(t*5+u.fase+rv.userData.sz*1.5+rv.userData.sx)*.45});
  g.visible=livre(g.position.z,1)}
}

/* ---------- fundo sem fim: paredões de mata ao longe e a outra margem no horizonte ---------- */
function silhueta(tons,palmas){const t=tex(1024,256,(g,w,h)=>{
 const volta=(x,f)=>{for(const d of[-w,0,w])f(x+d)};
 const folhas=(x,y,r,c,n)=>volta(x,px=>{for(let i=0;i<n;i++){const a=rnd(6.29),q=Math.sqrt(rnd())*r;g.fillStyle=c;g.beginPath();g.ellipse(px+Math.cos(a)*q,y+Math.sin(a)*q*.75,rnd(8,3),rnd(5,2),rnd(3.14),0,7);g.fill()}});
 g.fillStyle=tons[0];g.fillRect(0,h*.72,w,h*.28);
 for(let i=0;i<90;i++){const x=rnd(w),y=rnd(h*.78,h*.4),r=rnd(46,24);volta(x,px=>{g.fillStyle=tons[0];g.beginPath();g.arc(px,y,r*.78,0,7);g.fill()});folhas(x,y,r,tons[0],90);folhas(x-r*.2,y-r*.3,r*.65,tons[1+i%2],55)}
 for(let i=0;i<palmas;i++){const x=rnd(w),y=rnd(h*.36,h*.14);volta(x,px=>{g.strokeStyle=tons[0];g.lineWidth=4;g.beginPath();g.moveTo(px,h*.8);g.quadraticCurveTo(px+6,(h+y)/2,px,y);g.stroke();
  for(let k=0;k<9;k++){const a=Math.PI+k*Math.PI/8;g.strokeStyle=tons[1];g.lineWidth=5;g.beginPath();g.moveTo(px,y);g.quadraticCurveTo(px+Math.cos(a)*24,y+Math.sin(a)*30,px+Math.cos(a)*44,y+Math.sin(a)*12+14);g.stroke()}})}
 for(let i=0;i<1500;i++){g.fillStyle=tons[i%3];g.fillRect(rnd(w),rnd(h,h*.7),rnd(9,2),rnd(6,2))}});t.anisotropy=8;return t}
/* corta o paredão onde a cidade do porto aparece */
const corte={value:new THREE.Vector2(1,0)};
function cortavel(m){m.onBeforeCompile=sh=>{sh.uniforms.uCorte=corte;
 sh.vertexShader='varying float vZ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=(modelMatrix*vec4(position,1.)).z;');
 sh.fragmentShader='uniform vec2 uCorte;varying float vZ;\n'+sh.fragmentShader.replace('void main() {','void main() {\nif(vZ>uCorte.x&&vZ<uCorte.y)discard;')};m.customProgramCacheKey=()=>'corte';return m}
const paredes=[[21,9,['#152e14','#2c5220','#3d6426'],10,7],[31,13,['#10240f','#20401a','#2b4d1f'],7,5]].map(([x,alt,tons,rep,palmas])=>{
 const t=silhueta(tons,palmas);t.repeat.set(rep,1);const m=cortavel(new THREE.MeshBasicMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide}));
 for(const s of[-1,1]){const g=new THREE.PlaneGeometry(440,alt,220,1),p=new THREE.Mesh(g,m);p.rotation.y=-s*Math.PI/2;p.position.set(s*x,.6+alt/2,-90);
  /* o desenho tem de correr no mesmo sentido nas duas margens */
  if(s<0){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i))}p.frustumCulled=false;scene.add(p)}
 return{t,m,passo:rep/440}});
const horizonteT=silhueta(['#ffffff','#ffffff','#ffffff'],14);horizonteT.repeat.set(9,1);
const horizonteM=new THREE.MeshBasicMaterial({map:horizonteT,alphaTest:.5,side:THREE.BackSide,fog:false});horizonteM.defines={SEM_CURVA:''};
const horizonte=new THREE.Mesh(new THREE.CylinderGeometry(175,175,15,64,1,true),horizonteM);horizonte.position.set(0,7.4,-20);scene.add(horizonte);
const verdeL=new THREE.Color(0x1c3a22);
function animaFundo(dt,flow){const luz=Math.max(.1,(1-noite*.85)*(1-chuva*.4))+flash*.6;
 for(const p of paredes){p.t.offset.x=(p.t.offset.x+dt*flow*p.passo)%1;p.m.color.setScalar(luz)}
 horizonteM.color.copy(verdeL).lerp(scene.fog.color,.55+chuva*.3);
 if(gate.visible)corte.value.set(gate.position.z-(partindo?4:75),gate.position.z+(partindo?75:4));else corte.value.set(1,0)}

/* ---------- física: ondas, flutuação, inércia, batidas e respingos ---------- */
/* resp: rapidez com que o leme obedece · k/c: mola e amortecedor do casco na água */
const CORPO={lancha:{resp:11,k:42,c:6,massa:.7},barco:{resp:7.5,k:26,c:5,massa:1},navio:{resp:5,k:16,c:4.5,massa:1.7},tema:{resp:5,k:16,c:4.5,massa:1.7}};
const F={y:0,vy:0,rolo:0,vr:0,arf:0,va:0,velx:0,empurrao:0};
const zeraFisica=()=>{for(const k in F)F[k]=0};
const onda=(x,z)=>{const a=.022+chuva*.035+mar*.11;return a*(Math.sin(z*.9+t*2.3+x*.4)+.6*Math.sin(x*1.7-t*1.7+z*.55))};
/* respingos com gravidade */
const NP=420,pP=new Float32Array(NP*3).fill(-9),pV=new Float32Array(NP*3),pG=new THREE.BufferGeometry();pG.setAttribute('position',new THREE.BufferAttribute(pP,3));
const gotaT=tex(32,32,g=>{const q=g.createRadialGradient(16,16,0,16,16,15);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,32,32)});
const pM=new THREE.PointsMaterial({color:0xe6d9c6,map:gotaT,size:.13,transparent:true,depthWrite:false,opacity:.85}),pontos=new THREE.Points(pG,pM);pontos.frustumCulled=false;scene.add(pontos);
let proxP=0;
function jorro(x,y,z,n,forca,dx=0,dz=0){for(let i=0;i<n;i++){const k=proxP++%NP*3,a=Math.random()*6.29,r=Math.random()*forca*.55;pP[k]=x+Math.cos(a)*.1;pP[k+1]=y;pP[k+2]=z+Math.sin(a)*.1;
 pV[k]=Math.cos(a)*r+dx;pV[k+1]=forca*(.4+Math.random()*.8);pV[k+2]=Math.sin(a)*r+dz}}
/* fumaça de escapamento: começa cinzenta e escurece conforme o motor esquenta sob carga */
const ESTQ={barco:[0,3.22,.28],navio:[0,4.04,.08],tema:[0,4.04,.08]};
const fumacaT=tex(128,128,g=>{g.clearRect(0,0,128,128);
 for(let i=0;i<52;i++){const x=64+(rnd()-.5)*62,y=64+(rnd()-.5)*62,r=rnd(26,9),q=g.createRadialGradient(x,y,0,x,y,r);
  q.addColorStop(0,`rgba(255,255,255,${rnd(.2,.08)})`);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,6.29);g.fill()}
 g.globalCompositeOperation='destination-in';const m=g.createRadialGradient(64,64,4,64,64,62);
 m.addColorStop(0,'rgba(255,255,255,1)');m.addColorStop(.62,'rgba(255,255,255,.82)');m.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=m;g.fillRect(0,0,128,128);g.globalCompositeOperation='source-over'});
fumacaT.wrapS=fumacaT.wrapT=THREE.ClampToEdgeWrapping;
const NS=340,sP=new Float32Array(NS*3).fill(-99),sV=new Float32Array(NS*3),sSize=new Float32Array(NS),sAlpha=new Float32Array(NS),sMix=new Float32Array(NS),sAng=new Float32Array(NS),sIdade=new Float32Array(NS).fill(99),sVida=new Float32Array(NS).fill(1),sS0=new Float32Array(NS),sS1=new Float32Array(NS),sA0=new Float32Array(NS),sM0=new Float32Array(NS),sSpin=new Float32Array(NS),sSeed=new Float32Array(NS);
const sG=new THREE.BufferGeometry();
sG.setAttribute('position',new THREE.BufferAttribute(sP,3));sG.setAttribute('aSize',new THREE.BufferAttribute(sSize,1));
sG.setAttribute('aAlpha',new THREE.BufferAttribute(sAlpha,1));sG.setAttribute('aMix',new THREE.BufferAttribute(sMix,1));sG.setAttribute('aAng',new THREE.BufferAttribute(sAng,1));
const sM=new THREE.ShaderMaterial({uniforms:{uTex:{value:fumacaT},uEscala:{value:600}},transparent:true,depthWrite:false,
 vertexShader:`attribute float aSize;attribute float aAlpha;attribute float aMix;attribute float aAng;
  varying float vAlpha;varying float vMix;varying float vAng;uniform float uEscala;
  void main(){vAlpha=aAlpha;vMix=aMix;vAng=aAng;vec4 mv=modelViewMatrix*vec4(position,1.0);
  gl_PointSize=clamp(aSize*uEscala/max(1.0,-mv.z),0.0,320.0);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`uniform sampler2D uTex;varying float vAlpha;varying float vMix;varying float vAng;
  void main(){vec2 uv=gl_PointCoord-0.5;float c=cos(vAng),sn=sin(vAng);uv=mat2(c,-sn,sn,c)*uv+0.5;
  float a=texture2D(uTex,uv).a*vAlpha;if(a<0.004)discard;
  vec3 cor=mix(vec3(.38,.37,.35),vec3(.035,.033,.030),vMix);gl_FragColor=vec4(cor,a);}`});
const fumaca=new THREE.Points(sG,sM);fumaca.frustumCulled=false;fumaca.renderOrder=6;scene.add(fumaca);
let proxS=0,calorMotor=0,fumacaAcum=0,pulsoFumaca=0,fumacaAtivas=0;
const tmpFumaca=new THREE.Vector3();
function emiteFumaca(forca=1){const e=ESTQ[tipo];if(!e)return;const i=proxS++%NS,k=i*3,navio=tipo==='navio'||tipo==='tema';
 boat.updateMatrixWorld();tmpFumaca.set(e[0],e[1],e[2]);boat.localToWorld(tmpFumaca);
 sP[k]=tmpFumaca.x+(Math.random()-.5)*(navio?.13:.09);sP[k+1]=tmpFumaca.y;sP[k+2]=tmpFumaca.z+(Math.random()-.5)*.08;
 sV[k]=(Math.random()-.5)*.22+F.velx*.08;
 sV[k+1]=(.95+1.05*forca)*(navio?1.1:1)*(.75+Math.random()*.55);
 sV[k+2]=.3+Math.random()*.5+forca*.4;
 sIdade[i]=0;sVida[i]=(navio?2.5:1.9)*(.75+Math.random()*.65)*(.8+.35*forca);
 sS0[i]=(navio?.26:.18)*(.75+Math.random()*.7)*(.8+.45*forca);sS1[i]=sS0[i]*(navio?3.8:3.3);
 sA0[i]=(.2+.34*forca)*(navio?1.1:1);sM0[i]=.25+.57*forca;sSpin[i]=(Math.random()-.5)*1.4;sSeed[i]=Math.random()*20;sAng[i]=Math.random()*6.28}
function atualizaFumaca(dt,flow){
 if(ESTQ[tipo]&&(state==='play'||state==='sair'||state==='atracar')){
  const carga=Math.max(0,Math.min(1,(motorAlvo(alav)-.18)/1.24));
  const tau=((tipo==='navio'||tipo==='tema')?13:10)*(carga<calorMotor?1.7:1);
  calorMotor+=(carga-calorMotor)*(1-Math.exp(-dt/tau));
  const forte=Math.max(0,Math.min(1,(calorMotor-.38)/.5));
  if(forte>0){const qf=[.55,.8,1.12][nivelGrafico]||.8;
   pulsoFumaca+=dt*((tipo==='navio'||tipo==='tema')?9:12);
   fumacaAcum+=dt*((tipo==='navio'||tipo==='tema')?14:10)*forte*qf*(.72+.28*Math.sin(pulsoFumaca));
   while(fumacaAcum>=1){fumacaAcum--;emiteFumaca(forte)}
  }else fumacaAcum=0;
 }else if(state==='menu')calorMotor=Math.max(0,calorMotor-dt*.025);
 fumacaAtivas=0;
 for(let i=0;i<NS;i++){const k=i*3;if(sIdade[i]>=sVida[i]){sAlpha[i]=0;continue}
  fumacaAtivas++;sIdade[i]+=dt;const u=Math.min(1,sIdade[i]/sVida[i]);
  const arr=Math.exp(-dt*1.15);sV[k]*=arr;sV[k+2]+=(flow*.68-sV[k+2])*Math.min(1,dt*.9);sV[k+1]+=(.5-sV[k+1])*Math.min(1,dt*.65);
  sP[k]+=sV[k]*dt+Math.sin(t*2.2+sSeed[i]+sIdade[i]*2.6)*dt*.14*(.35+u);
  sP[k+1]+=sV[k+1]*dt;
  sP[k+2]+=sV[k+2]*dt+Math.cos(t*1.7+sSeed[i]*1.3+sIdade[i]*2.1)*dt*.1*(.35+u);
  const cresce=u*u*(3-2*u);sSize[i]=sS0[i]+(sS1[i]-sS0[i])*cresce;
  const entra=Math.min(1,u/.1),sai=1-Math.max(0,(u-.52)/.48),pertoCam=Math.max(0,Math.min(1,(10.5-sP[k+2])/3));sAlpha[i]=sA0[i]*entra*Math.max(0,sai)*pertoCam*(1-noite*.18);
  sMix[i]=sM0[i]*(1-.42*u);sAng[i]+=sSpin[i]*dt;
  if(sIdade[i]>=sVida[i]||sP[k+2]>11){sP[k+1]=-99;sAlpha[i]=0;sIdade[i]=sVida[i]}}
 for(const nome of['position','aSize','aAlpha','aMix','aAng'])sG.attributes[nome].needsUpdate=true;
 sM.uniforms.uEscala.value=renderer.domElement.height*.5*camera.projectionMatrix.elements[5];
}
/* anéis que se abrem na água (chuva, quedas e batidas) */
const aneis=[...Array(28)].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,24),new THREE.MeshBasicMaterial({color:0xd8cbb5,transparent:true,depthWrite:false,opacity:0}));m.rotation.x=-Math.PI/2;m.visible=false;m.userData.v=0;scene.add(m);return m});
let proxA=0,pingo=0;
function anel(x,z,tam,dur){const m=aneis[proxA++%aneis.length];m.position.set(x,.03,z);Object.assign(m.userData,{v:1,tam,dur});m.visible=true}
function solavanco(lado,f){const C=CORPO[tipo];F.vr+=lado*f*2.2/C.massa;F.va+=f*1.1/C.massa;F.vy+=f*.9/C.massa}
function fisica(dt,flow){const C=CORPO[tipo],bx3d=boat.position.x,zP=(tipo==='navio'||tipo==='tema')?3:2.3;
 /* o casco segue a superfície como uma mola: afunda, sobe e balança de acordo com o peso */
 const frente=onda(bx3d,-zP),tras=onda(bx3d,zP),esq=onda(bx3d-.9,0),dir=onda(bx3d+.9,0);
 F.vy+=(((frente+tras+esq+dir)/4-F.y)*C.k-F.vy*C.c)*dt;F.y+=F.vy*dt;
 F.va+=(((frente-tras)/(zP*2)*1.4/C.massa-F.arf)*C.k-F.va*C.c)*dt;F.arf+=F.va*dt;
 F.vr+=(((dir-esq)*.45/C.massa-F.rolo)*C.k-F.vr*C.c*.7)*dt;F.rolo+=F.vr*dt;
 /* espuma na proa e nas laterais */
 if((state==='play'||state==='menu'&&mar>.1)){const zp=(tipo==='navio'||tipo==='tema')?-3.4:-2.9;for(const s of[-1,1])if(Math.random()<dt*PESO_PART*((14+flow)*(state==='play'?.25+.75*Math.abs(solo()):1)+Math.abs(F.velx)*.15))jorro(bx3d+s*.25,.08,zp,2,.9+flow*.03,s*(.6+Math.random()*.7),flow*.3)}
 for(let k=0;k<NP*3;k+=3){if(pP[k+1]<=-.5)continue;pV[k+1]-=7.5*dt;pV[k]*=1-dt*.9;pP[k]+=pV[k]*dt;pP[k+1]+=pV[k+1]*dt;pP[k+2]+=(pV[k+2]+flow*.5)*dt;if(pP[k+1]<0&&pV[k+1]<0)pP[k+1]=-9}
 pG.attributes.position.needsUpdate=true;pM.color.setScalar(.9-noite*.45);atualizaFumaca(dt,flow);
 pingo+=dt*chuva*22;while(pingo>1){pingo--;anel((Math.random()-.5)*11,6-Math.random()*26,.18,.5)}
 for(const m of aneis){if(!m.visible)continue;const u=m.userData;u.v-=dt/u.dur;if(u.v<=0){m.visible=false;continue}m.position.z+=flow*dt;m.scale.setScalar(u.tam*(1.15-u.v));m.material.opacity=u.v*.36*(1-noite*.5)}
 /* canoas amarradas também boiam, e o mato se abre com a marola do barco */
 for(const c of casas){const p=c.canoa;p.position.y=.2+onda(c.s*5.4,c.g.position.z)*1.4;p.rotation.z=Math.sin(t*1.8+c.g.position.z)*(.06+mar*.2)}
 vento.uB.value.set(boat.position.x,boat.position.z,state==='play'||state==='atracar'?1:.4)}
/* troncos e jacarés: deriva, choque entre si e voo depois da pancada */
function arremessa(o,lado){const m=CORPO[tipo].massa;o.solto={x:0,y:0,z:0,vx:lado*(1.8+m),vy:o.type==='log'?2.6+m:1.2,vz:-1.5-m,giro:lado*(3+Math.random()*4),n:0};
 const x=(o.x-180)/30,z=Z(o.y);jorro(x,.15,z,70,2.6);anel(x,z,1.8,.9)}
function voa(o,dt){const s=o.solto;if(!s)return;s.vy-=9.8*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;
 if(s.y<0&&s.vy<0){if(s.vy<-1.2){const x=(o.x-180)/30+s.x,z=Z(o.y)+s.z;jorro(x,.08,z,30,-s.vy*.4);anel(x,z,1.3,.8)}
  s.n++;s.vy*=-.3;s.y=0;s.vx*=.5;s.vz*=.5;s.giro*=.45;if(o.type==='croc'&&s.n>0){s.vy=-.7}}
 if(o.type==='croc'&&s.n>0){s.vy=Math.max(s.vy,-.7)+9.8*dt;s.y=Math.max(-1.2,s.y)}
 o.m.rotation.z+=s.giro*dt}
function choques(){for(const q of things){if(!q.barco)continue;for(const o of things){if(o===q||o.barco||o.solto||o.gone)continue;const dx=o.x-q.x;
  if(Math.abs(dx)<q.larg+14&&Math.abs(o.y-q.y)<q.comp+20){if(o.type==='star'){o.gone=1;continue}const s=Math.sign(dx)||(q.x<180?1:-1);o.x=q.x+s*(q.larg+14);o.v=s*30}}}
 for(let i=0;i<things.length;i++){const a=things[i];if(a.type==='star'||a.solto||a.barco)continue;for(let j=i+1;j<things.length;j++){const b=things[j];if(b.type==='star'||b.solto||b.barco)continue;
 const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)<62&&Math.abs(dy)<36){const s=Math.sign(dx)||1,p=(62-Math.abs(dx))/2;a.x-=s*p;b.x+=s*p;const va=a.v;a.v=b.v*.8-s*6;b.v=va*.8+s*6}}}}

/* ilha no meio do rio: um lado é o furo (mais estrelas e perigo), o outro o paraná (calmo) */
const ILHA=14,ilha=new THREE.Group();ilha.visible=false;scene.add(ilha);
{const faixa=(w,h,m,y)=>{const g=new THREE.BoxGeometry(2,h,ILHA*2,6,1,40),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getZ(i)/ILHA;p.setX(i,p.getX(i)*w*Math.pow(Math.max(0,1-u*u),.55))}g.computeVertexNormals();return mesh(g,m,0,y,0,ilha)};
 faixa(.92,.3,mat({color:0x6e5232,roughness:1}),0);faixa(.72,.34,mat({color:0x4b6a2a,roughness:1}),.08);
 const lotes=new Map(),poe=(m,g,x,y,z,rx=0,ry=0,rz=0,e=1)=>(lotes.get(m)||lotes.set(m,[]).get(m)).push(place(g,x,y,z,rx,ry,rz,e));
 for(let i=0;i<150;i++){const z=rnd(12.8,-12.8),x=rnd(.62,-.62)*Math.sqrt(1-(z/ILHA)**2),e=rnd(.85,.35),q=rnd(3.14);for(const r of[q,q+1.57])poe(capimM,card,x,.22+e*.45,z,0,r,0,e)}
 for(let i=0;i<40;i++){const z=rnd(9,-11);poe(aningaM,card,rnd(.45,-.45),rnd(1.2,.6),z,rnd(.1,-.9),rnd(6.29),rnd(.4,-.4),rnd(.7,.4))}
 for(let i=0;i<9;i++){const z=4-i*1.8,x=rnd(.3,-.3),h=rnd(2.7,1.8),g=new THREE.CylinderGeometry(.035,.06,h,6);poe(acaiT,g,x,h/2,z);
  for(let f=0;f<6;f++){const fr=new THREE.PlaneGeometry(.45,1.15,1,5),p=fr.attributes.position;for(let j=0;j<p.count;j++){const u=(p.getY(j)+.575)/1.15;p.setXYZ(j,p.getX(j),u*.6-u*u*.95,-u)}fr.computeVertexNormals();poe(frondMat,fr,x,h,z,0,f*1.05,0,1)}}
 for(const[m,l]of lotes)ilha.add(new THREE.Mesh(mergeGeometries(l),m));
 /* placa na ponta da ilha */
 mesh(new THREE.CylinderGeometry(.05,.05,1.5,6),mat({color:0x6a4a30}),0,.75,12.4,ilha);
 mesh(new THREE.PlaneGeometry(1.5,.62),new THREE.MeshBasicMaterial({map:tex(256,108,(g,w,h)=>{g.fillStyle='#ffd23f';g.fillRect(0,0,w,h);g.fillStyle='#072c20';g.font='78px '+LETRA;g.textAlign='center';g.textBaseline='middle';g.fillText('⬅  ➡',w/2,h/2+4)})}),0,1.65,12.46,ilha);
 ilha.traverse(o=>o.frustumCulled=false)}
const ILHAS_EM=[.08,.43];
let proxIlha=0,perigo=1,bateuIlha=false,ultVirada=0;
function avisa(txt){const a=$('aviso');a.textContent=txt;a.hidden=false;clearTimeout(avisoT);avisoT=setTimeout(()=>a.hidden=true,2800)}
const zeraCaminho=()=>{ilha.visible=false;proxIlha=0;bateuIlha=false;ultVirada=0;uCurva[0]=0;uCurva[1]=0};
/* a ilha cobre o ponto z do rio? */
const naIlha=(z,folga=0)=>ilha.visible&&z<ilha.position.z+ILHA+folga&&z>ilha.position.z-ILHA-folga;
function animaCaminho(dt,flow){
 uCurva[0]+=flow*dt;
 /* reto no menu e na chegada ao porto */
 const alvo=state==='play'?THREE.MathUtils.smoothstep(GOAL-dist,480,900):state==='menu'||state==='atracar'||state==='win'?0:uCurva[1];
 uCurva[1]+=Math.max(-dt*.5,Math.min(dt*.5,alvo-uCurva[1]));
 if(ilha.visible){ilha.position.z+=flow*dt;if(ilha.position.z>30)ilha.visible=false}
 /* longe, não descarta o que a curva traz para dentro da tela */
 for(const lista of[faixas.flatMap(p=>[p.a,p.b]),casas.map(c=>c.g)])for(const g of lista){const corta=g.position.z>-25&&uCurva[1]>0;if(g.userData.corta!==corta){g.userData.corta=corta;g.traverse(o=>{if(o.isMesh)o.frustumCulled=corta})}}
 if(state!=='play')return;
 if(proxIlha<ILHAS_EM.length&&dist>GOAL*ILHAS_EM[proxIlha]&&!ilha.visible){proxIlha++;perigo=Math.random()<.5?-1:1;bateuIlha=false;ilha.position.z=-150;ilha.visible=true;
  avisa(perigo<0?'Ilha à frente! ⬅ Furo: mais estrelas · Paraná: calmo ➡':'Ilha à frente! ⬅ Paraná: calmo · Furo: mais estrelas ➡')}
 /* curva: avisa e empurra o barco para fora */
 const frente=virada(uCurva[0]+38)*uCurva[1],lado=frente>.0042?1:frente<-.0042?-1:0;
 if(lado&&lado!==ultVirada){ultVirada=lado;if(!naIlha(-40,30))avisa(lado>0?'Curva à direita ➡':'⬅ Curva à esquerda')}
 bx-=virada(uCurva[0])*uCurva[1]*3200*dt}
/* limites do leme: margens mais largas perto da ilha, e a própria ilha no meio */
function limites(){const largo=naIlha(0,16)||naIlha(-20,16),min=largo?46:62,max=largo?314:298;
 if(naIlha(-.2,2.2)){const meio={lancha:38,barco:45,navio:50,tema:50}[tipo];
  if(Math.abs(bx-180)<meio){const lado=bx<180?-1:1;
   /* bateu na ponta */
   if(!bateuIlha&&ilha.position.z+ILHA<3&&Math.abs(bx-180)<meio-14&&inv<=0){bateuIlha=true;lives--;batidas++;somBatida();inv=1.5;shake=.4;navigator.vibrate&&navigator.vibrate(150);solavanco(lado,.7);jorro(boat.position.x,.15,-2,60,2.4)}
   return lado<0?[min,180-meio]:[180+meio,max]}
  return bx<180?[min,180-meio]:[180+meio,max]}
 return[min,max]}

/* ---------- nível impossível: o barco pode virar ---------- */
/* equilíbrio no nível impossível: tomba vai de -1 a 1; chegou em 1, o barco vira.
   d = quanto o jogador mexeu o leme neste quadro (positivo = direita) */
function balanco(E,d,dt,forca,sorte=Math.random){
 E.t+=dt;E.prox-=dt;
 if(E.prox<=.9&&!E.onda)E.onda=(Math.abs(E.tomba)>.15&&sorte()<.6)?Math.sign(E.tomba):(sorte()<.5?-1:1);
 if(E.prox<=0){E.v+=E.onda*1.7*forca;E.onda=0;E.prox=2.4+sorte()*1.8;E.bateu=true}
 E.v+=(Math.sin(E.t*1.9)*.45+Math.sin(E.t*3.3+1)*.3)*forca*dt;
 E.v-=E.tomba*.3*dt;E.v*=Math.exp(-1.1*dt);E.tomba+=E.v*dt;
 /* virar para o lado em que o barco tomba endireita; para o outro lado piora um pouco */
 if(d)E.tomba-=d/(d*E.tomba>0?130:340);
 return Math.abs(E.tomba)>=1}
const novoEquil=()=>({tomba:0,v:0,t:0,prox:3,onda:0,bateu:false});
let E=novoEquil(),leme=0,noite=0,mar=0,tombou=false,virouT=0,dAnt=0;
const luzBarco=new THREE.PointLight(0xffd9a0,0,17,1.2);luzBarco.position.set(0,3.6,-2.6);boat.add(luzBarco);
const cristaT=tex(256,64,(g,w,h)=>{g.filter='blur(2px)';g.lineCap='round';for(let i=0;i<150;i++){const x=rnd(w-20,10),q=Math.sin(x/w*Math.PI),y=h/2+rnd(9,-9)+Math.sin(x*.08)*5;g.strokeStyle=`rgba(225,232,238,${q*rnd(.55,.1)})`;g.lineWidth=rnd(4,1);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+9,y-rnd(9,2),x+rnd(24,12),y+rnd(3,-3))}});
const cristas=[];for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(rnd(5,2.4),rnd(1.1,.6)),new THREE.MeshBasicMaterial({map:cristaT,transparent:true,depthWrite:false,opacity:0}));m.rotation.x=-Math.PI/2;m.position.set(rnd(4.6,-4.6),.06,-i*3.2+6);m.visible=false;scene.add(m);cristas.push(m)}
const lanterna=criaLanterna(scene,boat,TEMA);
function animaMar(dt){luzBarco.intensity=noite*22;lanterna.atualiza(dt,t,{tipo,estado:state,dif,noite,chuva,velx:F.velx});
 for(const[i,m]of cristas.entries()){m.visible=mar>.02;if(!m.visible)continue;m.position.z+=dt*(state==='menu'?5:15);if(m.position.z>9){m.position.z-=51;m.position.x=rnd(4.6,-4.6)}
  const s=Math.max(0,Math.sin(t*3+i*1.7));m.position.y=.04+s*.14*mar;m.scale.y=.6+s;m.material.opacity=mar*(.55+s*.45)}}
function medidor(){const e=$('equil');e.hidden=!(dif==='impossivel'&&state==='play');$('som').style.top=$('btPausa').style.top=e.hidden?(state==='menu'?'8px':''):'174px';$('btPausa').hidden=state!=='play'&&state!=='sair';if(e.hidden)return;
 const v=Math.max(-1,Math.min(1,E.tomba)),a=Math.abs(v);$('ponteiro').style.left=(50+v*48)+'%';e.classList.toggle('perigo',a>.6);
 $('onda').textContent=E.onda?'🌊 Onda! Prepare para virar à '+(E.onda>0?'DIREITA ➡':'ESQUERDA ⬅'):a>.3?(v>0?'Tombando: vire à DIREITA ➡':'⬅ Tombando: vire à ESQUERDA'):'Equilíbrio do barco'}

/* ---------- clima: chuva e relâmpagos ---------- */
const hemi=scene.children.find(o=>o.isHemisphereLight);
const NG=1400,gotas=new Float32Array(NG*6),gp=Array.from({length:NG},()=>[rnd(14,-14),rnd(14),rnd(9,-24),rnd(22,15)]);
const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(gotas,3));
const chuvaM=new THREE.LineBasicMaterial({color:0xc7d6e6,transparent:true,opacity:0,fog:false,depthWrite:false});
const chuvaL=new THREE.LineSegments(gg,chuvaM);chuvaL.frustumCulled=false;scene.add(chuvaL);
const raioG=new THREE.BufferGeometry();raioG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(12*3),3));
const raio=new THREE.Line(raioG,new THREE.LineBasicMaterial({color:0xf2f6ff,fog:false}));raio.frustumCulled=false;raio.visible=false;scene.add(raio);
let chuva=0,flash=0,proxRaio=2,relogio=0;
const cor=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k);
function clima(dt){
 let alvo=0,neblina=0;
 if(state==='play'){relogio+=dt;
  if(dif==='medio')alvo=(relogio%22)>8?1:0; /* 8 s de tempo aberto, 14 s de temporal */
  if(dif==='dificil'||dif==='impossivel'){alvo=1;neblina=1}}
 else if(state==='menu'){alvo=dif==='facil'?0:dif==='medio'?.5:1;neblina=dif==='impossivel'?1:0}
 else if(state==='virando'){alvo=1;neblina=1}
 else if(state==='sair'){alvo=dif==='facil'?0:dif==='medio'?.5:1;neblina=dif==='dificil'||dif==='impossivel'?1:0}
 else if(state==='lose'){alvo=chuva;neblina=dif==='dificil'||dif==='impossivel'?1:0}
 chuva+=Math.max(-dt*.6,Math.min(dt*.6,alvo-chuva));
 const f=scene.fog;
 /* noite e rio bravo: só no impossível; no porto o tempo acalma para ver a chegada */
 const f_=emFesta(),no=f_?.95:dif==='impossivel'&&state!=='atracar'&&state!=='win'?1:0,passo_=dt*(f_?.35:.7);noite+=Math.max(-passo_,Math.min(passo_,no-noite));mar+=Math.max(-dt*.7,Math.min(dt*.7,(dif==='impossivel'&&state!=='atracar'&&state!=='win'?1:0)-mar));
 const longe=state==='menu'?0:recuoNevoa(),pertoQ=[45,54,66][nivelGrafico],longeQ=(turbo?106:[132,170,212][nivelGrafico]) /* leve enxerga 110 m; o turbo fecha em 106 */,nn=(neblina?11:pertoQ-chuva*(pertoQ-25))+longe,fim=(neblina?36:longeQ-chuva*(longeQ*.5))+longe,k=Math.min(1,dt*1.5);
 f.near+=(nn-f.near)*k;f.far+=(fim-f.far)*k;
 proxRaio-=dt;
 if(chuva>.6&&proxRaio<=0){proxRaio=dif==='impossivel'?rnd(3.8,1.8):rnd(6,3);flash=1;if(state==='play')somTrovao();
  const p=raioG.attributes.position;let x=rnd(30,-30);for(let i=0;i<12;i++){p.setXYZ(i,x,34-i*2.9,-75);x+=rnd(3,-3)}p.needsUpdate=true}
 flash=Math.max(0,flash-dt*3);raio.visible=flash>.55;
 f.color.copy(cor(T.nevoa,neblina?0x59656c:0x4a555f,chuva)).lerp(new THREE.Color(0xdde6ff),flash*.45);
 sky.material.uniforms.noite.value=noite;sky.material.uniforms.chuva.value=chuva;sky.material.uniforms.flash.value=flash;sky.material.uniforms.nevoa.value=neblina?1:0;
 hemi.intensity=T.hemi[2]*[1,1.07,1.18][nivelGrafico]*(1-chuva*.32)*(1-noite*.6)+flash*3;sun.intensity=T.luz[1]*[1,1.06,1.15][nivelGrafico]*(1-chuva*.7);
 if('environmentIntensity' in scene)scene.environmentIntensity=envBase*(1-noite*.82)*(1-chuva*.25)+(envBase>0?flash*.1:0);
 f.color.lerp(new THREE.Color(0x0b121c),noite*(1-flash*.6));
 water.material.uniforms.distortionScale.value=1.6+chuva*2.2+mar*4;
 water.material.uniforms.sunColor.value.copy(cor(T.sol,0x39434d,chuva)).multiplyScalar(1-noite*.6);
 chuvaM.opacity=chuva*.55;chuvaL.visible=chuva>.02;
 if(chuvaL.visible){gp.forEach((g,i)=>{g[1]-=g[3]*dt;if(g[1]<0)g[1]+=14;gotas.set([g[0],g[1],g[2],g[0]+.09,g[1]+.55,g[2]],i*6)});gg.attributes.position.needsUpdate=true}
}

/* ---------- sons (gerados na hora, sem arquivos) ---------- */
let AC=null,mestre,chuvaG,motorS,fundoS,ruido,analise,mudo=false,somQuebrado=false;
try{mudo=localStorage.getItem('parintins-mudo')==='1'}catch(e){}
/* ---------- banco de sons: modelados em sons.js, preparados na tela de carregamento ---------- */
const crus=new Map(),banco=new Map();
const cru=(nome,arg)=>{const k=nome+(arg||'');let d=crus.get(k);if(!d)crus.set(k,d=SONS[nome](arg));return d};
function amostra(nome,arg){const k=nome+(arg||'');let b=banco.get(k);if(!b){const d=cru(nome,arg);b=AC.createBuffer(1,d.length,SR);b.getChannelData(0).set(d);banco.set(k,b)}return b}
function toca(nome,v=1,{at=0,rate=1,arg,saida=mestre}={}){if(!AC)return;const n=AC.createBufferSource(),g=AC.createGain();n.buffer=amostra(nome,arg);n.playbackRate.value=rate;g.gain.value=v;n.connect(g).connect(saida);n.start(AC.currentTime+Math.max(0,at))}
const vario=(k=.08)=>1+(Math.random()-.5)*k*2;
const SONS_DO_TEMA=()=>[['clique'],['motor','barco'],['rio'],['chuva'],[{original:'floresta',zumbi:'terror',halloween:'fundo_halloween',macacos:'fundo_macacos',natal:'natal_fundo'}[TEMA]],['arara'],['botoS'],['capivara'],['ariranhaS'],[tematico?'p_'+TEMA:'estrela'],[tematico?'b_'+TEMA:'batida'],['apito','barco'],['apito','lancha'],['apito','navio'],['motor','lancha'],['motor','navio'],['mergulho'],['garcas'],['raspa'],['trovao'],...(TEMA==='natal'?[['fogo'],['torcida'],['porto'],['natal_chegada'],['guizos'],['hoho']]:TEMA==='zumbi'?[['cerco'],['sinalizador'],['rangido'],['porto']]:TEMA==='macacos'?[['captura'],['macaco'],['porto']]:[['fogo'],['torcida'],['porto']]),['derrota',TEMA],...AMBIENTE[TEMA].map(n=>[n]),['voadeira'],['boto_sopro']];
/* ---------- a mata viva (v1.0) ----------
   O laço da paisagem é o chão sonoro. Por cima dele caem eventos soltos, cada um
   a uma distância e de um lado: quanto mais longe, mais grave e mais baixo, porque
   a folhagem come primeiro o agudo. É o que faz a mata parecer maior que a tela. */
let proxBicho=4,ultimoBicho='',proxLancha=40,bichoAte=0;
function tocaLonge(nome,d,pan,ganho=1){
 if(!AC||mudo||somQuebrado)return;
 let b;try{b=amostra(nome)}catch(e){return}
 const n=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();
 n.buffer=b;n.playbackRate.value=1+(Math.random()-.5)*.08;
 f.type='lowpass';f.frequency.value=Math.max(650,7000*(1-d*.88));f.Q.value=.5;
 let saida=f;n.connect(f);
 if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;f.connect(p);saida=p}
 saida.connect(g).connect(mestre);
 const dur=b.duration/Math.max(.4,n.playbackRate.value);
 g.gain.value=.0001;n.start(AC.currentTime);
 g.gain.setTargetAtTime(ganho*(1-d*.7),AC.currentTime,.05);
 g.gain.setTargetAtTime(.0001,AC.currentTime+Math.max(.2,dur*.8),.28);
}
/* cada hora do dia tem seus bichos; com chuva, quase todos se calam */
const BICHOS_DIA=['araponga','uirapuru','bemtevi','passaros','guariba','tucuxi','cigarras','arara','tuiuiu','cricrio'];
const BICHOS_NOITE=['grilos','coruja','sapos','inseto_noite','jacare','boto_sopro','sapos','grilos'];
function eventosMata(dt){
 if(!AC||mudo||somQuebrado)return;
 const noiteA=noite>.5,chuvaA=chuva>.4;
 proxBicho-=dt;
 if(proxBicho<=0){
  /* A mata de verdade não é um carrossel de bichos: entre um canto e outro há
     silêncio. Quase quatro vezes em dez o sorteio não toca nada, e enquanto um
     bicho está cantando nenhum outro entra. */
  if(t<bichoAte||Math.random()<.38){
   proxBicho=6+Math.random()*12;
  }else{
   const lista=chuvaA?['madeira_estala','sapos']
    :noiteA?BICHOS_NOITE:BICHOS_DIA;
   const bons=lista.filter(n=>n!==ultimoBicho&&n in SONS);
   const nome=bons.length?bons[Math.floor(Math.random()*bons.length)]:lista[0];
   if(nome in SONS){ultimoBicho=nome;
    const d=Math.pow(Math.random(),.7);            /* mais perto do que longe */
    tocaLonge(nome,d,(Math.random()*2-1)*.72,.34+Math.random()*.3);
    abreEspaco();bichoAte=t+2.6}
   proxBicho=(chuvaA?4.6+Math.random()*6:2.6+Math.random()*5.4)*(noiteA?1.9:1);
  }
 }
 /* de vez em quando uma voadeira passa do outro lado do rio */
 proxLancha-=dt;
 if(proxLancha<=0){
  proxLancha=95+Math.random()*110;
  if(AC.createStereoPanner&&'voadeira' in SONS){
   let b;try{b=amostra('voadeira')}catch(e){b=null}
   if(b){
    const n=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter(),p=AC.createStereoPanner();
    n.buffer=b;n.loop=true;n.playbackRate.value=.72;
    f.type='lowpass';f.frequency.value=2600;
    n.connect(f).connect(p).connect(g).connect(mestre);
    const t0=AC.currentTime,lado=Math.random()<.5?-1:1;
    p.pan.setValueAtTime(-.85*lado,t0);p.pan.linearRampToValueAtTime(.85*lado,t0+7);
    g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(.1,t0+2.4);
    g.gain.linearRampToValueAtTime(.0001,t0+7.2);
    n.start(t0);n.stop(t0+7.4)}}
 }
}
/* a mata agora tem relógio próprio: eventosMata() roda no laço */
/* evento do rio: de vez em quando uma voadeira passa longe (só na viagem) */
let proxVoadeira=22+Math.random()*26;
function eventosRio(dt){if(!AC||mudo)return;proxVoadeira-=dt;if(proxVoadeira>0)return;
 proxVoadeira=34+Math.random()*46;if(state==='play'||state==='atracar')toca('voadeira',.3,{rate:vario(.05)})}

/* ---------- a paisagem da mata (v1.0) ----------
   Não existe mais música de menu nem banda de toada: o que se ouve é a
   floresta da hora do dia (manhã, tarde ou noite), do menu até o último porto.
   As três versões são geradas uma vez, quando o jogo já abriu. */
const crusExtra=new Map(),bancoExtra=new Map();
function preparaExtra(nome,fn){if(crusExtra.has(nome))return crusExtra.get(nome);const d=fn();crusExtra.set(nome,d);return d}
function bufferExtra(nome){let b=bancoExtra.get(nome);if(b)return b;const d=crusExtra.get(nome);if(!d||!AC)return null;
 b=AC.createBuffer(1,d.length,SR);b.getChannelData(0).set(d);bancoExtra.set(nome,b);return b}
let paisS=null,paisHora='';
/* A mata não toca num volume só: à noite ela é mais baixa, e sempre que um bicho
   canta por perto ela abre espaço — é assim que o silêncio aparece. */
const volumeMata=()=>noite>.55?.2:noite>.22?.26:.3;
function abreEspaco(){if(!paisS||!AC)return;const alvo=volumeMata();
 paisS.g.gain.setTargetAtTime(alvo*.55,AC.currentTime,.12);
 clearTimeout(abreEspaco.t);
 abreEspaco.t=setTimeout(()=>{if(paisS)paisS.g.gain.setTargetAtTime(volumeMata(),AC.currentTime,.9)},1500)}
/* o menu não tem trilha própria: já é a mesma mata que o rio vai ter,
   então a passagem do menu para a viagem não corta o som em nenhum ponto */
function tocaMenu(){if(!AC||mudo)return;tocaPaisagem()}
function paraMenu(){/* a paisagem segue tocando: nada a parar aqui */}
/* a chegada é da gente do porto: vozes, palmas e assobios, mais a paisagem.
   Nada de instrumento: o som é o do lugar, não o de uma banda. */
function tocaFesta(){if(!AC||mudo)return;tocaPaisagem();toca('porto',.62,{rate:vario(.04)})}
function horaDaMata(){if(noite>.55)return 'noite';if(noite>.22)return 'tarde';return 'manha'}
function tocaPaisagem(){if(!AC||mudo)return;const hora=horaDaMata();if(paisS&&paisHora===hora)return;
 const b=bufferExtra('paisagem'+hora.charAt(0).toUpperCase()+hora.slice(1));if(!b)return;
 const velho=paisS;paisS=null;paisHora=hora;
 const n=AC.createBufferSource(),g=AC.createGain();n.buffer=b;n.loop=true;g.gain.value=.0001;n.connect(g).connect(mestre);n.start(0,Math.random()*b.duration*.5);
 g.gain.setTargetAtTime(volumeMata(),AC.currentTime,1.3);paisS={n,g,hora};
 if(velho){try{velho.g.gain.setTargetAtTime(.0001,AC.currentTime,.8);const a=velho;setTimeout(()=>{try{a.n.stop();a.n.disconnect();a.g.disconnect()}catch(e){}},1500)}catch(e){}}}
function paraPaisagem(){if(!paisS)return;const s=paisS;paisS=null;paisHora='';try{s.g.gain.setTargetAtTime(.0001,AC.currentTime,.5);
 setTimeout(()=>{try{s.n.stop();s.n.disconnect();s.g.disconnect()}catch(e){}},1300)}catch(e){}}
/* o resto do áudio é temperado depois de o jogo abrir, sem travar a abertura */
let preenchendo=false;
function preencheResto(){if(preenchendo)return;preenchendo=true;if(state==='menu')tocaMenu();
 const fila=[['paisagemTarde',()=>PAISAGEM.tarde()],['paisagemNoite',()=>PAISAGEM.noite()],
  /* o som da festa do porto é caro de gerar: sai do caminho da vitória */
  ['portoPronto',()=>{try{cru('porto')}catch(e){}return null}]];
 let i=0;const proximo=()=>{if(i>=fila.length){preenchendo=false;return}const[nome,fn]=fila[i++];
  try{preparaExtra(nome,fn)}catch(e){}tocaPaisagem();if(state==='menu')tocaMenu();setTimeout(proximo,280)};setTimeout(proximo,400)}
function lacoSom(nome,ganho,arg){const n=AC.createBufferSource(),g=AC.createGain();n.buffer=amostra(nome,arg);n.loop=true;g.gain.value=ganho;n.connect(g).connect(mestre);n.start(0,Math.random()*n.buffer.duration);return{n,g,arg}}
function ligaSom(){
 if(AC){if(AC.state==='suspended'&&!pausado)AC.resume();return}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 try{AC=new C()}catch(e){AC=null;somQuebrado=true;return} /* sem áudio o jogo continua */
 try{
 mestre=AC.createGain();mestre.gain.value=mudo?0:.85;analise=AC.createAnalyser();
 const comp=AC.createDynamicsCompressor();mestre.connect(comp);comp.connect(analise);analise.connect(AC.destination);
 ruido=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 lacoSom('rio',.18);chuvaG=lacoSom('chuva',0).g;motorS=lacoSom('motor',0,'barco');
 {const fn={original:'floresta',zumbi:'terror',halloween:'fundo_halloween',macacos:'fundo_macacos',natal:'natal_fundo'}[TEMA],fg={original:.1,zumbi:.13,halloween:.12,macacos:.15,natal:.13}[TEMA];if(fn)fundoS=lacoSom(fn,fg)}
 if(state==='menu')tocaMenu()
 }catch(e){somQuebrado=true;try{if(mestre)mestre.disconnect()}catch(_){}AC=null}
}
/* nota: frequência, duração, volume, atraso, forma, frequência final */
function nota(f,dur,v,at=0,tipo='sine',fim=f,saida=mestre){if(!AC)return;const t0=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=tipo;
 o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(fim,t0+dur);
 g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
 o.connect(g).connect(saida);o.start(t0);o.stop(t0+dur+.05)}
function estouro(freq,dur,v,at=0,saida=mestre){if(!AC)return;const t0=AC.currentTime+at,n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=ruido;n.loop=true;f.type='lowpass';
 f.frequency.setValueAtTime(freq,t0);f.frequency.exponentialRampToValueAtTime(freq/5,t0+dur);
 g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+.03);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
 n.connect(f).connect(g).connect(saida);n.start(t0,Math.random());n.stop(t0+dur+.05)}
const somEstrela=()=>toca(tematico?'p_'+TEMA:'estrela',.75,{rate:vario(.04)});
const somBatida=()=>toca(tematico?'b_'+TEMA:'batida',1,{rate:vario()});
const somTrovao=()=>toca('trovao',.95,{at:.2+Math.random()*.8,rate:vario(.15)});
const somApito=(n=1)=>{const d={lancha:.8,barco:1.4,navio:2,tema:2}[tipo],r={zumbi:.84,halloween:.93}[TEMA]||1;for(let i=0;i<n;i++)toca('apito',.6,{arg:tipo==='tema'?'navio':tipo,at:i*d,rate:r})};
const somDerrota=()=>toca('derrota',.85,{arg:TEMA,at:.3});
const somSinal=()=>toca('sinalizador',.5,{rate:vario(.1)});
const somFogo=()=>toca('fogo',.55,{rate:vario(.18),at:Math.random()*.15});
/* instrumento de sopro da toada: duas cornetas desafinadas passando por um filtro */
function metal(f,dur,v,at,saida){if(!AC)return;const t0=AC.currentTime+at,fl=AC.createBiquadFilter(),g=AC.createGain();fl.type='lowpass';fl.frequency.setValueAtTime(f*2,t0);fl.frequency.linearRampToValueAtTime(f*5,t0+.04);fl.frequency.linearRampToValueAtTime(f*3,t0+dur);
 g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+.025);g.gain.setValueAtTime(v*.8,t0+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t0+dur+.04);fl.connect(g).connect(saida);
 for(const k of[.996,1.004]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f*k;o.connect(fl);o.start(t0);o.stop(t0+dur+.1)}}
/* A toada sintética (banda de surdo, caixa e xeque) saiu do jogo: ela brigava com
   a paisagem natural. No lugar dela, a viagem inteira é a própria floresta. */
let toadaG=null,toadaT=0;
function paraToada(){clearTimeout(toadaT);if(toadaG){const g=toadaG;g.gain.setTargetAtTime(0,AC.currentTime,.05);setTimeout(()=>g.disconnect(),400);toadaG=null}}
function tocaToada(){if(!AC)return;tocaPaisagem()}
/* chegada dramática: usa o mesmo canal da toada, para parar junto com ela */
function tocaDrama(){if(!AC)return;paraToada();toadaG=AC.createGain();toadaG.connect(mestre);toca({zumbi:'cerco',macacos:'captura',natal:'natal_chegada'}[TEMA],.9,{saida:toadaG});if(TEMA==='natal')toca('torcida',.35,{saida:toadaG})}
function ajustaSom(){if(!AC)return;const t0=AC.currentTime,liga=(state==='play'||state==='atracar'||state==='sair');
 const v={lancha:.3,barco:.45,navio:.55,tema:.55}[tipo],argM=tipo==='tema'?'navio':tipo;
 if(motorS.arg!==argM){motorS.n.stop();motorS=lacoSom('motor',0,argM);motorS.arg=argM}
 const acel=state==='play'?(1+dist/GOAL*.3)*(.65+.35*Math.abs(vel)):.8;
 /* em marcha lenta o motor de verdade quase desaparece: só o casco range */
 const marcha=.4+.6*Math.min(1,Math.abs(vel));
 motorS.n.playbackRate.setTargetAtTime(acel,t0,.3);motorS.g.gain.setTargetAtTime(liga?v*marcha:state==='menu'?v*.18:0,t0,.4);
 chuvaG.gain.setTargetAtTime(chuva>.2?(chuva-.2)*.5:0,t0,.2);
 if(state==='play'||state==='atracar')tocaPaisagem()}
function botaoSom(){$('som').textContent=mudo?'🔇':'🔊';$('som').setAttribute('aria-label',mudo?'Ligar som':'Desligar som');const sm=$('somMenu');if(sm){sm.textContent=mudo?'🔇 Som desligado':'🔊 Som ligado';sm.classList.toggle('on',!mudo)}}
function alternaSom(){mudo=!mudo;try{localStorage.setItem('parintins-mudo',mudo?'1':'0')}catch(e){}ligaSom();if(mestre)mestre.gain.value=mudo?0:.85;botaoSom()}$('som').onclick=alternaSom;{const sm=$('somMenu');if(sm)sm.onclick=alternaSom}botaoSom();
addEventListener('pointerdown',()=>{ligaSom();if(state==='menu')tocaMenu()});addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&b.id!=='corda'&&!b.classList.contains('boia'))toca('clique',.55,{rate:vario(.05)})});addEventListener('keydown',ligaSom);
window.somPausa=p=>{if(p&&state==='play')pausa(true);if(AC)p||pausado?AC.suspend():AC.resume()};
document.addEventListener('visibilitychange',()=>{try{window.somPausa(document.hidden)}catch(e){}});
function nivel(){if(!AC)return -1;const a=new Float32Array(analise.fftSize);analise.getFloatTimeDomainData(a);return Math.sqrt(a.reduce((q,x)=>q+x*x,0)/a.length)}

/* ---------- jogo ---------- */
let GOAL=2000,fase=0;
const APROXIMA=.95; /* só aqui o prático assume o leme; antes disso os últimos obstáculos ainda estão passando */
let visitados=[];try{visitados=JSON.parse(localStorage.getItem('parintins-visitados'))||[]}catch(e){}
if(!Array.isArray(visitados))visitados=[];visitados=visitados.filter(i=>Number.isInteger(i)&&i>=0&&i<6);
let tipo='barco',dif='facil',chegou=0,state='menu',team='G',bx=180,things=[],dist=0,pts=0,lives=3,inv=0,spawn=0,t=0,keys={},drag=null,best=0,endedAt=0,shake=0;
let sensibilidade='normal';try{const s0=localStorage.getItem('parintins-sensibilidade');if(['suave','normal','rapida'].includes(s0))sensibilidade=s0}catch(e){}
const sensFator=()=>sensibilidade==='suave'?.75:sensibilidade==='rapida'?1.35:1;
let botoesVirar=true;try{botoesVirar=localStorage.getItem('parintins-botoes-virar')!=='0'}catch(e){}
let virarVirtual=0;
const chave=()=>(dif==='facil'?'parintins':'parintins-'+dif)+(fase?'-f'+fase:'');
const leRecorde=()=>{try{best=+localStorage.getItem(chave())||0}catch(e){best=0}};leRecorde();
/* pontos acumulados liberam as fases; a dificuldade multiplica */
const META=[0,500,1500,3000,5000,7500],MULT={facil:1,medio:1.5,dificil:2.5,impossivel:2.5},NOME={facil:'Fácil',medio:'Médio',dificil:'Difícil',impossivel:'Impossível'};
const BONUS=800,impLivre=i=>PREMIUM||prog.marcas.temporal.includes(i);
const CONQ=[
 {id:'cacador',ic:'⭐',nome:'Caçador de estrelas',como:'Pegue 20 estrelas numa viagem da fase'},
 {id:'casco',ic:'🛡️',nome:'Casco inteiro',como:'Chegue ao porto da fase sem bater'},
 {id:'temporal',ic:'⛈️',nome:'Mestre do temporal',como:'Conclua a fase no difícil'},
 {id:'coracao',ic:'🐂',nome:'Coração dividido',como:'Vença a fase com os dois bois'},
 {id:'volta',ic:'🗺️',nome:'Volta pelo Baixo Amazonas',como:'Visite o porto de cada fase'}];
let prog={total:0,estrelas:[0,0,0,0,0,0],marcas:{},boisFase:{}},colhidas=0,batidas=0,novas=[];
try{Object.assign(prog,JSON.parse(localStorage.getItem('parintins-progresso'))||{})}catch(e){}
{const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);prog.total=+prog.total||0;prog.coletadas=+prog.coletadas||0;if(!Array.isArray(prog.estrelas))prog.estrelas=[];prog.estrelas=[0,1,2,3,4,5].map(i=>Math.max(0,Math.min(3,Math.floor(+prog.estrelas[i]||0))));
 if(!obj(prog.marcas))prog.marcas={};if(!obj(prog.boisFase))prog.boisFase={};for(const k in prog.marcas)if(!Array.isArray(prog.marcas[k]))prog.marcas[k]=[];for(const k in prog.boisFase)if(!Array.isArray(prog.boisFase[k]))prog.boisFase[k]=[];
 if(prog.imp&&!Array.isArray(prog.imp))prog.imp=[];if(!(prog.ultimo>=0&&prog.ultimo<6&&Number.isInteger(prog.ultimo)))delete prog.ultimo}
const salva=()=>{try{localStorage.setItem('parintins-progresso',JSON.stringify(prog))}catch(e){}};
const num=n=>Math.round(n).toLocaleString('pt-BR');
const estrelas=n=>'★'.repeat(n)+'☆'.repeat(3-n);
let avisoT=0;
/* cada conquista tem 6 estrelas, uma para cada fase */
prog.marcas=prog.marcas||{};prog.boisFase=prog.boisFase||{};
for(const c of CONQ)prog.marcas[c.id]=prog.marcas[c.id]||[];
/* aproveita o que já dá para saber do progresso antigo */
for(let i=0;i<6;i++){if(visitados.includes(i)&&!prog.marcas.volta.includes(i))prog.marcas.volta.push(i);if(prog.estrelas[i]===3&&!prog.marcas.casco.includes(i))prog.marcas.casco.push(i)}
if(!prog.fasesTema||typeof prog.fasesTema!=='object'||Array.isArray(prog.fasesTema))prog.fasesTema={};
if(!Array.isArray(prog.temasZerados))prog.temasZerados=[];
for(const t of['zumbi','halloween','macacos','natal']){if(!Array.isArray(prog.fasesTema[t]))prog.fasesTema[t]=[];
 try{if(localStorage.getItem('parintins-final-'+t)==='1'&&visitados.length>=6&&!prog.temasZerados.includes(t))prog.temasZerados.push(t)}catch(e){}}
salva();
const totalMarcas=()=>CONQ.reduce((n,c)=>n+prog.marcas[c.id].length,0);
/* barco e navio são livres; a lancha é a última conquista: 300 estrelas pegas em viagens concluídas */
const ALVO=300,pegas=()=>prog.coletadas||0,lanchaLivre=()=>PREMIUM||pegas()>=ALVO;
const EMBARC_TEMA={zumbi:{nome:'O Sobrevivente',curto:'Sobrevivente'},halloween:{nome:'Navio Fantasma Verde',curto:'Fantasma'},macacos:{nome:'Destroço dos Macacos',curto:'Destroço'},natal:{nome:'Barco-Presente do Natal',curto:'Presente'}};
const fasesTema=(t=TEMA)=>(prog.fasesTema&&prog.fasesTema[t])||[];
const temaZerado=(t=TEMA)=>PREMIUM||t==='original'||(prog.temasZerados||[]).includes(t)||fasesTema(t).length>=6;
const temaLivre=t=>temaZerado(t);
const nomeTema=()=>EMBARC_TEMA[TEMA]?EMBARC_TEMA[TEMA].nome:'Embarcação do tema';
if(tematico){const troca=x=>x.replace(/estrelas/g,T.coisas);for(const c of CONQ)c.como=troca(c.como);CONQ[0].ic=T.premio;CONQ[0].nome=CONQ[0].nome.replace('estrelas',T.coisas)}
function ganha(id){const m=prog.marcas[id];if(m.includes(fase))return;m.push(fase);salva();const c=CONQ.find(c=>c.id===id),txt=c.ic+' '+c.nome+' ★ '+m.length+'/6'+(m.length===6?' · Completa!':'');novas.push(txt);
 const a=$('aviso');a.textContent=txt;a.hidden=false;clearTimeout(avisoT);avisoT=setTimeout(()=>a.hidden=true,3000);somEstrela()}
function listaConquistas(){$('conqs').innerHTML=CONQ.map(c=>{const m=prog.marcas[c.id];return '<div class="c'+(m.length?' ok':'')+(m.length===6?' cheia':'')+'"><span>'+(m.length?c.ic:'🔒')+'</span><div><b>'+c.nome+'</b><small>'+c.como+'</small><div class="seis">'+FASES.map((f,i)=>'<i class="'+(m.includes(i)?'on':'')+'" title="'+f.nome+'">'+(m.includes(i)?'★':'☆')+'<u>'+(i+1)+'</u></i>').join('')+'</div></div></div>'}).join('')+
 '<div class="c'+(lanchaLivre()?' ok cheia':'')+'"><span>'+(lanchaLivre()?'🚤':'🔒')+'</span><div><b>Última conquista: Lancha a Jato</b><small>'+(lanchaLivre()?'Lancha liberada!':'Pegue '+ALVO+' '+T.coisas+' no rio, somando as viagens concluídas ('+Math.min(pegas(),ALVO)+'/'+ALVO+')')+'</small></div></div>'}
const aberta=i=>PREMIUM||i===0||visitados.includes(i)||(visitados.includes(i-1)&&prog.total>=META[i]);
function passo(n){$('passo5').hidden=n!==5;$('passo4').hidden=n!==4;if(n===4)listaTemas();if(n===1)botaoTemas();$('passo0').hidden=n!==0;$('passo1').hidden=n!==1;$('passo2').hidden=n!==2;$('passo3').hidden=n!==3;if(n===3)listaConquistas();if(n===0){$('inDono').value=jogador.dono;$('inBarco').value=jogador.barco;previa()}
 $('placa').hidden=n===0;$('menu').classList.toggle('cadastro',n===0);document.querySelector('#menu .card').scrollTop=0;if(n===1)abreMapa();const pv=$('passo'+n);if(pv){pv.classList.remove('entra');void pv.offsetWidth;pv.classList.add('entra')}}
/* ---------- mapa do rio: toque num porto e o barquinho navega até ele ---------- */
const DESC=['Catedral do Carmo e Bumbódromo','Porto flutuante e Mocambódromo','Matriz e Praça do Cristo','Matriz redonda e o guaraná','Praia da Liberdade e tucunaré','Orla e a festa do mel'];
/* posições no mapa por lon/lat reais (aprox.): Parintins, Mocambo, Barreirinha, Maués, Nhamundá, Boa Vista do Ramos */
const GEO=[{x:281,y:116,lx:-29,ly:26},{x:142,y:69,lx:0,ly:-21},{x:198,y:150,lx:0,ly:28},{x:39,y:268,lx:33,ly:4},{x:286,y:27,lx:-34,ly:25},{x:71,y:185,lx:33,ly:23}];
let vendo=0,noMapa=0,quadroMapa=0;
const rioM=$('rotaJogo'),RIO_LEN=rioM.getTotalLength(),ponto=u=>rioM.getPointAtLength(Math.max(0,Math.min(1,u))*RIO_LEN);
const ONDE=GEO.map((g,i)=>{let d=0;for(let k=1;k<=i;k++)d+=Math.hypot(GEO[k].x-GEO[k-1].x,GEO[k].y-GEO[k-1].y);return d/RIO_LEN});
document.querySelectorAll('[data-fase]').forEach((el,i)=>{const g=GEO[i];el.setAttribute('transform',`translate(${g.x} ${g.y})`);
 el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label',FASES[i].nome);
 el.innerHTML=`<circle class="halo" r="19"/><circle class="toque" r="30"/><circle class="bola" r="14"/><text class="n" y="5">${i+1}</text><text class="nm" x="${g.lx}" y="${g.ly}">${FASES[i].nome}</text>`});
function barquinho(u){noMapa=u;const p=ponto(u),q=ponto(Math.min(1,u+.01)),o=ponto(Math.max(0,u-.01));
 $('barquinho').setAttribute('transform',`translate(${p.x.toFixed(1)} ${(p.y-17).toFixed(1)}) scale(${q.x<o.x?-1:1} 1)`)}
function navegaMapa(i){cancelAnimationFrame(quadroMapa);const de=noMapa,ate=ONDE[i],dur=250+Math.abs(ate-de)*1600;let t0;
 const passoM=agora=>{t0??=agora;const k=Math.min(1,(agora-t0)/dur),m=k*k*(3-2*k),u=de+(ate-de)*m;barquinho(u);if(ate<de&&k<1)$('barquinho').setAttribute('transform',$('barquinho').getAttribute('transform').replace(/scale\([-\d]+ /,m=>m==='scale(-1 '?'scale(1 ':'scale(-1 '));if(k<1)quadroMapa=requestAnimationFrame(passoM);else barquinho(ate)};
 quadroMapa=requestAnimationFrame(passoM)}
function abreMapa(){barquinho(ONDE[origem()]);navegaMapa(fase)}
const proximoPorto=()=>FASES.findIndex((f,i)=>aberta(i)&&!visitados.includes(i));
function mostraMapa(){
 const prox=proximoPorto(),ultima=visitados.reduce((m,i)=>Math.max(m,ONDE[i]),0),tf=$('trilhoFeito');
 if(tf)tf.style.strokeDasharray=(RIO_LEN*ultima).toFixed(1)+' '+RIO_LEN.toFixed(1);
 document.querySelectorAll('[data-fase]').forEach((el,i)=>{const ok=aberta(i);el.classList.toggle('trancado',!ok);el.classList.toggle('feito',visitados.includes(i));el.classList.toggle('on',i===vendo);el.classList.toggle('prox',i===prox&&i!==vendo);el.querySelector('.n').textContent=ok?i+1:'🔒';el.setAttribute('aria-label',FASES[i].nome+(ok?'':' (bloqueado)')+(i===vendo?' selecionado':''))});
 $('temaNome').textContent=T.ic+' '+T.nome;
 $('mapaAntes').disabled=vendo===0;$('mapaDepois').disabled=vendo===FASES.length-1;
 const i=vendo,ok=aberta(i);$('portoNome').textContent=FASES[i].nome;
 $('portoInfo').innerHTML=ok?DESC[i]+'<br><span class="es">'+estrelas(prog.estrelas[i])+((prog.imp||[]).includes(i)?' ☠':'')+'</span>':!visitados.includes(i-1)?'🔒 Conclua '+FASES[i-1].nome+' e junte '+num(META[i])+' pontos':'🔒 Faltam '+num(META[i]-prog.total)+' pontos';
 $('embarcar').disabled=!ok}
/* tocar num porto (ou usar anterior/próximo) move o barquinho e atualiza o bilhete */
function verPorto(i){vendo=Math.max(0,Math.min(FASES.length-1,i));mostraMapa();navegaMapa(vendo)}
function tocaPorto(i){if(aberta(i)){fase=i;escolhe()}else{vendo=i;mostraMapa()}navegaMapa(i)}
/* ---------- guia Temas: libera depois que o jogador concluir as seis fases ---------- */
const feitas=()=>FASES.filter((f,i)=>visitados.includes(i)).length,temasLivres=()=>PREMIUM||feitas()===FASES.length;
function botaoTemas(){const b=$('verTemas'),ok=temasLivres();b.classList.toggle('trancado',!ok);b.innerHTML=ok?'🎭 Temas':'🔒 Temas <small>'+feitas()+'/6 fases</small>'}
function listaTemas(){$('temas').innerHTML=Object.entries(TEMAS).map(([k,v])=>'<button class="tema t-'+k+(k===TEMA?' on':'')+'" data-tema="'+k+'"><span>'+v.ic+'</span><div><b>'+v.nome+'</b><small>'+v.desc+(k==='original'?'':'<br>🚢 '+EMBARC_TEMA[k].nome+': '+(temaZerado(k)?'liberada ✔':fasesTema(k).length+'/6 fases'))+'</small></div><em>'+(k===TEMA?'✔ Em uso':'Usar ▶')+'</em></button>').join('');
 for(const el of $('temas').children)el.onclick=()=>{const k=el.dataset.tema;if(k===TEMA){passo(1);return}el.querySelector('em').textContent='Mudando…';trocaTema(k)}}
$('verTemas').onclick=()=>{if(temasLivres()){passo(4);return}const falta=FASES.filter((f,i)=>!visitados.includes(i)).map(f=>f.nome);
 $('avisoTema').textContent='🔒 Temas: conclua todas as fases. Falta chegar a: '+falta.join(', ')+'.';$('avisoTema').hidden=false;navigator.vibrate&&navigator.vibrate(40)};
$('voltar3').onclick=()=>passo(1);
document.body.classList.add('tema-'+TEMA);
if(APOCALIPSE){const z=TEMA==='zumbi';document.querySelector('#fim .faixa').textContent=z?'☣ REFÚGIO ALCANÇADO ☣':'⚔ POSTO ATRAVESSADO ⚔';
 $('corda').textContent=z?'🤫 Fazer silêncio':'🤫 Ficar em silêncio';$('espiar').textContent='👀 Vigiar o porto'}
if(TEMA==='natal'){document.querySelector('#fim .faixa').textContent='🎁 PRESENTES ENTREGUES 🎁';$('corda').textContent='🔔 Tocar os guizos'}
if(tematico){$('temaNome').textContent=T.ic+' '+T.nome;document.querySelectorAll('.mato text').forEach((e,i)=>e.textContent=T.lixo[i%T.lixo.length]);
 document.querySelector('#carregando span').textContent='Entrando em '+T.nome+'…'}

/* ---------- prólogo e final de cada tema (textos próprios) ---------- */
let prologoT=[],falando='';
function historia(qual){const H=HISTORIAS[TEMA],q=$('prologo'),linhas=H[qual](jogador.dono||'sem nome',jogador.barco||'seu barco');
 prologoT.forEach(clearTimeout);falando=qual;$('falas').innerHTML='';q.hidden=false;q.scrollTop=0;$('pularPro').textContent='Pular ▶';
 const fim=qual==='epi'?'✔ Fechar':H.botao;
 prologoT=linhas.map((l,i)=>setTimeout(()=>{const e=document.createElement('p');e.textContent=l;$('falas').append(e);q.scrollTop=q.scrollHeight;toca('madeira_estala',.7,{rate:vario(.1)});
  if(i===2)toca(H.sons[0],.8,H.sons[0]==='apito'?{arg:'barco'}:{});if(i===linhas.length-1){$('pularPro').textContent=fim;toca(H.sons[1],.7,H.sons[1]==='apito'?{arg:'barco'}:{})}},500+i*2400))}
function prologo(){try{if(localStorage.getItem('parintins-prologo'))return}catch(e){}historia('pro')}
function fechaHistoria(){if(!falando)return;if(falando==='epi'&&TEMA==='natal')paraToada();prologoT.forEach(clearTimeout);$('prologo').hidden=true;
 try{localStorage.setItem(falando==='pro'?'parintins-prologo':'parintins-final-'+TEMA,'1')}catch(e){}falando=''}
function final(){try{if(localStorage.getItem('parintins-final-'+TEMA))return}catch(e){}historia('epi');if(TEMA==='natal'&&AC){paraToada();toadaG=AC.createGain();toadaG.connect(mestre);toca('noitefeliz',.8,{saida:toadaG})}}
$('pularPro').onclick=fechaHistoria;$('verPro').onclick=()=>historia('pro');
/* botão "voltar" do Android: recua um passo em vez de fechar o jogo; false = pode sair */
window.voltar=()=>{if($('carregando'))return false;
 if(falando){fechaHistoria();return true}
 if(!$('tchau').hidden){$('tchau').hidden=true;return false}
 if(pausado){pausa(false);return true}
 if(state==='play'||state==='sair'){pausa(true);return true}
 if(state==='win'||state==='lose'){menu();return true}
 if(state!=='menu')return true;
 if(!$('passo1').hidden||!(jogador.dono&&jogador.barco))return false;
 passo(1);return true};

/* ---------- cadastro do comandante ---------- */
function previa(){$('prevNome').textContent=($('inBarco').value.trim()||'SUA EMBARCAÇÃO').toUpperCase();$('erroCad').textContent=''}
$('inBarco').oninput=$('inDono').oninput=previa;
$('registrar').onclick=()=>{const dono=$('inDono').value.trim(),barco=$('inBarco').value.trim();
 if(!dono||!barco){$('erroCad').textContent=!dono?'Escreva o nome do comandante.':'Dê um nome à embarcação.';return}
 jogador={dono,barco};try{localStorage.setItem('parintins-jogador',JSON.stringify(jogador))}catch(e){}
 document.activeElement?.blur();paintFlag();somApito();escolhe();passo(1)};
$('placa').onclick=()=>passo(0);
/* sair: no APK fecha o aplicativo; no navegador tenta fechar a aba e se despede */
{const b=$('sairJogo');let pronto=0;
 b.onclick=()=>{if(!pronto){b.textContent='Toque de novo para sair';b.classList.add('certeza');pronto=setTimeout(()=>{pronto=0;b.textContent='🚪 Sair do jogo';b.classList.remove('certeza')},4000);return}
  clearTimeout(pronto);pronto=0;b.textContent='🚪 Sair do jogo';b.classList.remove('certeza');
  if(window.AppJogo){AppJogo.sair();return}
  if(AC)AC.suspend();$('tchauNome').textContent='Até a próxima viagem, Comandante '+jogador.dono+'!';$('tchau').hidden=false;window.close()};
 $('voltei').onclick=()=>{$('tchau').hidden=true;ligaSom()}}
/* versao normal: botao que abre a pagina de compra do Premium (no APK o Android abre o navegador) */
{const bp=$('btnPremium');if(bp)bp.onclick=()=>{const u='https://rio-bravo-amazonico-site.vercel.app/';if(window.AppJogo&&AppJogo.abrirPremium){AppJogo.abrirPremium()}else{window.open(u,'_blank')}}}
/* ---------- roda de leme: gire para trocar de embarcação ---------- */
const FROTA=TEMA==='original'?['lancha','barco','navio']:['lancha','barco','navio','tema'];
function troca(d){let i=FROTA.indexOf(tipo);for(let k=0;k<4;k++){i=(i+d+FROTA.length)%FROTA.length;if(FROTA[i]==='lancha'&&!lanchaLivre())continue;if(FROTA[i]==='tema'&&!temaLivre())continue;break}tipo=FROTA[i];escolhe()}
{const roda=$('roda');let ult=null,soma=0,giro=0,mexeu=false;
 const ang=e=>{const q=roda.getBoundingClientRect();return Math.atan2(e.clientY-q.top-q.height/2,e.clientX-q.left-q.width/2)*180/Math.PI};
 const gira=()=>roda.querySelector('svg').style.transform=`rotate(${giro}deg)`;
 roda.onpointerdown=e=>{ult=ang(e);soma=0;mexeu=false;roda.setPointerCapture(e.pointerId)};
 roda.onpointermove=e=>{if(ult===null)return;let d=ang(e)-ult;d=(d+540)%360-180;ult+=d;giro+=d;soma+=d;gira();if(Math.abs(soma)>55){mexeu=true;troca(Math.sign(soma));soma=0;navigator.vibrate&&navigator.vibrate(20)}};
 roda.onpointerup=roda.onpointercancel=()=>{if(ult!==null&&!mexeu){giro+=60;gira();troca(1)}ult=null};
 $('antes').onclick=()=>{giro-=60;gira();troca(-1)};$('depois').onclick=()=>{giro+=60;gira();troca(1)}}
function escolhe(){if(dif==='impossivel'&&!impLivre(fase))dif='dificil';
 if(tipo==='lancha'&&!lanchaLivre())tipo='barco';if(tipo==='tema'&&!temaLivre())tipo='barco';const B=BARCOS[tipo];
 const bl=document.querySelector('[data-barco=lancha]');bl.textContent=lanchaLivre()?'Lancha':'🔒 Lancha';bl.classList.toggle('trancado',!lanchaLivre());for(const k in BARCOS)BARCOS[k].g.visible=k===tipo;
 {const bt=$('btnTema');if(bt){bt.hidden=!tematico;if(tematico){const livreTema=temaLivre();bt.textContent=(livreTema?'🚢 ':'🔒 ')+EMBARC_TEMA[TEMA].curto;bt.classList.toggle('trancado',!livreTema)}}}
 haste.visible=!B.deitada;
 if(B.deitada){const[y,z,e]=B.deitada;flag.position.set(-.725*e,y,z);flag.rotation.x=-Math.PI/2;flag.scale.set(e,e,e*.18)} /* estendida no teto da popa, sem tapar o rio */
 else{const[mx,my,mz,me]=B.mastro;haste.position.set(mx,my,mz);haste.scale.setScalar(me);flag.position.set(mx,my+.46*me,mz);flag.rotation.x=0;flag.scale.setScalar(me)}wake.position.z=B.rastro;
 for(const el of document.querySelectorAll('[data-barco]'))el.classList.toggle('on',el.dataset.barco===tipo);
 for(const el of document.querySelectorAll('[data-dif]'))el.classList.toggle('on',el.dataset.dif===dif);
 $('info').textContent=B.info+' · máx. ≈'+kmhMaximo(tipo)+' km/h — '+{facil:'tempo aberto',medio:'tempo que muda, com temporais',dificil:'chuva forte e pouca visão',impossivel:'noite, neblina, temporal e rio bravo: o barco pode virar!'}[dif];
 {const fv=$('fbVel');if(fv){fv.style.width=Math.round(kmhMaximo(tipo)/40*100)+'%';$('fbVelTxt').textContent=kmhMaximo(tipo)+' km/h';$('fbGiro').style.width=Math.round(CORPO[tipo].resp/11*100)+'%';$('fbGiroTxt').textContent={lancha:'rápido',barco:'equilibrado',navio:'lento',tema:'lento'}[tipo];$('fbCasco').style.width=B.vidas*20+'%';$('fbCascoTxt').textContent=B.vidas+' vidas'}}
 const bi=document.querySelector('[data-dif=impossivel]'),li=impLivre(fase);bi.textContent=(li?'☠':'🔒')+' Impossível +'+BONUS;bi.classList.toggle('trancado',!li);
 GOAL=FASES[fase].meta;mostraPorto(fase);
 const DESC=['Catedral do Carmo','Porto coberto e Mocambódromo','Matriz e Praça do Cristo','Terra do Guaraná','Praia da Liberdade','Terra do Mel'];
 vendo=fase;mostraMapa();
 $('total').textContent='★ '+num(prog.total)+' pontos · 🧭 '+visitados.length+'/6 portos';$('placaNome').textContent=nomeBarco();$('placaDono').textContent='Cmte. '+jogador.dono;$('leme').textContent=B.info.split(':')[0];$('verconq').textContent='🏆 Conquistas ★ '+totalMarcas()+'/30';
 $('destino').textContent='⚓ '+(origem()===fase?FASES[fase].nome+' (direto no rio)':'saindo de '+FASES[origem()].nome+' para '+FASES[fase].nome);
 leRecorde();$('rec').textContent='Recorde neste nível: '+best}
const clear=()=>{for(const o of things)scene.remove(o.m);things=[]};
function start(boi){fechaVitoria();ligaSom();paraToada();paraMenu();somApito();team=boi;paintFlag();clear();state='play';tocaPaisagem();bx=180;dist=pts=inv=spawn=0;lives=BARCOS[tipo].vidas;zeraMotor();proxNavio=4;avisou=false;colhidas=batidas=0;continuou=false;gasto=0;novas=[];$('aviso').hidden=true;relogio=0;proxRaio=1.5;drag=null;E=novoEquil();tombou=false;leme=0;zeraFisica();zeraCaminho();boat.rotation.z=0;$('menu').hidden=$('fim').hidden=true;$('hud').hidden=false;hud();parte()}
let continuou=false,gasto=0;
/* a viagem começa no porto do último município visitado (ou em Parintins, na primeira) */
const SAIDA=6;let partindo=false,saidaZ=0,saiu=0;
const origem=()=>prog.ultimo??visitados[visitados.length-1]??0;
function atraca(){partindo=false;gate.rotation.y=0;mostraPorto(fase)}
function parte(){const o=origem();texto('para',FASES[fase].nome);texto('de','Partida');if(o===fase){atraca();return} /* já está na cidade: começa direto no rio */
 partindo=true;saidaZ=0;saiu=t;state='sair';texto('de',FASES[o].nome);mostraPorto(o);corAguaAlvo.set(T.agua||FASES[fase].agua);gate.rotation.y=Math.PI;gate.position.z=0;
 $('aviso').textContent='⚓ '+nomeBarco()+' saindo de '+FASES[o].nome+' rumo a '+FASES[fase].nome+' — toque para pular';$('aviso').hidden=false}
function navega(){if(state!=='sair')return;state='play';$('aviso').hidden=true}
/* continuar custa pontos da chegada: quanto mais perto do porto, mais caro (e vale a dificuldade) */
const custo=()=>Math.round(Math.round(5+25*dist/GOAL)*10*MULT[dif]);
/* segue do ponto onde falhou: vidas cheias, rio limpo à frente e alguns segundos protegido */
function continuar(){ligaSom();somApito();clear();state='play';gasto+=custo();continuou=true;lives=BARCOS[tipo].vidas;zeraMotor();proxNavio=4;inv=3;spawn=1;bx=180;drag=null;E=novoEquil();tombou=false;virouT=0;leme=0;shake=0;zeraFisica();ilha.visible=false;boat.rotation.z=0;$('fim').hidden=true;$('hud').hidden=false;hud()}
function menu(){fechaHistoria();fechaVitoria();pausa(false);$('btPausa').hidden=true;paraToada();paraPaisagem();clear();state='menu';tocaMenu();bx=180;atraca();zeraFisica();zeraCaminho();E=novoEquil();leme=0;boat.rotation.z=0;$('equil').hidden=true;$('menu').hidden=false;$('fim').hidden=$('hud').hidden=true;escolhe();passo(jogador.dono&&jogador.barco?1:0)}
const limpo=x=>x.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function end(s){state=s;fechaVitoria();const venceu=s==='win';venceu?(APOCALIPSE||TEMA==='natal'?tocaDrama():(tocaToada(),toca('torcida',.55),tocaFesta())):(somDerrota(),paraPaisagem());
 let conta='',aviso='',recorde=false,painel=null;const travada=!lanchaLivre();
 if(venceu){
  const proxAberta=fase<5&&aberta(fase+1),vidasPts=continuou?0:lives*100,base=colhidas*10+200+vidasPts,bonus=dif==='impossivel'?BONUS:0,ganhos=Math.max(0,Math.round(base*MULT[dif])+bonus-gasto);pts=ganhos;
  const nota=batidas===0&&colhidas>=15?3:batidas<=1?2:1;
  prog.ultimo=fase;prog.coletadas=pegas()+colhidas;prog.total+=ganhos;prog.estrelas[fase]=Math.max(prog.estrelas[fase],nota);const bf=prog.boisFase[fase]=prog.boisFase[fase]||[];if(!bf.includes(team))bf.push(team);salva();
  if(!visitados.includes(fase)){visitados.push(fase);try{localStorage.setItem('parintins-visitados',JSON.stringify(visitados))}catch(e){}}
  if(TEMA!=='original'){const ft=prog.fasesTema[TEMA]=prog.fasesTema[TEMA]||[];if(!ft.includes(fase))ft.push(fase);
   if(ft.length>=6&&!(prog.temasZerados||[]).includes(TEMA)){prog.temasZerados.push(TEMA);salva();if(!PREMIUM)novas.push('🚢 Embarcação temática liberada: '+nomeTema()+'!')}}
  if(batidas===0)ganha('casco');if(dif==='dificil'||dif==='impossivel')ganha('temporal');if(bonus){prog.imp=prog.imp||[];if(!prog.imp.includes(fase))prog.imp.push(fase);salva()}if(bf.length===2)ganha('coracao');ganha('volta');
  if(ganhos>best){best=ganhos;recorde=true;try{localStorage.setItem(chave(),best)}catch(e){}}
  conta='<span class="es">'+estrelas(nota)+'</span><br>Estrelas '+colhidas*10+' + chegada 200 + vidas '+vidasPts+(continuou?' (continuou)':'')+'<br>× '+String(MULT[dif]).replace('.',',')+' ('+NOME[dif]+')'+(bonus?' + '+bonus+' do Impossível':'')+(gasto?' − '+num(gasto)+' por continuar':'')+' = <b>'+num(ganhos)+' pontos</b><br>Total acumulado: <b>'+num(prog.total)+'</b>';
  painel={nota,ganhos,linhas:[[T.premio+' '+T.coisas[0].toUpperCase()+T.coisas.slice(1)+' do rio','+'+colhidas*10],['⚓ Chegada ao porto','+200'],['♥ Vidas'+(continuou?' (continuou)':''),'+'+vidasPts],['🌦 Tempo '+NOME[dif],'×'+String(MULT[dif]).replace('.',',')],...(bonus?[['☠ Bônus do Impossível','+'+bonus]]:[]),...(gasto?[['↻ Gasto para continuar','−'+num(gasto)]]:[])]};
  if(!PREMIUM&&dif==='dificil'&&!(prog.imp||[]).includes(fase))novas.push('☠ Nível Impossível liberado em '+FASES[fase].nome+'!');
  if(fase<5)aviso=aberta(fase+1)?(proxAberta?'':'🔓 Fase desbloqueada: '+FASES[fase+1].nome+'!'):'Faltam '+num(META[fase+1]-prog.total)+' pontos para liberar '+FASES[fase+1].nome;
 }else conta='Percorreu '+Math.floor(dist/GOAL*100)+'% da viagem.<br>Só viagens concluídas somam pontos.<br>O custo de continuar sai dos pontos da chegada.'+(gasto?'<br>Já descontado: '+num(gasto):'');
 if(venceu&&travada){if(lanchaLivre())novas.push('🚤 Última conquista: Lancha a Jato liberada!');else aviso+=(aviso?'<br>':'')+'🚤 '+T.coisas[0].toUpperCase()+T.coisas.slice(1)+' para a lancha: '+pegas()+'/'+ALVO}
 if(novas.length)aviso+=(aviso?'<br>':'')+novas.join('<br>');
 $('tit').textContent=venceu?FASES[fase].nome+'!':tombou?'O barco virou nas ondas!':'O barco virou!';
 $('res').innerHTML='<small>Comandante '+limpo(jogador.dono||'')+' · '+limpo(nomeBarco())+'</small><br>'+conta+(recorde?'<br>Novo recorde!':'');$('extra').innerHTML=aviso;
 $('prox').hidden=!(venceu&&fase<5&&aberta(fase+1));$('repetir').hidden=false;$('repetir').textContent=venceu?'Jogar de novo':'↻ Tentar de novo';$('sair').hidden=venceu;$('de_novo').textContent=venceu?'Menu':'▶ Continuar (−'+num(custo())+' pts)';
 if(venceu){mostraVitoria({...painel,recorde});if(!$('prox').hidden)$('prox').textContent=(TEMA==='zumbi'?'Fugir para ':TEMA==='macacos'?'Avançar para ':TEMA==='natal'?'Presentes para ':'Zarpar para ')+FASES[fase+1].nome+' ▶';
  if(fase===5&&feitas()===FASES.length)depois(4500,final)}
 drag=null;endedAt=performance.now();$('aviso').hidden=true;$('fim').hidden=false;$('hud').hidden=true}
/* ---------- painel de chegada: boias-estrela, diário de bordo, caderneta, apito e fogos ---------- */
let tempos=[],contaId=0,faiscas=[],quadroF=0,notaV=0;
const depois=(ms,f)=>tempos.push(setTimeout(f,ms));
function fechaVitoria(){tempos.forEach(clearTimeout);tempos=[];clearInterval(contaId);cancelAnimationFrame(quadroF);quadroF=0;faiscas=[];
 const c=$('fogos');c.getContext('2d').clearRect(0,0,c.width,c.height);$('fim').classList.remove('vit','espia')}
function solta(x,y){if(APOCALIPSE)return;const cores=['#ffd23f','#ff5a5f','#4fd1ff','#7dff8a','#fff','#1769e0','#d3222a'],cor=cores[Math.random()*cores.length|0],cor2=cores[Math.random()*cores.length|0];
 for(let i=0;i<34;i++){const a=i/34*Math.PI*2,v=(i%2?1.6:2.9)+Math.random();faiscas.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vida:1,cor:i%2?cor2:cor})}

 if(faiscas.length>260)faiscas.splice(0,faiscas.length-260);if(!quadroF)quadroF=requestAnimationFrame(queima)}
function queima(){const c=$('fogos'),g=c.getContext('2d');if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
 g.clearRect(0,0,c.width,c.height);faiscas=faiscas.filter(p=>p.vida>0);
 for(const p of faiscas){p.x+=p.vx;p.y+=p.vy;p.vy+=.045;p.vx*=.975;p.vy*=.975;p.vida-=.017;g.globalAlpha=Math.max(0,p.vida);g.fillStyle=p.cor;g.beginPath();g.arc(p.x,p.y,2.6,0,7);g.fill()}
 g.globalAlpha=1;quadroF=faiscas.length?requestAnimationFrame(queima):0}
const fogoCeu=(x,y)=>{if(APOCALIPSE)return;solta(x,y);if(TEMA==='zumbi')somSinal();else if(TEMA==='macacos')toca('macaco',.8,{rate:vario(.1)});else somFogo()};
function mostraVitoria(d){fechaVitoria();notaV=d.nota;const F=$('fim');F.classList.add('vit');
 $('res').innerHTML=(RELATO[TEMA]?'<p id="relato">'+RELATO[TEMA][fase]+'</p>':'')+'<div id="diario"><small>📖 '+limpo('Comandante '+(jogador.dono||''))+' · '+limpo(nomeBarco())+'</small>'+
  d.linhas.map(l=>'<div class="ln"><span>'+l[0]+'</span><b>'+l[1]+'</b></div>').join('')+
  '<div class="ln soma"><span>Pontos da viagem</span><b id="soma">0</b></div><div class="ln acum"><span>Total acumulado</span><b>'+num(prog.total)+'</b></div></div>';
 $('dicaBoia').textContent='Toque nas boias para ver cada estrela';
 document.querySelectorAll('.boia').forEach((b,i)=>{b.className='boia';b.querySelector('i').textContent='☆';
  if(i<d.nota)depois(450+i*420,()=>{b.classList.add('ganha');b.querySelector('i').textContent='★';somEstrela();navigator.vibrate&&navigator.vibrate(30)})});
 const ls=[...document.querySelectorAll('#diario .ln')],ini=1750;
 ls.forEach((l,i)=>depois(ini+i*260,()=>{l.classList.add('v');nota(520+i*70,.07,.12,0,'triangle');
  if(l.classList.contains('soma')){let k=0;contaId=setInterval(()=>{k++;$('soma').textContent=num(d.ganhos*k/24);if(k%3===0)nota(880+k*18,.04,.08,0,'square');if(k>=24){clearInterval(contaId);if(d.recorde){l.classList.add('recorde');somEstrela()}}},35)}}));
 $('carimbos').innerHTML=FASES.map((f,i)=>'<i class="'+(i===fase?'vez':visitados.includes(i)?'ok':'')+'"><b>'+(i===fase?'👇':visitados.includes(i)?'⚓':i+1)+'</b><u>'+f.nome.replace('Boa Vista do Ramos','Boa Vista')+'</u></i>').join('');
 $('dicaSelo').textContent='Toque no seu porto para carimbar a caderneta!';
 const s=$('carimbos').children[fase];s.onclick=()=>{const q=s.getBoundingClientRect(),volta=!s.classList.contains('vez');
  if(!volta){s.className='ok novo';s.querySelector('b').textContent='⚓';$('dicaSelo').textContent='✔ Porto de '+FASES[fase].nome+' carimbado!'}
  toca('remo',.8,{rate:1.2});toca('clique',.9,{rate:.6});navigator.vibrate&&navigator.vibrate(volta?30:[60,40,60]);solta(q.left+q.width/2,q.top+q.height/2)};
 for(let i=0;i<(APOCALIPSE?0:5);i++)depois(300+i*650,()=>fogoCeu(innerWidth*(.15+Math.random()*.7),innerHeight*(.06+Math.random()*.2)))}
{const F=$('fim');
 F.addEventListener('pointerdown',e=>{if(F.classList.contains('vit')&&(e.target===F||e.target.id==='fogos'))fogoCeu(e.clientX,e.clientY)});
 $('corda').onclick=()=>{const c=$('corda');c.classList.remove('puxa');void c.offsetWidth;c.classList.add('puxa');ligaSom();if(!APOCALIPSE)somApito(2);if(TEMA==='natal'){toca('guizos',.9);toca('hoho',.8,{at:.6})}navigator.vibrate&&navigator.vibrate([80,60,80]);
  for(let i=0;i<(APOCALIPSE?0:3);i++)depois(i*220,()=>fogoCeu(innerWidth*(.2+i*.3),innerHeight*(.1+Math.random()*.12)))};
 $('espiar').onclick=()=>F.classList.add('espia');$('voltaPainel').onclick=()=>F.classList.remove('espia');
 document.querySelectorAll('.boia').forEach((b,i)=>b.onclick=()=>{const ok=i<notaV;nota(ok?880+i*180:220,.15,.2,0,'triangle');b.classList.remove('balanca');void b.offsetWidth;b.classList.add('balanca');
  $('dicaBoia').textContent=(ok?'✔ ':'✘ ')+['Chegar ao porto','Bater no máximo 1 vez','Não bater e pegar 15 '+T.coisas+' no rio'][i]+(ok?'':' (falta esta)')})}
const texto=(id,v)=>{const e=$(id);if(e.textContent!==v)e.textContent=v};
function hud(){texto('pts',(tematico?T.premio:'★')+' '+pts);texto('vidas','♥'.repeat(Math.max(0,lives)));
 const p=Math.max(0,Math.min(100,dist/GOAL*100));$('barra').style.width=p.toFixed(1)+'%';$('viajante').style.left='calc('+p.toFixed(1)+'% - '+(p*.38).toFixed(1)+'px)';
 texto('pct',Math.floor(p)+'%');$('hud').style.setProperty('--boi',team==='C'?'#1769e0':'#d3222a')}
for(const el of document.querySelectorAll('[data-barco]'))el.onclick=()=>{const tb=el.dataset.barco;if(tb==='lancha'&&!lanchaLivre()){$('info').textContent='🔒 Lancha: é a última conquista. Pegue '+ALVO+' estrelas em viagens concluídas ('+pegas()+'/'+ALVO+').';return}if(tb==='tema'&&!temaLivre()){$('info').textContent='🔒 '+nomeTema()+': zere o tema '+T.nome+' concluindo as 6 fases com ele ativo. Progresso: '+fasesTema().length+'/6 fases.';return}tipo=tb;escolhe()};
for(const el of document.querySelectorAll('[data-dif]'))el.onclick=()=>{if(el.dataset.dif==='impossivel'&&!impLivre(fase)){$('info').textContent='🔒 Impossível: conclua '+FASES[fase].nome+' no Difícil para liberar.';return}dif=el.dataset.dif;escolhe()};
for(const el of document.querySelectorAll('[data-fase]')){const i=+el.dataset.fase;el.onclick=()=>tocaPorto(i);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tocaPorto(i)}}}
$('mapaAntes').onclick=()=>verPorto(vendo-1);$('mapaDepois').onclick=()=>verPorto(vendo+1);
$('embarcar').onclick=()=>{if(aberta(vendo))passo(2)};
$('voltar').onclick=()=>passo(1);$('voltar2').onclick=()=>passo(1);$('verconq').onclick=()=>passo(3);$('verAjustes').onclick=()=>passo(5);$('voltar5').onclick=()=>passo(1);
$('repetir').onclick=()=>{if(performance.now()-endedAt>700)start(team)};
$('g').onclick=()=>start('G');$('c').onclick=()=>start('C');
$('de_novo').onclick=()=>{if(performance.now()-endedAt>700){if(state==='lose')continuar();else menu()}};
$('sair').onclick=()=>{if(performance.now()-endedAt>700)menu()};
$('prox').onclick=()=>{if(performance.now()-endedAt>700){fase++;escolhe();start(team)}};
const cv=renderer.domElement;
cv.onpointerdown=e=>{if(state==='sair'&&t-saiu>.6)navega();if(state==='play'){drag={x:e.clientX,b:bx};cv.setPointerCapture(e.pointerId)}};
cv.onpointermove=e=>{if(drag)drag.to=drag.b+(e.clientX-drag.x)*300*sensFator()/Math.min(innerWidth,500)};
cv.onpointerup=cv.onpointercancel=()=>drag=null;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if(state==='menu'&&!$('passo2').hidden&&(e.key==='1'||e.key==='2'))start(e.key==='1'?'G':'C')});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
addEventListener('blur',()=>{keys={};drag=null});

/* ---------- motor e alavanca ----------
   alavanca de 0 a 1 (fica onde o piloto deixa). vel = velocidade do motor (1 = cruzeiro); BASE_VEL converte
   para a velocidade real de cada casco (lancha mais rápida, navio mais lento). O empuxo briga com o
   arrasto da água e o peso do casco, então o barco demora a ganhar e a perder velocidade. A correnteza continua
   levando mesmo com o motor parado, e o leme só responde bem quando passa água por ele. */
const VMAX={lancha:1.52,barco:1.42,navio:1.26,tema:1.26},BASE_VEL={lancha:1.22,barco:1,navio:.84,tema:.84},MASSA_M={lancha:.55,barco:1,navio:2.6,tema:2.6},KMH_CRUZ=22,CRUZ=.6;
let alav=CRUZ,vel=1,ensinou=false,puxando=false;
const motorAlvo=p=>p<.2?(p/.2-1)*.25:p<CRUZ?(p-.2)/(CRUZ-.2):1+(p-CRUZ)/(1-CRUZ)*(VMAX[tipo]-1);
const forcaAgua=v=>.35*v+.65*v*Math.abs(v),solo=()=>BASE_VEL[tipo]*(.3+.7*vel);
const kmhMaximo=tp=>Math.round(BASE_VEL[tp]*(.3+.7*VMAX[tp])*KMH_CRUZ);
const lemeForca=()=>Math.max(.5,Math.min(1.25,.5+.35*vel+.15*Math.max(0,motorAlvo(alav))));
function motor(dt){
 const sobe=(keys.arrowup||keys.w?1:0)-(keys.arrowdown||keys.s?1:0);if(sobe)alav=Math.max(0,Math.min(1,alav+sobe*dt*.7));
 let alvo=motorAlvo(alav);if(dist>GOAL*APROXIMA)alvo=Math.max(.6,Math.min(1,alvo)); /* chegando: o prático mantém o barco andando */
 vel+=(forcaAgua(alvo)-forcaAgua(vel))/MASSA_M[tipo]*dt;wake.material.opacity=Math.min(1,.15+.85*Math.abs(solo()));const ws=Math.max(.55,Math.min(1.6,solo()));wake.scale.set(((tipo==='navio'||tipo==='tema')?1.3:tipo==='lancha'?.75:1)*(.7+.4*ws),.65+.55*ws,1);
 /* a esteira longa só existe quando o barco anda; nasce junto da popa e some ao longe */
 const andando=Math.min(1,Math.abs(solo())/1.1);
 esteira.material.opacity=.12+.5*andando;esteira.scale.set(.55+.5*ws,.6+.6*ws,1);
 esteiraT.offset.y=(esteiraT.offset.y-dt*.9*Math.abs(solo()))%1;}
function zeraMotor(){alav=CRUZ;vel=1;puxando=false;calorMotor=0;fumacaAcum=0}
let ultM='',ultK='',ultV='',ultB='';
function alavanca(){const e=$('acel'),ver=state==='play';
 if(e.hidden===ver){e.hidden=!ver;if(ver&&!ensinou){ensinou=true;avisa('🧭 Deslize na tela para virar · ⚙ alavanca à direita controla o motor')}}
 {const bv=$('analogico'),mostrar=ver&&botoesVirar;if(bv&&bv.hidden===mostrar)bv.hidden=!mostrar}
 if(!ver)return;
 const pos=(alav*100).toFixed(1)+'%';if(pos!==ultB){ultB=pos;$('manete').style.bottom=pos}
 const mt=alav<.18?'RÉ':alav<.26?'PARADO':alav<CRUZ-.05?'DEVAGAR':alav<=CRUZ+.05?'CRUZEIRO':alav<.92?'RÁPIDO':'TODA';
 if(mt!==ultM){ultM=mt;$('marcha').textContent=mt}
 const kt=Math.round(Math.max(0,solo())*KMH_CRUZ)+' km/h';
 if(kt!==ultK){ultK=kt;$('kmh').textContent=kt}
 const vf=$('velFill');
 if(vf){const r=Math.max(0,Math.min(1,solo()/(BASE_VEL[tipo]*(.3+.7*VMAX[tipo])))),vk=r.toFixed(2);
  if(vk!==ultV){ultV=vk;vf.style.width=(r*100).toFixed(1)+'%';vf.style.background=r>.85?'#ff6b70':r>.6?'#ffd23f':'#7dff8a'}}}
{const e=$('trilha'),move=ev=>{const q=e.getBoundingClientRect();let p=Math.max(0,Math.min(1,(q.bottom-ev.clientY)/q.height));if(Math.abs(p-CRUZ)<.05)p=CRUZ;alav=p};
 const solta=()=>puxando=false;
 $('acel').onpointerdown=ev=>{ev.preventDefault();puxando=true;$('acel').setPointerCapture(ev.pointerId);move(ev)};
 $('acel').onpointermove=ev=>{if(puxando)move(ev)};$('acel').onpointerup=$('acel').onpointercancel=solta}

const Z=y=>-(530-y)/18;
function add(type,px,y,v=0){const o={type,x:px,y,v,m:makeThing(type),ph:rnd(6)};scene.add(o.m);things.push(o);return o}
/* outros barcos no rio, em sentido contrário: têm motor próprio, então chegam mesmo com o seu parado */
const OUTROS={recreio:{larg:25,comp:42,vel:55},canoa:{larg:17,comp:28,vel:105}},FREQ={facil:[7,4],medio:[5.5,3],dificil:[4.5,2.5],impossivel:[4.5,2.5]};
let proxNavio=4,avisou=false;
function novoBarco(tp,x,y){const C=OUTROS[tp],o=add(tp,x,y,0);/* destroço não tem motor: vem só com a correnteza */
 const v=TEMA==='zumbi'?8:TEMA==='macacos'&&tp==='canoa'?40:C.vel;return Object.assign(o,{barco:true,larg:C.larg,comp:C.comp,vel:v*(.85+Math.random()*.3),apitou:false})}
function outrosBarcos(dt,w){
 if((proxNavio-=dt*(.4+.6*Math.min(1.3,Math.max(0,w))))>0||dist>GOAL-520||(ilha.visible&&ilha.position.z>-130&&ilha.position.z<16))return;
 const[base,var_]=FREQ[dif];proxNavio=(base+Math.random()*var_)*({lancha:.92,barco:1,navio:1.12,tema:1.12}[tipo]||1);
 const tp=Math.random()<.6?'recreio':'canoa';
 /* cada um na sua mão: quase sempre pelo lado esquerdo de quem sobe, às vezes pelo meio ou pela direita */
 const q=Math.random(),x=q<.6?105+Math.random()*40:q<.8?165+Math.random()*30:215+Math.random()*40;
 const o=novoBarco(tp,x,-420);
 /* nada nasce colado nele */
 for(const a of things)if(a!==o&&Math.abs(a.y-o.y)<o.comp+30&&Math.abs(a.x-o.x)<o.larg+30)a.gone=1;
 if(!avisou){avisou=true;avisa({zumbi:'🧟 Destroços à deriva! Desvie',macacos:'🦍 Os macacos roubaram os barcos! Desvie'}[TEMA]||'🚢 Barco vindo no sentido contrário! Desvie')}}
function update(dt){
 motor(dt);const w=solo(),lf=lemeForca(),p=dist/GOAL,speed=(170+p*190)*w;
 let dir=Math.max(-1,Math.min(1,(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0)+virarVirtual)),old=bx;
 const B=BARCOS[tipo];let querer=dir*B.vel*lf*sensFator();if(!dir&&drag&&drag.to!==undefined)querer=Math.max(-B.vel*lf,Math.min(B.vel*lf,(Math.max(46,Math.min(314,drag.to))-bx)*5));
 F.velx+=(querer-F.velx)*Math.min(1,dt*CORPO[tipo].resp*lf);F.empurrao*=Math.exp(-4*dt);bx+=(F.velx+F.empurrao)*dt;
 const[mn,mx]=limites();if(bx<mn||bx>mx){const lado=bx<mn?-1:1,v=Math.abs(F.velx+F.empurrao);bx=bx<mn?mn:mx;
  if(v>60){F.empurrao=-lado*v*.3;solavanco(-lado,v/500);jorro(boat.position.x+lado,.15,0,26,1.8,-lado*.8)}F.velx=0}
 if(dist>GOAL*APROXIMA){const alvo=189;bx=old+Math.max(-130*dt,Math.min(130*dt,alvo-old));F.velx=F.empurrao=0}
 leme+=(-(bx-old)/dt/1400-leme)*Math.min(1,dt*6);boat.rotation.z=leme;
 if(dif==='impossivel'){
  /* intenção do leme: teclado ou o dedo, mesmo com o barco encostado na margem */
  let d=dir*B.vel*lf*sensFator()*dt;if(drag&&drag.to!==undefined){d+=drag.to-(drag.ant??drag.b);drag.ant=drag.to}
  if(dist<GOAL-250){if(balanco(E,d,dt,{lancha:1.08,barco:1,navio:.92,tema:.92}[tipo]*(.75+.25*w))){tombou=true;state='virando';virouT=0;drag=null;shake=.6;somBatida();somTrovao();navigator.vibrate&&navigator.vibrate([200,80,300]);medidor();return}
   if(E.bateu){E.bateu=false;shake=.25;toca('mergulho',.7,{rate:.75})}}
  else{E.tomba*=Math.exp(-2*dt);E.v=0;E.onda=0}
  boat.rotation.z=leme-E.tomba*.55}
 dist+=(30+p*14)*w*dt;inv-=dt;spawn-=dt*w;
 if(spawn<=0&&dist<GOAL-330){spawn=.85-p*.3;const r=rnd();const type=r<.4?'star':r<.7?'log':'croc';
  if(naIlha(-53,3)){const lado=Math.random()<.5?-1:1,furo=lado===perigo,q=Math.random();
    const tp=furo?(q<.5?'star':q<.78?'log':'croc'):(q<.3?'star':q<.42?'log':null);
    if(tp){const o=add(tp,180+lado*(Math.random()<.5?122:60),-420,0);if(tp!=='star')o.curto=.62}}
   else add(type,rnd(295,65),-420,type==='croc'?(rnd()<.5?-1:1)*(30+p*35):0)}
 outrosBarcos(dt,w);
 for(const o of things){o.y+=(speed+(o.vel||0))*dt;o.x+=o.v*dt;if(o.barco){o.v*=Math.exp(-2*dt);o.x=Math.max(90,Math.min(270,o.x));if(!o.apitou&&o.y>-60){o.apitou=true;if(TEMA==='zumbi'){toca('rangido',.8);toca('zumbido',.45)}else if(TEMA==='macacos')toca('macaco',.75);else somApito()}}if(o.type==='log'&&!o.solto){o.v+=Math.sin(t*.7+o.ph*3)*9*dt;o.v*=Math.exp(-.5*dt)}
  if(!o.barco&&(o.x<(o.curto?46:65)||o.x>(o.curto?314:295))){o.v*=-1;o.x=Math.max(o.curto?46:65,Math.min(o.curto?314:295,o.x))}
  if(!o.solto&&naIlha(Z(o.y),1)&&Math.abs(o.x-180)<52){const l=o.x<180?-1:1;o.x=180+l*52;o.v=l*Math.abs(o.v);if(o.type!=='star')o.curto=.62}
  const hw=(o.barco?o.larg+24:(o.type==='star'?34:o.type==='log'?54:48)*(o.curto||1))+B.dw,hh=(o.barco?o.comp+28:o.type==='star'?52:48)+B.dh;
  if(!o.gone&&!o.solto&&Math.abs(o.x-bx)<hw&&Math.abs(o.y-530)<hh){
   if(o.type==='star'){pts+=10;o.gone=1;somEstrela();if(++colhidas>=20)ganha('cacador')}
   else if(o.barco){const lado=bx<o.x?-1:1;o.x-=lado*60*dt; /* cascos se raspando: cada um é empurrado para o seu lado */
    if(inv<=0){if(dif==='impossivel')E.v-=lado*.8;lives--;batidas++;somBatida();inv=1.5;shake=.5;o.v=-lado*45;F.empurrao=lado*230*(.6+.4*w)/CORPO[tipo].massa;solavanco(-lado,.8);jorro((bx+o.x-360)/60,.2,Z(o.y)*.5,60,2.4);navigator.vibrate&&navigator.vibrate(220)}}
   else if(inv<=0){if(dif==='impossivel')E.v+=(o.x<bx?1:-1)*.7;lives--;batidas++;somBatida();inv=1.5;shake=.4;{const lado=o.x<bx?1:-1;F.empurrao=lado*170*(.5+.5*w)/CORPO[tipo].massa;solavanco(lado,.55*w);arremessa(o,-lado)}navigator.vibrate&&navigator.vibrate(150)}}}
 choques();
 things=things.filter(o=>{if(!o.gone&&o.y<(o.barco?820:700))return true;scene.remove(o.m);return false});
 if(lives<=0)end('lose');else if(dist>=GOAL){dist=GOAL;state='atracar';E=novoEquil();boat.rotation.z=leme;somApito(2);chegou=t;drag=null;clear()}
 hud();
}
/* câmera por cima da embarcação: quanto mais alto o casco, mais alta a câmera, para o rio à frente ficar livre */
const ALTURA={lancha:1.7,barco:3,navio:3.8,tema:3.8};
const vista=()=>{const ex=state==='play'?Math.max(0,Math.min(.6,solo()-1)):0;return[2.2+ALTURA[tipo]*2.6+ex*1.1,9.9+ex*2,0,.75+ex*.1,0,-8.2]}; /* altura, recuo, desvio lateral, quanto segue o leme, mira: altura, distância */
const recuoNevoa=()=>{const[cy,cz]=vista();return Math.hypot(cy,cz)-Math.hypot(5.6,8.4)};
/* pausa: o jogo inteiro (rio, barcos, clima e som) para onde está */
let pausado=false;
function pausa(v){if(v&&state!=='play'&&state!=='sair')return;pausado=v;$('pausado').hidden=!v;drag=null;puxando=false;keys={};virarVirtual=0;{const am=$('analogManete');if(am)am.style.transform=''}
 if(AC)v?AC.suspend():AC.resume()}
$('btPausa').onclick=()=>pausa(true);$('segue').onclick=()=>pausa(false);$('paraMenu').onclick=()=>menu();
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key.toLowerCase()==='p')pausa(!pausado)});
addEventListener('resize',()=>pausado&&renderer.render(scene,camera));
/* vetores reaproveitados: o laço principal não cria lixo para o coletor */
const camV=V(0,0,0),olhaV=V(0,0,0),camAlvo=V(0,0,0),olhaAlvo=V(0,0,0),camSuave=V(0,0,0),olhaSuave=V(0,0,0),CAM_PORTO=V(-5.5,8.5,13.5),OLHA_PORTO=V(.6,-.4,-9),
      OLHA_SAIDA=V(-1.6,1.4,7),ateS=V(0,0,0),olhaS=V(0,0,0);
function frame(dt){
 t+=dt;if(state==='play')update(dt);
 else if(state==='sair'){if(t-saiu>SAIDA)navega()}
 else if(state==='virando'){virouT+=dt;const k=Math.min(1,virouT/1.6);boat.rotation.z=-Math.sign(E.tomba)*(.55+k*k*1.9);if(virouT>2.2)end('lose')}
 else if(state==='atracar'){leme*=.95;if(t-chegou>6)end('win')}
 const moving=state==='play'||state==='menu'||state==='virando',flow=state==='play'?(170+dist/GOAL*190)/18*solo():state==='sair'?Math.min(9.4,(t-saiu)*1.8):moving?3:0;
 if(natal)natal(t,dt,state!=='menu');
 alavanca();animaGente(t,dt);animaTemaNavio(t);for(const q of TIROS){const k=(t*q.vel+q.ph)%1,on=k<q.dur;q.m.visible=on;if(on&&q.grow)q.m.scale.setScalar(.55+k*7)}water.material.uniforms.time.value+=dt*(.6+mar*1.4);fisica(dt,flow);animaMar(dt);medidor();animaMata(dt,flow);animaBichos(dt,flow);animaCaminho(dt,flow);animaFundo(dt,flow);
 /* chão e rio correm na mesma velocidade das árvores */
 groundT.offset.y=(groundT.offset.y+dt*flow/8)%1;water.material.uniforms.corr.value+=dt*flow*.85;
 /* a espuma da margem corre com a água e respira com a chuva */
 espumaTex.offset.y=(espumaTex.offset.y+dt*flow*.06)%1;
 espumaMat.opacity=.24+.07*Math.sin(t*.53)+.1*chuva;
 /* a água muda de cor devagar: o rio não troca de tinta ao passar do porto */
 water.material.uniforms.waterColor.value.lerp(corAguaAlvo,Math.min(1,dt*.5));
 /* encontro das águas: a faixa do Negro desce ao lado do Solimões na perna de Maués.
    Ela fica parada no rio e a perna inteira passa por ela — some devagar no começo
    e no fim, em vez de cruzar a tela em dois segundos. */
 {const naPerna=fase===3, p=Math.max(0,Math.min(1,dist/GOAL));
  if(naPerna){
   encontro.position.z=-58-Math.sin(t*.12)*3;
   const vis=Math.min(1,p/.18)*Math.min(1,(1-p)/.14);
   encontro.material.opacity=.8*Math.max(0,vis);encontro.visible=encontro.material.opacity>.01;
   if(encontro.visible)negroT.offset.y=(negroT.offset.y+dt*flow*.02)%1;
  } else encontro.visible=false}
 passoMata=flow*dt; /* a mata inteira anda junto: um número em vez de 540 posições */
 mataDesl=(mataDesl+passoMata)%LEN;
 for(const o of things){o.m.position.set((o.x-180)/30,o.type==='star'?.8+Math.sin(t*4+o.ph)*.12:onda((o.x-180)/30,Z(o.y))*1.3,Z(o.y));
  const k=THREE.MathUtils.smoothstep(o.y,-420,-190);o.m.position.y-=(1-k)*(o.type==='star'?.3:.55);o.m.scale.setScalar((.15+k*.85)*(o.curto||1));
  if(o.barco){const x=o.m.position.x,z=o.m.position.z;o.m.position.y=onda(x,z)*.8+Math.sin(t*2+o.ph)*.03;o.m.rotation.z=Math.sin(t*1.6+o.ph)*.025+o.v*.001;o.m.scale.setScalar(.4+.6*k);if(APOCALIPSE)deriva(o,t,dt,TEMA);
   if(state==='play'&&TEMA!=='zumbi'&&Math.random()<dt*14*PESO_PART)jorro(x+(Math.random()-.5),.08,z+o.comp/34,2,1,Math.random()-.5,2)}
  else if(o.type==='star')o.m.rotation.y=Math.sin(t*3+o.ph)*.7;
  else if(o.type==='croc'){o.m.rotation.y=o.v<0?Math.PI:0;o.m.userData.tail.rotation.y=Math.sin(t*6+o.ph)*.35}
  else{o.m.rotation.x=Math.sin(t+o.ph)*.2+o.v*.002}
  if(o.type!=='star'&&!o.barco){const x=o.m.position.x,z=o.m.position.z;if(!o.solto)o.m.rotation.z=(onda(x+.5,z)-onda(x-.5,z))*1.6;voa(o,dt);if(o.solto){o.m.position.x+=o.solto.x;o.m.position.y+=o.solto.y;o.m.position.z+=o.solto.z}}}
 boat.position.set((bx-180)/30,F.y-(state==='virando'||tombou&&state==='lose'?Math.min(1,virouT/2)*.9:0),0);
 boat.rotation.x=F.arf;
 if(state!=='virando'&&!(tombou&&state==='lose'))boat.rotation.z=(state==='menu'?0:leme-(dif==='impossivel'?E.tomba*.55:0))+F.rolo;
 boat.visible=!(state==='play'&&inv>0&&Math.floor(t*10)%2);
 ondula(t);
 if(partindo){ /* o porto de onde saímos fica para trás */
  saidaZ+=dt*(state==='sair'?Math.min(flow,(t-saiu)*1.6):flow);gate.position.z=saidaZ;gate.visible=state!=='menu';
  if(state!=='sair'&&(saidaZ>90||GOAL-dist<480))atraca()}
 if(!partindo){gate.position.z=-(GOAL-dist)*.35;gate.visible=state!=='menu'&&gate.position.z>-165}
 animaFogos(dt);clima(dt);ajustaSom();eventosRio(dt);eventosMata(dt);
 if(TEMA==='macacos'&&gate.visible)for(const g of portos)if(g&&g.visible)for(const c of g.userData.cav)patrulha(c,t);
 shake=Math.max(0,shake-dt);
 {const fb=camera.aspect<.8?68:55,fa=fb+(state==='play'?Math.max(0,Math.min(6,(solo()-1)*5)):0);if(Math.abs(camera.fov-fa)>.05){camera.fov+=(fa-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix()}}
 if(state==='menu'){const q=2.05+Math.sin(t*.25)*.3;camera.position.set(Math.sin(q)*11,4.3,Math.cos(q)*11);camera.lookAt(0,-.9,.25)}
 else{const[cy,cz,lx,lf,oy,oz]=vista();
  /* a vista sobe com o casco, mas a reboque: o barco sobe na onda primeiro */
  camAlvo.set(boat.position.x*lf+lx+Math.sin(t*60)*shake*.22*((tipo==='navio'||tipo==='tema')?.55:tipo==='lancha'?1:.8),
   cy+F.y*.5+Math.sin(t*1.07)*.06+Math.sin(t*1.93+.7)*.025,cz);
  olhaAlvo.set(boat.position.x*lf,oy,oz);
  const k=state==='atracar'||state==='win'?THREE.MathUtils.smoothstep(t-chegou,0,5):0;
  /* A câmera não é parafusada no casco: ela chega um pouco depois, e o vertical
     mais devagar que o horizontal. O barco sobe na onda primeiro, a vista depois —
     é esse atraso pequeno que dá a sensação de estar dentro do barco, e não de
     estar olhando um vídeo dele. */
  if(state==='play'||state==='atracar'||state==='win'){
   const kx=1-Math.exp(-dt*4.6),ky=1-Math.exp(-dt*2.1);
   camSuave.x+=(camAlvo.x-camSuave.x)*kx;camSuave.z+=(camAlvo.z-camSuave.z)*kx;
   camSuave.y+=(camAlvo.y-camSuave.y)*ky;
  } else camSuave.copy(camAlvo);
  olhaSuave.lerp(olhaAlvo,1-Math.exp(-dt*9));
  camV.copy(camSuave);olhaV.copy(olhaSuave);
  camera.position.copy(camV.lerp(CAM_PORTO,k));camera.lookAt(olhaV.lerp(OLHA_PORTO,k));
  if(state==='sair'){ /* a câmera começa na frente do barco, vendo o porto, e gira até a popa */
   const m=THREE.MathUtils.smoothstep(t-saiu,1.8,SAIDA),q=2.75+(.23-2.75)*m;
   ateS.set(Math.sin(q)*4.6,6-.4*m,Math.cos(q)*(13-4.4*m));
   camera.position.set(ateS.x+(boat.position.x*lf+lx-Math.sin(.23)*4.6)*m,ateS.y+(cy-5.6)*m,ateS.z+(cz-8.4)*m);
   camera.lookAt(olhaS.copy(OLHA_SAIDA).lerp(olhaV,m))}}
 animaBotos(dt,flow);animaFesta();cine(dt);desenhaMata();renderer.info.reset();renderer.render(scene,camera);
 if(mediaQ.on){mediaQ.c+=renderer.info.render.calls;mediaQ.t+=renderer.info.render.triangles;mediaQ.n++}
}
menu();paintFlag();
/* tela de carregamento: monta tudo na placa de vídeo antes de liberar, para nada ser preparado no meio da viagem */
const respira=()=>new Promise(r=>setTimeout(r,30));
async function preparar(){
 const carga=async(p,txt)=>{const c=$('carregando');if(!c)return;$('navio').style.transform='translateX('+p+'%)';c.querySelector('span').textContent=txt+' '+p+'%';await respira()};
 await carga(10,'Carregando a foto…');
 {const l=SONS_DO_TEMA();for(let i=0;i<l.length;i++){cru(...l[i]);if(i%4===0)await carga(Math.round(10+i/l.length*2),'Afinando os sons…')}}
 for(let i=0;i<FASES.length;i++){mostraPorto(i);await carga(12+i*2,'Construindo os portos…')}
 mostraPorto(fase);
 const temp=['star','log','croc'].map(tp=>add(tp,180,-200));fogo();
 const antes=[],texturas=new Set();
 scene.traverse(o=>{antes.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false;
  for(const m of[].concat(o.material||[])){for(const v of Object.values(m))if(v&&v.isTexture&&!v.isRenderTargetTexture&&v.image)texturas.add(v);
   for(const u of Object.values(m.uniforms||{}))if(u.value&&u.value.isTexture&&!u.value.isRenderTargetTexture&&u.value.image)texturas.add(u.value)}});
 await carga(25,'Preparando barcos e mata…');
 desenhaMata();
 renderer.compile(scene,camera);
 const lista=[...texturas];
 for(let i=0;i<lista.length;i++){renderer.initTexture(lista[i]);if(i%6===0)await carga(40+Math.round(40*i/lista.length),'Pintando o rio e a floresta…')}
  await carga(85,'Chamando os bichos da mata…');preparaExtra('paisagemManha',()=>PAISAGEM.manha());
 await carga(86,'Arrumando o porto…');
 renderer.render(scene,camera);
 for(const[o,v,f]of antes){o.visible=v;o.frustumCulled=f}
 for(const o of temp){scene.remove(o.m);things.splice(things.indexOf(o),1)}
 for(const f of fogos.splice(0)){scene.remove(f.m);f.m.geometry.dispose()} /* o material fica: os próximos fogos não engasgam */
}
/* ---------- botos e tucuxi: dois animais de verdade ---------- */
function criaBoto(i,cor){
 const tucuxi=i===2,g=new THREE.Group();
 const pele=new THREE.MeshPhysicalMaterial({color:cor,roughness:.28,clearcoat:.75,clearcoatRoughness:.4,side:THREE.DoubleSide,...(TEMA==='halloween'?{emissive:0x9a90d0,transparent:true,opacity:.75}:{})});perfilMaterial(pele);
 const lathe=pts=>{const geo=new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),18);geo.rotateX(-Math.PI/2);return geo};
 const corpoPts=tucuxi?[[.004,-.8],[.045,-.7],[.085,-.52],[.13,-.28],[.15,-.05],[.14,.16],[.115,.3],[.095,.34]]
  :[[.004,-.8],[.05,-.7],[.09,-.52],[.15,-.28],[.185,-.05],[.175,.16],[.145,.3],[.12,.34]];
 mesh(lathe(corpoPts),pele,0,0,0,g);
 /* cabeça própria: o boto vira a cabeça para os lados; melão, olhos pequenos e focinho por espécie */
 const cabeca=new THREE.Group();cabeca.position.set(0,.01,-.3);g.add(cabeca);
 const cabPts=tucuxi?[[.11,0],[.12,.05],[.1,.12],[.068,.2],[.045,.32],[.025,.44],[.004,.52]]
  :[[.145,0],[.155,.06],[.13,.14],[.09,.24],[.055,.38],[.038,.55],[.02,.68],[.004,.74]];
 mesh(lathe(cabPts),pele,0,0,0,cabeca);
 const E=(m,x,y,z,a,b,c,pa)=>{const o=mesh(ball,m,x,y,z,pa);o.scale.set(a,b,c);o.castShadow=false;return o};
 E(pele,0,.085,-.2,.115,.095,.15,cabeca); /* melão */
 const olhoB=mat({color:0x120c0a,roughness:.12});
 for(const sd of[-1,1])E(olhoB,sd*(tucuxi?.085:.095),.02,-.27,.018,.018,.018,cabeca);
 const nadadeira=(pts,esp,rx,ry,rz,x,y,z)=>{const sh=new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1])));const geo=new THREE.ExtrudeGeometry(sh,{depth:esp,bevelEnabled:false});geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));geo.translate(x,y,z);return mesh(geo,pele,0,0,0,g)};
 if(tucuxi)nadadeira([[-.14,0],[.15,0],[.03,.13],[-.05,.09]],.028,0,Math.PI/2,0,0,.125,.02); /* barbatana triangular */
 else nadadeira([[-.34,0],[.3,0],[.12,.05],[-.12,.065],[-.26,.03]],.03,0,Math.PI/2,0,0,.165,.02); /* crista baixa e longa */
 const peitorais=[];
 for(const sd of[-1,1]){const piv=new THREE.Group();piv.position.set(sd*.13,-.06,-.3);piv.userData.sd=sd;g.add(piv);peitorais.push(piv);
  const sh=new THREE.Shape([[0,0],[sd*.3,-.05],[sd*.34,-.15],[sd*.18,-.22],[0,-.13]].map(q=>new THREE.Vector2(q[0],q[1])));
  const geo=new THREE.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false});geo.rotateX(-Math.PI/2);
  const m=mesh(geo,pele,sd*.03,0,0,piv);m.rotation.z=-sd*.15}
 const cauda=new THREE.Group();cauda.position.set(0,0,.7);g.add(cauda);
 {const sh=new THREE.Shape([[0,.15],[.3,-.07],[.15,-.16],[.02,-.06],[-.15,-.16],[-.3,-.07]].map(q=>new THREE.Vector2(q[0],q[1])));
  const geo=new THREE.ExtrudeGeometry(sh,{depth:.025,bevelEnabled:false});geo.rotateX(-Math.PI/2);geo.translate(0,0,.1);
  mesh(geo,pele,0,0,0,cauda)}
 g.scale.setScalar(i===0?1.14:i===1?1:.8);
 g.userData={k:-1,cauda,peitorais,cabeca,tipo:tucuxi?'tucuxi':'boto',fase:Math.random()*6.28};
 g.visible=false;scene.add(g);return g;
}
const botos=(T.boto||[0xe59cae,0xd8a2ac,0x8fa3ad]).map((c,i)=>criaBoto(i,c));
let proxBoto=1.5;
function salta(){const perto=partindo||gate.visible&&gate.position.z>-30,lado=perto||Math.random()<.5?-1:1,z=-3-Math.random()*9;
 const n=1+Math.floor(Math.random()*3);
 if(AC&&!mudo&&state!=='menu')toca('boto_sopro',.34,{at:.35,rate:vario(.1)});
 botos.forEach((o,i)=>{if(i<n)Object.assign(o.userData,{k:-i*.28,x:lado*(4.5+Math.random()*.5),z:z+i*1.1,antes:-1,modo:o.userData.tipo==='tucuxi'?(Math.random()<.8?'salto':'rolar'):(Math.random()<.35?'salto':'rolar')})})}
function animaBotos(dt,flow){
 if((proxBoto-=dt)<=0&&state!=='virando'){salta();proxBoto=state==='menu'?4+Math.random()*3:7+Math.random()*7}
 for(const o of botos){const u=o.userData;if(u.k<=-1&&u.antes===undefined){o.visible=false;continue}
  const dur=(u.modo==='rolar'?2.8:1.3)/(u.tipo==='tucuxi'?1.2:1);u.k+=dt/dur;u.z+=(flow*.12-(u.modo==='rolar'?1.15:1.7))*dt;const k=u.k;
  if(k>=1){o.visible=false;u.k=-1;delete u.antes;continue}
  o.visible=k>0;if(!o.visible)continue;
  let y;
  if(u.modo==='rolar'){ /* boto de verdade: nada lento, rolando na superfície, raramente salta */
   y=-.3+Math.sin(k*Math.PI)*.34;o.position.set(u.x,y,u.z);
   o.rotation.set(Math.sin(k*Math.PI*2+u.fase)*.5,0,Math.sin(k*Math.PI*2+u.fase+1.2)*.16);
   if(u.cabeca)u.cabeca.rotation.y=Math.sin(t*.9+u.fase+k*5)*.22;
   if(u.antes<-.2&&y>=-.2){jorro(u.x,.06,u.z,10,1.1);anel(u.x,u.z,.7,.55);toca('botoS',.3,{rate:vario(.15)})}
   else if(u.antes>=-.2&&y<-.2&&k>.85){jorro(u.x,.06,u.z,10,1.1);anel(u.x,u.z,.7,.55)}
  }else{ /* tucuxi salta com facilidade, rápido e baixo */
   const h=u.tipo==='tucuxi'?1.12:1.3;y=-.5+Math.sin(k*Math.PI)*h;o.position.set(u.x,y,u.z);
   o.rotation.set(Math.cos(k*Math.PI)*.95,0,0);
   if(u.cabeca)u.cabeca.rotation.y=Math.sin(u.fase)*.06;
   if(u.antes<0===y>=0){jorro(u.x,.08,u.z,22,1.7);anel(u.x,u.z,1.1,.9);toca('mergulho',.4,{rate:vario(.2)})}}
  u.antes=y;
  if(u.cauda)u.cauda.rotation.x=Math.sin(t*3.6+u.fase+k*10)*(u.modo==='rolar'?.42:.16);
  for(const pv of u.peitorais||[]){const sd=pv.userData.sd;pv.rotation.z=sd*(u.modo==='rolar'?.12+Math.sin(t*2.3+u.fase)*.2:-.25)}
 }}

/* ---------- noite de festa na chegada: cada cidade tem a sua ---------- */
const emFesta=()=>state==='atracar'||state==='win';
const festas=[];let festejou=false;
const RELATO={natal:['Em Parintins, os sinos da catedral anunciam: os presentes chegaram pelo rio!','No Mocambo, as crianças esperavam no flutuante com lanternas acesas.','Barreirinha montou o presépio na praça. Só faltava você.','Em Maués, a ceia tem guaraná gelado e um lugar guardado para o comandante.','Na praia de Nhamundá, até o boto apareceu de gorro para ver a festa.','Última parada antes da meia-noite: o mel já está na mesa e o saco está vazio!'],zumbi:['A catedral virou abrigo — e muralha. Os sinos se calaram para não atrair os mortos.','O Mocambódromo caiu. Quem escapou espera no flutuante há três dias, em silêncio.','A praça é ruínas. A resistência segura o muro enquanto as famílias embarcam.','Na matriz redonda, fumaça de guaraná seco cobre a fuga dos últimos sobreviventes.','A névoa verde cobre a praia. Um sinalizador baixo avisa: ainda há gente viva.','Você e os sobreviventes conseguiram chegar em um local seguro. Façam silêncio e lutem pelas suas vidas.'],
 macacos:['A catedral é ruína vigiada por gorilas. O capitão anota nomes em silêncio.','O Mocambódromo virou arena dos macacos. Tambores baixos anunciam um humano.','Na jaula do trapiche, um prisioneiro sussurra: “Não se demore aqui”.','Os macacos tomaram a cidade e o guaraná. Nas ruas, só ruínas e patrulhas.','Lanças apontam da praia arruinada. Um velho orangotango manda baixar… por enquanto.','Você e os sobreviventes conseguiram chegar em um local seguro. Façam silêncio e lutem pelas suas vidas.']};
function montaCerco(n){const G=new THREE.Group(),anima=[],fachos=[];G.visible=false;gate.add(G);const zumbi=TEMA==='zumbi';
 const aditivo=cor=>new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity:.9,depthWrite:false,fog:false,blending:THREE.AdditiveBlending});
 const fumC=new THREE.MeshBasicMaterial({color:0x555a52,transparent:true,opacity:.26,depthWrite:false});
 const chamas=FOGUEIRAS.map(([x,y,z],i)=>{const f=new THREE.Group();
  for(let j=0;j<3;j++){const b=mesh(new THREE.SphereGeometry(.16+j*.07,8,6),fumC,0,.25+j*.3,0,f);b.scale.y=1.3;b.castShadow=false}
  f.position.set(x,y+(zumbi?.6:1.6),z);G.add(f);return f});
 anima.push(()=>chamas.forEach((f,i)=>{const k=1+Math.sin(t*2+i*2.1)*.15;f.scale.set(k,1+Math.sin(t*1.3+i)*.2,k)}));
 /* fagulhas subindo das fogueiras */
 const q=FOGUEIRAS.length*14,pos=new Float32Array(q*3),cores=new Float32Array(q*3),c=new THREE.Color();
 for(let i=0;i<q;i++){c.set(i%3?0xff6a10:0xffc040).toArray(cores,i*3)}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(pos,3));lg.setAttribute('color',new THREE.BufferAttribute(cores,3));
 const luzes=new THREE.Points(lg,new THREE.PointsMaterial({size:.22,map:gotaT,vertexColors:true,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));luzes.frustumCulled=false;/* fagulhas fora de cena: só fumaça */
 anima.push(()=>{for(let i=0;i<q;i++){const[x,y,z]=FOGUEIRAS[i%FOGUEIRAS.length],k=(t*(.35+(i%5)*.07)+i*.137)%1;
   pos[i*3]=x+Math.sin(i*7+t*2)*.35*k;pos[i*3+1]=y+(zumbi?.8:1.8)+k*2.6;pos[i*3+2]=z+Math.cos(i*3+t)*.3*k}lg.attributes.position.needsUpdate=true});
 /* sem holofotes nem fogos: só fumaça, vigia e silêncio */
 return{G,aviso:zumbi?'🧟 Você e os sobreviventes conseguiram chegar em um local seguro. Façam silêncio e lutem pelas suas vidas.':'🦍 Vocês e os sobreviventes conseguiram chegar em um local seguro. Façam silêncio — eles estão ouvindo.',fogo:[0xff2a12],luzes,fachos,anima}}
/* boi-bumbá de festa: saia de pano, cabeça com chifres e enfeite na testa */
function boiBumba(couro,saia,enfeite,x,y,z,e=1){if(tematico){const o=mascote();o.position.set(x,y,z);o.scale.setScalar(e);o.userData={y,x};return o}
 const g=new THREE.Group(),m=c=>new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.22}),C=m(couro),S=m(saia),E=m(enfeite),N=m(0x1a1a1a),H=m(0xe8dcc0);
 const p=(ge,ma,px,py,pz)=>mesh(ge,ma,px,py,pz,g);
 p(new THREE.CylinderGeometry(.62,.82,.55,14,1,true),S,0,.3,0).scale.z=.7;S.side=THREE.DoubleSide;
 p(new THREE.SphereGeometry(.7,14,10),C,0,.8,0).scale.set(1,.62,.66);p(new THREE.TorusGeometry(.64,.06,6,24),E,0,.56,0).rotation.x=Math.PI/2;
 p(new THREE.SphereGeometry(.34,12,9),C,0,1.12,.55).scale.set(1,1.05,.95);p(new THREE.SphereGeometry(.2,10,8),H,0,.98,.82).scale.set(1,.7,.8);
 for(const d of[-1,1]){const h=p(new THREE.ConeGeometry(.08,.55,8),H,d*.36,1.47,.55);h.rotation.z=-d*.8;p(new THREE.ConeGeometry(.1,.3,6),C,d*.4,1.17,.52).rotation.z=-d*1.6;
  p(new THREE.SphereGeometry(.05,8,6),N,d*.14,1.17,.86);p(new THREE.SphereGeometry(.03,6,5),N,d*.07,.99,.99)}
 p(new THREE.OctahedronGeometry(.11),E,0,1.34,.83);p(new THREE.CylinderGeometry(.03,.05,.6,6),E,0,.95,-.68).rotation.x=-.9;
 g.position.set(x,y,z);g.scale.setScalar(e);g.userData={y,x};return g}
function montaFesta(n){if(APOCALIPSE)return montaCerco(n);const G=new THREE.Group(),anima=[],pos=[],cores=[],c=new THREE.Color();G.visible=false;gate.add(G);
 const fio=(a,b,q,tons,barriga=0)=>{for(let i=0;i<=q;i++){const u=i/q;pos.push(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*barriga,a[2]+(b[2]-a[2])*u);
   c.set(T.fogo?T.fogo[i%T.fogo.length]:tons[i%tons.length]);cores.push(c.r,c.g,c.b)}};
 const varal=(x0,x1,y,z,tons)=>{for(let x=x0;x<x1-.1;x+=4.4){const xf=Math.min(x1,x+4.4);fio([x,y,z],[xf,y,z],16,tons,.45)}};
 const fachos=[],facho=(x,y,z,cor)=>{const ge=new THREE.CylinderGeometry(1.5,.08,24,18,1,true);ge.translate(0,12,0);
  const a=ge.attributes.position,v=[];for(let k=0;k<a.count;k++){const f=Math.pow(1-a.getY(k)/24,1.4);v.push(f,f,f)}ge.setAttribute('color',new THREE.Float32BufferAttribute(v,3));
  const o=new THREE.Mesh(ge,new THREE.MeshBasicMaterial({color:cor,vertexColors:true,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
  o.position.set(x,y,z);o.userData=fachos.length;o.frustumCulled=false;G.add(o);fachos.push(o)};
 /* os bois dançam: pulam, giram de um lado para o outro e avançam um no outro */
 const danca=(bois)=>{bois.forEach(b=>G.add(b));anima.push(()=>bois.forEach((b,i)=>{const u=t*3.4+i*1.7;b.position.y=b.userData.y+Math.abs(Math.sin(u))*.22;b.rotation.y=Math.sin(t*1.3+i*2.4)*.8;b.position.x=b.userData.x+Math.sin(t*.8+i*Math.PI)*.45}))};
 let aviso,fogo_=[0xff2a35,0x2f7dff,0xffd23f];const ouro=[0xffc45a],boi=[0xff3038,0xffd36a,0x3d8bff,0xffd36a];
 if(n===0){aviso='🎆 Noite de festival em Parintins!';
  varal(-17.6,17.6,4.15,-19.7,boi);
  /* catedral: empena, cunhais e torre */
  const z=-24.85;fio([-4.9,6.3,z],[-1.7,7.85,z],18,ouro);fio([-1.7,7.85,z],[1.5,6.3,z],18,ouro);
  for(const x of[-4.9,1.5])fio([x,1.1,z],[x,6.1,z],20,ouro);
  for(const x of[1.8,3.5])fio([x,1.1,-24.95],[x,11.3,-24.95],38,ouro);
  for(const y of[7.45,8.45,9.92,11.32])fio([1.8,y,-24.95],[3.5,y,-24.95],8,ouro);
  fio([-11.1,3.62,-21.45],[-4.9,3.62,-21.45],32,ouro);
  for(const[dx,cor]of[[-7,0xff2630],[-3,0xff2630],[3,0x2f7dff],[7,0x2f7dff]])facho(9+dx,6,-41,cor)}
 if(n===1){aviso='🎆 Festival do Mocambo: Touro Branco no Mocambódromo!';fogo_=[0xff8a1e,0xffffff,0xffd23f];
  const lj=[0xff8a1e,0xfff4e0],lx=[0xb070ff,0xffffff];varal(-16,13,4,-19.9,lj);
  for(const s of[-1,1]){fio([-3+s*3.2,1.2,-27.7],[-3+s*3.2,5.4,-27.7],22,lx);fio([-3+s*1.9,5.4,-27.7],[-3+s*3.2,5.4,-27.7],6,lx)}
  fio([-5,4.2,-27.75],[-3,5.55,-27.75],14,lj);fio([-3,5.55,-27.75],[-1,4.2,-27.75],14,lj);
  for(let i=0;i<=40;i++){const q=i/40*Math.PI;fio([-3+Math.cos(q)*2.75,4.6+Math.sin(q)*2.75,-28.2],[-3+Math.cos(q)*2.75,4.6+Math.sin(q)*2.75,-28.2],1,[i%2?0xff8a1e:0xfff4e0])}
  for(const[x,cor]of[[-12,0xff7a10],[-8,0xfff2d0],[2,0xfff2d0],[6,0x9a50ff]])facho(x,2,-31,cor);
  danca([boiBumba(0xf4f1ea,0xf07b16,0xffc21e,-5,1.2,-25.5,1.35),boiBumba(0x6b3f22,0x5a3f9e,0x36d0c0,-.8,1.2,-25.5,1.2)])}
 if(n===2){aviso='🎆 Festival de Barreirinha: Touro Branco × Touro Preto!';fogo_=[0xffffff,0xffd23f,0xff5a5a];
  varal(-16,17,4,-19.9,[0xffffff,0xffc45a]);const z=-26.1,cx=-3;
  fio([cx-2.7,5.25,-27.05],[cx-.8,6.25,-27.05],12,ouro);fio([cx+.8,6.25,-27.05],[cx+2.7,5.25,-27.05],12,ouro);
  for(const x of[cx-.8,cx+.8])fio([x,4.6,-26.15],[x,9.2,-26.15],28,ouro);fio([cx-.8,9.25,-26.15],[cx,10.9,-26.15],10,ouro);fio([cx,10.9,-26.15],[cx+.8,9.25,-26.15],10,ouro);
  for(const[x0,x1,za,y]of[[-11.6,-5.6,-25.95,2.95],[-.4,5.6,-25.95,2.95],[-5.5,-.5,-25.15,3.28]])fio([x0,y,za],[x1,y,za],36,ouro);
  for(const[x,cor]of[[-13,0xffffff],[-9,0xff3040],[4,0xff3040],[9,0xffffff]])facho(x,2,-33,cor);
  danca([boiBumba(0xf4f1ea,0xc91f27,0xffc21e,-6.6,.95,-22,1.3),boiBumba(0x17171b,0x1656c4,0xf2f2f2,.8,.95,-22,1.3)])}
 if(n===3){aviso='🎆 Festa do Guaraná em Maués!';fogo_=[0xff2a20,0x40e060,0xffffff];
  const gu=[0xff3020,0xff3020,0xffffff,0x40d858],cx=-2.6,cz=-28;varal(-16,14,4,-19.9,gu);
  for(const[r,y]of[[4.6,2.9],[3.2,4.5]])for(let i=0;i<60;i++){const q=-1.5+i*.05;fio([cx+Math.sin(q)*r,y,cz+Math.cos(q)*r],[cx+Math.sin(q+.025)*r,y,cz+Math.cos(q+.025)*r],1,[0xffd36a])}
  fio([cx,4.45,-21.2],[cx-4,1.6,-20],26,gu);fio([cx,4.45,-21.2],[cx+4,1.6,-20],26,gu);
  for(const[x,cor]of[[-12,0xff3020],[-8,0x40d858],[3,0x40d858],[7,0xff3020]])facho(x,2,-33,cor)}
 if(n===4){aviso='🎆 Festa do Tucunaré na Praia da Liberdade!';fogo_=[0x30d0ff,0xffd23f,0x50e070];
  const pr=[0xffd36a,0x30d0ff,0xffd36a,0x50e070];varal(-17,-9,3.2,-19.2,pr);varal(7,16,3.2,-19.2,pr);
  fio([-1.6,1,-26.9],[-1.6,8.5,-26.9],36,ouro);fio([-7.3,3.7,-26.8],[-5,5.25,-26.8],14,ouro);fio([-5,5.25,-26.8],[-2.7,3.7,-26.8],14,ouro);
  fio([9.2,4.72,-25.7],[13.8,4.72,-25.7],26,pr);
  for(const[x,cor]of[[9.2,0xff30a0],[10.6,0x30d0ff],[12.4,0x50e070],[13.8,0xffd23f]])facho(x,1.5,-28,cor);
  /* tucunarés saltando dos dois lados do porto */
  const corpoM=new THREE.MeshLambertMaterial({color:0xe0b020,emissive:0x604800}),listra=new THREE.MeshLambertMaterial({color:0x1f4a22});
  const peixes=[[-7.5,-12],[-11,-8],[10.5,-13],[13,-9]].map(([x,z],i)=>{const f=new THREE.Group();
   mesh(new THREE.SphereGeometry(.6,12,8),corpoM,0,0,0,f).scale.set(.35,.65,1.5);mesh(new THREE.ConeGeometry(.34,.55,4),corpoM,0,0,-1.1,f).rotation.x=Math.PI/2;
   for(const d of[-.3,.1,.45])mesh(new THREE.SphereGeometry(1,8,6),listra,0,.06,d,f).scale.set(.23,.36,.07);
   f.userData={x,z,i};G.add(f);return f});
  anima.push(()=>peixes.forEach(f=>{const u=f.userData,k=(t*.55+u.i*.31)%1,h=k<.6?Math.sin(k/.6*Math.PI):-1;f.visible=h>0;f.position.set(u.x,h*2.2-.2,u.z+k*2);f.rotation.x=-Math.cos(k/.6*Math.PI)*.9;f.rotation.y=u.i%2?.9:-.9}))}
 if(n===5){aviso='🎆 Festa do Mel: Mina de Ouro e Tira Fama!';fogo_=[0xffc21e,0xf2e6a0,0x2f7dff];
  const mel=[0xffb020,0xffe080];varal(-17,17,3.9,-19.4,mel);
  fio([-5.6,4.5,-26.7],[-3,6,-26.7],16,ouro);fio([-3,6,-26.7],[-.4,4.5,-26.7],16,ouro);for(const x of[-5.5,-.5])fio([x,1.1,-26.8],[x,4.4,-26.8],18,ouro);
  for(const[x,cor]of[[-12,0xffb020],[-8,0xffb020],[4,0x2f7dff],[8,0x2f7dff]])facho(x,2,-33,cor);
  danca([boiBumba(0xf0b81e,0x3a2600,0xfff0a0,-7,.95,-22,1.3),boiBumba(0xf4f1ea,0x0f55c9,0xffd23f,6.6,.95,-22,1.3)]);
  /* enxame de abelhas sem ferrão, brilhando em volta do pote de mel */
  const q=70,bp=new Float32Array(q*3),bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(bp,3));
  const ab=new THREE.Points(bg,new THREE.PointsMaterial({color:0xffd84a,size:.3,map:gotaT,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));ab.frustumCulled=false;G.add(ab);
  anima.push(()=>{for(let i=0;i<q;i++){const v=t*(.6+(i%7)*.12)+i*2.4,r=1.1+(i%5)*.35;bp[i*3]=2.2+Math.cos(v)*r;bp[i*3+1]=2.8+Math.sin(v*1.7+i)*1.1;bp[i*3+2]=-21.3+Math.sin(v)*r*.5}bg.attributes.position.needsUpdate=true})}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(cores,3));
 const luzes=new THREE.Points(lg,new THREE.PointsMaterial({size:.62,map:gotaT,vertexColors:true,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
 luzes.frustumCulled=false;G.add(luzes);
 if(TEMA==='natal'){const a=pinheiro(3.4,48);a.position.set(-10.5,.9,-20.6);G.add(a);const voa=entrega(G,()=>({x:boat.position.x-gate.position.x,z:boat.position.z-gate.position.z}));anima.push(()=>voa(t))}
 return{G,aviso:tematico?T.chegada:aviso,fogo:T.fogo||fogo_,luzes,fachos,anima}}
function animaFesta(){const f=emFesta(),mostra=gate.visible&&(f||noite>.05&&state!=='play'&&state!=='sair'&&state!=='menu');
 festas.forEach((x,i)=>x&&(x.G.visible=mostra&&i===fase));if(!mostra){festejou=f;return}
 const F=festas[fase]||(festas[fase]=montaFesta(fase));F.G.visible=true;
 if(f&&!festejou)avisa(F.aviso);festejou=f;
 const k=Math.min(1,noite/.9);F.luzes.material.opacity=k;
 for(const o of F.fachos){o.material.opacity=.5*k;o.rotation.z=Math.sin(t*.7+o.userData*1.9)*.55;o.rotation.x=Math.sin(t*.5+o.userData)*.2-.1}
 for(const a of F.anima)a()}

const natal=TEMA==='natal'?ceuDeNatal(scene):null;
const clock=new THREE.Clock();
/* ---------- fluidez ----------
   0: tudo cheio · 1: sombra e reflexo se revezam (um em cada quadro) · 2 a 4: imagem um pouco menos nítida.
   Só desce se o aparelho não der conta; sobe de volta quando sobra folga. Nada sai do jogo. */
const ESCALA=[1,1,.85,.75,.667],nitidez=renderer.getPixelRatio();
let ajuste=0,quadro=0,soma=0,amostras=0,folga=0,subiu=false,teto=0,ultimo=0;
const mediaQ={on:0,c:0,t:0,n:0};
/* three zera o info a cada render(): com reflexo e sombra dentro do quadro isso
   perde metade da conta. Zeramos uma vez por quadro e somamos tudo. */
renderer.info.autoReset=false;
/* janela deslizante para olhar a cauda (p95) e não só a média */
const histQ=[];let histQi=0,degrauEm=0,PESO_PART=1;
/* a sombra do sol é refeita a cada N quadros: no leve dá para espaçar bastante */
let cadSombra=1,passoAgua=0;
let qualidade='auto';try{const q0=localStorage.getItem('parintins-qualidade');if(['auto','alta','media','leve'].includes(q0))qualidade=q0}catch(e){}
let turbo=false;try{turbo=localStorage.getItem('parintins-turbo')==='1'}catch(e){}
const NIVEL_Q={alta:0,media:2,leve:4};
const DESC_Q={auto:'Automático: o visual aprimorado fica no meio-termo e o jogo reduz sozinho apenas se o aparelho travar.',alta:'Alta hiper-realista (pesada): resolução maior, reflexo da água em alta definição, sombras densas, materiais mais ricos e mata bem mais cheia. Pode aquecer e gastar mais bateria.',media:'Média: meio-termo entre a leve atual e a alta — visual bem melhor sem pesar tanto.',leve:'Leve: exatamente o visual atual, para aparelhos fracos.'};
function pintaConfig(){document.querySelectorAll('[data-q]').forEach(b=>b.classList.toggle('on',b.dataset.q===qualidade));document.querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',b.dataset.s===sensibilidade));document.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===(botoesVirar?'1':'0')));document.querySelectorAll('[data-turbo]').forEach(b=>b.classList.toggle('on',b.dataset.turbo===(turbo?'1':'0')));document.querySelectorAll('.descQualidade').forEach(e=>e.textContent=DESC_Q[qualidade]);const pf=$('perfilAtual');if(pf)pf.textContent='· '+({alta:'Hiper-realista',media:'Média',leve:'Leve',auto:'Automático'})[qualidade]}
let aguaRes=512;
/* O reflexo da água é o passe mais caro do jogo: ele desenha a cena inteira de novo.
   Agora pula a gente, os bichos, os obstáculos e as fagulhas, e roda menos vezes
   nos aparelhos fracos — o rio continua espelhado, sem custar um quadro inteiro. */
function envolveAgua(){const r=water.onBeforeRender;
 water.onBeforeRender=function(...a){/* o espelho da água é o passe mais caro do jogo: desenha a cena inteira de novo.
    Em quadro alternado ninguém percebe (a água já está sempre em movimento) e o
    custo do jogo cai quase à metade; apertando, cai para um em cada quatro. */
  const passo=passoAgua||(turbo?6:(ajuste>=2?4:2));if(quadro%passo)return;
  const esconde=[];
  for(const o of foraDoReflexo)if(o&&o.visible){o.visible=false;esconde.push(o)}
  if(gate.visible&&gate.position.z<-55){gate.visible=false;esconde.push(gate)}
  for(const q of things)if(q.m.visible){q.m.visible=false;esconde.push(q.m)}
  for(const o of scene.children)if((o.isPoints||o.isSprite)&&o.visible){o.visible=false;esconde.push(o)}
  try{r.apply(this,a)}finally{for(const o of esconde)o.visible=true}}}
function trocaAgua(res){if(res===aguaRes)return;const velha=water,nova=montaAgua(res,velha);scene.remove(velha);scene.add(nova);water=nova;envolveAgua();velha.material.dispose();velha.dispose();aguaRes=res}
envolveAgua();
function criaAmbienteGrafico(){try{
 const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');
 const rgbS=ss=>{const a=ss.split(',').map(v=>Math.round(Math.max(0,Math.min(1,+v||0))*255));return `rgb(${a[0]},${a[1]},${a[2]})`};
 const rgbH=n=>`rgb(${(n>>16)&255},${(n>>8)&255},${n&255})`;
 const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,rgbS(T.ceu[2]));gr.addColorStop(.42,rgbS(T.ceu[1]));gr.addColorStop(.56,rgbS(T.ceu[0]));gr.addColorStop(.60,rgbH(T.sol));gr.addColorStop(.64,rgbH(T.agua||0x3a4a22));gr.addColorStop(1,rgbH(0x24351a));g.fillStyle=gr;g.fillRect(0,0,512,256);
 const sol=g.createRadialGradient(340,132,4,340,132,90);sol.addColorStop(0,'rgba(255,250,220,1)');sol.addColorStop(.25,'rgba(255,220,150,.75)');sol.addColorStop(1,'rgba(255,210,130,0)');g.fillStyle=sol;g.fillRect(220,20,240,220);
 const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;
 const pm=new THREE.PMREMGenerator(renderer);const rt=pm.fromEquirectangular(t);pm.dispose();t.dispose();return rt.texture;
}catch(e){return null}}
function aplicaPerfilGrafico(){
 nivelGrafico=qualidade==='alta'?2:qualidade==='leve'?0:qualidade==='media'?1:(ajuste>=4?0:1);
 /* no leve e no médio (e sempre no turbo) a mata distante vira cartão pintado */
 /* os cartões só entram no modo turbo: fora dele a mata aparece inteira até a névoa */
 impostorLigado=turbo;IMPOSTOR_DIST=70;
 renderer.toneMappingExposure=nivelGrafico>=2?1.08:nivelGrafico===1?1:.95;
 const pr=nivelGrafico>=2?nitidezAlta:nitidez*ESCALA[ajuste];
 if(Math.abs(renderer.getPixelRatio()-pr)>.001){renderer.setPixelRatio(pr);resize()}
 const tamS=turbo?1024:nivelGrafico>=2?2048:nivelGrafico===1?1536:1024;
 if(sun.shadow.mapSize.x!==tamS){sun.shadow.mapSize.set(tamS,tamS);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}renderer.shadowMap.needsUpdate=true}
 const tipoS=THREE.PCFShadowMap;
 if(renderer.shadowMap.type!==tipoS){renderer.shadowMap.type=tipoS;scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(m)m.needsUpdate=true})}
 sun.shadow.radius=nivelGrafico>=2?4:nivelGrafico===1?2:1;
 cadSombra=turbo?4:nivelGrafico>=2?(ajuste?2:1):nivelGrafico===1?2:3;
 trocaAgua(nivelGrafico>=2?1024:nivelGrafico===1?768:512);
 {const segW=nivelGrafico>=2?64:nivelGrafico===1?48:32,segH=nivelGrafico>=2?32:nivelGrafico===1?24:16;
  if(sky.geometry.parameters?.widthSegments!==segW){sky.geometry.dispose();sky.geometry=new THREE.SphereGeometry(700,segW,segH)}
  sky.material.uniforms.detalhe.value=nivelGrafico>=2?1:nivelGrafico===1?.5:0}
 if(nivelGrafico>0){if(!ambienteGrafico)ambienteGrafico=criaAmbienteGrafico();scene.environment=ambienteGrafico;envBase=ambienteGrafico?(nivelGrafico>=2?.5:.22):0}
 else{scene.environment=null;envBase=0}
 if('environmentIntensity' in scene)scene.environmentIntensity=envBase;
 ajustaMateriais();
 {const vistos=new Set();scene.traverse(o=>{for(const m of[].concat(o.material||[])){if(!m||vistos.has(m)||m.map!==groundT)continue;vistos.add(m);const b=nivelGrafico>0?groundT:null;if(m.bumpMap!==b){m.bumpMap=b;m.needsUpdate=true}m.bumpScale=nivelGrafico>=2?.8:nivelGrafico===1?.4:0}})}
 if(nivelGrafico!==nivelMata){        /* só remonta se o nível mudou de verdade */
  nivelMata=nivelGrafico;
  ordemMata=forest.filter(g=>(g.userData.nivel||0)<=nivelGrafico);
  montaMata();
 }
 pM.size=nivelGrafico>=2?.17:nivelGrafico===1?.15:.13}
function defineQualidade(q,salvar=true){qualidade=NIVEL_Q[q]!==undefined?q:'auto';if(qualidade==='auto'){teto=0;folga=0;subiu=false;soma=amostras=0}else{teto=NIVEL_Q[qualidade];ajusta(teto)}aplicaPerfilGrafico();if(salvar)try{localStorage.setItem('parintins-qualidade',qualidade)}catch(e){}pintaConfig();if(pausado)renderer.render(scene,camera)}
/* modo turbo: liga de uma vez os truques de desempenho, sem baixar a qualidade escolhida */
function defineTurbo(v){turbo=v==='1'||v===true;try{localStorage.setItem('parintins-turbo',turbo?'1':'0')}catch(e){}
 aplicaPerfilGrafico();pintaConfig();if(pausado)renderer.render(scene,camera)}
function defineSensibilidade(v){sensibilidade=['suave','normal','rapida'].includes(v)?v:'normal';try{localStorage.setItem('parintins-sensibilidade',sensibilidade)}catch(e){}pintaConfig()}
function defineBotoesVirar(v){botoesVirar=v!=='0';try{localStorage.setItem('parintins-botoes-virar',botoesVirar?'1':'0')}catch(e){}pintaConfig()}
function ajusta(n){const antes=ESCALA[ajuste];ajuste=n;PESO_PART=[1,.85,.72,.58,.45][n]||.45;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 if(ESCALA[n]!==antes){renderer.setPixelRatio(nitidez*ESCALA[n]);resize()}
 document.body.classList.toggle('leve',n>1)}
/* Governador adaptativo: olha a média e a cauda (p95) dos quadros, com histerese
   e um tempo mínimo em cada degrau — sobe ou desce uma vez e espera 4 s para não piscar. */
function mede(ms){if(qualidade!=='auto'||ms>250){soma=amostras=0;histQ.length=0;return} /* manual fica com o jogador */
 soma+=ms;amostras++;
 if(histQ.length<90)histQ.push(ms);else{histQ[histQi]=ms;histQi=(histQi+1)%90}
 if(soma<2500)return;
 const media=soma/amostras;soma=amostras=0;
 let cauda=media;
 if(histQ.length>=24){const ord=histQ.slice().sort((a,b)=>a-b);cauda=ord[Math.floor(ord.length*.95)]}
 const agora=performance.now(),podeTrocar=agora-degrauEm>4000;
 if((cauda>21||media>20)&&ajuste<ESCALA.length-1&&podeTrocar){
  folga=0;if(subiu)teto=ajuste+1;subiu=false;ajusta(ajuste+1);aplicaPerfilGrafico();degrauEm=agora;histQ.length=0;histQi=0}
 else if(cauda<18.4&&media<17.2&&ajuste>teto&&podeTrocar){
  if(++folga>=4){folga=0;subiu=true;ajusta(ajuste-1);aplicaPerfilGrafico();degrauEm=agora;histQ.length=0;histQi=0}}
 else folga=0}
{const base=$('analogBase'),knob=$('analogManete');let pid=null;
 const move=e=>{if(pid===null||e.pointerId!==pid)return;const r=base.getBoundingClientRect(),cx=r.left+r.width/2;
  let dx=(e.clientX-cx)/32;dx=Math.max(-1,Math.min(1,dx));virarVirtual=Math.abs(dx)<.12?0:dx;
  knob.style.transform='translate('+(dx*30).toFixed(1)+'px,0)';base.setAttribute('aria-valuenow',virarVirtual.toFixed(2))};
 const solta=e=>{if(pid===null||e.pointerId!==pid)return;pid=null;virarVirtual=0;knob.style.transform='';base.setAttribute('aria-valuenow','0')};
 base.onpointerdown=e=>{e.preventDefault();pid=e.pointerId;try{base.setPointerCapture(pid)}catch(_){}move(e)};
 base.onpointermove=move;base.onpointerup=base.onpointercancel=base.onlostpointercapture=solta;base.oncontextmenu=e=>e.preventDefault()}
for(const b of document.querySelectorAll('[data-q]'))b.onclick=()=>defineQualidade(b.dataset.q);
for(const b of document.querySelectorAll('[data-turbo]'))b.onclick=()=>defineTurbo(b.dataset.turbo);
for(const b of document.querySelectorAll('[data-s]'))b.onclick=()=>defineSensibilidade(b.dataset.s);
for(const b of document.querySelectorAll('[data-v]'))b.onclick=()=>defineBotoesVirar(b.dataset.v);
defineQualidade(qualidade,false);
function libera(){const c=$('carregando');if(!c)return;$('navio').style.transform='translateX(100%)';c.querySelector('span').textContent='Chegamos! Tudo pronto.';
 const bt=$('jogar');bt.hidden=false;
 bt.onclick=()=>{
  try{ligaSom()}catch(e){somQuebrado=true}
  try{prologo()}catch(e){try{menu()}catch(_){}} /* história quebrada não impede o menu */
  c.classList.add('foi');setTimeout(()=>c.remove(),700)};
 setTimeout(preencheResto,1500)}
preparar().then(()=>{let quadros=0;clock.getDelta();
 let falhasLaco=0;
 const protege=fn=>agora=>{try{fn(agora)}catch(e){falhasLaco++;
  if(falhasLaco<4)console.error('[laço]',e);
  if(falhasLaco===1&&window.erroJogo)window.erroJogo(e)}};
 renderer.setAnimationLoop(protege(agora=>{
  if(agora-ultimo<10)return; /* telas de 120 Hz: 60 quadros bastam e o celular esquenta menos */
  if(pausado){ultimo=0;clock.getDelta();return}
  if(ultimo&&quadros>60)mede(agora-ultimo);ultimo=agora;
  quadro++;if(!cadSombra||!(quadro%cadSombra))renderer.shadowMap.needsUpdate=true;
  frame(Math.max(.001,Math.min(.05,clock.getDelta())));if(++quadros===4)libera()}))}).catch(e=>{window.falhou&&window.falhou();throw e});
window.teste={get x(){return Math.round(bx)},get vidas(){return lives},outro(tp,x,y){novoBarco(tp,x,y)},pecas(){return[pecas.length,things.filter(o=>o.barco).map(o=>[o.type,Math.round(o.x),Math.round(o.y)])]},get motor(){return[+alav.toFixed(2),+vel.toFixed(2),Math.round(dist),+solo().toFixed(2),Math.round(Math.max(0,solo())*KMH_CRUZ)]},fumaca(){return{tipo,calor:+calorMotor.toFixed(2),ativas:fumacaAtivas,alav:+alav.toFixed(2)}},forcarFumaca(n=70){if(!ESTQ[tipo])return 0;calorMotor=1;for(let i=0;i<n;i++){emiteFumaca(1);sIdade[(proxS-1)%NS]=Math.random()*.8}const fl=(170+dist/GOAL*190)/18*solo();for(let q=0;q<32;q++)atualizaFumaca(.05,fl);return fumacaAtivas},tema(){return{tipo,tema:TEMA,livre:tematico?temaLivre():null,fases:tematico?fasesTema().length:null,nome:tematico?nomeTema():null}},boto(){salta()},fluidez(n){if(n!==undefined){ajusta(n);teto=n;ultimo=0}return[ajuste,renderer.getPixelRatio()]},toada(){ligaSom();tocaToada()},medir(){const i=renderer.info;i.autoReset=false;i.reset();frame(.001);const r={desenhos:i.render.calls,triangulos:i.render.triangles,pecas:i.memory.geometries};i.autoReset=true;return r},pula:navega,chegar(){end('win')},perder(){end('lose')},ilhaZ(z){ilha.position.z=z},get ilha(){return[ilha.visible,Math.round(ilha.position.z),proxIlha]},tomba(v){if(v!==undefined)E.tomba=v;return E.tomba},colher(n){colhidas=n},porto(i){fase=i;escolhe();passo(2)},nivel,trovao:somTrovao,raio(){flash=1;proxRaio=9},clima(v){chuva=v},add,set(d){dist=d;spawn=99},fim(){chegou=t-9},get state(){return state}};
window.teste.grafico=()=>({qualidade,nivel:nivelGrafico,pixel:renderer.getPixelRatio(),agua:aguaRes,sombra:sun.shadow.mapSize.x,sombraTipo:'pcf',sombraRaio:sun.shadow.radius,matas:ordemMata.length,lotes:lotesMata.length,instancias:lotesMata.reduce((n,o)=>n+o.count,0),lotesSombra:lotesMata.filter(o=>o.castShadow).length,ambiente:!!scene.environment,exposicao:renderer.toneMappingExposure});
window.teste.fundo=()=>fundoS?Math.round(fundoS.n.buffer.duration*10)/10:0;
window.teste.erros=()=>(window.__erros||[]).slice(0,5);
/* o que o último quadro mandou para a placa: desenhos e triângulos */
/* quantos desenhos cada filho da cena custa (mede escondendo um de cada vez) */
/* malhas desenháveis por faixa de distância da câmera */
/* o que da margem está de fato na tela (casas, plantas e bichos da beira) */
/* para onde cada peça da beira cai na tela: x/y em NDC (-1..1 é a tela) */
window.teste.naTela=()=>{const v=new THREE.Vector3(),b=new THREE.Box3();
 const mede=o=>{if(!o||!o.visible)return null;b.setFromObject(o);if(b.isEmpty())return null;
  let dentro=0,x0=9,x1=-9,y0=9,y1=-9,zmin=9;
  for(const x of[b.min.x,b.max.x])for(const y of[b.min.y,b.max.y])for(const z of[b.min.z,b.max.z]){
   v.set(x,y,z);const d=v.distanceTo(camera.position);v.project(camera);
   if(v.z<1&&Math.abs(v.x)<=1&&Math.abs(v.y)<=1)dentro++;
   x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);zmin=Math.min(zmin,d)}
  return{dentro,x:[+x0.toFixed(2),+x1.toFixed(2)],y:[+y0.toFixed(2),+y1.toFixed(2)],dist:Math.round(zmin)}};
 return{camera:camera.position.toArray().map(v=>+v.toFixed(1)),giro:+camera.rotation.x.toFixed(2),
  margem:faixas.map(par=>par.a.children.map(o=>({m:o.material.map?'mapa':'cor',alto:!!o.userData.alto,t:Math.round(o.geometry.index?o.geometry.index.count/3:0),...mede(o)}))),
  casas:casas.map(c=>mede(c.g)),bichos:faixaBeira().map(g=>mede(g))}};
window.teste.beira=()=>({semPai:faixaBeira().filter(g=>!g.parent).length+"/"+casas.filter(c=>!c.g.parent).length,casas:casas.filter(c=>c.g.visible).length,
 bichos:faixaBeira().filter(g=>g&&g.visible).length,
 margem:faixas.filter(p=>p.a.visible).length,
 margemEmZ:faixas.map(p=>Math.round(p.a.position.z))});
function faixaBeira(){return faunaBeira}
window.teste.longe=()=>{const v=new THREE.Vector3(),faixas={'0-40':0,'40-80':0,'80-120':0,'120+':0},longe=[];let n=0;
 scene.traverse(o=>{if(!o.isMesh||!o.visible)return;let vis=true;for(let q=o.parent;q;q=q.parent)if(!q.visible){vis=false;break}if(!vis)return;
  if(o.isInstancedMesh&&o.count===0)return;o.getWorldPosition(v);const d=camera.position.distanceTo(v);n++;
  const k=d<40?'0-40':d<80?'40-80':d<120?'80-120':'120+';faixas[k]++;if(d>120)longe.push(o)});
 return{n,faixas,niebla:scene.fog?scene.fog.far:null,totalLonge:longe.length,pecas:pecas.length}};
window.teste.desenhos=()=>{const antes=renderer.info.render.calls,out=[];
 renderer.info.autoReset=false;
 for(const o of scene.children){if(!o.visible)continue;o.visible=false;renderer.info.reset();renderer.render(scene,camera);
  const sem=renderer.info.render.calls;o.visible=true;out.push([(o.type||'?')+':'+o.children.length,sem])}
 renderer.info.reset();renderer.render(scene,camera);const total=renderer.info.render.calls;
 out.sort((a,b)=>a[1]-b[1]);return{total,porGrupo:out.map(([k,sem])=>k+'='+(total-sem))}};
/* confere que as peças fundidas não perderam geometria */
window.teste.pecas=()=>{const o=pecasFusao();let v=0;for(const m of o)v+=m.geometry.attributes.position.count;
 const antes=pecas.reduce((n,q)=>n+(q.geometry.attributes.position.count||0),0);
 return{malhas:o.length,vertices:v,pecasSoltas:pecas.length,verticesAntes:antes}};
/* triângulos que a mata realmente pede neste quadro (determinístico, sem porto/névoa no meio) */
/* triângulos por grupo da cena (para saber quem está pesando de verdade) */
window.teste.tris=()=>{const tri=g=>g.index?g.index.count/3:g.attributes.position.count/3;
 const conta=o=>{let n=0;o.traverse(q=>{if(!q.isMesh||!q.visible)return;let vis=true;for(let r=q.parent;r;r=r.parent)if(!r.visible){vis=false;break}
   if(!vis)return;n+=tri(q.geometry)*(q.isInstancedMesh?Math.max(0,q.count):1)});return Math.round(n)};
 return scene.children.map(o=>[(o.type||'?')+':'+(o.name||'-')+':'+o.children.length,conta(o)]).sort((a,b)=>b[1]-a[1]).slice(0,10)};
window.teste.mata=()=>{const tri=g=>g.index?g.index.count/3:g.attributes.position.count/3;
 const frente=(zs,count)=>count-Math.min(count,dentroDaNevoa(zs,-mataDesl));
 let arvores=0,tCheio=0,tCartao=0,desenhos=0;
 for(const o of lotesMata){if(!o.visible||!o.count)continue;const n=frente(o.userData.zs,o.count);if(!n)continue;
  arvores+=n;tCheio+=n*tri(o.geometry);desenhos++}
 for(const l of lotesCartao){if(!l.o.visible||!l.o.count)continue;tCartao+=l.o.count*tri(cartaoUnit);desenhos++}
 return{arvores,tCheio:Math.round(tCheio),tCartao:Math.round(tCartao),desenhos,impostor:impostorLigado,turbo}};
window.teste.cena=()=>{const r=renderer.info;window.__pecas=pecas.length;let objs=0,vis=0;scene.traverse(o=>{objs++;if(o.visible)vis++});
 const porFilho=scene.children.map(o=>{let n=0,m=0;o.traverse(q=>{n++;if(q.isMesh&&q.visible)m++});return[o.type+':'+n+'/'+m+'@'+o.position.x.toFixed(0)+','+o.position.y.toFixed(0)+','+o.position.z.toFixed(0)+'#'+Object.keys(o.userData).join('')]});
 return{desenhos:r.render.calls,triangulos:r.render.triangles,objetos:objs,objetosVisiveis:vis,
  geometrias:r.memory.geometries,texturas:r.memory.textures,programas:r.programs?r.programs.length:0,matas:lotesMata.length,instancias:lotesMata.reduce((n,o)=>n+o.count,0),cartoes:lotesCartao.length,cartoesVivos:lotesCartao.reduce((n,l)=>n+l.o.count,0),impostor:impostorLigado,turbo,porFilho}};
/* peso da cena por grupo de topo: onde estão os triângulos */
window.teste.pesos=(alvo)=>{const out=[];
 const raiz=alvo===undefined?scene.children:scene.children[alvo].children;
 raiz.forEach((o,i)=>{const nome=alvo===undefined?i:(o.name||i);let tris=0,malhas=0;const mats=new Set();
  o.traverse(q=>{if(!q.isMesh)return;malhas++;const g=q.geometry;if(!g)return;
   tris+=g.index?g.index.count/3:(g.attributes&&g.attributes.position?g.attributes.position.count/3:0);
   const ms=Array.isArray(q.material)?q.material:[q.material];for(const m of ms)if(m)mats.add(m.name||(m.color&&m.color.getHexString?'#'+m.color.getHexString():'?'))});
  if(tris>200)out.push({i:nome,tipo:o.type,tris:Math.round(tris),malhas,mats:[...mats].slice(0,4).join(' '),pos:o.position.toArray().map(v=>Math.round(v))})});
 out.sort((a,b)=>b.tris-a.tris);return out};
/* liga/desliga um grupo de topo pelo índice de teste.pesos(): serve para medir */
/* média de desenhos/triângulos por quadro, com reflexo e sombra incluídos */
window.teste.media=(on)=>{if(on){mediaQ.on=1;mediaQ.c=mediaQ.t=mediaQ.n=0}else mediaQ.on=0;
 return mediaQ.n?{desenhos:+(mediaQ.c/mediaQ.n).toFixed(0),triangulos:+(mediaQ.t/mediaQ.n).toFixed(0),quadros:mediaQ.n}:{quadros:0}};
window.teste.passo=v=>{passoAgua=v|0;return passoAgua||'auto'};
/* quanto pesa cada material da margem (o maior grupo depois da mata) */
window.teste.margem=()=>faixas.slice(0,1).flatMap(par=>par.a.children.map(o=>({tris:Math.round(o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3),
 alto:!!o.userData.alto,map:o.material.map?('mapa'+(o.material.alphaTest?':corte':'')):'cor'+(o.material.side===2?':duas':''),cor:o.material.color?o.material.color.getHexString():'-'}))).sort((a,b)=>b.tris-a.tris);
window.teste.oculta=(i,v=1)=>{const o=scene.children[i];if(o)o.visible=!v;return !!o};
window.teste.audio=()=>({paisagem:paisHora||'-',menu:state==='menu'&&!!paisS,emCurso:!!paisS,extras:crusExtra.size,prontos:bancoExtra.size,voadeira:Math.round(proxVoadeira),quebrado:somQuebrado});
window.teste.desempenho=()=>{const o=histQ.slice().sort((a,b)=>a-b);return{qualidade,degrau:ajuste,pixel:+renderer.getPixelRatio().toFixed(2),cauda:o.length?Math.round(o[Math.floor(o.length*.95)]):0,media:o.length?Math.round(o.reduce((a,b)=>a+b,0)/o.length):0,particulas:PESO_PART,sombraCad:cadSombra,bruma:brumas.filter(m=>m.visible).length,sol:!!solGlow.visible}};
window.teste.fauna=()=>({capivaras:capivaras.length,preguicas:preguicas.length,macacos:macacos.length,ariranhas:ariranhas.length,garacas:garcas.length,araras:araras.length,botos:botos.map(o=>({tipo:o.userData.tipo,modo:o.userData.modo||'-',vis:o.visible}))});
