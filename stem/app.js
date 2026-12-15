(function(){
"use strict";
var ADULT=!!window.STEM_ADULT;
var V=document.getElementById("view"), backBtn=document.getElementById("backBtn");
var LS={get:function(k,d){try{var v=localStorage.getItem("stem:"+k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem("stem:"+k,JSON.stringify(v))}catch(e){}}};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function $(s,r){return (r||V).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||V).querySelectorAll(s))}
var tt;function toast(m){var t=document.getElementById("toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("on")},1700)}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=a[i];a[i]=a[j];a[j]=x}return a}
function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1))}
var timers=[];function clearTimers(){timers.forEach(function(t){clearInterval(t)});timers=[]}
var laters=[];function later(fn,ms){var id=setTimeout(fn,ms);laters.push(id);return id}function clearLaters(){laters.forEach(function(t){clearTimeout(t)});laters=[]}
function say(t){try{if(window.speechSynthesis&&window.SpeechSynthesisUtterance){var u=new SpeechSynthesisUtterance(t);u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}}catch(e){}}
var LOCK='<svg class="lk" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
function money(n){return (n<0?"-$":"$")+Math.abs(n).toFixed(2)}
function foot(){if(ADULT)return '<div class="gu"><a class="alink" href="../">Kids\' learning: STEM on Call &rarr;</a></div><p class="foot">Grown-Up Lab &middot; STEM on Call &middot; Sheehan Homestead &middot; Northeast Florida / metro Jax</p>';
 return '<div class="gu"><button type="button" class="pt-btn" data-ptutor aria-label="Parent Tutoring, for grown-ups only">'+LOCK+'<span>Parent Tutoring</span><small>grown-ups</small></button></div><div class="gu"><button type="button" class="alink" data-adultlab aria-label="Grown-Up Lab, for grown-ups only">Grown-Up Lab (adults) &rarr;</button></div><p class="foot">STEM on Call &middot; Sheehan Homestead &middot; Northeast Florida / metro Jax</p>'}
function tile(href,em,title,sub,tag,cls){return '<a class="tile '+(cls||"")+'" href="'+href+'"><div><div class="em">'+em+'</div><b>'+title+'</b><small>'+sub+'</small></div>'+(tag?'<span class="tag">'+tag+'</span>':'')+'</a>'}

/* ---------- SHAPES (Montessori-inspired) ---------- */
var SH={
 N:{n:"Noun",c:"#111"},ADJ:{n:"Adjective",c:"#1d3f8f"},ART:{n:"Article",c:"#79b4ea"},
 V:{n:"Verb",c:"#d7262e"},ADV:{n:"Adverb",c:"#f28c28"},PRO:{n:"Pronoun",c:"#7b3fa0"},
 PREP:{n:"Preposition",c:"#2e9d4f"},CONJ:{n:"Conjunction",c:"#e86fa8"},INT:{n:"Interjection",c:"#d4a017"}};
var ORDER=["N","ADJ","ART","V","ADV","PRO","PREP","CONJ","INT"];
function shape(k,s){s=s||34;var c=SH[k].c,b='<svg viewBox="0 0 40 40" width="'+s+'" height="'+s+'" aria-hidden="true">',e='</svg>';
 switch(k){
 case"N":return b+'<polygon points="20,3 38,36 2,36" fill="'+c+'"/>'+e;
 case"ADJ":return b+'<polygon points="20,10 33,34 7,34" fill="'+c+'"/>'+e;
 case"ART":return b+'<polygon points="20,18 28,34 12,34" fill="'+c+'"/>'+e;
 case"V":return b+'<circle cx="20" cy="21" r="16" fill="'+c+'"/>'+e;
 case"ADV":return b+'<circle cx="20" cy="27" r="8" fill="'+c+'"/>'+e;
 case"PRO":return b+'<polygon points="20,3 30,36 10,36" fill="'+c+'"/>'+e;
 case"PREP":return b+'<path d="M3,32 A17,17 0 0 1 37,32 A14,11 0 0 0 3,32 Z" fill="'+c+'"/>'+e;
 case"CONJ":return b+'<rect x="6" y="27" width="28" height="7" rx="1" fill="'+c+'"/>'+e;
 case"INT":return b+'<circle cx="20" cy="14" r="9" fill="'+c+'"/><polygon points="15,18 25,18 29,37 11,37" fill="'+c+'"/>'+e;
 }return""}
var SENT={
 prek:["Oh|INT ! The|ART goat|N ran|V to|PREP the|ART barn|N and|CONJ I|PRO ran|V too|ADV .",
       "Wow|INT , a|ART red|ADJ hen|N sat|V on|PREP the|ART egg|N and|CONJ clucked|V .",
       "Yay|INT ! We|PRO hop|V with|PREP the|ART bunny|N but|CONJ it|PRO hops|V fast|ADV ."],
 g13:["Hey|INT , the|ART little|ADJ pig|N rolled|V in|PREP the|ART mud|N , so|CONJ we|PRO laughed|V loudly|ADV .",
      "Oops|INT ! The|ART tortoise|N slowly|ADV walked|V past|PREP the|ART sleepy|ADJ hare|N and|CONJ won|V .",
      "Hooray|INT , Sophie|N found|V a|ART ball|N under|PREP the|ART porch|N , and|CONJ she|PRO barked|V happily|ADV ."],
 g36:["Ah|INT , the|ART bright|ADJ bulb|N glowed|V when|CONJ we|PRO closed|V the|ART circuit|N with|PREP a|ART copper|ADJ wire|N .",
      "Well|INT , ancient|ADJ Egyptians|N built|V huge|ADJ pyramids|N along|PREP the|ART Nile|N , and|CONJ they|PRO farmed|V carefully|ADV .",
      "Alas|INT , leaves|N need|V sunlight|N , for|CONJ chlorophyll|N quietly|ADV makes|V food|N inside|PREP the|ART plant|N ."],
 g68:["Whoa|INT , the|ART sturdy|ADJ bridge|N held|V ten|ADJ pounds|N , yet|CONJ it|PRO bent|V slightly|ADV under|PREP the|ART final|ADJ weight|N .",
      "Hmm|INT , the|ART murky|ADJ water|N passed|V through|PREP sand|N and|CONJ gravel|N , and|CONJ it|PRO emerged|V surprisingly|ADV clear|ADJ .",
      "Bravo|INT ! The|ART team|N launched|V the|ART catapult|N , but|CONJ the|ART marshmallow|N landed|V beyond|PREP the|ART target|N ."],
 hs:["Oh|INT , the|ART senator|N spoke|V eloquently|ADV , but|CONJ critics|N remained|V skeptical|ADJ of|PREP the|ART bold|ADJ proposal|N .",
     "Ugh|INT ! Neither|CONJ the|ART data|N nor|CONJ the|ART theory|N fully|ADV explained|V the|ART anomaly|N within|PREP the|ART experiment|N .",
     "Yes|INT , she|PRO studied|V consistently|ADV , and|CONJ she|PRO scored|V higher|ADV on|PREP the|ART SAT|N ."]};
var BANDS=[["prek","Pre-K & K"],["g13","Grades 1–3"],["g36","Grades 3–6"],["g68","Grades 6–8"],["hs","High School"]];
function parse(s){return s.split(" ").map(function(t){var p=t.split("|");return {w:p[0],t:p[1]||null}})}

function grammar(arg){
 var band=SENT[arg]?arg:LS.get("gband","prek"),idx=0,sel=null,streak=0,best=LS.get("gbest",0),toks,done;
 function load(){toks=parse(SENT[band][idx]);done={};}
 function draw(){
  var total=toks.filter(function(t){return t.t}).length,n=Object.keys(done).length;
  var h='<h2>Shape Grammar Trainer</h2><p style="margin:0 0 8px;color:#6b6b62;font-size:.88rem">Montessori-inspired shape grammar · pick a shape, tap the word it belongs to.</p>';
  h+='<div class="chips">'+BANDS.map(function(b){return '<button class="chip'+(b[0]===band?" on":"")+'" data-band="'+b[0]+'">'+b[1]+'</button>'}).join("")+'</div>';
  h+='<div class="card"><div class="stat"><span>Sentence '+(idx+1)+'/'+SENT[band].length+'</span><span>🔥 '+streak+' · Best '+best+'</span></div><div class="bar"><i style="width:'+Math.round(n/total*100)+'%"></i></div><div class="sent" style="margin-top:12px">';
  toks.forEach(function(t,i){
   if(!t.t){h+='<span class="p">'+esc(t.w)+'</span>';return}
   h+='<button class="w'+(done[i]?" done":"")+'" data-i="'+i+'"><span class="slot">'+(done[i]?shape(t.t,30):"")+'</span><span class="tx">'+esc(t.w)+'</span></button>';});
  h+='</div>';
  if(n===total)h+='<div class="expl" style="background:#e7f7ee"><b>✅ Sentence complete!</b> Every word has its shape.</div><div class="row" style="margin-top:10px"><button class="btn" id="nextS">Next Sentence →</button></div>';
  h+='</div><div class="palette">'+ORDER.map(function(k){return '<button class="shape'+(sel===k?" on":"")+'" data-k="'+k+'">'+shape(k,30)+SH[k].n+'</button>'}).join("")+'</div>'+foot();
  V.innerHTML=h;
  $$("[data-band]").forEach(function(b){b.onclick=function(){band=b.dataset.band;LS.set("gband",band);idx=0;load();draw()}});
  $$("[data-k]").forEach(function(b){b.onclick=function(){sel=b.dataset.k;draw()}});
  $$("[data-i]").forEach(function(b){b.onclick=function(){var i=+b.dataset.i;if(done[i])return;if(!sel){toast("Pick a shape first ↓");return}
   if(toks[i].t===sel){done[i]=1;streak++;if(streak>best){best=streak;LS.set("gbest",best)}toast("✅ "+SH[sel].n+"!");draw()}
   else{streak=0;b.classList.add("wrong");toast("❌ Not a "+SH[sel].n.toLowerCase()+" — try another shape");setTimeout(function(){b.classList.remove("wrong")},400);var s=$(".stat span:last-child");if(s)s.textContent="🔥 0 · Best "+best}}});
  var nx=$("#nextS");if(nx)nx.onclick=function(){idx=(idx+1)%SENT[band].length;if(idx===0){var bi=BANDS.findIndex(function(b){return b[0]===band});band=BANDS[(bi+1)%BANDS.length][0];LS.set("gband",band);toast("Level up: "+BANDS[(bi+1)%BANDS.length][1])}load();draw()};
 }
 load();draw();
}

