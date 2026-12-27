import * as THREE from 'three';
import './style.css';

const mount = document.querySelector('#game');
const loading = document.querySelector('#loading');
const welcome = document.querySelector('#welcome');
const briefing = document.querySelector('#briefing');
const startButton = document.querySelector('#start-button');
const acknowledgeButton = document.querySelector('#acknowledge-button');
const weatherLabel = document.querySelector('#weather-label');
const locationLabel = document.querySelector('#location-label');
const objectiveLabel = document.querySelector('#objective-label');
const interaction = document.querySelector('#interaction');
const toast = document.querySelector('#toast');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7c8);
scene.fog = new THREE.Fog(0x9bb7c8, 65, 230);
const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 260);
camera.position.set(0, 1.7, 7);
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9e9f2, 0x66704d, 2.0));
const sun = new THREE.DirectionalLight(0xffedcf, 1.5);
sun.position.set(-35, 55, 25);
scene.add(sun);

const mat = (color, roughness = 1) => new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });
const groundMat = mat(0x71845c);
const roadMat = mat(0x343b42);
const concreteMat = mat(0x777b7b);
const whiteMat = mat(0xe5e1d5);
const darkMat = mat(0x20272b);
const buildingMats = [0xb9a48a, 0xc7c0ae, 0x9caaad, 0xb58c72, 0xd0c7b2].map(c => mat(c));
const roofMats = [0x45484b, 0x5c4b43, 0x3c454a].map(c => mat(c));

function box(w,h,d,material,x,y,z,parent=scene){
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  mesh.position.set(x,y,z); parent.add(mesh); return mesh;
}
function cylinder(rt,rb,h,material,x,y,z,segments=8,parent=scene){
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);
  mesh.position.set(x,y,z); parent.add(mesh); return mesh;
}

// A broad, low-detail world: one main road, a few side streets and recognizable landmarks.
box(260,.2,260,groundMat,0,-.2,-85);
box(12,.08,220,roadMat,0,-.06,-82);
for(let z=-8;z>-190;z-=18){
  box(.16,.02,7,whiteMat,0,.0,z);
}
for(const x of [-18,18]){
  box(9,.08,95,roadMat,x,-.055,-65);
  for(let z=-22;z>-115;z-=18) box(.14,.02,5,whiteMat,x,.0,z);
}

function makeHouse(x,z,scale=1,index=0){
  const group=new THREE.Group(); scene.add(group); group.position.set(x,0,z); group.scale.setScalar(scale);
  const body=box(8,4.2,7,buildingMats[index%buildingMats.length],0,2.1,0,group);
  box(8.8,.7,7.8,roofMats[index%roofMats.length],0,4.45,0,group);
  box(1.1,1.5,.12,mat(0x536f7d),-2,1.7,3.57,group);
  box(1.1,1.5,.12,mat(0x536f7d),2,1.7,3.57,group);
  box(1.3,2,.16,mat(0x6c4e37),0,1,3.6,group);
  box(2.3,.35,.5,concreteMat,0,.18,4.1,group);
  return group;
}
function makeBarn(x,z){
  const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
  box(12,6,10,mat(0x9d4f3e),0,3,0,g);
  const roof= new THREE.Mesh(new THREE.ConeGeometry(8,3,4),mat(0x45474a));
  roof.rotation.y=Math.PI/4;roof.scale.set(1,.55,.8);roof.position.y=7;g.add(roof);
  box(3,3,.15,mat(0x633d32),0,1.5,5.08,g);
}
function makeStore(x,z,labelColor=0xd9b45f){
  const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
  box(15,5,11,mat(0xb7b3a6),0,2.5,0,g);
  box(16,.5,12,mat(0x4d5153),0,5.1,0,g);
  box(8,1.2,.18,mat(labelColor),0,4.1,5.58,g);
  for(let i=-1;i<=1;i++)box(2.2,2,.14,mat(0x54717a),i*4,1.8,5.58,g);
}
for(let i=0;i<6;i++){
  makeHouse(-14-(i%2)*2,-18-i*20,1,i);
  makeHouse(14+(i%2)*2,-28-i*19,1,i+2);
}
makeStore(-25,-40);
makeBarn(31,-82);
makeHouse(-28,-115,1.25,3);
makeHouse(28,-135,1.2,1);

