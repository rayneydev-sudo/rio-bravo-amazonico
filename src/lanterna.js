// Holofote de proa: acende nas paisagens escuras, acompanha o leme e faz brilhar os olhos dos jacarés.
import * as THREE from 'three';

const PROA={lancha:[1.08,-2.12],barco:[1.38,-3.24],navio:[1.72,-3.7],tema:[1.72,-3.7]};
const ESCURO={zumbi:.8,halloween:.85,natal:.8};

function textura(fn,w=128,h=128){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const radial=cores=>textura(g=>{const q=g.createRadialGradient(64,64,0,64,64,64);cores.forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,128,128)});
const brilho=radial([[0,'rgba(255,255,240,1)'],[.18,'rgba(255,236,170,.75)'],[1,'rgba(255,200,90,0)']]);

const olhoM=new THREE.SpriteMaterial({map:radial([[0,'rgba(255,255,220,1)'],[.3,'rgba(255,190,40,.9)'],[1,'rgba(255,120,0,0)']]),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,opacity:0});
export function olhos(g){for(const z of[-.13,.13]){const s=new THREE.Sprite(olhoM);s.position.set(1.02,.29,z);s.scale.setScalar(.22);g.add(s)}}

export function criaLanterna(scene,boat,TEMA){
 const luz=new THREE.SpotLight(0xfff0cc,0,52,.4,.6,1);scene.add(luz,luz.target);
 const soma={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false};
 /* aparelho na proa */
 const farol=new THREE.Group();boat.add(farol);
 const ferro=new THREE.MeshStandardMaterial({color:0x2a2c30,metalness:.7,roughness:.4}),vidro=new THREE.MeshBasicMaterial({color:0x444038,toneMapped:false});
 const poe=(geo,m,x,y,z,rx=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.x=rx;farol.add(o);return o};
 poe(new THREE.CylinderGeometry(.03,.04,.3,6),ferro,0,-.18,0);poe(new THREE.CylinderGeometry(.14,.09,.22,12),ferro,0,0,0,-Math.PI/2);
 poe(new THREE.CircleGeometry(.125,16),vidro,0,0,-.112,Math.PI);
 const clarao=new THREE.Sprite(new THREE.SpriteMaterial({map:brilho,opacity:0,...soma}));clarao.position.set(0,.02,-.16);farol.add(clarao);
 /* facho no ar */
 const L=19,cone=new THREE.ConeGeometry(3,L,28,1,true);cone.translate(0,-L/2,0);cone.rotateX(Math.PI/2); /* ponta na origem, abrindo para -z */
 const fachoM=new THREE.ShaderMaterial({...soma,side:THREE.DoubleSide,uniforms:{k:{value:0},l:{value:L}},
  vertexShader:'uniform float l;varying float u,b;void main(){u=clamp(-position.z/l,0.,1.);vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);b=abs(dot(n,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}',
  fragmentShader:'uniform float k;varying float u,b;void main(){float a=k*pow(1.-u,1.6)*pow(b,1.5)*smoothstep(0.,.04,u);gl_FragColor=vec4(1.,.93,.72,a);}'});
 const facho=new THREE.Mesh(cone,fachoM);facho.frustumCulled=false;scene.add(facho);
 /* mancha de luz na água (o rio não reage às lâmpadas) */
 const mancha=textura((g,w,h)=>{g.translate(w/2,h*.55);g.scale(1,h/w);const q=g.createRadialGradient(0,0,0,0,0,w/2);q.addColorStop(0,'rgba(255,236,180,.95)');q.addColorStop(.55,'rgba(255,220,150,.4)');q.addColorStop(1,'rgba(255,210,130,0)');g.fillStyle=q;g.fillRect(-w/2,-w/2,w,w)},128,384);
 const aguaM=new THREE.MeshBasicMaterial({map:mancha,opacity:0,...soma}),agua=new THREE.Group();scene.add(agua);
 const chao=new THREE.Mesh(new THREE.PlaneGeometry(7.6,24),aguaM);chao.rotation.x=-Math.PI/2;chao.position.set(0,.09,-12);agua.add(chao);
 let k=0,mira=0;const V=new THREE.Vector3();
 return{get forca(){return k},
  atualiza(dt,t,{tipo,estado,dif,noite,chuva,velx}){
   const acende=estado==='win'||estado==='atracar'||estado==='virando'||estado==='lose'?0:Math.max(noite,ESCURO[TEMA]||0,chuva>.6?.6:0)*(estado==='menu'?.6:1);
   k+=Math.max(-dt*1.2,Math.min(dt*1.2,acende-k));
   /* só muda o número de luzes da cena no porto, para não engasgar durante a viagem */
   if(estado==='menu')luz.visible=!!ESCURO[TEMA]||dif!=='facil';
   mira+=(Math.max(-.2,Math.min(.2,velx/900))-mira)*Math.min(1,dt*4);
   const giro=-mira+Math.sin(t*.9)*.015,[y,z]=PROA[tipo];
   farol.position.set(0,y,z);farol.rotation.y=giro;boat.updateMatrixWorld();farol.getWorldPosition(V);
   const liga=k>.02;facho.visible=agua.visible=clarao.visible=liga;
   vidro.color.setHex(0x444038).lerp(new THREE.Color(0xfff6d0),Math.min(1,k*1.4));
   luz.position.set(V.x,V.y+.35,V.z);luz.target.position.set(V.x-Math.sin(giro)*17,0,V.z-Math.cos(giro)*17);luz.intensity=k*120;
   facho.position.copy(V);facho.rotation.set(-.075,giro,0,'YXZ');fachoM.uniforms.k.value=k*.55;
   agua.position.set(V.x,0,V.z);agua.rotation.y=giro;aguaM.opacity=k*.6;
   clarao.material.opacity=k*.9;clarao.scale.setScalar(1.25+Math.sin(t*23)*.03);
   olhoM.opacity=k*(.75+.25*Math.sin(t*3))}}}
