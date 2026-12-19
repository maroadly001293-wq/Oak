(()=>{"use strict";
const $=id=>document.getElementById(id),KEY="oak-journal-complete-v2",DAY_MS=180000,MAX_DAY=10;
const fresh=()=>({started:false,day:1,startedAt:0,watered:false,growth:0,health:3,tasks:{},notes:[],events:[],choices:{},ending:"",sound:false});
let s;try{const raw=JSON.parse(localStorage.getItem(KEY)||"null");s=raw?{...fresh(),...raw,tasks:raw.tasks||{},notes:raw.notes||[],events:raw.events||[],choices:raw.choices||{}}:fresh()}catch{s=fresh()}
let toastTimer=0,ambience=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const stage=()=>s.day<=3?0:s.day<=5?1:s.day<=7?2:3;
window.OAK_GAME_STATE={growth:s.growth,day:s.day,stage:stage(),watered:s.watered};
const elapsed=()=>Math.max(0,Date.now()-(s.startedAt||Date.now()));
const left=()=>Math.max(0,DAY_MS-elapsed());
const done=()=>Object.values(s.tasks).filter(Boolean).length;
const toast=t=>{const e=$("toast");e.textContent=t;e.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove("show"),2300)};
const note=t=>{s.notes.push({day:s.day,text:t});if(s.notes.length>80)s.notes.shift();$("journal-text").textContent=t;$("entry-count").textContent="ENTRY "+String(s.notes.length).padStart(2,"0");save()};
const normalNotes=["The seedling is smaller than I expected. I think it will like this window.","The first leaves look brighter today. I moved the pot a little closer to the light.","I had breakfast by the window. The oak makes the room feel less empty.","The room is clean, the soil is damp, and the afternoon is quiet. A good day.","I think I can see a tiny new branch. I should take a picture tomorrow."];
const strange=[
["A leaf was on the floor. I put it back in the pot. It was still green.","There was a soft tapping at the window. Probably a branch outside. There are no trees near this wall.","The reflection looked a little late when I moved. I blinked and it was normal."],
["The soil was damp before I watered it. Maybe I did it earlier and forgot.","I found a little line in the journal that I don't remember writing: KEEP THE WINDOW CLOSED.","The tree's shadow points toward the door, even when the sun is behind it."],
["The room is quiet, but the leaves keep trembling. The window is shut.","I counted the branches twice. I got a different number each time.","There is a shape behind the leaves. It disappears when I look straight at it."]
];
const nightLines=["A faint sound comes from the other side of the glass.","You wake for a moment. The room is quiet again.","Something brushes the window. When you look, the garden is empty.","A dream about roots, deep underground. You forget most of it by morning."];
function showDialog(kicker,title,body,choices,callback){$("dialog-kicker").textContent=kicker;$("dialog-title").textContent=title;$("dialog-body").textContent=body;const box=$("dialog-choices");box.innerHTML="";$("dialog-close").classList.toggle("hidden",!!choices?.length);(choices||[]).forEach(c=>{const b=document.createElement("button");b.textContent=c.label;b.onclick=()=>{closeDialog();callback?.(c.value)};box.appendChild(b)});$("overlay").classList.remove("hidden");}
function closeDialog(){$("overlay").classList.add("hidden")}
$("dialog-close").onclick=closeDialog;
function render(){
 const n=stage(),remaining=left(),secs=Math.ceil(remaining/1000),mm=Math.floor(secs/60),ss=secs%60;
 $("day-label").textContent="DAY "+String(s.day).padStart(2,"0");$("clock").textContent=String(mm).padStart(2,"0")+":"+String(ss).padStart(2,"0");
 $("day-progress").style.width=(100-remaining/DAY_MS*100)+"%";$("period").textContent=remaining>120000?"MORNING":remaining>45000?"AFTERNOON":"EVENING";
 $("chapter-label").textContent=["A QUIET BEGINNING","SMALL DIFFERENCES","SOMETHING IS WRONG","THE LAST DAYS"][n];
 $("soil-status").textContent=s.watered?"DAMP":"NEEDS WATER";$("growth-status").textContent=s.growth<2?"SEEDLING":s.growth<5?"YOUNG OAK":s.growth<8?"GROWING OAK":"A LITTLE TREE";
 $("room-status").textContent=n===0?"PEACEFUL":n===1?"QUIET":n===2?"UNSETTLED":"DISTORTED";$("day-status").textContent=String(s.day).padStart(2,"0")+" / "+MAX_DAY;
 $("room").classList.toggle("unsettled",n===1);$("room").classList.toggle("wrong",n===2);$("room").classList.toggle("deep",n===3);
 $("scene-caption").textContent=["Morning light rests on the leaves.","The room feels a little quieter today.","Something about the reflection seems wrong.","The room looks familiar. It doesn't feel familiar."][n];
 $("tree-art").style.transform="scale("+(1+s.growth*.035)+")";$("leaf-cluster").style.transformOrigin="140px 150px";$("leaf-cluster").style.transform="scale("+(1+s.growth*.025)+")";
 $("sun").style.opacity=n===3?".08":n===2?".35":"1";
 $("task-count").textContent=done()+" / 4";
 ["water","breakfast","tidy","rest"].forEach(k=>{const b=$(k);b.classList.toggle("done",!!s.tasks[k]);b.disabled=!!s.tasks[k]||(k!=="water"&&!s.watered);b.querySelector(".task-state").textContent=s.tasks[k]?"DONE":k==="water"?"CARE":"DO"});
 $("sleep").disabled=remaining()>0;
}
function begin(){s.started=true;if(!s.startedAt)s.startedAt=Date.now();save();$("title-screen").classList.add("hidden");$("game-screen").classList.remove("hidden");if(!s.notes.length)note(normalNotes[0]);render()}
function action(k,text){if(s.tasks[k])return;if(k!=="water"&&!s.watered)return toast("Start with the oak. Water it first.");s.tasks[k]=true;if(k==="water"){s.watered=true;s.growth=clamp(s.growth+1,0,10);s.health=clamp(s.health+1,0,3)}note(text);render();save();if(k==="rest")toast("You feel a little more settled.");}
$("start").onclick=()=>{if(s.started){begin();return}begin()};
$("water").onclick=()=>action("water","I watered the oak. The soil is dark and cool. It seems happy here.");
$("breakfast").onclick=()=>action("breakfast","Breakfast was simple. I ate by the window and watched the light move.");
$("tidy").onclick=()=>action("tidy","I tidied the room. It feels good to have a little space.");
$("rest").onclick=()=>action("rest","I sat quietly for a while. There was nothing I needed to do.");
function observe(){const n=stage();let text;if(n===0)text=["The leaves are a healthy green. Nothing needs my attention right now.","A little patch of sunlight has moved across the floor.","The oak is still small. I wonder how tall it will grow."][Math.floor(Math.random()*3)];else{const pool=strange[n-1];text=pool[Math.floor(Math.random()*pool.length)];}note(text);if(n>=2&&Math.random()<.25)toast("You suddenly feel like looking away.");}
$("look").onclick=observe;
document.addEventListener("oak:tree-interact",()=> $("inspect").click());
document.addEventListener("oak:interact",e=>{const a=e.detail?.action;const map={inspect:"inspect",water:"water",breakfast:"breakfast",tidy:"tidy",rest:"rest",look:"look"};if(!map[a])return;const button=$(map[a]);if(button.disabled){toast(a==="water"?"The oak has already been watered today.":a==="inspect"?"You have already checked the oak.":"Water the oak first, then continue your day.");return}button.click()});
$("inspect").onclick=()=>{const n=stage();const lines=["The soil is loose and dark. The leaves look healthy.","There is a new mark on one leaf. It might be a tear.","The trunk seems to lean toward the window. I don't remember it doing that.","There is something pale between the roots. I don't want to touch it."];note(lines[n]);if(n>=2&&Math.random()<.35)toast("You hear a quiet rustle.");};
function night(){if(left()>0)return;const n=stage();if(s.day===3&&!s.events.includes("first-night")){s.events.push("first-night");showDialog("THAT NIGHT","A sound at the window","Three soft taps. You look toward the glass. There is only your reflection. You decide it was a branch.",[{label:"Go back to sleep",value:"sleep"}],()=>nextDay());return}
if(n>=1&&Math.random()<.55){const line=nightLines[Math.floor(Math.random()*nightLines.length)];showDialog("DURING THE NIGHT","A restless sleep",line,[{label:"Try to sleep again",value:"sleep"}],()=>nextDay());return}
showDialog("END OF DAY "+String(s.day).padStart(2,"0"),"The house settles","You turn off the light. Tomorrow will be another ordinary day.",[{label:"Good night",value:"sleep"}],()=>nextDay());
}
$("sleep").onclick=night;
function nextDay(){
 if(s.day>=MAX_DAY){ending();return}
 s.day++;s.startedAt=Date.now();s.watered=false;s.tasks={};
 let text=s.day<=3?normalNotes[(s.day-1)%normalNotes.length]:s.day<=7?["Morning. Everything looks normal. I must have been tired.","The window was closed when I woke up. I always close it.","The room is the same. The tree looks a little taller."][Math.floor(Math.random()*3)]:"Morning. I woke before the alarm. The room was quiet. Too quiet.";
 if(s.day===4)text="A new day. I found a small leaf on the floor. I don't remember it falling.";
 if(s.day===7)text="I had the same dream again. This time, I remembered the window.";
 note(text);render();save();toast("Day "+String(s.day).padStart(2,"0")+" — a new morning.");
}
function ending(){
 const body="You stand in the quiet room. The oak has grown from a tiny seedling into something strong. The window is still. For a long time, nothing happens. Then the leaves move — though there is no wind. You understand that this little life has been asking you to notice it.";
 showDialog("THE LAST PAGE","Some things remember.",""+body,[
 {label:"Stay. Keep caring for the oak.",value:"stay"},
 {label:"Open the window. Let the morning in.",value:"open"},
 {label:"Close the journal and leave.",value:"leave"}
 ],v=>{s.ending=v;s.events.push("ending-"+v);save();epilogue(v)});
}
function epilogue(v){
 const lines={
 stay:["THE CARETAKER","You stay. The room becomes quiet again. The oak keeps growing. Some nights, the leaves move when you are not looking. You keep the journal anyway.","You reached an ending: The Caretaker."],
 open:["MORNING AIR","You open the window. A cold breeze crosses the room. For the first time in days, the reflection matches what is outside. The oak's leaves settle.","You reached an ending: Morning Air."],
 leave:["THE EMPTY ROOM","You close the journal and walk away. The room remains behind you, quiet and still. The last page has one sentence: THANK YOU FOR COMING BACK.","You reached an ending: The Empty Room."]
 };
 const a=lines[v];showDialog(a[0],a[1],a[2],null,null);$("dialog-close").classList.remove("hidden");$("dialog-close").textContent="RETURN TO THE TITLE";$("dialog-close").onclick=()=>{closeDialog();$("game-screen").classList.add("hidden");$("title-screen").classList.remove("hidden");$("start").textContent="CONTINUE JOURNAL";$("chapter-label").textContent="JOURNAL COMPLETE";};
}
function openJournal(){const all=s.notes.slice(-12).map(x=>"DAY "+String(x.day).padStart(2,"0")+" — "+x.text).join("\n\n");showDialog("FIELD JOURNAL","Things worth remembering",all||"Your journal is empty.",null,null);$("dialog-close").classList.remove("hidden");}
$("journal-open").onclick=openJournal;
$("reset").onclick=()=>showDialog("A NEW BEGINNING","Start over?","This will erase the journal saved on this device.",[{label:"Keep my journal",value:false},{label:"Erase it and begin again",value:true}],v=>{if(v){localStorage.removeItem(KEY);location.reload()}});
function tick(){if(!s.started||$("game-screen").classList.contains("hidden"))return;render();if(left()===0&&!s.events.includes("day-ended-"+s.day)){s.events.push("day-ended-"+s.day);save();toast("The evening has arrived. You can go to sleep.");}}
if(s.started){$("title-screen").classList.add("hidden");$("game-screen").classList.remove("hidden");if(!s.startedAt)s.startedAt=Date.now();$("start").textContent="CONTINUE JOURNAL";render();if(s.notes.length){const last=s.notes[s.notes.length-1];$("journal-text").textContent=last.text;$("entry-count").textContent="ENTRY "+String(s.notes.length).padStart(2,"0")}}
setInterval(tick,500);
})();