// Garage starting area.
box(20,.35,19,concreteMat,0,0,2);
box(20,7,1.2,mat(0x777c7e),0,3.5,11);
box(1,7,19,mat(0x777c7e),-10,3.5,2);
box(1,7,19,mat(0x777c7e),10,3.5,2);
box(20,1,19,mat(0x525b60),0,7,2);
box(18,.35,.3,mat(0x343a3e),0,6.4,-7.2);
for(let x=-8;x<=8;x+=2)box(.07,5.8,.08,mat(0x9ba2a4),x,3.4,-7.0);
box(5,.2,3,mat(0x454b4d),-5,.15,4);
box(2.5,1.4,1.6,mat(0x9a633b),-5,1,4);
box(3,.12,1.8,mat(0x333a3d),5,.2,3);
box(.8,1.1,.8,mat(0xc2a36a),5, .8,3);

// Chase pickup truck.
const truck=new THREE.Group();scene.add(truck);truck.position.set(3,0,-2);
box(2.4,.75,4,mat(0x9a4e38),0,1,0,truck);
box(2.15,1.1,1.8,mat(0x9bb4bb),0,1.85,-.55,truck);
box(2.3,.16,1.8,mat(0x343a3d),0,1.3,-.55,truck);
box(2.25,.25,1.8,mat(0x9a4e38),0,2.45,-.55,truck);
for(const x of [-1.25,1.25])for(const z of [-1.25,1.25]){
  const wheel=cylinder(.48,.48,.28,mat(0x202326),x,.65,z,10,truck);wheel.rotation.z=Math.PI/2;
}
box(2.2,.18,1.3,mat(0x777c7d),0,.55,1.2,truck);

// Tornado silhouette, hidden until the storm sequence begins.
const tornado=new THREE.Group();scene.add(tornado);tornado.position.set(15,0,-105);tornado.visible=false;
const funnelMat=new THREE.MeshStandardMaterial({color:0x555b60,roughness:1,transparent:true,opacity:.82,flatShading:true});
for(let i=0;i<7;i++){
  const y=2+i*2.3, radius=1.2+i*.82;
  const ring=cylinder(radius*.72,radius,2.7,funnelMat,0,y,0,9,tornado);
  ring.rotation.y=i*.3;
}
const dust=cylinder(3,8,2.5,mat(0x77766d),0,1,0,9,tornado);
dust.material.transparent=true;dust.material.opacity=.55;

// Small, cheap rain particle field.
const rainCount=420;
const rainPositions=new Float32Array(rainCount*3);
for(let i=0;i<rainCount;i++){
  rainPositions[i*3]=(Math.random()-.5)*95;
  rainPositions[i*3+1]=Math.random()*35;
  rainPositions[i*3+2]=(Math.random()-.5)*100-35;
}
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xc8d9e5,size:.075,transparent:true,opacity:.65}));
rain.visible=false;scene.add(rain);

const keys={};
let started=false, stormStarted=false, driving=false, pointerLocked=false;
let playerYaw=0, playerPitch=0, elapsed=0, toastTimer=0;
const player={x:0,z:7,speed:0};
const clock=new THREE.Clock();

