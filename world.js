(()=>{"use strict";
const canvas=document.getElementById("world-canvas"),room=document.getElementById("room");
if(!canvas||!room)return;
const ctx=canvas.getContext("2d",{alpha:false});
const hint=document.getElementById("world-hint"),keys=new Set();
const W=2700,ROOM=900,PLAYER_W=28;
const p={x:150,vx:0,dir:1,walking:false};
let vw=800,vh=420,dpr=1,camera=0,last=0,raf=0,paused=false;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const state=()=>window.OAK_GAME_STATE||{growth:0,day:1,stage:0,watered:false};
function resize(){const r=room.getBoundingClientRect();vw=Math.max(1,r.width);vh=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function stroke(x1,y1,x2,y2,c="#000",w=2){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function ellipse(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function label(s,x,y,size=10,color="#394235"){ctx.fillStyle=color;ctx.font=size+"px Georgia";ctx.textAlign="center";ctx.fillText(s,x,y)}
function floorY(){return vh*.79}
function drawBase(x,tone){
 const fy=floorY();
 box(x,0,ROOM,vh,tone.wall);box(x,0,ROOM,fy-3,tone.wall);
 for(let q=0;q<6;q++){stroke(x+q*150,0,x+q*150,fy-3,tone.panel,1);stroke(x+q*150,fy*.53,x+(q+1)*150,fy*.53,tone.panel,1)}
 box(x,fy,ROOM,vh-fy,tone.floor);
 for(let q=0;q<12;q++){stroke(x+q*82,fy,x+q*82+28,vh,tone.grain,1)}
 box(x,fy-5,ROOM,5,tone.trim);
}
function windowArt(x,y,w,h,night){
 box(x-7,y-7,w+14,h+14,"#594c39");box(x,y,w,h,night?"#4c5c5b":"#b8cbb9");
 box(x,y,w,h*.62,night?"#273943":"#d5d7bd");
 if(night){for(let i=0;i<7;i++)ellipse(x+20+(i*47)%(w-30),y+16+(i*19)%(h*.48),1.5,1.5,"#e7e4c6")}
 else{ellipse(x+w*.75,y+h*.25,15,15,"#e9dda8");}
 box(x+w*.48,y,5,h,"#62543f");box(x,y+h*.54,w,5,"#62543f");
}
function drawLiving(t,night){
 drawBase(0,{wall:"#c7c1a5",panel:"#b5b097",floor:"#756b53",grain:"#887c60",trim:"#514b3a"});
 windowArt(300,42,280,210,night);
 // wall picture
 box(75,65,85,92,"#69583f");box(82,72,71,78,"#d5c9a6");stroke(90,132,120,95,"#6b805e",4);ellipse(122,100,17,18,"#80936b");
 // sofa
 box(105,floorY()-84,190,64,"#68745c");box(92,floorY()-45,215,43,"#59664f");box(92,floorY()-91,24,55,"#7d866a");box(283,floorY()-91,24,55,"#7d866a");
 box(175,floorY()-76,50,32,"#9b9879");
 // side table and book
 box(350,floorY()-55,94,9,"#76553a");box(359,floorY()-46,8,46,"#634a34");box(426,floorY()-46,8,46,"#634a34");box(373,floorY()-68,30,12,"#b6a77c");
 // oak stand
 box(640,floorY()-12,130,10,"#795b3d");box(650,floorY()-2,9,18,"#624b34");box(751,floorY()-2,9,18,"#624b34");
 const g=clamp(state().growth||0,0,10),cx=705,base=floorY()-24,scale=1+g*.045;
 box(cx-21,base-39,42,39,"#a77550");box(cx-25,base-43,50,7,"#654a35");
 stroke(cx,base-42,cx+2,base-132*scale,"#6a4e35",7);
 const leaves=[[-34,-118,30,25],[0,-151,34,29],[35,-120,31,25],[-4,-104,34,25],[-48,-91,22,19],[45,-88,23,20]];
 leaves.forEach(([dx,dy,rx,ry],i)=>ellipse(cx+dx*scale,base+dy*scale,rx*scale,ry*scale,i%2?"#617c50":"#71895a"));
 label("THE OAK",cx,floorY()+35,9,"#d8d1b7");
}
function drawKitchen(t,night){
 drawBase(ROOM,{wall:"#c5bda6",panel:"#b3a991",floor:"#6d6754",grain:"#81775f",trim:"#514b3a"});
 windowArt(ROOM+90,45,220,180,night);
 // upper cupboards
 for(let i=0;i<3;i++){box(ROOM+420+i*115,65,102,115,"#88775a");box(ROOM+428+i*115,73,86,99,"#b2a17c");box(ROOM+500+i*115,115,5,8,"#514936")}
 // counter / sink
 box(ROOM+390,floorY()-100,330,15,"#75644c");box(ROOM+410,floorY()-85,300,85,"#8e8064");
 box(ROOM+445,floorY()-105,75,6,"#c4c5b0");box(ROOM+465,floorY()-125,7,24,"#6a8177");
 // breakfast table and chair
 box(ROOM+105,floorY()-67,170,12,"#76563b");box(ROOM+120,floorY()-55,10,56,"#60472f");box(ROOM+250,floorY()-55,10,56,"#60472f");
 box(ROOM+165,floorY()-84,45,17,"#d0b77f");ellipse(ROOM+188,floorY()-88,9,5,"#b76e4b");
 box(ROOM+300,floorY()-55,12,45,"#8b7757");box(ROOM+286,floorY()-67,42,12,"#8b7757");
 label("KITCHEN",ROOM+450,floorY()+35,9,"#d8d1b7");
}
function drawBedroom(t,night){
 drawBase(ROOM*2,{wall:"#bcb9a8",panel:"#aaa894",floor:"#655d4e",grain:"#786e5a",trim:"#494537"});
 windowArt(ROOM*2+590,48,220,190,night);
 // bed
 box(ROOM*2+135,floorY()-105,390,90,"#70634f");box(ROOM*2+122,floorY()-124,410,32,"#9a9278");
 box(ROOM*2+155,floorY()-116,150,36,"#d0c9b2");box(ROOM*2+315,floorY()-116,175,36,"#7c8b76");
 box(ROOM*2+135,floorY()-15,18,16,"#574b3b");box(ROOM*2+500,floorY()-15,18,16,"#574b3b");
 // nightstand and lamp
 box(ROOM*2+570,floorY()-68,80,10,"#75563d");box(ROOM*2+578,floorY()-58,8,58,"#5c4935");box(ROOM*2+635,floorY()-58,8,58,"#5c4935");
 box(ROOM*2+600,floorY()-103,20,35,"#d2bd8a");ellipse(ROOM*2+610,floorY()-105,24,12,"#e2d4a7");
 // bookshelf
 box(ROOM*2+710,90,120,220,"#6e573f");for(let i=0;i<4;i++){box(ROOM*2+722,115+i*48,96,5,"#b29b70");for(let j=0;j<4;j++)box(ROOM*2+728+j*23,88+i*48,13,27,["#657b65","#9b7552","#9c8d68","#687a70"][(i+j)%4])}
 label("BEDROOM",ROOM*2+450,floorY()+35,9,"#d8d1b7");
}
function drawDoorways(){
 // open passage frames between rooms
 [ROOM,ROOM*2].forEach(x=>{box(x-8,floorY()-190,16,190,"#5b4c37");box(x+8,floorY()-190,7,190,"#d0c4a2");box(x-8,floorY()-190,116,10,"#5b4c37")});
}
function drawCharacter(t){
 const x=p.x,y=floorY();ctx.save();ctx.translate(Math.round(x),Math.round(y));if(p.dir<0)ctx.scale(-1,1);
 const gait=t*.009,step=p.walking?Math.sin(gait):0,bob=p.walking?Math.abs(Math.cos(gait))*2:0;
 ellipse(0,2,18,5,"#25271e55");
 // legs and shoes
 stroke(-5,-29+bob,-9+step*9,-5,"#303b34",9);stroke(5,-29+bob,9-step*9,-5,"#303b34",9);
 box(-15,-7+ bob,14,6,"#29271f");box(2,-7-bob,15,6,"#29271f");
 // torso, collar and sleeves
 box(-12,-67+bob,24,39,"#526b55");box(-12,-67+bob,24,8,"#71836a");
 stroke(-10,-59+bob,-16-step*6,-35,"#b98f6e",7);stroke(10,-59+bob,16+step*6,-35,"#b98f6e",7);
 // neck/head/hair
 box(-5,-73+bob,10,9,"#b98f6e");ellipse(0,-83+bob,12,14,"#c39b79");
 box(-13,-92+bob,26,8,"#51463a");box(-12,-87+bob,5,7,"#51463a");
 // tiny face profile
 box(7,-85+bob,2,2,"#3c3028");
 ctx.restore();
}
function obstacles(){return [[640,772],[ROOM+380,ROOM+720],[ROOM*2+120,ROOM*2+535]]}
function move(dt){
 const right=keys.has("ArrowRight")||keys.has("d")||keys.has("D");
 const left=keys.has("ArrowLeft")||keys.has("a")||keys.has("A");
 const dir=(right?1:0)-(left?1:0);
 const maxSpeed=260,accel=dir?1050:1450;
 if(dir){p.vx+=dir*accel*dt;p.vx=clamp(p.vx,-maxSpeed,maxSpeed);p.dir=dir;}
 else{const drop=accel*dt;p.vx=Math.abs(p.vx)<=drop?0:p.vx-Math.sign(p.vx)*drop;}
 const previous=p.x;
 p.x=clamp(p.x+p.vx*dt,PLAYER_W/2,W-PLAYER_W/2);
 // Furniture is visual, not an invisible wall: the player can explore every room.
 p.walking=Math.abs(p.x-previous)>0.5;
}
const points=[
 {id:"oak",x:590,label:"THE OAK",action:"oak",range:105},
 {id:"breakfast",x:ROOM+190,label:"HAVE BREAKFAST",action:"breakfast",range:110},
 {id:"tidy",x:ROOM+350,label:"TIDY THE KITCHEN",action:"tidy",range:105},
 {id:"rest",x:ROOM*2+90,label:"REST",action:"rest",range:130},
 {id:"look",x:ROOM*2+700,label:"LOOK OUTSIDE",action:"look",range:110}
];
let active=null;
function nearest(){return points.map(a=>{const action=a.action==="oak"?(state().watered?"inspect":"water"):a.action;const label=a.action==="oak"?(state().watered?"CHECK THE OAK":"WATER THE OAK"):a.label;return {...a,action,label,d:Math.abs(a.x-p.x)}}).filter(a=>a.d<a.range).sort((a,b)=>a.d-b.d)[0]||null}
function interact(){const a=nearest();if(!a){hint.textContent="NOTHING TO INTERACT WITH HERE";return}document.dispatchEvent(new CustomEvent("oak:interact",{detail:{action:a.action,id:a.id}}))}
function drawPrompt(a){if(!a)return;const sx=a.x-camera;box(clamp(sx-82,8,vw-174),vh*.12,164,30,"#11170de8");ctx.fillStyle="#e7e8d9";ctx.font="10px Arial";ctx.textAlign="center";ctx.fillText("E  ·  "+a.label,clamp(sx,90,vw-90),vh*.12+19)}
function frame(t){if(paused){raf=requestAnimationFrame(frame);return}const dt=Math.min((t-last)/1000||0,.04);last=t;move(dt);
 const target=clamp(p.x-vw*.42,0,W-vw);camera+=(target-camera)*Math.min(1,dt*7);
 const s=state(),night=s.stage>=2;
 ctx.save();ctx.translate(-camera,0);
 drawLiving(t,night);drawKitchen(t,night);drawBedroom(t,night);drawDoorways();drawCharacter(t);
 ctx.restore();
 const a=nearest();active=a;hint.textContent=a?"E  ·  "+a.label:"A / D OR ← / →  ·  EXPLORE THE HOUSE";
 drawPrompt(a);
 if(s.stage>=2){const shade=ctx.createLinearGradient(0,0,0,vh);shade.addColorStop(0,"#10170d12");shade.addColorStop(1,"#080b0a55");ctx.fillStyle=shade;ctx.fillRect(0,0,vw,vh)}
 raf=requestAnimationFrame(frame)}
function bindHold(id,key){
 const b=document.getElementById(id);if(!b)return;
 const on=e=>{e.preventDefault();keys.add(key);b.dataset.pressed="1";};
 const off=e=>{if(e)e.preventDefault();keys.delete(key);delete b.dataset.pressed;};
 b.addEventListener("pointerdown",on,{passive:false});
 ["pointerup","pointercancel","pointerleave","lostpointercapture"].forEach(ev=>b.addEventListener(ev,off,{passive:false}));
 b.addEventListener("contextmenu",e=>e.preventDefault());
}
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys.add(e.key);if(e.key==="e"||e.key==="E")interact()});
window.addEventListener("keyup",e=>keys.delete(e.key));window.addEventListener("blur",()=>{keys.clear();document.querySelectorAll(".world-controls button").forEach(b=>delete b.dataset.pressed)});
bindHold("move-left","ArrowLeft");bindHold("move-right","ArrowRight");document.getElementById("interact")?.addEventListener("pointerdown",e=>{e.preventDefault();interact()},{passive:false});
const ro=new ResizeObserver(()=>{if(room.clientWidth>0&&room.clientHeight>0)resize()});ro.observe(room);resize();\ndocument.getElementById("start")?.addEventListener("click",()=>{const root=document.documentElement;if(!document.fullscreenElement&&root.requestFullscreen)root.requestFullscreen().catch(()=>{});});\nwindow.addEventListener("resize",resize);raf=requestAnimationFrame(frame);
document.addEventListener("visibilitychange",()=>{paused=document.hidden;last=0;if(!paused&&!raf)raf=requestAnimationFrame(frame)});
window.addEventListener("pagehide",()=>{cancelAnimationFrame(raf);keys.clear()},{once:true});
window.OAK_WORLD={get playerX(){return p.x},get cameraX(){return camera},interact};
})();