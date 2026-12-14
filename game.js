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
 airlock:{name:"Въздушен шлюз",text:"Външната врата е заключена. От другата страна Земята изглежда безкрайна.",secret:"Износена нашивка от скафандър"}
};
const secretNames=["Жетон на командира","Лунни координати","Семена от 2142","Нашивка EVA","Стар аудиозапис","Снимка на екипажа","Неизвестен кристал","Резервен ключ","Дневник №07","Последното съобщение"];
const achievements=[
 {id:"first-step",name:"Първа стъпка",desc:"Изпълни първия обектив"},
 {id:"explorer",name:"Изследовател",desc:"Посети и четирите сектора"},
 {id:"collector",name:"Събирач",desc:"Открий 5 артефакта"},
 {id:"survivor",name:"Оцелял",desc:"Доведи станцията до края"},
 {id:"rich",name:"Снабдител",desc:"Натрупай 100 кредита"},
 {id:"technician",name:"Техник",desc:"Поправи корпуса"}
];
const crew=[
 {id:"mara",name:"Мара Илиева",role:"Главен инженер"},
 {id:"ivo",name:"Иво Стоянов",role:"Био-специалист"},
 {id:"lena",name:"Лена Костова",role:"Пилот"}
];
const incidents=[
 {title:"Микрометеоритен удар",desc:"Сензорите показват щети по външната обшивка.",options:[
  {label:"Поправи корпуса · 10 E",effect:s=>{if(s.energy<10)return"Нужни са поне 10 енергия.";s.energy-=10;s.hull=Math.min(100,s.hull+12);adjustTrust(s,"mara",8);adjustTrust(s,"lena",3);unlock("technician");return"Мара успя да стабилизира корпуса."}},
  {label:"Игнорирай удара",effect:s=>{s.hull=Math.max(35,s.hull-8);s.oxygen=Math.max(45,s.oxygen-3);adjustTrust(s,"mara",-8);adjustTrust(s,"lena",-3);return"Малък удар повреди вътрешните системи."}}
 ]},
 {title:"Неочаквано кислородно течение",desc:"В биомодула се появи капсула с непознато растение.",options:[
  {label:"Анализирай пробата",effect:s=>{s.oxygen=Math.min(100,s.oxygen+8);s.xp+=75;adjustTrust(s,"ivo",9);return"Иво потвърди нов растителен цикъл: +75 XP."}},
  {label:"Изолирай пробата",effect:s=>{s.credits+=20;adjustTrust(s,"ivo",-5);adjustTrust(s,"lena",4);return"Пробата е изолирана и оценена: +20 кредита."}}
 ]},
 {title:"Повреден дрон",desc:"Търсачът извън станцията носи неизвестен товар.",options:[
  {label:"Раздели я за резервни части",effect:s=>{s.credits+=35;s.energy=Math.max(20,s.energy-5);adjustTrust(s,"mara",5);adjustTrust(s,"ivo",-3);return"Товарът се оказа полезен: +35 кредита."}},
  {label:"Разкодирай дрона",effect:s=>{s.xp+=100;s.secrets=uniqueSecrets(s.secrets.concat(secretNames.findIndex((_,i)=>!s.secrets.includes(i))));adjustTrust(s,"lena",8);adjustTrust(s,"ivo",4);return"Дронът разкри стар маршрут: +100 XP."}}
 ]}
];
const $=id=>document.getElementById(id);
const defaultState={mission:0,steps:0,xp:0,secrets:[],energy:82,oxygen:96,hull:100,credits:25,achievements:[],crew:{mara:50,ivo:50,lena:50},logs:["[22:14] Събуждане. Получен е неизвестен сигнал."],sound:true,visited:[]};
let state=loadState();
let zoneVisits={};
let activeIncident=null;
let audioContext=null;