function showToast(message){
  toast.textContent=message;toast.classList.remove('hidden');toastTimer=2.4;
}
function setLocation(value){locationLabel.textContent=value;}
function lockPointer(){renderer.domElement.requestPointerLock?.();}
function beginGame(){
  started=true;welcome.classList.add('hidden');lockPointer();
  showToast('You are at the garage. Check the truck and wait for the weather radio.');
}
startButton.addEventListener('click',beginGame);
acknowledgeButton.addEventListener('click',()=>{briefing.classList.add('hidden');lockPointer();showToast('Storm watch active. Head west and keep an eye on the funnel.');});
document.addEventListener('pointerlockchange',()=>{pointerLocked=document.pointerLockElement===renderer.domElement;});
document.addEventListener('mousemove',e=>{
  if(!pointerLocked||!started)return;
  playerYaw-=e.movementX*.0022;
  playerPitch-=e.movementY*.0018;
  playerPitch=THREE.MathUtils.clamp(playerPitch,-1.25,1.25);
});
document.addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(e.code==='KeyE'&&started){
    if(!driving&&Math.hypot(player.x-truck.position.x,player.z-truck.position.z)<5){
      driving=true;player.x=truck.position.x;player.z=truck.position.z;showToast('Truck started. Drive with WASD. Press E to park and exit.');
    }else if(driving){driving=false;player.x=truck.position.x+2;player.z=truck.position.z;showToast('You stepped out of the truck.');}
  }
});
document.addEventListener('keyup',e=>keys[e.code]=false);

function startStorm(){
  if(stormStarted)return;
  stormStarted=true;tornado.visible=true;rain.visible=true;
  scene.background.set(0x53616d);scene.fog.color.set(0x53616d);scene.fog.near=25;scene.fog.far=170;
  sun.intensity=.48;weatherLabel.textContent='TORNADO WATCH';weatherLabel.previousElementSibling.style.background='#e6b85c';
  objectiveLabel.textContent='Reach the storm west of town';
  briefing.classList.remove('hidden');
  if(document.pointerLockElement)document.exitPointerLock();
}

function update(dt){
  if(started) elapsed+=dt;
  if(started&&!stormStarted&&elapsed>28)startStorm();
  if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toast.classList.add('hidden');}
  const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
  const side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
  if(started&&pointerLocked){
    if(driving){
      const acceleration=forward*dt*15;
      player.speed=THREE.MathUtils.clamp(player.speed+acceleration,-7,22);
      if(!forward)player.speed*=Math.pow(.08,dt);
      truck.rotation.y-=side*dt*1.25*(Math.abs(player.speed)/12+.25);
      truck.position.x-=Math.sin(truck.rotation.y)*player.speed*dt;
      truck.position.z-=Math.cos(truck.rotation.y)*player.speed*dt;
      player.x=truck.position.x;player.z=truck.position.z;
      camera.position.set(truck.position.x,2.35,truck.position.z);
      camera.rotation.order='YXZ';camera.rotation.y=truck.rotation.y;camera.rotation.x=0;
      setLocation('ON THE ROAD');
      interaction.classList.add('hidden');
    }else{
      const speed=keys.ShiftLeft?8:4.5;
      const dx=(Math.sin(playerYaw)*forward+Math.cos(playerYaw)*side)*speed*dt;
      const dz=(-Math.cos(playerYaw)*forward+Math.sin(playerYaw)*side)*speed*dt;
      player.x+=dx;player.z+=dz;
      camera.position.set(player.x,1.7,player.z);
      camera.rotation.order='YXZ';camera.rotation.y=playerYaw;camera.rotation.x=playerPitch;
      setLocation(player.z> -8?'GARAGE':'COUNTRY TOWN');
      const nearTruck=Math.hypot(player.x-truck.position.x,player.z-truck.position.z)<5;
      if(nearTruck){interaction.textContent='[E]  GET IN THE CHASE TRUCK';interaction.classList.remove('hidden');}
      else interaction.classList.add('hidden');
    }
  }
  if(stormStarted){
    tornado.rotation.y+=dt*.38;
    tornado.position.x=15+Math.sin(elapsed*.13)*3;
    const p=rainGeo.attributes.position.array;
    for(let i=0;i<rainCount;i++){
      p[i*3+1]-=dt*22;
      p[i*3]+=dt*1.5;
      if(p[i*3+1]<0){p[i*3+1]=30+Math.random()*5;p[i*3]=(Math.random()-.5)*95;}
    }
    rainGeo.attributes.position.needsUpdate=true;
  }
}

function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  update(dt);
  renderer.render(scene,camera);
}
animate();
loading.classList.add('hidden');

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(innerWidth,innerHeight);
});
