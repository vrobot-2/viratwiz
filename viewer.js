import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const draco=new DRACOLoader().setDecoderPath('vendor/three/jsm/libs/draco/gltf/');
const loader=new GLTFLoader().setDRACOLoader(draco);

// vignette + chromatic fringe + film grain, runs after bloom
const Finish={uniforms:{tDiffuse:{value:null},t:{value:0}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D tDiffuse;uniform float t;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}
void main(){vec2 c=v-.5;float d=dot(c,c);vec2 o=c*d*.012;
vec3 col=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);
col*=1.-smoothstep(.18,.62,d)*.78;col+=(h(v*900.)-.5)*.028;gl_FragColor=vec4(col,1.);}`};

export function mount(el,opts){
  const o=Object.assign({bloom:.35,exposure:1.05,rotate:1.1,orange:true,fit:1.0,flip:null},opts);
  const canvas=document.createElement('canvas');el.appendChild(canvas);
  const status=document.createElement('div');status.className='vstat';status.textContent='LOADING MODEL…';el.appendChild(status);
  const r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=o.exposure;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();
  const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.03).texture;scene.environmentIntensity=o.env??.9;
  const cam=new THREE.PerspectiveCamera(32,1,.01,500);
  const key=new THREE.DirectionalLight(0xffffff,2.2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;scene.add(key);
  const rim=new THREE.DirectionalLight(o.orange?0xff5a14:0x88aaff,.9);scene.add(rim);
  const fill=new THREE.HemisphereLight(0x8899bb,0x120a05,.5);scene.add(fill);
  const ctl=new OrbitControls(cam,canvas);ctl.enableDamping=true;ctl.dampingFactor=.07;ctl.autoRotate=true;ctl.autoRotateSpeed=o.rotate;ctl.enablePan=false;
  ctl.addEventListener('start',()=>{ctl.autoRotate=false;canvas.style.cursor='grabbing'});ctl.addEventListener('end',()=>canvas.style.cursor='grab');
  canvas.style.cursor='grab';
  const comp=new EffectComposer(r);comp.addPass(new RenderPass(scene,cam));
  const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),o.bloom,.55,.82);comp.addPass(bloom);
  comp.addPass(new OutputPass());
  const fin=new ShaderPass(Finish);comp.addPass(fin);
  const smaa=new SMAAPass(1,1);comp.addPass(smaa);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(1,64),new THREE.ShadowMaterial({opacity:.5}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.0,1,96),new THREE.MeshBasicMaterial({color:0xff4d00,transparent:true,opacity:.0}));ring.rotation.x=-Math.PI/2;scene.add(ring);
  const grid=new THREE.PolarGridHelper(1,16,6,96,0xff4d00,0x331408);grid.material.transparent=true;grid.material.opacity=.35;scene.add(grid);
  const size=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);comp.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};
  new ResizeObserver(size).observe(el);size();

  loader.load(o.src,g=>{
    const m=g.scene;
    const q=new URLSearchParams(location.search).get('rot');const rr=(q&&el.id==='v-phx')?q.split(',').map(Number):o.rot;if(rr){m.rotation.set(rr[0]*Math.PI/2,rr[1]*Math.PI/2,rr[2]*Math.PI/2);m.updateMatrixWorld(true)}
    if(o.crease)m.traverse(n=>{if(n.isMesh&&n.geometry){const g=n.geometry;n.geometry=toCreasedNormals(g,o.crease);g.dispose()}});
    m.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=false;if(n.material){n.material.envMapIntensity=1;}}});
    let box=new THREE.Box3().setFromObject(m);
    if(o.robust){m.updateMatrixWorld(true);const cs=[[],[],[]],tmp=new THREE.Box3(),c=new THREE.Vector3();
      m.traverse(n=>{if(n.isMesh){n.geometry.computeBoundingBox();tmp.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld);tmp.getCenter(c);cs[0].push(c.x);cs[1].push(c.y);cs[2].push(c.z)}});
      const q=(a,p)=>{a.sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.max(0,Math.floor(p*(a.length-1))))]};
      const lo=cs.map(a=>q(a,.02)),hi=cs.map(a=>q(a,.98));box=new THREE.Box3(new THREE.Vector3(...lo),new THREE.Vector3(...hi)).expandByScalar(.03)}
    const sz=box.getSize(new THREE.Vector3()),ct=box.getCenter(new THREE.Vector3());
    (window.__sz??={})[el.id]=sz.toArray();m.position.sub(ct);m.position.y+=sz.y/2;  // sit on floor
    const R=Math.max(sz.x,sz.z)*.5,L=Math.max(sz.x,sz.y,sz.z);
    scene.add(m);
    cam.near=L*.08;cam.far=L*40;cam.updateProjectionMatrix();ground.scale.setScalar(L*1.4);grid.scale.setScalar(L*.95);ring.scale.setScalar(L*.95);
    const dist=L*2.3/o.fit;cam.position.set(dist*.75,dist*.42+sz.y*.2,dist*.85);ctl.target.set(0,sz.y*.45,0);ctl.minDistance=L*.6;ctl.maxDistance=L*5;ctl.update();
    key.position.set(L*1.2,L*2,L*.8);key.target.position.set(0,0,0);scene.add(key.target);
    const sc=key.shadow.camera;sc.left=sc.bottom=-L*1.1;sc.right=sc.top=L*1.1;sc.near=.1;sc.far=L*6;sc.updateProjectionMatrix();
    rim.position.set(-L*1.4,L*.8,-L*1.2);
    status.remove();el.classList.add('ready');live=true;
  },e=>{if(e.total)status.textContent='LOADING MODEL '+Math.round(e.loaded/e.total*100)+'%'},err=>{console.error(err);status.textContent='COULD NOT LOAD MODEL'});

  let live=false,vis=true,t=0;
  new IntersectionObserver(es=>vis=es[0].isIntersecting).observe(el);
  r.setAnimationLoop(()=>{if(!vis)return;t+=.016;fin.uniforms.t.value=t%10;ctl.update();comp.render()});
  const api={renderer:r,scene,cam,ctl,comp};(window.__views??={})[el.id]=api;return api;
}