/* ---------- QUIZ ENGINE ---------- */
function mixQ(q){if(q.a.some(function(o){return /(of the above|none of|all of|both |neither)/i.test(o)}))return q;var idx=shuffle(q.a.map(function(_,k){return k}));return {q:q.q,a:idx.map(function(k){return q.a[k]}),c:idx.indexOf(q.c),x:q.x,tag:q.tag,p:q.p}}
function quiz(cfg){
 var qs=(cfg.noShuffle?cfg.qs.slice():shuffle(cfg.qs)).map(mixQ),i=0,score=0,answered=false,left=cfg.timer||0,over=false;
 function finish(){over=true;clearTimers();var pct=Math.round(score/qs.length*100),best=LS.get("best:"+cfg.key,0);if(pct>best)LS.set("best:"+cfg.key,pct);
  V.innerHTML='<h2>'+cfg.title+'</h2><div class="card" style="text-align:center"><div class="big">'+(pct>=80?"🏆":pct>=60?"👍":"📚")+'</div><h1>'+pct+'%</h1><p>'+score+' of '+qs.length+' correct'+(cfg.timer&&left<=0?" · time ran out":"")+'</p><p style="color:#6b6b62">Best: '+Math.max(pct,best)+'%'+(cfg.pass?' · Passing target: '+cfg.pass+'%':'')+'</p><div class="row" style="justify-content:center"><button class="btn" id="again">Try Again</button><a class="btn alt" style="text-decoration:none;display:inline-flex;align-items:center" href="'+(cfg.back||"#/home")+'">Back</a></div></div>'+foot();
  $("#again").onclick=function(){quiz(cfg)}}
 function fmt(s){return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
 function draw(){if(over)return;var q=qs[i];answered=false;
  var h='<h2>'+cfg.title+'</h2><div class="card"><div class="stat"><span>Q '+(i+1)+'/'+qs.length+' · ✅ '+score+'</span>'+(cfg.timer?'<span class="timer" id="tm">'+fmt(left)+'</span>':'')+'</div><div class="bar"><i style="width:'+Math.round(i/qs.length*100)+'%"></i></div>';
  if(q.tag)h+='<span class="tag">'+q.tag+'</span>';
  if(q.p)h+='<div class="expl" style="background:#f6f3ea;margin-top:10px">'+q.p+'</div>';
  h+='<h3 style="margin-top:12px">'+q.q+'</h3><div class="opts">'+q.a.map(function(a,k){return '<button class="opt" data-k="'+k+'">'+a+'</button>'}).join("")+'</div><div id="ex"></div></div>';
  V.innerHTML=h;
  $$(".opt").forEach(function(b){b.onclick=function(){if(answered)return;answered=true;var k=+b.dataset.k;
   if(k===q.c){score++;b.classList.add("ok")}else{b.classList.add("bad");$$(".opt")[q.c].classList.add("ok")}
   $("#ex").innerHTML='<div class="expl">'+(k===q.c?"✅ Correct. ":"❌ ")+(q.x||"")+'</div><div class="row" style="margin-top:10px"><button class="btn" id="nx">'+(i+1<qs.length?"Next →":"See Score")+'</button></div>';
   $("#nx").onclick=function(){i++;if(i<qs.length)draw();else finish()}}});
 }
 clearTimers();
 if(cfg.timer){timers.push(setInterval(function(){left--;var t=document.getElementById("tm");if(t)t.textContent=fmt(Math.max(left,0));if(left<=0)finish()},1000))}
 draw();
}

/* ---------- HOME & BANDS ---------- */
function home(){
 V.innerHTML='<h1 style="margin-top:4px">Pick a grade. Start learning.</h1>'+
 '<div class="tiles">'+
 '<a class="tile wide" href="#/grammar"><div style="display:flex;gap:2px">'+shape("N",30)+shape("V",30)+shape("PREP",30)+shape("CONJ",30)+shape("INT",30)+'</div><div><b>Shape Grammar Trainer</b><small>All 9 Montessori-inspired shapes · every grade</small></div></a>'+
 tile("#/prek","🧸","Pre-K & K","ABCs, phonics, buttons & shoe tying","FL B.E.S.T. Foundations","band-a")+
 tile("#/g13","📖","Grades 1–3","Aesop's Fables, arithmetic, early algebra","FL B.E.S.T. ELA + Math","band-b")+
 tile("#/g36","💡","Grades 3–6","Circuit Lab, Essay Writer, checkbook, history","Magnum Opus","band-c")+
 tile("#/g68","🛠️","Grades 6–8","Engineering & Farm STEM challenges","Ann-Marie's STEM units","band-d")+
 tile("#/sat","🎓","High School + SAT","Timed SAT Reading/Writing + Math","Digital SAT style","band-e")+
 tile("#/lang","🌍","Languages","Spanish · Latin · Italian · Pre-K to 12th","Flashcards · Match · Builder","band-g")+
 '</div>'+foot();
}
function bandPage(title,intro,tiles){V.innerHTML='<h2>'+title+'</h2><p style="margin:0 0 12px;color:#6b6b62">'+intro+'</p><div class="tiles">'+tiles.join("")+'</div>'+foot()}
function prek(){bandPage("Pre-K & K","Letters, sounds and life skills — tap to play.",[
 tile("#/alpha","🔤","ABC Sound Match","Which letter does it start with?","FL B.E.S.T. ELA.K.F","band-a"),
 tile("#/letters","🅰️","Big & Little Letters","Match Aa, Bb, Cc…","Letter recognition","band-a"),
 tile("#/life","👟","Practical Life","Buttons, zippers, tie your shoes","Montessori-inspired","band-a"),
 tile("#/lang/es/prek","🌍","Languages","Spanish · Latin · Italian","Tap to practice","band-a"),
 tile("#/grammar/prek","🔺","Shape Grammar","Goat, hen & bunny sentences","9 shapes","band-a")])}
function g13(){bandPage("Grades 1–3","Read the classics. Master the math.",[
 tile("#/fables","🐢","Aesop's Fables","Read + comprehension check","FL B.E.S.T. Reading","band-b"),
 tile("#/math","➕","Math Drills","Add, subtract, multiply, x + 3 = 7","Arithmetic → algebra","band-b"),
 tile("#/lang/es/g13","🌍","Languages","Spanish · Latin · Italian","Tap to practice","band-b"),
 tile("#/grammar/g13","🔺","Shape Grammar","Pig, tortoise & Sophie sentences","9 shapes","band-b")])}
function g36(){bandPage("Grades 3–6","Two Magnum Opus capstones plus real-life skills.",[
 tile("#/circuit","💡","Circuit Lab","4th-Grade Magnum Opus: light the bulb","FL Science: closed circuits","band-c"),
 tile("#/essay","✍️","Essay Writer","5th-Grade Magnum Opus: notes → outline → draft → final","FL B.E.S.T. Writing","band-c"),
 tile("#/checkbook","💵","Checkbook Balancer","Deposits, checks, running balance","Financial literacy","band-c"),
 tile("#/history","🏛️","Ancient World Quiz","Sumer, Egypt, Greece, Rome, Native Americans","FL Social Studies","band-c"),
 tile("#/plants","🌿","Chlorophyll Check","Photosynthesis quick quiz","FL Science: plants","band-c"),
 tile("#/lang/es/g36","🌍","Languages","Spanish · Latin · Italian","Tap to practice","band-c"),
 tile("#/grammar/g36","🔺","Shape Grammar","Circuits, Nile & chlorophyll sentences","9 shapes","band-c")])}
function adult(){V.innerHTML='<h1 style="margin-top:4px">Grown-Up Lab</h1><p style="margin:0 0 12px;color:#6b6b62">Adult STEM &amp; Business. Written-exam prep and business tools for grown-ups. Kids\' learning is on the main STEM on Call page.</p>'+
 '<h3 class="guh">Written-test prep</h3><div class="tiles">'+
 tile("#/cdl","🚛","CDL General Knowledge","Florida CDL written test practice","Pass 80%","band-f")+
 tile("#/epa","❄️","HVAC EPA 608 Core","Refrigerant rules & recovery","Pass 72%","band-f")+
 tile("#/cjbat","🚓","FL Police CJBAT","Reasoning, comprehension, orientation","Law enforcement entry","band-f")+
 '</div><h3 class="guh">Business tools</h3><div class="tiles">'+
 tile("cashflow-snake/","🐍","Outrun the Cash-Flow Snake","Adult STEM game: cash flow, runway & pricing","Business owners","band-f")+
 tile("#/posse","🎪","On-Call Posse (staff)","Event crew + pricing tool","Grown-up check","band-f")+
 '</div>'+foot()}

/* ---------- PRE-K ---------- */
var ABC=[["A","🍎","apple"],["B","🐝","bee"],["C","🐄","cow"],["D","🐕","dog"],["E","🥚","egg"],["F","🐟","fish"],["G","🐐","goat"],["H","🐴","horse"],["I","🦎","iguana"],["J","🧃","juice"],["K","🪁","kite"],["L","🍋","lemon"],["M","🐒","monkey"],["N","🪺","nest"],["O","🐙","octopus"],["P","🐷","pig"],["Q","👸","queen"],["R","🐇","rabbit"],["S","☀️","sun"],["T","🐢","turtle"],["U","☂️","umbrella"],["V","🎻","violin"],["W","🍉","watermelon"],["Y","🧶","yarn"],["Z","🦓","zebra"]];
function alpha(){var streak=0,n=0;function next(){var it=ABC[rnd(0,ABC.length-1)],opts=shuffle([it[0]].concat(shuffle(ABC.filter(function(x){return x[0]!==it[0]})).slice(0,3).map(function(x){return x[0]})));
 V.innerHTML='<h2>ABC Sound Match</h2><div class="card"><div class="stat"><span>⭐ '+n+'</span><span>🔥 '+streak+'</span></div><div class="big">'+it[1]+'</div><h3 style="text-align:center">'+it[2]+'</h3><div class="row" style="justify-content:center;margin-bottom:10px"><button class="btn alt sm" id="hear">🔊 Hear it</button></div><p style="text-align:center;margin:0 0 10px">Which letter does it start with?</p><div class="grid4">'+opts.map(function(o){return '<button class="opt" data-l="'+o+'">'+o+o.toLowerCase()+'</button>'}).join("")+'</div></div>'+foot();
 $("#hear").onclick=function(){say(it[2]+". "+it[0]+" says "+it[2].slice(0,1))};
 $$("[data-l]").forEach(function(b){b.onclick=function(){if($(".opt.ok"))return;if(b.dataset.l===it[0]){b.classList.add("ok");n++;streak++;toast("✅ "+it[0]+" is for "+it[2]+"!");say(it[0]+" is for "+it[2]);later(next,900)}else{b.classList.add("bad");streak=0}}})}next()}
function letters(){var n=0;function next(){var it=ABC[rnd(0,ABC.length-1)][0],opts=shuffle([it].concat(shuffle(ABC.filter(function(x){return x[0]!==it})).slice(0,3).map(function(x){return x[0]})));
 V.innerHTML='<h2>Big & Little Letters</h2><div class="card"><div class="stat"><span>⭐ '+n+'</span><span>Find the little letter</span></div><div class="big">'+it+'</div><div class="grid4">'+opts.map(function(o){return '<button class="opt" data-l="'+o+'">'+o.toLowerCase()+'</button>'}).join("")+'</div></div>'+foot();
 $$("[data-l]").forEach(function(b){b.onclick=function(){if($(".opt.ok"))return;if(b.dataset.l===it){b.classList.add("ok");n++;say(it);later(next,700)}else b.classList.add("bad")}})}next()}
var LIFE=["Button and unbutton a shirt","Zip up a jacket","Fasten Velcro shoes","Tie shoes: bunny ears loop-swoop-pull","Put on a coat (the flip method)","Wash hands for 20 seconds","Pour water without spilling","Say goodbye to a parent calmly","Sit for circle time (10 minutes)","Clean up toys & put them back","Take turns and share","Know your full name & a parent's phone number"];
function life(){var st=LS.get("life",{});function draw(){var n=LIFE.filter(function(x,i){return st[i]}).length;
 V.innerHTML='<h2>Practical Life</h2><div class="card"><div class="stat"><span>'+n+' / '+LIFE.length+' mastered</span><span>'+(n===LIFE.length?"🏅 Kindergarten ready!":"")+'</span></div><div class="bar"><i style="width:'+Math.round(n/LIFE.length*100)+'%"></i></div>'+LIFE.map(function(x,i){return '<label class="check"><input type="checkbox" data-i="'+i+'"'+(st[i]?" checked":"")+'/> '+x+'</label>'}).join("")+'</div><div class="card"><h3>👟 Shoe-tying in 4 steps</h3><ol style="margin:0;padding-left:20px;line-height:1.7"><li>Cross the laces into an X and tuck one under — pull tight.</li><li>Make two bunny ears (loops).</li><li>Cross the bunny ears, tuck one through the hole.</li><li>Pull both ears tight. Double-knot for the playground.</li></ol></div>'+foot();
 $$("[data-i]").forEach(function(c){c.onchange=function(){st[c.dataset.i]=c.checked;LS.set("life",st);draw()}})}draw()}

/* ---------- 1-3 ---------- */
var FABLES=[
 {t:"The Tortoise and the Hare",e:"🐢",s:["A quick hare laughed at a slow tortoise and challenged him to a race.","The hare dashed far ahead, then lay down under a tree for a nap.","The tortoise kept walking, one steady step at a time.","When the hare woke up, the tortoise was crossing the finish line."],q:[{q:"Why did the hare lose?",a:["He took a nap","He got lost","He was hurt"],c:0},{q:"What is the moral?",a:["Slow and steady wins the race","Always run fast","Never race"],c:0}]},
 {t:"The Lion and the Mouse",e:"🦁",s:["A lion caught a tiny mouse, but the mouse begged to go free.","The lion laughed and let the mouse go.","Days later, hunters trapped the lion in a rope net.","The mouse chewed through the ropes and set the lion free."],q:[{q:"How did the mouse help?",a:["Chewed the ropes","Called for help","Scared the hunters"],c:0},{q:"What is the moral?",a:["Kindness is never wasted, even little friends matter","Lions are mean","Mice are fast"],c:0}]},
 {t:"The Ant and the Grasshopper",e:"🐜",s:["All summer the ant carried grain to her nest.","The grasshopper sang and played and laughed at the ant.","When winter came, the grasshopper had no food.","The ant was warm and fed because she had prepared."],q:[{q:"What did the ant do all summer?",a:["Stored food","Sang songs","Slept"],c:0},{q:"What is the moral?",a:["Work now and prepare for later","Play all day","Winter is fun"],c:0}]},
 {t:"The Boy Who Cried Wolf",e:"🐺",s:["A shepherd boy was bored, so he shouted, \"Wolf!\" as a joke.","The villagers ran to help, but there was no wolf.","He tricked them again the next day.","When a real wolf came, he cried for help, and no one believed him."],q:[{q:"Why didn't the villagers come at the end?",a:["He had lied before","They were asleep","They were far away"],c:0},{q:"What is the moral?",a:["Liars aren't believed even when they tell the truth","Wolves are scary","Sheep are slow"],c:0}]}];
function fables(arg){if(arg!==undefined&&FABLES[arg]){var f=FABLES[arg];
 V.innerHTML='<h2>'+f.e+' '+f.t+'</h2><div class="card" style="font-size:1.12rem;line-height:1.6">'+f.s.map(function(x){return "<p>"+esc(x)+"</p>"}).join("")+'<button class="btn alt sm" id="rd">🔊 Read to me</button></div><button class="btn" id="go" style="width:100%">Check my understanding →</button>'+foot();
 $("#rd").onclick=function(){say(f.s.join(" "))};$("#go").onclick=function(){quiz({key:"fable"+arg,title:f.e+" "+f.t,qs:f.q.map(function(q){return {q:q.q,a:q.a,c:q.c,x:"Look back at the story for the clue."}}),back:"#/fables"})};return}
 bandPage("Aesop's Fables","Read a short fable, then answer.",FABLES.map(function(f,i){return tile("#/fables/"+i,f.e,f.t,"4 sentences + 2 questions",LS.get("best:fable"+i,0)?"Best "+LS.get("best:fable"+i,0)+"%":"","band-b")}))}
function math(){var mode=LS.get("mmode","add"),cur,inp="",streak=0,n=0;
 function gen(){var a,b,x;if(mode==="add"){a=rnd(2,50);b=rnd(2,50);return {q:a+" + "+b,a:a+b}}
  if(mode==="sub"){a=rnd(10,99);b=rnd(1,a);return {q:a+" − "+b,a:a-b}}
  if(mode==="mul"){a=rnd(2,12);b=rnd(2,12);return {q:a+" × "+b,a:a*b}}
  x=rnd(1,12);if(Math.random()<.5){b=rnd(1,20);return {q:"x + "+b+" = "+(x+b)+"<br><small>x = ?</small>",a:x}}a=rnd(2,9);return {q:a+"x = "+(a*x)+"<br><small>x = ?</small>",a:x}}
 function draw(){V.innerHTML='<h2>Math Drills</h2><div class="chips">'+[["add","➕ Add"],["sub","➖ Subtract"],["mul","✖️ Multiply"],["alg","🔣 Early Algebra"]].map(function(m){return '<button class="chip'+(m[0]===mode?" on":"")+'" data-m="'+m[0]+'">'+m[1]+'</button>'}).join("")+'</div><div class="card"><div class="stat"><span>⭐ '+n+'</span><span>🔥 '+streak+'</span></div><div class="big" style="font-size:2.6rem">'+cur.q+'</div><div class="ans" id="ans">'+(inp||"&nbsp;")+'</div><div class="keypad">'+[1,2,3,4,5,6,7,8,9,"⌫",0,"✓"].map(function(k){return '<button data-key="'+k+'">'+k+'</button>'}).join("")+'</div></div>'+foot();
  $$("[data-m]").forEach(function(b){b.onclick=function(){mode=b.dataset.m;LS.set("mmode",mode);cur=gen();inp="";draw()}});
  $$("[data-key]").forEach(function(b){b.onclick=function(){var k=b.dataset.key;if(k==="⌫")inp=inp.slice(0,-1);else if(k==="✓"){if(+inp===cur.a&&inp!==""){n++;streak++;toast("✅ Correct!");cur=gen();inp="";draw();return}else{streak=0;toast("❌ Try again");inp="";}}else if(inp.length<4)inp+=k;$("#ans").innerHTML=inp||"&nbsp;"}})}
 cur=gen();draw()}

/* ---------- CIRCUIT LAB ---------- */
function circuit(){var st={battery:0,wires:0,sw:0,bulb:0,on:0};
 function draw(){var all=st.battery&&st.wires&&st.sw&&st.bulb,lit=all&&st.on;
  var s='<svg viewBox="0 0 360 260">';
  s+='<rect x="0" y="0" width="360" height="260" rx="16" fill="#203a2e"/>';
  function slot(x,y,w,h,l){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="none" stroke="#9fb8a9" stroke-dasharray="6 6"/><text x="'+(x+w/2)+'" y="'+(y+h/2+4)+'" fill="#9fb8a9" font-size="11" text-anchor="middle">'+l+'</text>'}
  var wc=st.wires?"#d98b3a":"none";
  if(st.wires){s+='<path d="M40,90 V40 H158 M202,40 H320 V100 M320,160 V220 H40 V170" fill="none" stroke="#d98b3a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'}
  else s+='<path d="M40,90 V40 H158 M202,40 H320 V100 M320,160 V220 H40 V170" fill="none" stroke="#9fb8a9" stroke-width="2" stroke-dasharray="5 7"/><text x="180" y="236" fill="#9fb8a9" font-size="12" text-anchor="middle">wires go here</text>';
  if(lit)s+='<path class="flow" d="M40,170 V220 H320 V40 H40 V90" fill="none" stroke="#ffe680" stroke-width="3"/>';
  if(st.battery)s+='<rect x="22" y="90" width="36" height="80" rx="6" fill="#2b2b2b" stroke="#c9a227" stroke-width="2"/><rect x="32" y="84" width="16" height="8" rx="2" fill="#c9a227"/><text x="40" y="118" fill="#ffd84a" font-size="18" text-anchor="middle" font-weight="700">+</text><text x="40" y="160" fill="#fff" font-size="18" text-anchor="middle">−</text><text x="40" y="140" fill="#fff" font-size="9" text-anchor="middle">9V</text>';else s+=slot(18,92,44,76,"battery");
  if(st.bulb)s+='<g'+(lit?' class="glow"':'')+'><circle cx="180" cy="34" r="20" fill="'+(lit?"#ffe066":"#e8e8e8")+'" stroke="#666" stroke-width="2"/><path d="M173,40 L177,28 L183,40 L187,28" stroke="'+(lit?"#c47a00":"#888")+'" stroke-width="2" fill="none"/><rect x="170" y="52" width="20" height="10" rx="2" fill="#888"/></g><line x1="158" y1="40" x2="170" y2="57" stroke="#d98b3a" stroke-width="5"/><line x1="202" y1="40" x2="190" y2="57" stroke="#d98b3a" stroke-width="5"/>';else s+=slot(152,12,56,52,"bulb");
  if(st.sw){s+='<g id="swg" style="cursor:pointer"><rect x="290" y="92" width="60" height="76" fill="transparent"/><circle cx="320" cy="100" r="6" fill="#ccc"/><circle cx="320" cy="160" r="6" fill="#ccc"/>'+(st.on?'<line x1="320" y1="100" x2="320" y2="160" stroke="#eee" stroke-width="6" stroke-linecap="round"/>':'<line x1="320" y1="100" x2="348" y2="150" stroke="#eee" stroke-width="6" stroke-linecap="round"/>')+'<text x="300" y="134" fill="#fff" font-size="11" text-anchor="end">'+(st.on?"ON":"OFF")+'</text></g>'}else s+=slot(296,96,48,68,"switch");
  s+='</svg>';
  var msg=!all?"Tap the parts below to build your circuit.":!st.on?"Circuit built — but it's OPEN. Flip the switch!":"💡 Closed circuit! Electricity flows from the battery, through the wire and bulb, and back.";
  V.innerHTML='<h2>💡 Circuit Lab <small style="font-size:.7rem;color:#8f6a1b">4th-Grade Magnum Opus</small></h2><div class="card circ">'+s+'<div class="expl"'+(lit?' style="background:#fff6c7"':'')+'>'+msg+'</div><div class="tray">'+
   [["battery","🔋 Battery"],["wires","🧵 Copper Wires"],["sw","🔘 Switch"],["bulb","💡 Bulb"]].map(function(p){return '<button class="btn '+(st[p[0]]?"alt":"")+'" data-p="'+p[0]+'">'+(st[p[0]]?"✓ ":"+ ")+p[1]+'</button>'}).join("")+
   '</div><div class="row" style="margin-top:10px"><button class="btn gold" id="flip" '+(st.sw?"":"disabled")+' style="flex:1">'+(st.on?"Switch OFF":"Switch ON")+'</button><button class="btn alt" id="reset">Reset</button></div></div>'+
   (lit?'<div class="card"><h3>Why it works</h3><p style="margin:0">A circuit must be a <b>complete loop</b>. The switch closes the gap; electrons push through the wire, the thin filament in the bulb resists them and heats up until it glows. Open the switch → the loop breaks → the light goes out.</p><a class="btn" style="display:block;text-align:center;text-decoration:none;margin-top:10px" href="#/plants">Next: Chlorophyll Check 🌿</a></div>':'')+foot();
  $$("[data-p]").forEach(function(b){b.onclick=function(){var k=b.dataset.p;st[k]=st[k]?0:1;if(!st[k]&&k==="sw")st.on=0;draw()}});
  var f=$("#flip");if(f)f.onclick=function(){st.on=st.on?0:1;if(st.on&&st.battery&&st.wires&&st.bulb)toast("💡 It lights up!");draw()};
  var g=document.getElementById("swg");if(g)g.addEventListener("click",function(){st.on=st.on?0:1;draw()});
  $("#reset").onclick=function(){st={battery:0,wires:0,sw:0,bulb:0,on:0};draw()};
 }draw()}

/* ---------- ESSAY WRITER ---------- */
var SECS=["Introduction","Body 1","Body 2","Body 3","Conclusion"];
function essay(){var E=LS.get("essay",{step:1,topic:"",notes:[],map:{},drafts:{},final:""});function save(){LS.set("essay",E)}
 function stepbar(){return '<div class="steps">'+["1 Notes","2 Outline","3 Draft","4 Final"].map(function(l,i){return '<span class="'+(E.step===i+1?"on":"")+'">'+l+'</span>'}).join("")+'</div>'}
 function auto(){var n=E.notes.length;E.map={};E.notes.forEach(function(x,i){E.map[i]=i===0?0:(i===n-1&&n>2)?4:1+((i-1)%3)})}
 function draw(){var h='<h2>✍️ Essay Writer <small style="font-size:.7rem;color:#8f6a1b">5th-Grade Magnum Opus</small></h2>'+stepbar();
  if(E.step===1){h+='<div class="card"><h3>Step 1 · Shorthand notes</h3><p style="margin:0 0 8px;color:#6b6b62">Jot ideas in 1–2 words. No sentences yet.</p><input type="text" id="topic" placeholder="Essay topic (e.g. Why goats make great pets)" value="'+esc(E.topic)+'"/><div class="row" style="margin-top:8px;flex-wrap:nowrap"><input type="text" id="note" placeholder="1–2 words…" maxlength="30"/><button class="btn" id="add">Add</button></div><div style="margin-top:8px">'+E.notes.map(function(n,i){return '<span class="note">'+esc(n)+'<button data-del="'+i+'">✕</button></span>'}).join("")+'</div></div><button class="btn" id="go" style="width:100%" '+(E.notes.length>=3&&E.topic?"":"disabled")+'>Build my outline → ('+E.notes.length+' notes, need 3+)</button>'}
  if(E.step===2){h+='<div class="card"><h3>Step 2 · Outline</h3><p style="margin:0 0 8px;color:#6b6b62">Auto-sorted. Move any note to a different paragraph.</p>'+E.notes.map(function(n,i){return '<div class="row" style="margin-bottom:8px;flex-wrap:nowrap"><span class="note" style="flex:none">'+esc(n)+'</span><select data-map="'+i+'">'+SECS.map(function(s,k){return '<option value="'+k+'"'+(E.map[i]==k?" selected":"")+'>'+s+'</option>'}).join("")+'</select></div>'}).join("")+'</div><div class="card"><b>'+esc(E.topic)+'</b><ol style="margin:6px 0 0;padding-left:20px">'+SECS.map(function(s,k){var ns=E.notes.filter(function(x,i){return E.map[i]==k});return ns.length?'<li>'+s+': '+ns.map(esc).join(", ")+'</li>':""}).join("")+'</ol></div><div class="row"><button class="btn alt" id="bk">← Notes</button><button class="btn" id="go" style="flex:1">Write rough draft →</button></div>'}
  if(E.step===3){h+='<p style="margin:0 0 10px;color:#6b6b62">Write each paragraph <b>once</b>, following its pinned outline points. Don\'t rewrite the whole essay — just follow the plan.</p>'+SECS.map(function(s,k){var ns=E.notes.filter(function(x,i){return E.map[i]==k});if(!ns.length)return"";return '<div class="card"><h3>'+s+'</h3><div class="pin">📌 '+ns.map(esc).join(" · ")+'</div><textarea data-d="'+k+'" placeholder="'+(k===0?"Hook + your main idea…":k===4?"Restate the main idea + final thought…":"Topic sentence + details + example…")+'">'+esc(E.drafts[k]||"")+'</textarea></div>'}).join("")+'<div class="row"><button class="btn alt" id="bk">← Outline</button><button class="btn" id="go" style="flex:1">Final polish →</button></div>'}
  if(E.step===4){if(!E.final)E.final=build();var wc=(E.final.trim().match(/\S+/g)||[]).length;h+='<div class="card"><h3>Step 4 · Final draft</h3><p style="margin:0 0 8px;color:#6b6b62">Fix spelling, capitals, transitions (First, Next, Finally). '+wc+' words.</p><input type="text" id="ftitle" value="'+esc(E.topic)+'"/><textarea id="final" style="min-height:260px;margin-top:8px">'+esc(E.final)+'</textarea><div class="row" style="margin-top:8px"><button class="btn gold" id="copy" style="flex:1">📋 Copy essay</button><button class="btn alt" id="rebuild">Rebuild from draft</button></div></div><div class="row"><button class="btn alt" id="bk">← Draft</button><button class="btn alt" id="new">Start new essay</button></div>'}
  V.innerHTML=h+foot();bind()}
 function build(){return SECS.map(function(s,k){return (E.drafts[k]||"").trim()}).filter(Boolean).join("\n\n")}
 function bind(){var t=$("#topic");if(t)t.oninput=function(){E.topic=t.value;save();var g=$("#go");if(g)g.disabled=!(E.notes.length>=3&&E.topic)};
  var add=$("#add");if(add){var ni=$("#note");var fn=function(){var v=ni.value.trim();if(!v)return;if(v.split(/\s+/).length>2){toast("Shorthand only — 1 or 2 words!");return}E.notes.push(v);save();draw();var n2=$("#note");if(n2)n2.focus()};add.onclick=fn;ni.onkeydown=function(e){if(e.key==="Enter")fn()}}
  $$("[data-del]").forEach(function(b){b.onclick=function(){E.notes.splice(+b.dataset.del,1);save();draw()}});
  $$("[data-map]").forEach(function(s){s.onchange=function(){E.map[s.dataset.map]=+s.value;save();draw()}});
  $$("[data-d]").forEach(function(a){a.oninput=function(){E.drafts[a.dataset.d]=a.value;save()}});
  var f=$("#final");if(f)f.oninput=function(){E.final=f.value;save()};
  var ft=$("#ftitle");if(ft)ft.oninput=function(){E.topic=ft.value;save()};
  var go=$("#go");if(go)go.onclick=function(){if(E.step===1)auto();E.step++;save();draw();window.scrollTo(0,0)};
  var bk=$("#bk");if(bk)bk.onclick=function(){E.step--;save();draw()};
  var rb=$("#rebuild");if(rb)rb.onclick=function(){E.final=build();save();draw()};
  var nw=$("#new");if(nw)nw.onclick=function(){if(confirm("Start a new essay? This clears the current one.")){E={step:1,topic:"",notes:[],map:{},drafts:{},final:""};save();draw()}};
  var cp=$("#copy");if(cp)cp.onclick=function(){var txt=E.topic+"\n\n"+E.final;if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){toast("📋 Copied!")},function(){f.select();document.execCommand("copy");toast("📋 Copied!")})}else{f.select();document.execCommand("copy");toast("📋 Copied!")}};
 }draw()}

