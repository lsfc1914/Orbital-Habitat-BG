const missions=[
 {title:"01 · Първи контакт",desc:"Възстанови комуникационната връзка и провери трите антени.",tasks:["Сканирай командния център","Провери комуникационната антена","Изпрати тестов сигнал"],zone:"bridge",hint:"Започни от командния център. Системната конзола пази следи."},
 {title:"02 · Тъмният модул",desc:"Възстанови захранването в изключения научен модул.",tasks:["Открий резервното захранване","Пренасочи енергията","Активирай аварийното осветление"],zone:"lab",hint:"Провери лабораторията и потърси панела с жълта индикация."},
 {title:"03 · Последният оазис",desc:"Спаси био-модула, преди кислородният баланс да се срине.",tasks:["Анализирай растителния модул","Смени въздушния филтър","Стабилизирай кислорода"],zone:"garden",hint:"Био-модулът е в градината. Не забравяй да провериш скрития контейнер."},
 {title:"04 · Извън станцията",desc:"Излез през шлюза и поправи повредения външен панел.",tasks:["Подготви скафандъра","Излез през въздушния шлюз","Поправи слънчевия панел"],zone:"airlock",hint:"Въздушният шлюз отключва EVA процедурата."},
 {title:"05 · Неизвестното",desc:"Разшифровай сигнала и открий какво се е случило с екипажа.",tasks:["Събери трите фрагмента","Дешифрирай сигнала","Вземи решение за станцията"],zone:"bridge",hint:"Събери повече тайни, после се върни в командния център."}
];
const zones={
 bridge:{name:"Команден център",text:"Централната конзола пулсира в синьо. На екрана има непознат сигнал.",secret:"Счупен жетон на първия командир"},
 lab:{name:"Лаборатория",text:"Инструментите са подредени, но един анализатор работи без захранване.",secret:"Скрита карта с координати"},
 garden:{name:"Био-модул",text:"Растенията се поклащат от вентилаторите. Въздухът тук е по-топъл.",secret:"Семена от първата реколта"},
 airlock:{name:"Въздушен шлюз",text:"Външната врата е заключена. От другата страна Земята изглежда безкрайна.",secret:"Износен нашивка от скафандър"}
};
const secretNames=["Жетон на командира","Лунни координати","Семена от 2142","Нашивка EVA","Стар аудиозапис","Снимка на екипажа","Неизвестен кристал","Резервен ключ","Дневник №07","Последното съобщение"];
const $=id=>document.getElementById(id);
let state=JSON.parse(localStorage.getItem("orbital-habitat-save")||"null")||{mission:0,steps:0,xp:0,secrets:[],energy:82,oxygen:96,logs:["[22:14] Събуждане. Получен е неизвестен сигнал."]};
let zoneVisits={};
function save(){localStorage.setItem("orbital-habitat-save",JSON.stringify(state))}
function log(s){const t=new Date().toLocaleTimeString("bg-BG",{hour:"2-digit",minute:"2-digit"});state.logs.unshift(`[${t}] ${s}`);state.logs=state.logs.slice(0,8);$("journal").innerHTML=state.logs.map(x=>`<div>${escapeHtml(x)}</div>`).join("");save()}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(s){const el=$("toast");el.textContent=s;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function render(){
 const m=missions[state.mission];$("xp").textContent=state.xp;$("secrets").textContent=state.secrets.length;
 if(!m){$("missionTitle").textContent="МИСИЯТА Е ЗАВЪРШЕНА";$("missionDesc").textContent="Станцията е стабилизирана. Историята продължава…";$("missionStatus").textContent="ЗАВЪРШЕНА";$("objectives").innerHTML="<li class='done'>Всички мисии са изпълнени</li>";$("objectiveCount").textContent="15 / 15";$("progressBar").style.width="100%";$("interactBtn").disabled=true;return}
 $("missionTitle").textContent=m.title;$("missionDesc").textContent=m.desc;$("missionStatus").textContent="АКТИВНА";
 $("objectiveCount").textContent=`${state.steps} / 3`;$("progressBar").style.width=(state.steps/3*100)+"%";
 $("objectives").innerHTML=m.tasks.map((t,i)=>`<li class="${i<state.steps?"done":""}">${escapeHtml(t)}</li>`).join("");
 $("energyVal").textContent=state.energy+"%";$("energyBar").style.width=state.energy+"%";$("oxygenVal").textContent=state.oxygen+"%";$("oxygenBar").style.width=state.oxygen+"%";
 $("secretList").innerHTML=secretNames.map((n,i)=>`<span class="${state.secrets.includes(i)?"found":"locked"}" title="${state.secrets.includes(i)?n:"Неоткрит артефакт"}">${state.secrets.includes(i)?"✧":"◇"}</span>`).join(" ");
}
function completeStep(){if(state.mission>=missions.length)return;const m=missions[state.mission];if(state.steps>=3)return;
 state.steps++;state.xp+=35;state.energy=Math.max(25,state.energy-2);state.oxygen=Math.max(65,state.oxygen-1);
 log("Обектив изпълнен: "+m.tasks[state.steps-1]);toast("+35 XP · Обектив изпълнен");
 if(state.steps===3){const bonus=[100,150,200,250,500][state.mission];state.xp+=bonus;log("Мисия завършена: "+m.title+" · бонус "+bonus+" XP");toast("МИСИЯ ЗАВЪРШЕНА · +"+bonus+" XP");state.mission++;state.steps=0;if(state.mission<missions.length){state.energy=Math.min(100,state.energy+8);state.oxygen=Math.min(100,state.oxygen+5)}}
 save();render();
}
function visitZone(id){const z=zones[id];if(!z)return;zoneVisits[id]=(zoneVisits[id]||0)+1;$("zoneResult").textContent=z.name+" — "+z.text;
 const m=missions[state.mission];if(m&&m.zone===id&&state.steps===0){toast("Подходящ сектор за текущата мисия.");}
 // One discoverable secret per zone on first visit; additional secrets unlock through mission progress.
 const secretMap={bridge:0,lab:1,garden:2,airlock:3};const sid=secretMap[id];
 if(sid!==undefined&&!state.secrets.includes(sid)){state.secrets.push(sid);state.xp+=50;log("Открит артефакт: "+secretNames[sid]);toast("ТАЙНА НАХОДКА · +50 XP");render()}
 else if(zoneVisits[id]>1&&state.secrets.length<10&&state.mission>=2){const next=secretNames.findIndex((_,i)=>!state.secrets.includes(i));if(next>=4){state.secrets.push(next);state.xp+=50;log("Открит артефакт: "+secretNames[next]);toast("СКРИТ АРТЕФАКТ · +50 XP");render()}}
 save();
}
document.querySelectorAll(".zone").forEach(b=>b.addEventListener("click",()=>visitZone(b.dataset.zone)));
$("interactBtn").addEventListener("click",()=>{if(state.mission>=missions.length)return;const m=missions[state.mission];visitZone(m.zone);completeStep()});
$("hintBtn").addEventListener("click",()=>{const m=missions[state.mission];if(m){$("hint").hidden=false;$("hint").textContent="◈ "+m.hint}});
$("resetBtn").addEventListener("click",()=>{if(confirm("Сигурен ли си, че искаш да изтриеш целия прогрес?")){localStorage.removeItem("orbital-habitat-save");state={mission:0,steps:0,xp:0,secrets:[],energy:82,oxygen:96,logs:["[22:14] Събуждане. Получен е неизвестен сигнал."]};zoneVisits={};$("hint").hidden=true;render();log("Нова смяна. Очаквам заповеди.")}});
const joy=$("joystick");let active=false;function moveJoy(e){if(!active)return;const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const max=19,dist=Math.hypot(x,y)||1,k=Math.min(1,max/dist);joy.querySelector("span").style.transform=`translate(${x*k}px,${y*k}px)`}
joy.addEventListener("pointerdown",e=>{active=true;joy.setPointerCapture(e.pointerId);moveJoy(e);$("zoneResult").textContent="Движение: секторът се сканира…"});
joy.addEventListener("pointermove",moveJoy);function endJoy(){active=false;joy.querySelector("span").style.transform="";}joy.addEventListener("pointerup",endJoy);joy.addEventListener("pointercancel",endJoy);
if(state.logs?.length)$("journal").innerHTML=state.logs.map(x=>`<div>${escapeHtml(x)}</div>`).join("");render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));