function loadState(){
 const raw=JSON.parse(localStorage.getItem("orbital-habitat-save")||"null");
 if(!raw)return {...defaultState,crew:{...defaultState.crew},logs:[...defaultState.logs],visited:[],secrets:[],achievements:[]};
 return {...defaultState,...raw,crew:{...defaultState.crew,...(raw.crew||{})}};
}
function save(){localStorage.setItem("orbital-habitat-save",JSON.stringify(state))}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function freshState(){return {...defaultState,crew:{...defaultState.crew},secrets:[],achievements:[],logs:[...defaultState.logs],visited:[]}}
function uniqueSecrets(values){return [...new Set(values.filter(value=>Number.isInteger(value)&&value>=0))]}
function adjustTrust(s,id,amount){s.crew[id]=Math.max(0,Math.min(100,(s.crew[id]??50)+amount))}
function averageTrust(s){const values=Object.values(s.crew);return Math.round(values.reduce((sum,value)=>sum+value,0)/values.length)}
function playTone(frequency=440,duration=.08){
 if(!state.sound)return;
 try{
  audioContext ||= new (window.AudioContext||window.webkitAudioContext)();
  const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();
  oscillator.frequency.value=frequency;oscillator.type="sine";gain.gain.value=.035;
  oscillator.connect(gain).connect(audioContext.destination);oscillator.start();
  gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);oscillator.stop(audioContext.currentTime+duration);
 }catch{}
}
function toast(s){const el=$("toast");el.textContent=s;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function log(s){const t=new Date().toLocaleTimeString("bg-BG",{hour:"2-digit",minute:"2-digit"});state.logs.unshift(`[${t}] ${s}`);state.logs=state.logs.slice(0,8);renderJournal();save()}
function renderJournal(){$("journal").innerHTML=state.logs.map(x=>`<div>${escapeHtml(x)}</div>`).join("")}
function unlock(id){
 if(state.achievements.includes(id))return false;
 state.achievements.push(id);
 const item=achievements.find(a=>a.id===id);
 if(item){toast("ПОСТИЖЕНИЕ: "+item.name);log("Получено достижение: "+item.name);playTone(660,.18)}
 return true;
}
function level(){return 1+Math.floor(state.xp/500)}
function renderAchievements(){
 $("achievementGrid").innerHTML=achievements.map(item=>{
  const found=state.achievements.includes(item.id);
  return `<div class="achievement ${found?"unlocked":""}"><b>${found?"✦":"◇"} ${escapeHtml(item.name)}</b><span>${escapeHtml(item.desc)}</span></div>`;
 }).join("");
 $("achievementCount").textContent=`${state.achievements.length} / ${achievements.length}`;
}
function renderCrew(){
 const average=averageTrust(state);
 $("crewAverage").textContent=`${average}% средно доверие`;
 $("crewGrid").innerHTML=crew.map(member=>{
  const trust=state.crew[member.id]??50;
  const mood=trust>=75?"лоялен":trust>=45?"колеблив":"на границата";
  return `<div class="crew-member"><div class="crew-member-head"><b>${escapeHtml(member.name)}</b><span>${trust}%</span></div><small>${escapeHtml(member.role)} · ${mood}</small><div class="crew-meter"><i style="width:${trust}%"></i></div></div>`;
 }).join("");
}
function render(){
 const m=missions[state.mission];
 $("xp").textContent=state.xp;$("level").textContent=level();$("credits").textContent=state.credits;$("secrets").textContent=state.secrets.length;
 $("soundBtn").classList.toggle("muted",!state.sound);$("soundBtn").textContent=state.sound?"♪":"×";
 $("hullVal").textContent=state.hull+"%";$("hullBar").style.width=state.hull+"%";
 $("repairBtn").disabled=state.credits<15||state.hull>=100;
 if(!m){
  const average=averageTrust(state);
  const ending=average>=75?"Екипажът остава обединен. Новият старт на станцията има сигурна посока.":average>=45?"Станцията оцелява, но доверие е останало. Екипажът започва пътя напред с резерви.":"Командата се разединява по въпроса за бъдещето на станцията.";
  $("missionTitle").textContent="МИСИЯТА Е ЗАВЪРШЕНА";$("missionDesc").textContent=ending;$("missionStatus").textContent="ЗАВЪРШЕНА";
  $("objectives").innerHTML="<li class='done'>Всички мисии са изпълнени</li>";$("objectiveCount").textContent="15 / 15";$("progressBar").style.width="100%";
  $("interactBtn").disabled=true;unlock("survivor");
 }else{
  $("missionTitle").textContent=m.title;$("missionDesc").textContent=m.desc;$("missionStatus").textContent="АКТИВНА";
  $("objectiveCount").textContent=`${state.steps} / 3`;$("progressBar").style.width=(state.steps/3*100)+"%";
  $("objectives").innerHTML=m.tasks.map((t,i)=>`<li class="${i<state.steps?"done":""}">${escapeHtml(t)}</li>`).join("");
  $("interactBtn").disabled=false;
 }
 $("energyVal").textContent=state.energy+"%";$("energyBar").style.width=state.energy+"%";
 $("oxygenVal").textContent=state.oxygen+"%";$("oxygenBar").style.width=state.oxygen+"%";
 $("secretList").innerHTML=secretNames.map((n,i)=>`<span class="${state.secrets.includes(i)?"found":"locked"}" title="${state.secrets.includes(i)?n:"Неоткрит артефакт"}">${state.secrets.includes(i)?"✧":"◇"}</span>`).join(" ");
 renderAchievements();renderCrew();renderJournal();save();
}
function completeStep(){
 if(state.mission>=missions.length||state.steps>=3)return;
 const m=missions[state.mission];
 state.steps++;state.xp+=35;state.credits+=5;state.energy=Math.max(25,state.energy-2);state.oxygen=Math.max(65,state.oxygen-1);
 log("Обектив изпълнен: "+m.tasks[state.steps-1]);toast("+35 XP · +5 кредита");playTone(520,.08);
 unlock("first-step");
 if(state.steps===3){
  const bonus=[100,150,200,250,500][state.mission];
  state.xp+=bonus;state.credits+=25;
  log("Мисия завършена: "+m.title+" · бонус "+bonus+" XP");toast("МИСИЯ ЗАВЪРШЕНА · +25 кредита");playTone(720,.18);
  state.mission++;state.steps=0;
  if(state.mission<missions.length){state.energy=Math.min(100,state.energy+8);state.oxygen=Math.min(100,state.oxygen+5)}
  maybeIncident();
 }
 if(state.credits>=100)unlock("rich");
 save();render();
}
function visitZone(id){
 const z=zones[id];if(!z)return;
 zoneVisits[id]=(zoneVisits[id]||0)+1;
 if(!state.visited.includes(id))state.visited.push(id);
 $("zoneResult").textContent=z.name+" — "+z.text;
 const m=missions[state.mission];if(m&&m.zone===id&&state.steps===0)toast("Подходящ сектор за текущата мисия.");
 const secretMap={bridge:0,lab:1,garden:2,airlock:3};const sid=secretMap[id];
 if(sid!==undefined&&!state.secrets.includes(sid)){
  state.secrets.push(sid);state.xp+=50;log("Открит артефакт: "+secretNames[sid]);toast("ТАЙНА НАХОДКА · +50 XP");playTone(620,.12);
 }else if(zoneVisits[id]>1&&state.secrets.length<10&&state.mission>=2){
  const next=secretNames.findIndex((_,i)=>!state.secrets.includes(i));
  if(next>=4){state.secrets.push(next);state.xp+=50;log("Открит артефакт: "+secretNames[next]);toast("СКРИТ АРТЕФАКТ · +50 XP")}
 }
 if(state.visited.length===4)unlock("explorer");
 if(state.secrets.length>=5)unlock("collector");
 if(state.credits>=100)unlock("rich");
 save();render();
}
function maybeIncident(){
 if(state.mission>0&&state.mission%2===0&&!activeIncident){
  const incident=incidents[Math.floor(Math.random()*incidents.length)];
  activeIncident=incident;$("eventPanel").classList.remove("resolved");$("eventStatus").textContent="ИЗЧАКВАЩО";
  $("eventTitle").textContent=incident.title;$("eventDesc").textContent=incident.desc;
  $("eventActions").innerHTML=incident.options.map((option,i)=>`<button data-option="${i}">${escapeHtml(option.label)}</button>`).join("");
 }
}
function resolveIncident(index){
 if(!activeIncident)return;
 const result=activeIncident.options[index].effect(state);
 if(result.startsWith("Нужни")){toast(result);return}
 $("eventStatus").textContent="РАЗРЕШЕНО";$("eventPanel").classList.add("resolved");$("eventDesc").textContent=result;
 $("eventActions").innerHTML="";log(activeIncident.title+": "+result);toast("СЪБИТИЕТО Е РАЗРЕШЕНО");playTone(580,.14);activeIncident=null;
 if(state.credits>=100)unlock("rich");save();render();
}
document.querySelectorAll(".zone").forEach(button=>button.addEventListener("click",()=>visitZone(button.dataset.zone)));
$("interactBtn").addEventListener("click",()=>{if(state.mission>=missions.length)return;const m=missions[state.mission];visitZone(m.zone);completeStep()});
$("hintBtn").addEventListener("click",()=>{const m=missions[state.mission];if(m){$("hint").hidden=false;$("hint").textContent="◈ "+m.hint}});
$("repairBtn").addEventListener("click",()=>{if(state.credits<15||state.hull>=100)return;state.credits-=15;state.hull=Math.min(100,state.hull+20);unlock("technician");log("Корпусът е ремонтиран с 20%; похарчени са 15 кредита.");toast("КОРПУСЪТ Е ВЪЗСТАНОВЕН");playTone(540,.12);render()});
$("soundBtn").addEventListener("click",()=>{state.sound=!state.sound;save();render();if(state.sound)playTone(500,.08)});
$("eventActions").addEventListener("click",event=>{const button=event.target.closest("[data-option]");if(button)resolveIncident(Number(button.dataset.option))});
$("resetBtn").addEventListener("click",()=>{if(confirm("Сигурен ли си, че искаш да изтриеш целия прогрес?")){localStorage.removeItem("orbital-habitat-save");state=freshState();zoneVisits={};activeIncident=null;$("hint").hidden=true;render();log("Нова смяна. Очаквам заповеди.")}});

const joy=$("joystick");let active=false;
function moveJoy(event){if(!active)return;const r=joy.getBoundingClientRect(),x=event.clientX-r.left-r.width/2,y=event.clientY-r.top-r.height/2;const max=19,dist=Math.hypot(x,y)||1,k=Math.min(1,max/dist);joy.querySelector("span").style.transform=`translate(${x*k}px,${y*k}px)`}
joy.addEventListener("pointerdown",event=>{active=true;joy.setPointerCapture(event.pointerId);moveJoy(event);$("zoneResult").textContent="Движение: секторът се сканира…"});
joy.addEventListener("pointermove",moveJoy);
function endJoy(){active=false;joy.querySelector("span").style.transform=""}
joy.addEventListener("pointerup",endJoy);joy.addEventListener("pointercancel",endJoy);
render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