/* ---------- CHECKBOOK ---------- */
function checkbook(){var start,rows,inputs=[];
 function gen(){start=rnd(150,300);var r=function(a,b){return Math.round((a+Math.random()*(b-a))*100)/100};
  rows=[["Deposit","Allowance",r(10,25)],["Check #101","Feed & seed store",-r(12,30)],["Deposit","Birthday card from Grandma",r(25,60)],["Debit card","Library book fine",-r(2,6)],["Check #102","Field trip to the science museum",-r(15,35)],["Deposit","Chores: egg collecting",r(8,20)],["Debit card","Snack bar",-r(3,9)]];inputs=rows.map(function(){return ""})}
 function draw(res){var bal=start,ok=0;var h='<h2>💵 Checkbook Balancer</h2><div class="card"><p style="margin:0 0 8px">Starting balance: <b>'+money(start)+'</b>. Type the new balance after each line.</p><table><tr><th>Item</th><th>Amount</th><th>Balance</th><th></th></tr>';
  rows.forEach(function(r,i){bal=Math.round((bal+r[2])*100)/100;var good=res&&Math.abs(parseFloat(inputs[i])-bal)<0.005;if(good)ok++;
   h+='<tr><td><b>'+r[0]+'</b><br><small>'+r[1]+'</small></td><td class="'+(r[2]<0?"badc":"okc")+'">'+(r[2]<0?"−":"+")+money(Math.abs(r[2]))+'</td><td><input type="number" step="0.01" inputmode="decimal" data-r="'+i+'" value="'+esc(inputs[i])+'"/></td><td>'+(res?(good?"✅":"❌"):"")+'</td></tr>'});
  h+='</table><div class="row" style="margin-top:10px"><button class="btn" id="chk" style="flex:1">Check my math</button><button class="btn alt" id="newl">New ledger</button></div>';
  if(res)h+='<div class="expl"'+(ok===rows.length?' style="background:#e7f7ee"':'')+'>'+(ok===rows.length?"🏆 Balanced to the penny! Ending balance "+money(bal)+".":ok+" / "+rows.length+" correct. Tip: deposits add (+), checks and debits subtract (−). Fix the ❌ rows.")+'</div>';
  h+='</div>'+foot();V.innerHTML=h;
  $$("[data-r]").forEach(function(x){x.oninput=function(){inputs[+x.dataset.r]=x.value}});
  $("#chk").onclick=function(){draw(true)};$("#newl").onclick=function(){gen();draw()}}
 gen();draw()}

