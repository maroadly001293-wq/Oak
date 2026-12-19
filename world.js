(()=>{"use strict";
const canvas=document.getElementById("world-canvas");
if(!canvas)return;
const ctx=canvas.getContext("2d",{alpha:false});
const room=document.getElementById("room");
const hint=document.getElementById("world-hint");
const keys=new Set();
const world={w:1840,h:420,player:{x:150,y:0,vx:0,dir:1,walking:false},camera:0,nearTree:false,interactFlash:0,day:0};
const p=world.player;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let width=800,height=420,scale=1,last=0,raf=0;
function resize(){
 const r=room.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);
 const dpr=Math.min(window.devicePixelRatio||1,1.5);
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 canvas.style.width=width+"px";canvas.style.height=height+"px";
 scale=canvas.width/width;ctx.setTransform(scale,0,0,scale,0,0);
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function line(x1,y1,x2,y2,c,l=2){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function drawRoom(offset){
 const wallY=height*.73,floorY=height*.76;
 rect(0,0,width,height,"#b9b69a");
 rect(0,0,width,height*.75,"#c6c2a5");
 // wall panels
 for(let x=-((offset*.35)%150);x<width;x+=150)line(x,0,x,height*.74,"#aaa88e",1);
 rect(0,floorY,width,height-floorY,"#625c48");
 for(let x=-((offset*.8)%54);x<width;x+=54)line(x,floorY,x+28,height,"#766c54",1);
 // window
 rect(width*.62,32,width*.25,height*.43,"#574d3b");rect(width*.62+7,39,width*.25-14,height*.43-14,"#a9c2b4");
 rect(width*.62+7,39,width*.25-14,(height*.43-14)*.62,"#c4d4c6");
 line(width*.745,39,width*.745,height*.43+25,"#645b45",5);line(width*.62+7,height*.43*.5+24,width*.87,height*.43*.5+24,"#645b45",5);
 rect(width*.62+12,height*.43*.55, width*.25-24,height*.12,"#829578");
 // framed art
 rect(48,38,54,67,"#6b5b43");rect(54,44,42,55,"#d1c6a4");rect(72,56,7,30,"#81916b");
 // table and lamp
 rect(width*.12,height*.61,130,10,"#72553b");rect(width*.12+9,height*.61+10,8,38,"#624b37");rect(width*.12+111,height*.61+10,8,38,"#624b37");
 rect(width*.12+52,height*.61-28,24,28,"#c2aa7b");rect(width*.12+45,height*.61-32,38,7,"#e0d1a0");
 // tree pot station on the right side of room
 const tx=width*.84;
 rect(tx-40,height*.67,80,9,"#76563a");rect(tx-33,height*.67+9,7,29,"#644a34");rect(tx+26,height*.67+9,7,29,"#644a34");
 rect(tx-16,height*.67-33,32,29,"#a56f4d");rect(tx-19,height*.67-36,38,7,"#654a36");
 const growth=window.OAK_GAME_STATE?.growth||0;
 const crown=clamp(23+growth*5,23,58);
 line(tx,height*.67-36,tx,height*.67-75-crown*.3,"#70513a",5);
 for(const [dx,dy,rx,ry] of [[0,-83,24,23],[-20,-69,20,17],[20,-67,21,18],[0,-55,20,16]]){ctx.fillStyle="#5c794d";ctx.beginPath();ctx.ellipse(tx+dx,height*.67-36+dy-crown*.15,rx+crown*.12,ry+crown*.12,0,0,Math.PI*2);ctx.fill()}
 // doorway at far edge hints connected rooms
 rect(width-26,height*.28,26,height*.48,"#544631");rect(width-20,height*.31,20,height*.45,"#a18c68");
}
function drawPerson(x,y,t){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));if(p.dir<0)ctx.scale(-1,1);
 const bob=p.walking?Math.sin(t*.018)*2:0;
 // shadow
 ctx.fillStyle="#22251c55";ctx.beginPath();ctx.ellipse(0,2,14,4,0,0,Math.PI*2);ctx.fill();
 // legs
 rect(-8,-27+bob,7,25,"#343d35");rect(2,-27-bob,7,25,"#343d35");
 rect(-10,-5+bob,11,5,"#29271f");rect(1,-5-bob,12,5,"#29271f");
 // body and head
 rect(-10,-58,21,33,"#526b55");rect(-9,-54,19,8,"#6d8269");
 rect(-8,-78,17,19,"#c49a76");rect(-10,-81,21,8,"#51463a");
 // arms swing
 const swing=p.walking?Math.sin(t*.018)*5:0;
 rect(-15,-56+swing,6,23,"#c49a76");rect(9,-56-swing,6,23,"#c49a76");
 ctx.restore();
}
function render(t){
 const camTarget=clamp(p.x-width*.42,0,world.w-width);
 world.camera+=(camTarget-world.camera)*.12;
 rect(0,0,width,height,"#bdb99c");
 ctx.save();ctx.translate(-world.camera,0);
 // two adjoining rooms with different wall tones
 drawRoom(world.camera);
 rect(900,0,940,height*.74,"#bdb79c");
 for(let x=900;x<world.w;x+=150)line(x,0,x,height*.74,"#aaa58b",1);
 rect(900,height*.76,940,height*.24,"#5e5948");
 // divider / open passage
 rect(890,height*.17,13,height*.59,"#6e6048");rect(903,height*.17,8,height*.59,"#d0c7a8");
 // second-room bookcase
 rect(1120,height*.34,110,8,"#71563c");for(let i=0;i<4;i++){rect(1130+i*24,height*.34-27,15,27,["#718064","#8b684d","#b39b70","#657b6c"][i])}
 // houseplant in second room
 rect(1510,height*.68,58,8,"#795a3e");rect(1534,height*.68-39,10,39,"#70533b");
 for(let i=0;i<5;i++){ctx.fillStyle="#607c50";ctx.beginPath();ctx.ellipse(1539+Math.cos(i*1.25)*19,height*.68-43+Math.sin(i*1.25)*14,12,6,i*.7,0,Math.PI*2);ctx.fill()}
 drawPerson(p.x,height*.76,t);
 ctx.restore();
 // atmospheric shading
 const g=ctx.createLinearGradient(0,0,0,height);g.addColorStop(0,"#17201808");g.addColorStop(1,"#11150d35");rect(0,0,width,height,"#00000000");ctx.fillStyle=g;ctx.fillRect(0,0,width,height);
 if(world.interactFlash>0){world.interactFlash--;rect(width*.27,height*.18,width*.46,35,"#11170ddd");ctx.fillStyle="#edf0df";ctx.font="12px Arial";ctx.textAlign="center";ctx.fillText(world.nearTree?"You gently check the oak.":"Nothing to interact with here.",width/2,height*.18+22)}
}
function frame(t){
 const dt=Math.min((t-last)/1000||0,.04);last=t;
 const dir=(keys.has("ArrowRight")||keys.has("d")||keys.has("D")?1:0)-(keys.has("ArrowLeft")||keys.has("a")||keys.has("A")?1:0);
 p.vx+=(dir*210-p.vx)*Math.min(1,dt*12);if(!dir)p.vx*=Math.max(0,1-dt*9);
 p.x=clamp(p.x+p.vx*dt,24,world.w-24);if(dir)p.dir=dir;p.walking=Math.abs(p.vx)>8;
 world.nearTree=Math.abs(p.x-(width*.84+world.camera))<90;
 const localX=p.x-world.camera;const treeX=width*.84;
 hint.textContent=world.nearTree?"PRESS E TO CHECK THE OAK":"MOVE: A / D OR ← / →   •   WALK THROUGH THE HOUSE";
 render(t);raf=requestAnimationFrame(frame);
}
function interact(){if(world.nearTree){world.interactFlash=110;document.dispatchEvent(new CustomEvent("oak:tree-interact"))}else{world.interactFlash=65}}
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys.add(e.key);if(e.key==="e"||e.key==="E")interact()});
window.addEventListener("keyup",e=>keys.delete(e.key));
window.addEventListener("blur",()=>keys.clear());
function bindHold(id,key){const b=document.getElementById(id);if(!b)return;const on=e=>{e.preventDefault();keys.add(key);b.setPointerCapture?.(e.pointerId)};const off=e=>{e.preventDefault();keys.delete(key)};b.addEventListener("pointerdown",on);["pointerup","pointercancel","lostpointercapture"].forEach(ev=>b.addEventListener(ev,off))}
bindHold("move-left","ArrowLeft");bindHold("move-right","ArrowRight");
document.getElementById("interact")?.addEventListener("click",interact);
const ro=new ResizeObserver(resize);ro.observe(room);resize();raf=requestAnimationFrame(frame);
window.addEventListener("pagehide",()=>cancelAnimationFrame(raf),{once:true});
})();