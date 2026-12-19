(()=>{"use strict";
const KEY="oak-field-journal-v1",DAY_MS=300000,$=id=>document.getElementById(id);
const fresh=()=>({started:false,day:1,watered:false,growth:0,observations:0,notes:[],seen:[],tasks:{},dayStartedAt:0,nightmareSeen:[]});
let s;try{s={...fresh(),...JSON.parse(localStorage.getItem(KEY)||"null")};s.tasks=s.tasks||{};s.seen=s.seen||[];s.nightmareSeen=s.nightmareSeen||[]}catch{s=fresh()}
const normal=["The seedling is smaller than I expected. The room gets good morning light. I should remember to water it.","A second leaf has opened. It looks healthier today. I moved the pot closer to the window.","The stem is stronger now. I think it likes this corner. The room feels warmer in the afternoon.","The branches are beginning to spread. I should take a photograph before it gets much bigger."];
const odd=["I found a little patch of soil on the floor. The pot hasn't moved. I cleaned it up.","One leaf was facing the wall this morning. I turned the pot toward the window. It was facing the wall again later.","The room was quiet when I came in. I had the odd feeling that I had interrupted something.","I watered the soil. It was already damp. I am certain I checked it before I left.","There is a shape in the reflection of the window. It disappears when I look directly at it.","I don't remember writing this sentence. The handwriting in the journal is still mine.","The tree is taller than it was last night. I did not leave the light on.","I stood by the door for a while. I thought I heard leaves moving. There was no wind."];
const late=["The window is closed. The leaves are moving anyway.","I did not water it today. The soil is wet. There are no footprints near the pot.","The journal was open when I came back. A new line had appeared: YOU CAME BACK.","I think the room is getting smaller. The tree is not.","I moved the pot away from the window. The shadow stayed where it was.","I can hear something very faint when the room is completely quiet. It stops when I approach the tree.","There is a new leaf. Its underside is pale, almost like paper. There are tiny marks on it.","I should leave the room. I keep thinking that. I keep coming back."];
const dreams=["The tree is growing through the ceiling. You try to call someone, but the room swallows your voice.","You are standing outside your own window. Inside, someone is watering the oak. They look exactly like you.","The room is dark. The tree is missing. Something taps gently from inside the empty flowerpot.","You wake in the dream and see the oak beside your bed. Its leaves brush your face. Then everything goes still.","A familiar voice asks you why you left the door open. You don't remember opening it."];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}};
const stage=()=>s.day<3?0:s.day<6?1:s.day<10?2:3;
function note(t){s.notes.push(t);$("note").textContent=t;$("entry").textContent="ENTRY "+String(s.notes.length).padStart(2,"0");save()}
function pick(a){let p=a.filter(x=>!s.seen.includes(x));let v=p.length?p[Math.floor(Math.random()*p.length)]:a[Math.floor(Math.random()*a.length)];s.seen.push(v);return v}
function toast(t){let e=$("toast");e.textContent=t;e.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("show"),2400)}
function elapsed(){return Math.max(0,Date.now()-(s.dayStartedAt||Date.now()))}
function remaining(){return Math.max(0,DAY_MS-elapsed())}
function completed(){return Object.values(s.tasks).filter(Boolean).length}
function render(){
 const n=stage(),left=remaining(),m=Math.ceil(left/1000),mins=Math.floor(m/60),secs=m%60;
 $("day").textContent="DAY "+String(s.day).padStart(2,"0");$("clock").textContent=String(mins).padStart(2,"0")+":"+String(secs).padStart(2,"0");
 $("timefill").style.width=(100-left/DAY_MS*100)+"%";$("period").textContent=left>210000?"MORNING":left>105000?"AFTERNOON":left>0?"EVENING":"NIGHT";
 $("soil").textContent=s.watered?"DAMP":"DRY";$("light").textContent=n>=3?"DIM":"ENOUGH";$("growth").textContent=s.growth<3?"SEEDLING":s.growth<7?"SAPLING":s.growth<11?"YOUNG OAK":"MATURE";
 $("scene").classList.toggle("unsettled",n>=1);$("scene").classList.toggle("wrong",n>=2);document.body.classList.toggle("late",n>=3);
 $("caption").textContent=["A young oak. Daylight through the window.","The room is quiet. The light feels a little different.","The window reflection doesn't quite match the room.","It is difficult to tell where the shadow begins."][n];
 $("tree").style.transform="scaleY("+(1+Math.min(s.growth,12)*.045+(n>=2?.1:0))+") translateX("+(n>=2?3:0)+"px)";
 $("leaves").style.transformOrigin="130px 150px";$("leaves").style.transform="scale("+(1+Math.min(s.growth,10)*.025)+")";$("sun").style.opacity=n>=3?".16":n>=2?".35":"1";
 $("taskcount").textContent=completed()+" / 5 COMPLETE";
 ["water","breakfast","tidy","rest","check"].forEach(k=>{let b=$("task-"+k),done=!!s.tasks[k];b.classList.toggle("done",done);b.disabled=done||(k!=="water"&&!s.watered);b.querySelector("strong").textContent=done?"DONE":k==="water"?"FIRST":"DO"});
 $("sleep").disabled=left>0;$("sleep-hint").textContent=left>0?"The day isn't over yet.":"The house is quiet. Time for bed.";
}
function begin(){s.started=true;if(!s.dayStartedAt)s.dayStartedAt=Date.now();save();$("intro").classList.add("hidden");$("game").classList.remove("hidden");if(!s.notes.length)note(normal[0]);render()}
function complete(k,message){if(s.tasks[k])return;if(k!=="water"&&!s.watered)return toast("Water the oak first. It's your morning routine.");s.tasks[k]=true;if(k==="water"){s.watered=true;s.growth=Math.min(12,s.growth+1)}note(message);render();save()}
$("begin").onclick=begin;
$("task-water").onclick=()=>complete("water","I watered the oak. The soil is dark and damp. That's a good start to the morning.");
$("task-breakfast").onclick=()=>complete("breakfast","Breakfast was simple. The morning feels ordinary, in a good way.");
$("task-tidy").onclick=()=>complete("tidy","I tidied the room. Everything is where it should be.");
$("task-rest").onclick=()=>complete("rest","I sat down for a while and did nothing. It was nice to have a quiet moment.");
$("task-check").onclick=()=>complete("check",stage()===0?"The oak looks healthy. A tiny new bud is forming near the top.":"I checked the oak. The leaves look alright. I think.");
$("observe").onclick=()=>{s.observations++;let n=stage();note(n===0?(s.observations%2?"The leaves are a healthy green. A tiny new bud is forming near the top.":"There is nothing unusual. Just a small tree, quietly growing."):pick(n===1?odd.slice(0,4):n===2?odd.slice(4):late));if(n>=1&&s.observations%3===0)toast("You have the feeling you should step away.");save()};
function sleep(){if(remaining()>0)return;const n=stage();$("dream-text").textContent=n===0?"You dream of a quiet garden. Sunlight rests on the leaves.":pick(dreams.slice(0,Math.min(dreams.length,n+2)));$("nightmare").classList.remove("hidden")}
$("sleep").onclick=sleep;
$("wake").onclick=()=>{$("nightmare").classList.add("hidden");s.day++;s.watered=false;s.tasks={};s.dayStartedAt=Date.now();let n=stage();let waking=["Morning. The room is just as you left it. The oak is fine.","You wake up in your bed. Sunlight on the wall. Nothing out of place.","A new morning. Your dream is already becoming difficult to remember."];let line=waking[Math.floor(Math.random()*waking.length)];if(n===1&&s.day===3)line="You wake up. Everything is normal. The tree looks fine. You must have had a strange dream.";if(n>=2&&s.day%2===0)line="Morning. Your room looks exactly as it should. The oak is fine. The window is closed.";note(line);render();save();toast("A new day. Start with the oak.")};
function tick(){if(!s.started)return;render();if(remaining()===0&& !$("sleep").dataset.ready){$("sleep").dataset.ready="yes";toast("It's getting late. You can go to bed now.")}}
if(s.started){$("intro").classList.add("hidden");$("game").classList.remove("hidden");if(!s.dayStartedAt)s.dayStartedAt=Date.now();render();if(s.notes.length){$("note").textContent=s.notes.at(-1);$("entry").textContent="ENTRY "+String(s.notes.length).padStart(2,"0")}}
setInterval(tick,250);
})();