/* ---------- QUIZ DATA ---------- */
function Q(q,a,c,x,tag,p){return {q:q,a:a,c:c,x:x,tag:tag,p:p}}
var PLANTS=[Q("What color is chlorophyll?",["Green","Red","Blue","Yellow"],0,"Chlorophyll reflects green light, which is why leaves look green."),
 Q("Photosynthesis needs sunlight, water and…",["Carbon dioxide","Oxygen","Salt","Nitrogen gas only"],0,"Plants take in carbon dioxide (CO₂) from the air through tiny leaf pores called stomata."),
 Q("What does a plant make during photosynthesis?",["Sugar (glucose) and oxygen","Carbon dioxide and water","Salt and soil","Only heat"],0,"6CO₂ + 6H₂O + light → glucose + 6O₂."),
 Q("Where does photosynthesis happen inside a leaf cell?",["Chloroplasts","Nucleus","Roots","Cell wall"],0,"Chloroplasts hold the chlorophyll."),
 Q("Why do many leaves change color in fall?",["Chlorophyll breaks down, showing other pigments","Leaves get painted by frost","Plants drink less color","Sunlight turns them orange"],0,"Less daylight → less chlorophyll → yellow and orange pigments show.")];
var HIST=[Q("The Sumerians invented one of the first writing systems. What was it called?",["Cuneiform","Hieroglyphics","Latin","Sanskrit"],0,"Wedge-shaped marks pressed into clay tablets.","Sumer"),
 Q("Sumerian cities were built between which two rivers?",["Tigris and Euphrates","Nile and Congo","Amazon and Orinoco","Thames and Seine"],0,"Mesopotamia means 'land between the rivers.'","Sumer"),
 Q("A ziggurat was…",["A stepped temple tower","A Roman road","A Greek play","An Egyptian boat"],0,"Ziggurats were the center of Sumerian cities.","Sumer"),
 Q("Which river made farming possible in ancient Egypt?",["The Nile","The Tiber","The Indus","The Mississippi"],0,"Yearly floods left rich black soil.","Egypt"),
 Q("Egyptian picture-writing is called…",["Hieroglyphics","Cuneiform","Runes","Braille"],0,"The Rosetta Stone helped scholars decode it.","Egypt"),
 Q("Which Greek city-state is known as the birthplace of democracy?",["Athens","Sparta","Troy","Rome"],0,"Citizens voted directly in the assembly.","Greece"),
 Q("The first Olympic Games were held in…",["Ancient Greece","Ancient Egypt","Ancient China","Rome"],0,"At Olympia, starting around 776 BC.","Greece"),
 Q("Romans built ___ to carry fresh water into cities.",["Aqueducts","Pyramids","Ziggurats","Canoes"],0,"Some Roman aqueducts still stand today.","Rome"),
 Q("Before emperors, Rome was a republic. In a republic, citizens…",["Elect leaders to represent them","Obey one pharaoh","Have no laws","Are all soldiers"],0,"Senators and consuls were elected.","Rome"),
 Q("Which Native American people lived in Northeast Florida when Europeans arrived?",["Timucua","Navajo","Lakota","Inuit"],0,"The Timucua lived across Northeast Florida, including the Jacksonville area.","Native Americans"),
 Q("Sequoyah created a writing system (syllabary) for which nation?",["Cherokee","Seminole","Apache","Hopi"],0,"By 1825 many Cherokee could read and write in it.","Native Americans"),
 Q("The Haudenosaunee (Iroquois) Confederacy is famous for…",["A union of nations with a shared council","Building pyramids","Inventing cuneiform","Sailing to Europe"],0,"Five (later six) nations joined under the Great Law of Peace.","Native Americans")];
var SAT=[Q("The researcher's evidence was so ___ that even longtime skeptics changed their minds.",["tenuous","compelling","ambiguous","trivial"],1,"'Compelling' = convincing. The skeptics changing their minds is the context clue.","Reading & Writing · Words in Context"),
 Q("Which choice completes the text so it conforms to Standard English? <br><i>The team of engineers ___ its final design last week.</i>",["publish","were publishing","published","have published"],2,"'Team' is a singular collective noun and 'last week' signals simple past: published.","Reading & Writing · Conventions"),
 Q("Which punctuation completes the sentence? <br><i>The farm grows three main crops___ corn, peanuts, and cotton.</i>",[";",",",":"," and"],2,"A colon introduces a list after a complete independent clause.","Reading & Writing · Punctuation"),
 Q("Bees pollinate roughly a third of the crops people eat. ___, a sharp decline in bee populations threatens food supplies.",["However","For example","Therefore","Similarly"],2,"The second sentence is a consequence of the first → Therefore.","Reading & Writing · Transitions"),
 Q("Which choice best states the main idea of the text?",["Scrub-jays are the smallest birds in Florida.","Scrub-jays unintentionally help oak forests regrow.","Acorns are a poor food source.","Oak trees cannot grow without birds."],1,"The forgotten acorns sprout — the bird plants new oaks.","Reading & Writing · Central Ideas","Although the Florida scrub-jay is small, it plays an outsized role in its habitat. Each fall a single jay may bury thousands of acorns to eat later. The acorns it forgets sprout, so over time the jays help replant the oak scrub they depend on."),
 Q("If 3x + 7 = 22, what is the value of x?",["3","5","7","15"],1,"3x = 15 → x = 5.","Math · Algebra"),
 Q("A line passes through (0, 2) and (4, 10). What is its slope?",["2","4","8","1/2"],0,"(10 − 2) ÷ (4 − 0) = 8 ÷ 4 = 2.","Math · Linear functions"),
 Q("18 is 20% of what number?",["36","72","90","3.6"],2,"0.20 × n = 18 → n = 90.","Math · Percentages"),
 Q("If f(x) = x² − 4x, what is f(5)?",["5","−5","45","1"],0,"25 − 20 = 5.","Math · Functions"),
 Q("A rectangle's length is 3 more than its width, and its perimeter is 26. What is its area?",["30","40","48","56"],1,"2w + 2(w+3) = 26 → w = 5, l = 8 → area 40.","Math · Geometry"),
 Q("The system y = 2x + 1 and y = −x + 7 intersects at what point?",["(2, 5)","(3, 4)","(1, 3)","(6, 1)"],0,"2x + 1 = −x + 7 → x = 2, y = 5.","Math · Systems")];
var CDL=[Q("Hydroplaning can happen at speeds as low as:",["10 mph","30 mph","50 mph","65 mph"],1,"With enough standing water, tires can lose contact with the road at about 30 mph."),
 Q("Following distance for a 40-foot truck under 40 mph:",["2 seconds","4 seconds","6 seconds","8 seconds"],1,"1 second per 10 feet of vehicle length below 40 mph; add 1 second above 40 mph."),
 Q("The legal BAC limit for commercial drivers is:",["0.02%","0.04%","0.08%","0.10%"],1,"CMV drivers: 0.04%. Any detectable alcohol gets you put out of service for 24 hours."),
 Q("Minimum tread depth on steering-axle (front) tires:",["2/32 inch","4/32 inch","6/32 inch","1/32 inch"],1,"4/32 on the front; 2/32 on all other tires."),
 Q("Most serious skids are caused by:",["Driving too fast for conditions","Low tire pressure","Heavy cargo","Bright sunlight"],0,"Speed too fast for road conditions is the leading cause."),
 Q("If your brakes fail on a steep downgrade, you should:",["Use an escape ramp","Pump the clutch","Turn off the engine","Coast in neutral"],0,"Escape ramps are built to stop runaway trucks safely."),
 Q("Stopped on the shoulder, warning devices must be placed within:",["10 minutes","30 minutes","1 hour","Only at night"],0,"Hazard flashers on immediately; triangles out within 10 minutes."),
 Q("The low-air-pressure warning must come on before pressure drops below:",["100 psi","90 psi","60 psi","20 psi"],2,"The warning must activate before supply pressure falls below 60 psi."),
 Q("Correct air-brake technique on a long downgrade (after selecting a low gear):",["Brake until about 5 mph below safe speed, release, repeat","Hold brakes on steadily the whole way","Fan the brakes rapidly","Brake only at the bottom"],0,"'Snub' braking prevents brake fade from overheating."),
 Q("How often should you check your mirrors while driving?",["Regularly, and more often in special situations","Only when changing lanes","Once per hour","Only in cities"],0,"Scan mirrors regularly — more at intersections, merges and lane changes.")];
var EPA=[Q("Stratospheric ozone is depleted mainly by which element in CFCs and HCFCs?",["Chlorine","Fluorine","Carbon","Hydrogen"],0,"One chlorine atom can destroy thousands of ozone molecules."),
 Q("Intentionally venting CFC and HCFC refrigerants became illegal on:",["July 1, 1992","January 1, 2010","July 1, 2000","Never"],0,"Clean Air Act Section 608 venting prohibition."),
 Q("Which refrigerant has an ozone depletion potential (ODP) of zero?",["R-12","R-22","R-410A","R-11"],2,"R-410A is an HFC — zero ODP (but high global warming potential)."),
 Q("A recovery cylinder should not be filled beyond __ of capacity by weight:",["50%","80%","95%","100%"],1,"Leave room for liquid expansion — 80% max."),
 Q("Recovery cylinders are painted:",["Gray body with a yellow top","All red","Green with a white top","Solid blue"],0,"DOT-approved, gray body, yellow shoulder."),
 Q("EPA 608 Type I certification covers:",["Small appliances with 5 lb or less of refrigerant","Low-pressure chillers","High-pressure commercial systems","Car A/C"],0,"Type II = high-pressure; Type III = low-pressure; Universal = all."),
 Q("Moisture is removed from a system by:",["Evacuation with a vacuum pump","Adding more refrigerant","Venting to air","Heating the compressor"],0,"Deep vacuum boils water off at low temperature."),
 Q("Mixing different refrigerants in one recovery cylinder can:",["Make it impossible to reclaim","Improve efficiency","Lower pressure safely","Is required by EPA"],0,"Mixed refrigerant often must be destroyed."),
 Q("The Montreal Protocol is:",["An international treaty phasing out ozone-depleting substances","A brand of refrigerant","A U.S. state law","A leak-test procedure"],0,"Signed in 1987."),
 Q("The main hazard of refrigerant leaking in an enclosed space is:",["Suffocation by displacing oxygen","Fire from the vapor","Instant freezing of walls","Explosion of the room"],0,"Refrigerant vapor is heavier than air and pushes out oxygen.")];
var CJBAT=[Q("Which sentence is written correctly?",["The suspect and him ran north.","The suspect and he ran north.","Him and the suspect runned north.","The suspect and he runned north."],1,"'He' is the subject; 'ran' is the past tense of run.","Written expression"),
 Q("Policy: Officers may use the siren only while emergency lights are also on. Officer Diaz turns on the siren with the lights off. Which is true?",["Diaz followed policy","Diaz violated policy","Policy doesn't apply at night","Lights are optional"],1,"Siren requires lights — Diaz violated policy.","Deductive reasoning"),
 Q("Car break-ins on Elm St: Monday 9 PM, Wednesday 9 PM, Friday 9 PM. When and where is the next most likely?",["Sunday 9 PM, Elm St","Tuesday noon, Oak St","Saturday 6 AM, Elm St","Thursday 9 PM, Main St"],0,"Pattern: every other day, 9 PM, Elm St.","Inductive reasoning"),
 Q("Which situation most needs an officer's attention?",["Car idling behind a closed bank at 3 AM with lights off","Jogger in a park at 7 AM","Family at a drive-thru at noon","Delivery truck at a store at 10 AM"],0,"Unusual time, place and behavior together.","Problem sensitivity"),
 Q("You drive north, turn right, then turn right again. Which way are you heading?",["North","East","South","West"],2,"North → right = East → right = South.","Spatial orientation"),
 Q("A witness says the plate was KJT-4821. Which plate matches exactly?",["KJT-4281","KTJ-4821","KJT-4821","KJT-4812"],2,"Check each character in order.","Selective attention"),
 Q("Curfew: Minors under 16 may not be in public 11 PM–5 AM unless with a parent or traveling to or from work. A 15-year-old walks home from a work shift at 11:30 PM. She is:",["Violating curfew","Allowed — traveling from work","Allowed only with ID","Violating unless it's a weekend"],1,"The work exception applies.","Written comprehension"),
 Q("Put in order: (A) render first aid (B) secure the scene (C) interview witnesses (D) write the report. Which comes second?",["A","B","C","D"],0,"Secure the scene → render aid → interview → report.","Information ordering")];

/* ---------- 6-8 ENGINEERING ---------- */
var PROJ=[
 {id:"bridge",e:"🌉",t:"Popsicle-Stick Bridge",tr:"STEM Engineering",g:"Span a 30 cm gap and hold the most weight.",m:"50 craft sticks, wood glue, string, a bucket, pennies or washers",u:"grams held",hi:1},
 {id:"catapult",e:"🎯",t:"Marshmallow Catapult",tr:"STEM Engineering",g:"Launch a marshmallow as far (and as accurately) as possible.",m:"10 craft sticks, rubber bands, plastic spoon, bottle cap, marshmallows, tape measure",u:"cm launched",hi:1},
 {id:"egg",e:"🥚",t:"Egg Drop Lander",tr:"STEM Engineering",g:"Protect a raw egg dropped from 3 meters using the least material.",m:"Straws, tape, paper, cotton balls, plastic bag, 1 raw egg",u:"grams of material",hi:0},
 {id:"filter",e:"💧",t:"Water Filter",tr:"Farm STEM",g:"Turn muddy pond water as clear as you can.",m:"Plastic bottle, sand, gravel, activated charcoal, coffee filter, cotton, muddy water",u:"clarity score (1–10)",hi:1},
 {id:"soil",e:"🌱",t:"Farm Soil Test",tr:"Farm STEM",g:"Measure pH and texture (sand/silt/clay) of 3 farm soil samples.",m:"pH strips, clear jars, water, dish soap, ruler, 3 soil samples",u:"pH reading",hi:1},
 {id:"hydro",e:"🥬",t:"Kratky Hydroponics",tr:"Farm STEM",g:"Grow lettuce in water only — no soil, no pump.",m:"Mason jar, net cup, hydroponic nutrients, lettuce seeds, rockwool, foil",u:"cm of growth",hi:1},
 {id:"solar",e:"☀️",t:"Solar Oven",tr:"STEM Engineering",g:"Reach the highest temperature using sunlight only.",m:"Pizza box, foil, plastic wrap, black paper, thermometer, tape",u:"°F reached",hi:1}];
var EDP=["Ask — define the problem & limits","Imagine — brainstorm 3 ideas","Plan — sketch & list materials","Create — build version 1","Test — record results","Improve — redesign & retest"];
function g68list(){var P=LS.get("proj",{});
 V.innerHTML='<h2>Grades 6–8 · Engineering & Farm STEM</h2><p style="margin:0 0 12px;color:#6b6b62">Ann-Marie\'s hands-on STEM Engineering + Farm STEM units. Pick a challenge, follow the design process, log your tests.</p><div class="tiles">'+PROJ.map(function(p){var s=P[p.id]||{};var n=(s.steps||[]).filter(Boolean).length;return tile("#/proj/"+p.id,p.e,p.t,p.tr+" · "+n+"/6 steps",s.best!=null?"Best: "+s.best+" "+p.u:"Not started","band-d")}).join("")+tile("#/lang/es/g68","🌍","Languages","Spanish · Latin · Italian","Tap to practice","band-d")+tile("#/grammar/g68","🔺","Shape Grammar","Bridge, filter & catapult sentences","9 shapes","band-d")+'</div>'+foot()}
function proj(id){var p=PROJ.filter(function(x){return x.id===id})[0];if(!p){g68list();return}var P=LS.get("proj",{});var s=P[id]||{steps:[],trials:[],best:null};
 function save(){P[id]=s;LS.set("proj",P)}
 function draw(){var n=s.steps.filter(Boolean).length;
  V.innerHTML='<h2>'+p.e+' '+p.t+'</h2><span class="tag">'+p.tr+'</span><div class="card" style="margin-top:10px"><b>🎯 Goal:</b> '+p.g+'<br><b>🧰 Materials:</b> '+p.m+'</div>'+
  '<div class="card"><div class="stat"><span>Engineering Design Process</span><span>'+n+'/6</span></div><div class="bar"><i style="width:'+Math.round(n/6*100)+'%"></i></div>'+EDP.map(function(x,i){return '<label class="check"><input type="checkbox" data-s="'+i+'"'+(s.steps[i]?" checked":"")+'/> '+x+'</label>'}).join("")+'</div>'+
  '<div class="card"><h3>Test log</h3><div class="row" style="flex-wrap:nowrap"><input type="number" id="val" inputmode="decimal" placeholder="'+p.u+'"/><button class="btn" id="log">Log</button></div><input type="text" id="tn" placeholder="What did you change? (optional)" style="margin-top:8px"/>'+
  (s.trials.length?'<table style="margin-top:8px"><tr><th>#</th><th>'+p.u+'</th><th>Change</th></tr>'+s.trials.map(function(t,i){return '<tr><td>'+(i+1)+'</td><td><b>'+t.v+'</b>'+(t.v===s.best?" 🏆":"")+'</td><td>'+esc(t.n||"")+'</td></tr>'}).join("")+'</table>':'<p style="color:#6b6b62;margin:8px 0 0">No trials yet. Build it, test it, log it.</p>')+
  '</div>'+foot();
  $$("[data-s]").forEach(function(c){c.onchange=function(){s.steps[+c.dataset.s]=c.checked;save();draw();if(s.steps.filter(Boolean).length===6)toast("🏅 Design cycle complete!")}});
  $("#log").onclick=function(){var v=parseFloat($("#val").value);if(isNaN(v)){toast("Enter a number");return}s.trials.push({v:v,n:$("#tn").value});var vals=s.trials.map(function(t){return t.v});s.best=p.hi?Math.max.apply(null,vals):Math.min.apply(null,vals);if(!s.steps[4])s.steps[4]=true;save();toast(v===s.best?"🏆 New best!":"Logged");draw()};
 }draw()}

/* ---------- ON-CALL POSSE ---------- */
var TALENT=[["🎨","Face Painter",110],["🎈","Balloon Twister",110],["🎩","Magician",160],["🖍️","Caricature Artist",130],["🎧","DJ / MC",130],["🫧","Bubble & Foam Show",190],["🦸","Character Performer",140],["🐐","Animal Handler",95]];
var CREW=["Background check on file","W-9 + signed 1099 agreement","Certificate of insurance (COI) on file","Kit packed & restocked night before","Branded Sheehan Homestead shirt","Arrive 30 minutes early, check in with host","Setup photo for the sponsor recap","Sanitizer + first-aid kit at station","Line management: 2–3 min per kid","Post-event photo + headcount sent to office"];
function posse(){var S=LS.get("posse",{hrs:{},m:30,crew:{}});function save(){LS.set("posse",S)}
 function draw(){var pay=0,lines=[];TALENT.forEach(function(t,i){var h=S.hrs[i]||0;if(h){pay+=t[2]*h;lines.push(t[1]+" × "+h+" hr")}});
  var client=Math.round(pay/(1-S.m/100)),cut=client-pay;var cn=CREW.filter(function(x,i){return S.crew[i]}).length;
  V.innerHTML='<h2>🎪 On-Call Posse</h2><div class="card"><h3>Talent bundle pricer</h3>'+TALENT.map(function(t,i){var h=S.hrs[i]||0;return '<div class="row" style="justify-content:space-between;flex-wrap:nowrap;padding:6px 0;border-bottom:1px solid #eee"><span>'+t[0]+' <b>'+t[1]+'</b><br><small style="color:#6b6b62">Talent pay $'+t[2]+'/hr</small></span><span class="row" style="flex-wrap:nowrap"><button class="btn alt sm" data-dn="'+i+'">−</button><b style="min-width:42px;text-align:center">'+h+' hr</b><button class="btn alt sm" data-up="'+i+'">+</button></span></div>'}).join("")+
  '<p style="margin:12px 0 4px"><b>Posse margin: '+S.m+'%</b></p><input class="range" type="range" min="20" max="40" step="1" id="m" value="'+S.m+'"/>'+
  '<div class="grid4" style="margin-top:10px"><div class="card" style="margin:0;text-align:center"><small>Client price</small><div class="money">$'+client.toLocaleString()+'</div></div><div class="card" style="margin:0;text-align:center"><small>Posse keeps</small><div class="money" style="color:#1f9d55">$'+cut.toLocaleString()+'</div></div></div><p style="text-align:center;color:#6b6b62;margin:6px 0">Talent payout: $'+pay.toLocaleString()+'</p><button class="btn gold" id="q" style="width:100%" '+(pay?"":"disabled")+'>📋 Copy client quote</button></div>'+
  '<div class="card"><div class="stat"><span>Crew event checklist</span><span>'+cn+'/'+CREW.length+'</span></div><div class="bar"><i style="width:'+Math.round(cn/CREW.length*100)+'%"></i></div>'+CREW.map(function(x,i){return '<label class="check"><input type="checkbox" data-c="'+i+'"'+(S.crew[i]?" checked":"")+'/> '+x+'</label>'}).join("")+'<button class="btn alt sm" id="clr" style="margin-top:8px">Reset for next event</button></div>'+foot();
  $$("[data-up]").forEach(function(b){b.onclick=function(){var i=b.dataset.up;S.hrs[i]=Math.min(8,(S.hrs[i]||0)+1);save();draw()}});
  $$("[data-dn]").forEach(function(b){b.onclick=function(){var i=b.dataset.dn;S.hrs[i]=Math.max(0,(S.hrs[i]||0)-1);save();draw()}});
  $("#m").onchange=function(){S.m=+this.value;save();draw()};
  $$("[data-c]").forEach(function(c){c.onchange=function(){S.crew[c.dataset.c]=c.checked;save();draw()}});
  $("#clr").onclick=function(){S.crew={};save();draw()};
  $("#q").onclick=function(){var txt="Sheehan Homestead On-Call Posse — Event Entertainment Quote\n"+lines.map(function(l){return "• "+l}).join("\n")+"\nTotal: $"+client.toLocaleString()+"\nBackground-checked, insured talent. Book: https://sheehanhomestead.com/booking-help";if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){toast("📋 Quote copied")},function(){toast("Copy blocked — long-press to copy")});else toast("Copy not supported")};
 }draw()}


/* ---------- LANGUAGES (v2): Spanish · Latin · Italian ---------- */
var LG={
 es:{n:"Spanish",f:"🇪🇸",v:"es-ES",c:"#c0392b"},
 la:{n:"Latin",f:"🏛️",v:"it-IT",c:"#6b4fa0"},
 it:{n:"Italian",f:"🇮🇹",v:"it-IT",c:"#1e7a46"}};
var LGORDER=["es","la","it"];
var LB={
 prek:{n:"Pre-K & K",lv:"a",cls:"band-a"},
 g13:{n:"Grades 1–3",lv:"a",cls:"band-b"},
 g36:{n:"Grades 3–6",lv:"m",cls:"band-c"},
 g68:{n:"Grades 6–8",lv:"m",cls:"band-d"},
 hs:{n:"High School",lv:"h",cls:"band-e"}};
var LBORDER=["prek","g13","g36","g68","hs"];
var LVL={a:"Basic words & greetings",m:"Grammar, sentences & Latin roots",h:"Conversation, reading & SAT root vocabulary"};
/* vocab: [target, english, emoji] */
var LV={
 a:{
  es:[["hola","hello","👋"],["adiós","goodbye","🚪"],["gracias","thank you","🙏"],["por favor","please","🤲"],["sí","yes","✅"],["no","no","❌"],["buenos días","good morning","🌅"],["rojo","red","🔴"],["azul","blue","🔵"],["uno","one","1️⃣"],["dos","two","2️⃣"],["tres","three","3️⃣"],["gato","cat","🐱"],["perro","dog","🐶"],["cabra","goat","🐐"],["sol","sun","☀️"],["agua","water","💧"],["mamá","mom","👩"]],
  la:[["salvē","hello","👋"],["valē","goodbye","🚪"],["grātiās","thank you","🙏"],["ita","yes","✅"],["minimē","no","❌"],["ruber","red","🔴"],["caeruleus","blue","🔵"],["ūnus","one","1️⃣"],["duo","two","2️⃣"],["trēs","three","3️⃣"],["fēlēs","cat","🐱"],["canis","dog","🐶"],["capra","goat","🐐"],["sōl","sun","☀️"],["aqua","water","💧"],["māter","mother","👩"],["lūna","moon","🌙"],["puella","girl","👧"]],
  it:[["ciao","hello / bye","👋"],["arrivederci","goodbye","🚪"],["grazie","thank you","🙏"],["per favore","please","🤲"],["sì","yes","✅"],["no","no","❌"],["buongiorno","good morning","🌅"],["rosso","red","🔴"],["blu","blue","🔵"],["uno","one","1️⃣"],["due","two","2️⃣"],["tre","three","3️⃣"],["gatto","cat","🐱"],["cane","dog","🐶"],["capra","goat","🐐"],["sole","sun","☀️"],["acqua","water","💧"],["mamma","mom","👩"]]},
 m:{
  es:[["la escuela","the school","🏫"],["el libro","the book","📚"],["la maestra","the teacher","👩‍🏫"],["el amigo","the friend","🧑‍🤝‍🧑"],["la familia","the family","👨‍👩‍👧"],["la casa","the house","🏠"],["comer","to eat","🍽️"],["beber","to drink","🥤"],["hablar","to speak","🗣️"],["escribir","to write","✍️"],["grande","big","🐘"],["pequeño","small","🐭"],["feliz","happy","😊"],["rápido","fast","⚡"],["hoy","today","📅"],["mañana","tomorrow","⏭️"],["¿cómo estás?","how are you?","🙂"],["mucho gusto","nice to meet you","🤝"]],
  la:[["schola","school","🏫"],["liber","book","📚"],["magistra","teacher (female)","👩‍🏫"],["amīcus","friend","🧑‍🤝‍🧑"],["familia","family","👨‍👩‍👧"],["casa","house","🏠"],["edō","I eat","🍽️"],["bibō","I drink","🥤"],["dīcō","I say","🗣️"],["scrībō","I write","✍️"],["magnus","big","🐘"],["parvus","small","🐭"],["laetus","happy","😊"],["celer","fast","⚡"],["hodiē","today","📅"],["crās","tomorrow","⏭️"],["puer","boy","👦"],["rēx","king","👑"]],
  it:[["la scuola","the school","🏫"],["il libro","the book","📚"],["la maestra","the teacher","👩‍🏫"],["l'amico","the friend","🧑‍🤝‍🧑"],["la famiglia","the family","👨‍👩‍👧"],["la casa","the house","🏠"],["mangiare","to eat","🍽️"],["bere","to drink","🥤"],["parlare","to speak","🗣️"],["scrivere","to write","✍️"],["grande","big","🐘"],["piccolo","small","🐭"],["felice","happy","😊"],["veloce","fast","⚡"],["oggi","today","📅"],["domani","tomorrow","⏭️"],["come stai?","how are you?","🙂"],["piacere","nice to meet you","🤝"]]},
 h:{
  es:[["el aeropuerto","the airport","✈️"],["la cuenta, por favor","the check, please","🧾"],["¿cuánto cuesta?","how much does it cost?","💵"],["el trabajo","the job / work","💼"],["la universidad","the university","🎓"],["aunque","although","🔀"],["sin embargo","however","🔁"],["por lo tanto","therefore","➡️"],["desarrollar","to develop","📈"],["lograr","to achieve","🏆"],["la investigación","the research","🔬"],["el medio ambiente","the environment","🌎"],["la ciudadanía","citizenship","🗳️"],["aprovechar","to take advantage of","🎯"],["el desafío","the challenge","🧗"],["disponible","available","🟢"]],
  la:[["rēs pūblica","the republic / state","🏛️"],["senātus","senate","🏛️"],["imperium","command / empire","👑"],["bellum","war","⚔️"],["pāx","peace","🕊️"],["iūstitia","justice","⚖️"],["lēx","law","📜"],["cīvis","citizen","🗳️"],["virtūs","courage / virtue","💪"],["fātum","fate","🌠"],["glōria","glory","🏆"],["fidēs","faith / trust","🤝"],["tempus","time","⏳"],["vēritās","truth","🔎"],["sapientia","wisdom","🦉"],["lībertās","freedom","🗽"]],
  it:[["l'aeroporto","the airport","✈️"],["il conto, per favore","the check, please","🧾"],["quanto costa?","how much does it cost?","💵"],["il lavoro","the job / work","💼"],["l'università","the university","🎓"],["sebbene","although","🔀"],["tuttavia","however","🔁"],["quindi","therefore","➡️"],["sviluppare","to develop","📈"],["riuscire","to succeed","🏆"],["la ricerca","the research","🔬"],["l'ambiente","the environment","🌎"],["la cittadinanza","citizenship","🗳️"],["approfittare","to take advantage of","🎯"],["la sfida","the challenge","🧗"],["disponibile","available","🟢"]]}};
/* builder: {p: phrase, e: english, w: [chips in correct order]} */
var LB_BUILD={
 a:{
  es:[{p:"Buenos días",e:"Good morning",w:["Buenos","días"]},{p:"Gracias por la ayuda",e:"Thanks for the help",w:["Gracias","por","la","ayuda"]},{p:"Yo tengo un gato",e:"I have a cat",w:["Yo","tengo","un","gato"]},{p:"Me gusta el sol",e:"I like the sun",w:["Me","gusta","el","sol"]}],
  la:[{p:"Salvē, amīce!",e:"Hello, friend!",w:["Salvē,","amīce!"]},{p:"Capra est alba",e:"The goat is white",w:["Capra","est","alba"]},{p:"Canis currit",e:"The dog runs",w:["Canis","currit"]},{p:"Puella aquam portat",e:"The girl carries water",w:["Puella","aquam","portat"]}],
  it:[{p:"Buongiorno",e:"Good morning",w:["Buongiorno"]},{p:"Grazie per l'aiuto",e:"Thanks for the help",w:["Grazie","per","l'aiuto"]},{p:"Io ho un gatto",e:"I have a cat",w:["Io","ho","un","gatto"]},{p:"Mi piace il sole",e:"I like the sun",w:["Mi","piace","il","sole"]}]},
 m:{
  es:[{p:"La cabra come hierba.",e:"The goat eats grass.",w:["La","cabra","come","hierba."]},{p:"Mi hermano es más alto que yo.",e:"My brother is taller than me.",w:["Mi","hermano","es","más","alto","que","yo."]},{p:"Nosotros vamos a la escuela.",e:"We go to school.",w:["Nosotros","vamos","a","la","escuela."]},{p:"Ella escribe una carta.",e:"She writes a letter.",w:["Ella","escribe","una","carta."]}],
  la:[{p:"Puella rosam portat.",e:"The girl carries a rose.",w:["Puella","rosam","portat."]},{p:"Agricola equum videt.",e:"The farmer sees the horse.",w:["Agricola","equum","videt."]},{p:"Puerī in hortō lūdunt.",e:"The boys play in the garden.",w:["Puerī","in","hortō","lūdunt."]},{p:"Magistra librum legit.",e:"The teacher reads a book.",w:["Magistra","librum","legit."]}],
  it:[{p:"La capra mangia l'erba.",e:"The goat eats the grass.",w:["La","capra","mangia","l'erba."]},{p:"Mio fratello è più alto di me.",e:"My brother is taller than me.",w:["Mio","fratello","è","più","alto","di","me."]},{p:"Noi andiamo a scuola.",e:"We go to school.",w:["Noi","andiamo","a","scuola."]},{p:"Lei scrive una lettera.",e:"She writes a letter.",w:["Lei","scrive","una","lettera."]}]},
 h:{
  es:[{p:"Aunque llovía, seguimos trabajando.",e:"Although it was raining, we kept working.",w:["Aunque","llovía,","seguimos","trabajando."]},{p:"Si tuviera tiempo, estudiaría italiano.",e:"If I had time, I would study Italian.",w:["Si","tuviera","tiempo,","estudiaría","italiano."]},{p:"La investigación fue publicada ayer.",e:"The research was published yesterday.",w:["La","investigación","fue","publicada","ayer."]}],
  la:[{p:"Senātus populusque Rōmānus",e:"The Senate and the People of Rome",w:["Senātus","populusque","Rōmānus"]},{p:"Vēnī, vīdī, vīcī.",e:"I came, I saw, I conquered.",w:["Vēnī,","vīdī,","vīcī."]},{p:"Gallia est omnis dīvīsa in partēs trēs.",e:"All Gaul is divided into three parts.",w:["Gallia","est","omnis","dīvīsa","in","partēs","trēs."]}],
  it:[{p:"Sebbene piovesse, abbiamo continuato a lavorare.",e:"Although it was raining, we kept working.",w:["Sebbene","piovesse,","abbiamo","continuato","a","lavorare."]},{p:"Se avessi tempo, studierei lo spagnolo.",e:"If I had time, I would study Spanish.",w:["Se","avessi","tempo,","studierei","lo","spagnolo."]},{p:"La ricerca è stata pubblicata ieri.",e:"The research was published yesterday.",w:["La","ricerca","è","stata","pubblicata","ieri."]}]}};
/* Latin roots shared by all three languages: [root, meaning, word, word meaning] */
var ROOTS={
 a:[["aqu","water","aquarium","a tank of water for fish"],["sol","sun","solar","powered by the sun"],["lun","moon","lunar","about the moon"],["stell","star","constellation","a group of stars"],["terra","earth","terrain","the land"],["port","carry","transport","to carry from place to place"]],
 m:[["scrib / script","write","describe","to write about"],["dict","say","dictate","to say aloud for writing"],["aud","hear","audience","people who listen"],["vid / vis","see","visible","able to be seen"],["rupt","break","interrupt","to break in"],["port","carry","export","to carry out of a country"],["bene","good / well","benefit","a good result"],["mal","bad","malfunction","to work badly"],["aqua","water","aquatic","living in water"],["terra","earth / land","territory","land that is owned"]],
 h:[["bene","good / well","benevolent","kind, wishing good"],["male","bad","malevolent","wishing harm"],["ver","true","veracity","truthfulness"],["cred","believe","credulous","quick to believe"],["luc","light","lucid","clear, easy to understand"],["magn","great / large","magnanimous","generous, big-hearted"],["loqu / loc","speak","loquacious","very talkative"],["omni","all","omniscient","all-knowing"],["temp","time","temporal","relating to time"],["voc","call / voice","vociferous","loud, calling out"],["nov","new","novice","a beginner"],["greg","flock / group","gregarious","sociable, likes groups"]]};
function sayAs(t,v){try{if(window.speechSynthesis&&window.SpeechSynthesisUtterance){var u=new SpeechSynthesisUtterance(t.replace(/[¡!¿?.,]/g,""));u.rate=.8;u.lang=v;speechSynthesis.cancel();speechSynthesis.speak(u)}}catch(e){}}
function lgHead(lang,band){var L=LG[lang];return '<div class="chips">'+LGORDER.map(function(k){return '<a class="chip'+(k===lang?" on":"")+'" style="text-decoration:none" href="#/lang/'+k+'/'+band+'">'+LG[k].f+' '+LG[k].n+'</a>'}).join("")+'</div><div class="chips">'+LBORDER.map(function(b){return '<a class="chip sm2'+(b===band?" on":"")+'" style="text-decoration:none;font-size:.8rem;padding:6px 11px" href="#/lang/'+lang+'/'+b+'">'+LB[b].n+'</a>'}).join("")+'</div>'}
function langHome(arg){
 var L=LG[arg]?arg:LS.get("lglang","es");
 var h='<h2>🌍 Languages</h2><p style="margin:0 0 10px;color:#6b6b62">Spanish, Latin & Italian · Pre-K through 12th grade</p><div class="chips">'+LGORDER.map(function(k,i){return '<button class="chip'+(k===L?" on":"")+'" data-lg="'+k+'">'+(i+1)+'. '+LG[k].f+' '+LG[k].n+'</button>'}).join("")+'</div><div class="tiles">'+LBORDER.map(function(b){return tile("#/lang/"+L+"/"+b,LG[L].f,LB[b].n,LG[L].n+" · "+LVL[LB[b].lv],"Flashcards · Match · Builder · Quiz",LB[b].cls)}).join("")+'</div>'+foot();
 V.innerHTML=h;$$("[data-lg]").forEach(function(b){b.onclick=function(){LS.set("lglang",b.dataset.lg);langHome(b.dataset.lg)}})}
function langLang(lang,band){
 if(!LG[lang]){langHome();return} if(!LB[band])band="prek"; LS.set("lglang",lang);
 var lv=LB[band].lv,L=LG[lang],bk=LS.get("best:lq:"+lang+":"+lv,0);
 V.innerHTML='<h2>'+L.f+' '+L.n+' · '+LB[band].n+'</h2><p style="margin:0 0 10px;color:#6b6b62">'+LVL[lv]+'</p>'+lgHead(lang,band)+'<div class="tiles">'+
  tile("#/lang/"+lang+"/"+band+"/cards","🃏","Flashcards","Tap to flip · hear it · mark known",LV[lv][lang].length+" cards",LB[band].cls)+
  tile("#/lang/"+lang+"/"+band+"/match","🧩","Match Game","Pair "+L.n+" words with English","6 pairs",LB[band].cls)+
  tile("#/lang/"+lang+"/"+band+"/build","🧱","Phrase Builder","Tap words in order to build it",LB_BUILD[lv][lang].length+" phrases",LB[band].cls)+
  tile("#/lang/"+lang+"/"+band+"/roots","🌱","Latin Roots","Root → meaning → English word",ROOTS[lv].length+" roots",LB[band].cls)+
  tile("#/lang/"+lang+"/"+band+"/quiz","❓","Quick Quiz",L.n+" → English"+(lv==="a"?"":" + roots"),bk?"Best "+bk+"%":"8 questions",LB[band].cls)+
  '</div><div class="row" style="margin-top:12px"><a class="btn alt sm" style="text-decoration:none" href="#/lang/'+lang+'">← All grades</a></div>'+foot();}
function langCards(lang,band){
 var lv=LB[band].lv,cards=LV[lv][lang],i=0,flip=false,known=LS.get("known:"+lang+":"+lv,{});
 function draw(){var c=cards[i],k=Object.keys(known).filter(function(x){return known[x]}).length;
  V.innerHTML='<h2>🃏 '+LG[lang].f+' '+LG[lang].n+' Flashcards</h2><div class="stat"><span>'+LB[band].n+'</span><span>⭐ '+k+' / '+cards.length+' known</span></div><div class="bar" style="margin-bottom:10px"><i style="width:'+Math.round(k/cards.length*100)+'%"></i></div>'+
   '<button class="fc'+(flip?" fl":"")+'" id="fc"><span class="fce">'+(flip?"":c[2])+'</span><span class="fcw">'+(flip?esc(c[1]):esc(c[0]))+'</span><small>'+(flip?"English":LG[lang].n)+" · tap to flip"+'</small></button>'+
   '<div class="row" style="margin-top:10px;justify-content:center"><button class="btn alt" id="hear">🔊 Hear</button><button class="btn alt" id="prev">←</button><span style="font-weight:700">'+(i+1)+'/'+cards.length+'</span><button class="btn alt" id="next">→</button></div>'+
   '<div class="row" style="margin-top:10px"><button class="btn" id="know" style="flex:1">'+(known[i]?"✅ Known":"I know this")+'</button><a class="btn alt" style="text-decoration:none" href="#/lang/'+lang+'/'+band+'">Done</a></div>'+foot();
  $("#fc").onclick=function(){flip=!flip;draw()};
  $("#hear").onclick=function(){sayAs(c[0],LG[lang].v)};
  $("#prev").onclick=function(){i=(i-1+cards.length)%cards.length;flip=false;draw()};
  $("#next").onclick=function(){i=(i+1)%cards.length;flip=false;draw()};
  $("#know").onclick=function(){known[i]=!known[i];LS.set("known:"+lang+":"+lv,known);if(known[i]){toast("⭐ Known!");i=(i+1)%cards.length;flip=false}draw()};
 }draw()}
function langMatch(lang,band){
 var lv=LB[band].lv,round=0;
 function start(){var set=shuffle(LV[lv][lang]).slice(0,6),sel=null,done=0,miss=0,t0=Date.now();
  var Lc=shuffle(set.map(function(c,i){return {i:i,t:c[0],s:"t"}})),Rc=shuffle(set.map(function(c,i){return {i:i,t:c[1],s:"e"}})),tiles=[];for(var k=0;k<Lc.length;k++){tiles.push(Lc[k]);tiles.push(Rc[k])}
  function draw(fin){V.innerHTML='<h2>🧩 Match · '+LG[lang].f+' '+LG[lang].n+'</h2><div class="stat"><span>'+done+' / 6 pairs</span><span>Misses: '+miss+'</span></div>'+
   (fin?'':'<p class="mhint">Tap a '+LG[lang].n+' word, then its English meaning.</p>')+'<div class="mhead"><span>'+LG[lang].f+' '+LG[lang].n+'</span><span>🇺🇸 English</span></div><div class="match">'+tiles.map(function(x,j){return '<button class="mt '+(x.s==="t"?"tg":"en")+(x.d?" d":"")+(sel===j?" sel":"")+'" data-j="'+j+'">'+esc(x.t)+'</button>'}).join("")+'</div>'+
   (fin?'<div class="expl" style="background:#e7f7ee"><b>🏆 All matched!</b> '+miss+' miss'+(miss===1?"":"es")+'.</div><div class="row" style="margin-top:10px"><button class="btn" id="again">New round</button><a class="btn alt" style="text-decoration:none" href="#/lang/'+lang+'/'+band+'">Back</a></div>':'')+foot();
   $$(".mt").forEach(function(b){b.onclick=function(){var j=+b.dataset.j;if(tiles[j].d)return;
    if(sel===null){sel=j;draw();return}
    if(sel===j){sel=null;draw();return}
    var a=tiles[sel],c=tiles[j];
    if(a.i===c.i&&a.s!==c.s){a.d=c.d=1;done++;sel=null;if(c.s==="t")sayAs(c.t,LG[lang].v);draw(done===6)}
    else{miss++;var s1=sel;sel=null;var x=$$(".mt")[s1],y=$$(".mt")[j];if(x)x.classList.add("bad");if(y)y.classList.add("bad");later(function(){draw()},450)}}});
   var ag=$("#again");if(ag)ag.onclick=start}
  draw()}
 start()}
function langBuild(lang,band){
 var lv=LB[band].lv,items=LB_BUILD[lv][lang],i=0,score=0;
 function drawItem(){var it=items[i],pool=shuffle(it.w.map(function(w,k){return {w:w,k:k}})),built=[],checked=false;
  function draw(){V.innerHTML='<h2>🧱 Phrase Builder · '+LG[lang].f+' '+LG[lang].n+'</h2><div class="card"><div class="stat"><span>'+(i+1)+' / '+items.length+'</span><span>✅ '+score+'</span></div><div class="expl" style="margin-top:0">English: <b>'+esc(it.e)+'</b></div>'+
   '<div class="slot">'+(built.length?built.map(function(b,j){return '<button class="tok in" data-out="'+j+'">'+esc(pool[b].w)+'</button>'}).join(""):'<span style="color:#9a9a90">Tap words below…</span>')+'</div>'+
   '<div class="pool">'+pool.map(function(p,j){return '<button class="tok'+(built.indexOf(j)>=0?" used":"")+'" data-in="'+j+'" '+(built.indexOf(j)>=0?"disabled":"")+'>'+esc(p.w)+'</button>'}).join("")+'</div>'+
   '<div id="fb"></div><div class="row" style="margin-top:10px"><button class="btn alt sm" id="undo">↺ Undo</button><button class="btn alt sm" id="hear">🔊 Hear it</button><button class="btn" id="chk" style="flex:1" '+(built.length===it.w.length?"":"disabled")+'>Check</button></div></div>'+foot();
   $$("[data-in]").forEach(function(b){b.onclick=function(){built.push(+b.dataset.in);draw()}});
   $$("[data-out]").forEach(function(b){b.onclick=function(){built.splice(+b.dataset.out,1);draw()}});
   $("#undo").onclick=function(){built.pop();draw()};
   $("#hear").onclick=function(){sayAs(it.p,LG[lang].v)};
   $("#chk").onclick=function(){var ok=built.every(function(b,j){return pool[b].k===j});var good=ok&&!checked;
    if(ok){if(good)score++;sayAs(it.p,LG[lang].v);$("#fb").innerHTML='<div class="expl" style="background:#e7f7ee">✅ <b>'+esc(it.p)+'</b></div><button class="btn" id="nx" style="width:100%;margin-top:8px">'+(i+1<items.length?"Next phrase →":"Finish")+'</button>';$("#nx").onclick=function(){i++;if(i<items.length)drawItem();else{var pct=Math.round(score/items.length*100);V.innerHTML='<h2>🧱 Phrase Builder</h2><div class="card" style="text-align:center"><div class="big">'+(pct>=80?"🏆":"👍")+'</div><h1>'+score+' / '+items.length+' first try</h1><div class="row" style="justify-content:center"><button class="btn" id="again">Again</button><a class="btn alt" style="text-decoration:none;display:inline-flex;align-items:center" href="#/lang/'+lang+'/'+band+'">Back</a></div></div>'+foot();$("#again").onclick=function(){i=0;score=0;drawItem()}}};$(".stat").innerHTML='<span>'+(i+1)+' / '+items.length+'</span><span>✅ '+score+'</span>'}
    else{checked=true;$("#fb").innerHTML='<div class="expl" style="background:#fdeceb">❌ Not quite — tap a word in your line to move it back, or ↺ Undo.</div>'}};
  }draw()}
 drawItem()}
function langRoots(lang,band){
 var lv=LB[band].lv,R=ROOTS[lv],i=0,score=0,mode=0;
 function draw(){if(mode===0){V.innerHTML='<h2>🌱 Latin Roots</h2><p style="margin:0 0 10px;color:#6b6b62">Latin, Spanish and Italian all grew from the same roots. Learn the root, unlock the English word.</p><div class="grid4 rgrid">'+R.map(function(r){return '<div class="rc"><b>'+r[0]+'</b><span>= '+r[1]+'</span><small>'+r[2]+' → '+r[3]+'</small></div>'}).join("")+'</div><button class="btn" id="go" style="width:100%;margin-top:12px">Quiz me on roots →</button><div class="row" style="margin-top:10px"><a class="btn alt sm" style="text-decoration:none" href="#/lang/'+(lang||"la")+'/'+band+'">← Back</a></div>'+foot();$("#go").onclick=function(){mode=1;draw()};return}
  if(i>=R.length){var pct=Math.round(score/R.length*100),best=LS.get("best:roots:"+lv,0);if(pct>best)LS.set("best:roots:"+lv,pct);V.innerHTML='<h2>🌱 Latin Roots</h2><div class="card" style="text-align:center"><div class="big">'+(pct>=80?"🏆":"📚")+'</div><h1>'+pct+'%</h1><p>'+score+' / '+R.length+'</p><div class="row" style="justify-content:center"><button class="btn" id="again">Review & retry</button></div></div>'+foot();$("#again").onclick=function(){i=0;score=0;mode=0;draw()};return}
  var r=R[i],askMean=i%2===0,opts;
  if(askMean)opts=shuffle([r[1]].concat(shuffle(R.filter(function(x){return x!==r})).slice(0,3).map(function(x){return x[1]})));
  else opts=shuffle([r[3]].concat(shuffle(R.filter(function(x){return x!==r})).slice(0,3).map(function(x){return x[3]})));
  var ans=askMean?r[1]:r[3];
  V.innerHTML='<h2>🌱 Latin Roots Quiz</h2><div class="card"><div class="stat"><span>'+(i+1)+' / '+R.length+'</span><span>✅ '+score+'</span></div>'+(askMean?'<h3>What does the Latin root <span style="color:#6b4fa0">'+r[0]+'</span> mean?</h3>':'<div class="big" style="font-size:2rem">'+r[2]+'</div><h3>What does <b>'+r[2]+'</b> mean? (root: '+r[0]+')</h3>')+'<div class="opts">'+opts.map(function(o){return '<button class="opt" data-o="'+esc(o)+'">'+esc(o)+'</button>'}).join("")+'</div><div id="ex"></div></div>'+foot();
  var answered=false;$$("[data-o]").forEach(function(b){b.onclick=function(){if(answered)return;answered=true;var ok=b.dataset.o===ans;if(ok){score++;b.classList.add("ok")}else{b.classList.add("bad");$$("[data-o]").forEach(function(x){if(x.dataset.o===ans)x.classList.add("ok")})}
   $("#ex").innerHTML='<div class="expl">'+(ok?"✅ ":"❌ ")+r[0]+' = '+r[1]+' · '+r[2]+' = '+r[3]+'</div><button class="btn" id="nx" style="width:100%;margin-top:8px">'+(i+1<R.length?"Next →":"See score")+'</button>';$("#nx").onclick=function(){i++;draw()}}});
 }draw()}
function langQuiz(lang,band){
 var lv=LB[band].lv,V_=LV[lv][lang],qs=shuffle(V_).slice(0,lv==="a"?8:6).map(function(c){
  var toEn=Math.random()<.6,opts;
  if(toEn)opts=shuffle([c[1]].concat(shuffle(V_.filter(function(x){return x!==c})).slice(0,3).map(function(x){return x[1]})));
  else opts=shuffle([c[0]].concat(shuffle(V_.filter(function(x){return x!==c})).slice(0,3).map(function(x){return x[0]})));
  return {q:(toEn?LG[lang].n+": <b>"+esc(c[0])+"</b> means…":"How do you say <b>"+esc(c[1])+"</b> in "+LG[lang].n+"?"),a:opts.map(esc),c:opts.indexOf(toEn?c[1]:c[0]),x:c[0]+" = "+c[1],tag:LG[lang].n+" vocabulary"}});
 if(lv!=="a"){shuffle(ROOTS[lv]).slice(0,2).forEach(function(r){var opts=shuffle([r[1]].concat(shuffle(ROOTS[lv].filter(function(x){return x!==r})).slice(0,3).map(function(x){return x[1]})));qs.push({q:"The Latin root <b>"+r[0]+"</b> means…",a:opts,c:opts.indexOf(r[1]),x:r[0]+" = "+r[1]+" → "+r[2]+" ("+r[3]+")",tag:"Latin roots"})})}
 quiz({key:"lq:"+lang+":"+lv,title:"❓ "+LG[lang].f+" "+LG[lang].n+" Quiz · "+LB[band].n,qs:qs,back:"#/lang/"+lang+"/"+band})}
function langRoute(a,b,c){if(!a){langHome();return}
 if(!LG[a]){langHome();return}
 if(!b){langHome(a);return}
 if(!LB[b])b="prek";
 if(!c){langLang(a,b);return}
 if(c==="cards")langCards(a,b);else if(c==="match")langMatch(a,b);else if(c==="build")langBuild(a,b);else if(c==="roots")langRoots(a,b);else if(c==="quiz")langQuiz(a,b);else langLang(a,b)}


/* ---------- PARENT GATE + PARENT TUTORING ---------- */
var P_KEY="stem:parent_until",P_MS=15*60*1000,gateNext=null,gateAns=0;
function isParent(){try{return Date.now()<parseInt(sessionStorage.getItem(P_KEY)||"0",10)}catch(e){return false}}
function setParent(){try{sessionStorage.setItem(P_KEY,String(Date.now()+P_MS))}catch(e){}}
function lockScroll(on){document.body.classList.toggle("sheet-open",on)}
function on(id,ev,fn){var e=document.getElementById(id);if(e)e.addEventListener(ev,fn)}
var gEl=document.getElementById("pgate"),gQ=document.getElementById("pg-q"),gIn=document.getElementById("pg-in"),gErr=document.getElementById("pg-err"),tEl=document.getElementById("ptutor");
function newQ(){var a=rnd(12,19),b=rnd(4,9),c=rnd(11,39);gateAns=a*b+c;gQ.textContent=a+" × "+b+" + "+c+" = ?";gIn.value=""}
function openGate(next){if(isParent()){if(next)next();return}gateNext=next||null;newQ();gErr.hidden=true;gEl.hidden=false;lockScroll(true);setTimeout(function(){try{gIn.focus()}catch(e){}},40)}
function closeGate(){gEl.hidden=true;lockScroll(false);gateNext=null}
function openTutor(){if(!tEl)return;tEl.hidden=false;lockScroll(true);var c=document.getElementById("pt-close");if(c)c.focus()}
function closeTutor(){if(tEl)tEl.hidden=true;lockScroll(false)}
document.getElementById("pg-form").addEventListener("submit",function(e){e.preventDefault();
 if(parseInt(gIn.value,10)===gateAns){setParent();var n=gateNext;closeGate();if(n)n()}else{gErr.hidden=false;newQ()}});
document.getElementById("pg-cancel").addEventListener("click",function(){closeGate()});
on("pt-close","click",closeTutor);
on("pt-bg","click",closeTutor);
on("pt-lock","click",function(){try{sessionStorage.removeItem(P_KEY)}catch(e){}closeTutor();toast("Locked · back to the kids' side")});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){if(!gEl.hidden)closeGate();else if(tEl&&!tEl.hidden)closeTutor()}});
document.addEventListener("click",function(e){var al=e.target.closest&&e.target.closest("[data-adultlab]");if(al){e.preventDefault();openGate(function(){location.href="adult/"});return}var b=e.target.closest&&e.target.closest("[data-ptutor]");if(b){e.preventDefault();openGate(openTutor)}});

/* ---------- ROUTER ---------- */
var R={home:[ADULT?adult:home],grammar:[grammar,1],prek:[prek],alpha:[alpha,"prek"],letters:[letters,"prek"],life:[life,"prek"],g13:[g13],fables:[fables,"g13"],math:[math,"g13"],g36:[g36],
 circuit:[circuit,"g36"],essay:[essay,"g36"],checkbook:[checkbook,"g36"],
 history:[function(){quiz({key:"hist",title:"🏛️ Ancient World Quiz",qs:HIST,back:"#/g36"})},"g36"],
 plants:[function(){quiz({key:"plants",title:"🌿 Chlorophyll Check",qs:PLANTS,back:"#/g36"})},"g36"],
 g68:[g68list],proj:[proj,"g68"],
 sat:[function(){quiz({key:"sat",title:"🎓 SAT Practice · 15 min",qs:SAT,timer:900,noShuffle:true,back:"#/home"})}],
 adult:[adult],
 cdl:[function(){quiz({key:"cdl",title:"🚛 CDL General Knowledge",qs:CDL,pass:80,back:"#/adult"})},"adult"],
 epa:[function(){quiz({key:"epa",title:"❄️ EPA 608 Core",qs:EPA,pass:72,back:"#/adult"})},"adult"],
 cjbat:[function(){quiz({key:"cjbat",title:"🚓 FL Police CJBAT Practice",qs:CJBAT,back:"#/adult"})},"adult"],
 posse:[posse],
 lang:[function(a,b,c){langRoute(a,b,c)},1]};
var parentOf=null;
function route(){clearTimers();clearLaters();try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}
 var parts=(location.hash||"#/home").replace(/^#\/?/,"").split("/"),name=parts[0]||"home",arg=parts[1],b=parts[2],c=parts[3];
 var ADULT_ROUTES={adult:1,cdl:1,epa:1,cjbat:1,posse:1};
 if(!ADULT&&ADULT_ROUTES[name]){location.replace("adult/#/"+(name==="adult"?"home":parts.join("/")));return}
 if(ADULT&&name!=="home"&&!ADULT_ROUTES[name]){location.replace("../#/"+parts.join("/"));return}
 var r=R[name]||R.home;if(!R[name])name="home";
 if(name==="posse"&&!isParent()){history.replaceState(null,"",location.pathname+location.search+"#/home");openGate(function(){location.hash="#/posse"});parts=["home"];name="home";r=R.home;arg=undefined}
 parentOf=name==="home"?null:(arg!==undefined&&(name==="fables")?"fables":(typeof r[1]==="string"?r[1]:"home"));
 if(name==="lang"){if(!arg)parentOf="home";else if(!b)parentOf="lang";else if(!c)parentOf="lang/"+arg;else parentOf="lang/"+arg+"/"+b}
 if(name==="grammar")parentOf=arg?({prek:"prek",g13:"g13",g36:"g36",g68:"g68",hs:"home"}[arg]||"home"):"home";
 backBtn.classList.toggle("on",!!parentOf);
 if(name==="lang"){r[0](arg,b,c)}else{r[0](arg)}window.scrollTo(0,0)}
backBtn.onclick=function(){location.hash="#/"+(parentOf||"home")};
window.addEventListener("hashchange",route);
route();
})();
