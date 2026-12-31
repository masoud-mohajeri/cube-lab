import {Cube,COLORS,VECTORS,FACE_NAMES,parse,inverse,invert,moveSpec} from './model.js';
import {Renderer} from './renderer.js';
import {library} from './algorithms.js';
import {lessons,practice,flip,guidedStart,timeline} from './lessons.js';
import {centers,colorName,goalMet,slotOf} from './orientation.js';
import {diagram,gallery,holdText} from './lesson-view.js';
const $=id=>document.getElementById(id);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('cubelab:'+key))??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem('cubelab:'+key,JSON.stringify(value))}catch{}};
let learned=new Set(read('learned',[])),favorites=new Set(read('favorites',[])),mode='algorithms',group='OLL',filter='all',selected=library.find(a=>a.id==='oll27'),turnSuffix='',quiz=null,quizAnswered=false;
let cube=new Cube(3),seq=parse(selected.formula),index=0,base=cube.copy(),history=[],redo=[],baseHistory=[],busy=false,playing=false,loop=false,reverseFlag=false,customCounter=0;
const variants=['Beginner','Basics','F2L','OLL','PLL','Roux','ZZ','Petrus'];
const renderer=new Renderer($('cube'),cube,q=>{$('pieceInfo').textContent=q?'Tracking '+q.stickers.map(s=>colorName[s.color]).join(' · ')+' piece. Click again to clear.':'Click any piece to track it as the cube turns.';},t=>manual(t));
const cases=new Map();
function caseFor(a){if(!cases.has(a.id)){const c=new Cube().apply(invert(parse(a.formula)));cases.set(a.id,c);}return cases.get(a.id).copy();}
function newState(c,clearSelection=true){cube=c;renderer.setCube(c);if(clearSelection){renderer.selected=null;$('pieceInfo').textContent='Click any piece to track it as the cube turns.';}}
function baseFromCurrent(){base=cube.copy();baseHistory=[...history];index=0;}
function setSequence(tokens){seq=[...tokens];baseFromCurrent();reverseFlag=false;updatePlayer();}
function makeDiagram(c,sideColors=true){const el=document.createElement('div');el.className='mini-diagram';el.setAttribute('aria-label','Top-face pattern');const top=c.face('U'),n=c.n;for(let i=0;i<9;i++){const t=document.createElement('i');t.style.gridRow=2+Math.floor(i/3);t.style.gridColumn=2+i%3;t.style.background=sideColors?COLORS[top[i]]:top[i]===top[4]?COLORS[top[4]]:'#23323b';el.append(t);}
 // Adjacent strips as seen from above.
 const strips=[['B',true,'top'],['F',false,'bottom'],['L',false,'left'],['R',true,'right']];for(const [f,rev,side] of strips){let cs=c.face(f).slice(0,n);if(rev)cs.reverse();cs.forEach((v,i)=>{const a=document.createElement('i');a.className='side';a.style.background=sideColors?COLORS[v]:v===top[4]?COLORS[top[4]]:'#334650';a.style.gridRow=side==='top'?1:side==='bottom'?5:2+i;a.style.gridColumn=side==='left'?1:side==='right'?5:2+i;el.append(a);})}return el;}
function currentTitle(){return session?.example.title||selected?.title||'Free practice'}
let session=null, route=null, frames=[], offPath=false, trying=false;
function openLesson(entry,keep=false){
 if(busy||playing)return;
 session=entry;
 selected=entry.lesson;
 trying=offPath=loop=false;
 if(!keep){
   newState(entry.start.copy());
   history=[];
 }
 redo=[];
 renderer.view('home');
 frames=timeline(entry);
 setSequence(entry.example.moves);
 $('error').textContent='';
 renderList();
 updateDetails();
 sync();
}
function chooseLesson(lesson,example=lesson.cases[0]){
 if(busy||playing)return;
 route=null;
 const entry=practice(lesson,example,$('realistic').checked);
 if(lesson.prerequisite==='flipped'&&(selected!==lesson||session?.example===flip)){
   const start=entry.start.copy().apply(invert(flip.moves));
   openLesson({lesson,example:flip,start,end:entry.start,pending:entry});
 }else openLesson(entry);
}
function nextLesson(){
 if(busy||playing||!session||!reached())return;
 if(session.example===flip&&!session.pending){
   const entry=practice(selected,selected.cases[0],$('realistic').checked);
   openLesson(entry);return;
 }
 if(session.pending){openLesson(session.pending,true);return;}
 const i=lessons.indexOf(selected);
 if(i===lessons.length-1)return;
 if(i===1){
   const end=cube.copy().apply(flip.moves);
   const middle=(route||guidedStart())[2];
   const pending=end.signature()===middle.start.signature()?middle:null;
   openLesson({lesson:lessons[2],example:flip,start:cube.copy(),end,pending},true);
 }else if(route)openLesson(route[i+1],true);
 else chooseLesson(lessons[i+1]);
}
function reached(){
 return goalMet(cube,session.example===flip?'flipped':selected.goal) &&
   (!(route||session.example===flip)||cube.signature()===session.end.signature());
}
function showLesson(){
 const active=!!session;
 $('coach').hidden=$('guide').hidden=!active;
 $('guide').textContent=route?'Exit guided solve':'Start guided solve';
 $('identify').hidden=!active||!!route;
 $('realistic').parentElement.hidden=!!route;
 $('reverse').hidden=active;
 $('goalStatus').hidden=!active;
 $('detailFormula').parentElement.hidden=active;
 $('loadCase').hidden=active;
 $('complete').hidden=active;
 $('favorite').hidden=active;
 document.querySelector('.callout b').textContent=active?'Common mistake':'When to use it';
 if(!active){renderer.targets=[];renderer.slots=[];renderer.dim=false;return;}
 $('quickCase').hidden=false;
 const transition=session.example===flip;
 $('detailTag').textContent=(route?'GUIDED · ':'')+'STEP '+(lessons.indexOf(selected)+1)+' / 7 · UNDERSTAND';
 $('detailTitle').textContent=transition?'Flip the cube':selected.title;
 $('detailDescription').textContent=transition?'Check the four side rows before you flip. Each should match its center. Your completed layer will become the base, leaving the unsolved layers where you can see them.\n\nHold the left and right centers between your hands. Roll the entire cube forward half a turn. The old back face comes to the front, yellow moves up and white moves down.':selected.desc;
 $('detailWhen').textContent=transition?'Dragging the camera only changes your view. Choose Watch x2 or Turn cube x2 to move all three layers together.':selected.mistake;
 if(!route)gallery($('gallery'),selected.cases.map(a=>practice(selected,a,$('realistic').checked)),session.pending?.example||session.example,a=>chooseLesson(selected,a));
 const comparison=$('caseComparison');
 comparison.hidden=false;
 comparison.replaceChildren();
 for(const [state,label] of [[session.start,'Before'],[session.end,'After']]){
   const box=document.createElement('div');
   box.className='case';
   const caption=document.createElement('small');
   caption.textContent=label;
   box.append(diagram(state),caption);
   if(label==='After')comparison.append('→');
   comparison.append(box);
 }
}
function updateCoach(){
 if(!session)return;
 const frame=frames[index],done=reached(),transition=session.example===flip;
 const whole=/^[xyz]/.test(seq[index]||'');
 $('rotateCube').hidden=!whole;
 $('rotateCube').disabled=busy||playing;
 $('rotateCube').textContent='↻ Turn cube '+(seq[index]||'');
 const sources=frame.ids.map(id=>slotOf(cube.pieces.find(p=>p.id===id)));
 renderer.targets=frame.ids;
 renderer.slots=frame.slots;
 renderer.dim=$('dim').checked;
 $('hold').textContent=holdText(cube,frame.hold);
 $('target').textContent=transition?'White center U → D · Yellow center D → U':
   'Piece '+sources.join(' · ')+' → Goal '+frame.slots.join(' · ');
 $('instruction').textContent=(whole?'↻ Whole cube · ':'')+frame.instruction;
 $('feedback').textContent=done?'✓ '+(transition?'Yellow up, white layer preserved':selected.title+' complete'):
   offPath?'Different move. Undo or restart with Try. Expected '+(seq[index]||'the final position')+'.':
   trying?'Your turn · '+seq[index]+' · '+moveDescription(seq[index]):'';
 $('goalStatus').textContent=done?'✓ Goal reached':(transition?'Flip the cube':selected.subtitle)+' · in progress';
 $('nextLesson').hidden=selected===lessons[6];
 $('nextLesson').textContent=transition?(session.pending?'Start middle layer →':'Load middle example →'):selected===lessons[1]?'Flip the cube →':route?'Next stage →':'Next example →';
 $('nextLesson').disabled=!done||busy||playing;
 for(const id of ['watch','try','guide','realistic'])$(id).disabled=busy||playing;
 $('watch').hidden=$('try').hidden=!seq.length;
 $('watch').textContent=transition?'Watch x2':'Watch';
 if(offPath){
   renderer.preview=null;
   $('play').disabled=$('step').disabled=$('prev').disabled=true;
   const half=seq[index];
   if(!done&&half?.endsWith('2')){
     const last=history.at(-1);
     if(last?.[0]===half[0]&&cube.copy().turn(last).signature()===frames[index+1].signature()){
       renderer.preview=moveSpec(last,cube.n);
       $('feedback').textContent='Repeat '+last+' to complete '+half+'.';
     }
   }
 }
 if(done&&!transition&&seq.length&&!busy&&!playing&&!learned.has(selected.id)){
   learned.add(selected.id);save('learned',[...learned]);renderList();
 }
 renderer.draw();
}
function updateDetails(){
 showLesson();
 if(session)return;
 const isQuiz=mode==='practice'&&!quizAnswered;
 $('detailTag').textContent=isQuiz?'PATTERN RECOGNITION':selected?.group==='Custom'?'CUSTOM ALGORITHM':selected?.group||'FREE PRACTICE';
 $('detailTitle').textContent=isQuiz?'Identify the case':selected?.title||'Free practice';$('detailDescription').textContent=isQuiz?'Look at the upper face and adjacent side stickers. Choose the algorithm that matches the current pattern.':selected?.desc||'Turn the faces freely, scramble the cube, or enter your own sequence below.';
 $('detailWhen').textContent=isQuiz?'Use the orbit controls to inspect all six faces.':selected?.when||'Experiment with the cube without a preset learning case.';
 $('detailFormula').textContent=isQuiz?'Hidden until answered':seq.length?seq.join(' '):'Enter a formula below';$('detailFormula').disabled=isQuiz||!seq.length;
 $('loadCase').hidden=!selected||isQuiz;$('quickCase').hidden=!selected||isQuiz;$('favorite').hidden=!selected||selected.group==='Custom'||isQuiz;$('complete').hidden=!selected||selected.group==='Custom'||isQuiz||mode==='sandbox';$('complete').textContent=learned.has(selected?.id)?'✓ Learned':'✓ Mark learned';$('favorite').textContent=favorites.has(selected?.id)?'★':'☆';$('favorite').title=favorites.has(selected?.id)?'Remove favorite':'Save favorite';
 const comparison=$('caseComparison');comparison.replaceChildren();comparison.hidden=!selected||isQuiz||!seq.length;
 if(!comparison.hidden){const before=new Cube(3).apply(invert(seq)),after=before.copy().apply(seq);for(const [c,label] of [[before,'Before'],[after,'After']]){if(label==='After'){const arrow=document.createElement('span');arrow.className='case-arrow';arrow.textContent='→';comparison.append(arrow)}const d=document.createElement('div');d.className='case';d.append(makeDiagram(c,true));const small=document.createElement('small');small.textContent=label;d.append(small);comparison.append(d);}}
}
function updateColors(){
 const hold=centers(cube);
 document.querySelectorAll('[data-face]').forEach(b=>{
   const face=b.dataset.face;
   b.style.setProperty('--face',COLORS[hold[face]]);
   b.title=FACE_NAMES[face]+' · '+colorName[hold[face]];
   const label=b.querySelector('small');
   if(label)label.textContent=colorName[hold[face]];
 });
 document.querySelectorAll('.colorlegend span').forEach((el,i)=>{
   const face='DUFBRL'[i];
   el.style.setProperty('--c',COLORS[hold[face]]);
   el.title=face+' · '+colorName[hold[face]];
 });
}
function updateNet(){const box=$('netGrid');box.replaceChildren();for(const f of ['U','L','F','R','B','D']){const d=document.createElement('div');d.className='netface';d.title=FACE_NAMES[f]+' ('+f+')';d.style.gridTemplateColumns='repeat('+cube.n+',1fr)';for(const c of cube.face(f)){const i=document.createElement('i');i.style.background=COLORS[c]||'#151f25';d.append(i);}box.append(d);}}
function moveDescription(t){if(!t)return 'Choose a formula or make a manual turn.';let b=t.replace(/[2']/g,''),letter=b[0],name=FACE_NAMES[letter]||({M:'Middle slice',E:'Equatorial slice',S:'Standing slice',x:'Cube around X',y:'Cube around Y',z:'Cube around Z'})[letter];return name+(b.endsWith('w')?' two layers':'')+' · '+(t.endsWith('2')?'180° turn':t.endsWith("'")?'counterclockwise 90°':'clockwise 90°');}
function updatePlayer(){const show=mode!=='practice'||quizAnswered;const visibleSeq=show?seq:[];const not=$('notation');not.replaceChildren();visibleSeq.forEach((t,i)=>{const b=document.createElement('button');b.className='token'+(i<index?' done':i===index?' current':'');b.textContent=t.replace("'",'′');b.title='Go to move '+(i+1)+' · '+t+' · '+moveDescription(t);b.disabled=busy||playing;b.onclick=()=>seek(i);not.append(b);});$('playerTitle').textContent=!show?'Identify the pattern first':currentTitle()+(reverseFlag?' · inverse':'');$('stepCount').textContent=show?index+' / '+seq.length:'—';$('seek').max=Math.max(1,visibleSeq.length);$('seek').value=index;$('seek').disabled=busy||playing||!visibleSeq.length;$('play').textContent=playing?'Ⅱ Pause':index===seq.length&&seq.length?'▶ Replay':'▶ Play';$('play').disabled=!show||!seq.length||busy&&!playing;$('step').disabled=busy||playing||!show||index>=seq.length;$('prev').disabled=busy||playing||!show||index<=0;$('rewind').disabled=busy||playing||!show||!seq.length;$('loop').classList.toggle('on',loop);$('reverse').disabled=busy||playing||!show||!seq.length;const move=seq[index];$('moveExplanation').textContent=!show?'Examine the cube and select an answer.':seq.length?(index===seq.length?'Sequence complete.':('Move '+(index+1)+' of '+seq.length+' · '+move+' · '+moveDescription(move))):'Enter an algorithm or make manual moves.';
 renderer.preview=show&&move?moveSpec(move,cube.n):null;renderer.draw();}
function updateStatus(){const solved=cube.isSolved();$('stateLabel').textContent=solved?'Solved':playing?'Playing':'Unsolved';$('moveCount').textContent=history.length;$('undo').disabled=busy||playing||!history.length||session&&history.length<=baseHistory.length;$('redo').disabled=busy||playing||!redo.length;for(const id of ['reset','scramble','quickCase','loadCase','runCustom','detailFormula'])if($(id))$(id).disabled=busy||playing||((id==='detailFormula'||id==='loadCase'||id==='quickCase')&&(!selected||mode==='practice'&&!quizAnswered));document.querySelectorAll('.facebtn,.mobile-face').forEach(b=>b.disabled=busy||playing||mode==='practice'&&!quizAnswered);document.querySelectorAll('.tab').forEach(b=>b.disabled=busy||playing);updateColors();if(mode==='practice'&&!quizAnswered){$('scramble').disabled=true;$('reset').disabled=true;}updateNet();updateCoach();}
function sync(){updatePlayer();updateStatus();}
function loadCase(){if(session){restart(false);return;}if(busy||playing||!selected||!seq.length)return;newState(new Cube(cube.n).apply(invert(seq)));history=[];redo=[];baseFromCurrent();sync();}
function choose(a,{load=false}={}){if(busy||playing)return;selected=a;setSequence(a?parse(a.formula):[]);$('error').textContent='';if(load&&a)loadCase();updateDetails();renderList();sync();}
function setMode(m){if(busy||playing)return;session=route=null;offPath=false;mode=m;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));filter='all';$('search').value='';if(m==='learn'){chooseLesson(lessons[0]);}else if(m==='algorithms'){choose(library.find(a=>a.group===group)||library.find(a=>a.id==='oll27'),{load:true});}else if(m==='practice'){newQuiz();}else{choose(null);renderList();}updateDetails();sync();}
function toggleFavorite(id){if(favorites.has(id))favorites.delete(id);else favorites.add(id);save('favorites',[...favorites]);renderList();updateDetails();}
function toggleLearned(){if(!selected)return;if(learned.has(selected.id))learned.delete(selected.id);else learned.add(selected.id);save('learned',[...learned]);renderList();updateDetails();}
function renderList(){const l=$('lessonList');l.replaceChildren();l.className='list';$('progress').hidden=mode!=='learn';$('searchBox').hidden=mode!=='algorithms';$('methodTabs').hidden=mode!=='algorithms';$('filterTabs').hidden=mode!=='algorithms';$('navEyebrow').textContent={learn:'LEARNING PATH',algorithms:'EXPLORE',sandbox:'EXPERIMENT',practice:'RECOGNITION'}[mode];$('navTitle').textContent={learn:'Beginner method',algorithms:'Algorithm library',sandbox:'Playground',practice:'Pattern practice'}[mode];$('count').hidden=mode==='sandbox'||mode==='practice';document.querySelectorAll('#filterTabs button').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter));$('progressText').textContent=lessons.filter(a=>learned.has(a.id)).length+'/'+lessons.length;$('progressBar').style.width=100*lessons.filter(a=>learned.has(a.id)).length/lessons.length+'%';if(mode==='learn'){$('count').textContent=lessons.length;lessons.forEach((a,i)=>{const b=document.createElement('button');b.className='lesson'+(selected?.id===a.id?' active':'');const num=document.createElement('span');num.className='number';num.textContent=learned.has(a.id)?'✓':String(i+1).padStart(2,'0');const div=document.createElement('div'),title=document.createElement('b'),sub=document.createElement('small');title.textContent=a.title;sub.textContent=a.subtitle;div.append(title,sub);b.append(num,div);b.disabled=!!route;b.onclick=()=>chooseLesson(a);l.append(b)});return;}
 if(mode==='algorithms'){const mt=$('methodTabs');mt.replaceChildren();for(const g of variants){const b=document.createElement('button');b.textContent=g;b.className=g===group?'active':'';b.onclick=()=>{group=g;filter='all';$('search').value='';choose(library.find(a=>a.group===g),{load:true})};mt.append(b)};const query=$('search').value.trim().toLowerCase();const found=library.filter(a=>(query?([a.title,a.formula,a.group].join(' ').toLowerCase().includes(query)):a.group===group)&&(filter==='all'||(filter==='learned'?learned.has(a.id):favorites.has(a.id))));$('count').textContent=found.length;l.classList.add('algorithm-grid');if(!found.length){const p=document.createElement('p');p.className='empty-list';p.textContent='No matching algorithms.';l.append(p);}for(const a of found){const wrap=document.createElement('div');wrap.className='algorithm-wrap';const b=document.createElement('button');b.className='algorithm-card'+(selected?.id===a.id?' active':'');b.append(makeDiagram(caseFor(a),a.group==='PLL'));const title=document.createElement('b');title.textContent=a.title;const sub=document.createElement('small');sub.textContent=parse(a.formula).length+' moves'+(learned.has(a.id)?' · ✓':'');b.append(title,sub);b.onclick=()=>choose(a);const star=document.createElement('button');star.className='star'+(favorites.has(a.id)?' on':'');star.textContent=favorites.has(a.id)?'★':'☆';star.title='Favorite '+a.title;star.onclick=()=>toggleFavorite(a.id);wrap.append(b,star);l.append(wrap);}return;}
 if(mode==='sandbox'){const d=document.createElement('div');d.className='quizcard';d.innerHTML='<h3>Experiment freely</h3><p>Scramble or reset the cube. Use face buttons or Shift + drag to make moves. Enter an algorithm in the player to animate each turn.</p><h3>Notation</h3><p>R L U D F B — outer faces<br>R′ — inverse<br>R2 — double turn<br>M E S — middle slices<br>Rw — wide turn<br>x y z — whole cube rotations</p>';l.append(d);return;}
 if(mode==='practice'){const d=document.createElement('div');d.className='quizcard';const h=document.createElement('h3');h.textContent='Which algorithm fits?';const p=document.createElement('p');p.textContent='Inspect the cube, then select the matching '+(quiz?.answer.group||'')+' case.';d.append(h,p);for(const a of quiz?.options||[]){const b=document.createElement('button');b.textContent=a.title;if(quiz?.chosen===a.id)b.className=a.id===quiz.answer.id?'answer-good':'answer-bad';b.onclick=()=>answerQuiz(a);d.append(b);}if(quiz?.chosen){const f=document.createElement('p');f.textContent=quizAnswered?'Correct! Play the formula to see the case solved.':'Not quite. Compare the upper and side stickers again.';d.append(f);}const n=document.createElement('button');n.textContent='New case';n.className='primary';n.onclick=()=>newQuiz();d.append(n);l.append(d);}
}
function newQuiz(){if(busy||playing)return;const pool=library.filter(a=>a.group==='OLL'||a.group==='PLL'),answer=pool[Math.floor(Math.random()*pool.length)];const others=pool.filter(a=>a.group===answer.group&&a.id!==answer.id).sort(()=>Math.random()-.5).slice(0,3);quiz={answer,options:[answer,...others].sort(()=>Math.random()-.5),chosen:null};quizAnswered=false;choose(answer,{load:true});updateDetails();renderList();sync();}
function answerQuiz(a){if(!quiz||quizAnswered)return;quiz.chosen=a.id;if(a.id===quiz.answer.id){quizAnswered=true;updateDetails();sync()}renderList();}
function seek(k){if(busy||playing)return;k=Math.max(0,Math.min(seq.length,k));index=k;offPath=false;newState(base.copy().apply(seq.slice(0,k)),false);history=[...baseHistory,...seq.slice(0,k)];redo=[];sync();}
async function animatedTurn(t){busy=true;updateStatus();await renderer.animate(t,()=>Number($('speed').value));busy=false;}
function afterManual(){
 if(!session){baseFromCurrent();sync();return;}
 trying=true;
 const signature=cube.signature();
 const match=frames.findIndex(frame=>frame.signature===signature);
 offPath=match<0;
 if(!offPath)index=match;
 sync();
}
async function manual(t){if(busy||playing||mode==='practice'&&!quizAnswered)return;await animatedTurn(t);history.push(t);redo=[];afterManual();}
async function step(){if(offPath)return;if(busy||playing||index>=seq.length)return;const t=seq[index];await animatedTurn(t);index++;history=[...baseHistory,...seq.slice(0,index)];redo=[];sync();}
async function prev(){if(offPath)return;if(busy||playing||index<=0)return;await animatedTurn(inverse(seq[index-1]));index--;history=[...baseHistory,...seq.slice(0,index)];redo=[];sync();}
async function play(){if(offPath)return;if(playing){playing=false;updatePlayer();return;}if(busy||!seq.length||mode==='practice'&&!quizAnswered)return;if(index===seq.length)seek(0);playing=true;sync();while(playing){if(index>=seq.length){if(!loop)break;index=0;newState(base.copy(),false);history=[...baseHistory];sync();}const t=seq[index];await animatedTurn(t);index++;history=[...baseHistory,...seq.slice(0,index)];redo=[];sync();}playing=false;sync();}
async function undo(){if(busy||playing||!history.length||session&&history.length<=baseHistory.length)return;const t=history.pop();await animatedTurn(inverse(t));redo.push(t);afterManual();}
async function redoMove(){if(busy||playing||!redo.length)return;const t=redo.pop();await animatedTurn(t);history.push(t);afterManual();}
function scramble(){if(session)setMode('sandbox');if(busy||playing||mode==='practice'&&!quizAnswered)return;const faces=['R','L','U','D','F','B'],suffix=['',"'",'2'],moves=[];let last='';for(let i=0;i<24;i++){let face;do{face=faces[Math.floor(Math.random()*faces.length)]}while(face===last);last=face;moves.push(face+suffix[Math.floor(Math.random()*suffix.length)]);}newState(new Cube(cube.n).apply(moves));history=moves;redo=[];baseFromCurrent();sync();}
function reset(){if(session)setMode('sandbox');if(busy||playing||mode==='practice'&&!quizAnswered)return;newState(new Cube(cube.n));history=[];redo=[];baseFromCurrent();sync();}
function custom(){if(busy||playing)return;try{const ts=parse($('custom').value);if(!ts.length)throw Error('Enter a formula first.');ts.forEach(t=>moveSpec(t,cube.n));$('error').textContent='';if(mode==='practice'||session)setMode('sandbox');choose({id:'custom'+(++customCounter),title:'Custom algorithm',group:'Custom',formula:ts.join(' '),desc:'Your own sequence, applied to the current cube state.',when:'Experiment with standard face, slice, wide and whole-cube turns.'});play();}catch(e){$('error').textContent=e.message;}}
for(const f of ['R','L','U','D','F','B']){const b=document.createElement('button');b.className='facebtn';b.style.setProperty('--face',COLORS[f]);b.dataset.face=f;b.innerHTML='<b>'+f+'</b><small>'+FACE_NAMES[f]+'</small>';b.onclick=()=>manual(f+turnSuffix);b.onmouseenter=()=>{if(!busy&&!playing){renderer.preview=moveSpec(f+turnSuffix,cube.n);renderer.draw()}};b.onmouseleave=()=>{if(!busy&&!playing)updatePlayer()};$('faceGrid').append(b);const m=document.createElement('button');m.className='mobile-face';m.dataset.face=f;m.style.setProperty('--face',COLORS[f]);m.textContent=f;m.title=FACE_NAMES[f];m.onclick=()=>manual(f+turnSuffix);$('mobileTurns').append(m);}
document.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>{turnSuffix=b.dataset.turn;document.querySelectorAll('[data-turn]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.facebtn').forEach(x=>x.querySelector('b').textContent=x.dataset.face+turnSuffix.replace("'",'′'));document.querySelectorAll('.mobile-face').forEach(x=>x.textContent=x.dataset.face+turnSuffix.replace("'",'′'));});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>renderer.view(b.dataset.view));
document.querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>{renderer.focus=b.dataset.focus;document.querySelectorAll('[data-focus]').forEach(x=>x.classList.toggle('active',x===b));renderer.draw();});
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;renderList()});
function restart(manual){
 if(busy||playing)return;
 trying=manual;
 seek(0);
 renderer.view('home');
}
$('rotateCube').onclick=()=>manual(seq[index]);
$('watch').onclick=()=>{restart(false);play();};
$('try').onclick=()=>restart(true);
$('dim').onchange=updateCoach;
$('guide').onclick=()=>{
 if(route){chooseLesson(lessons[0]);return;}
 route=guidedStart();
 openLesson(route[0]);
};
$('realistic').onchange=()=>chooseLesson(selected,session.pending?.example||selected.cases.find(a=>a===session.example)||selected.cases[0]);
$('nextLesson').onclick=nextLesson;
$('search').oninput=renderList;$('theme').onclick=()=>{const v=document.body.classList.toggle('dark');save('dark',v);$('theme').textContent=v?'☀':'☾';renderer.draw();};if(read('dark',false)){document.body.classList.add('dark');$('theme').textContent='☀'}
$('fullscreen').onclick=()=>{const active=document.body.classList.toggle('focus-mode');$('fullscreen').textContent=active?'⊡':'⛶';};$('help').onclick=()=>$('helpDialog').showModal();$('closeHelp').onclick=()=>$('helpDialog').close();
$('turnTool').onclick=()=>{renderer.turnTool=!renderer.turnTool;$('turnTool').classList.toggle('on',renderer.turnTool);$('turnTool').setAttribute('aria-label',renderer.turnTool?'Enable orbit dragging':'Enable layer dragging');document.querySelector('.stage-hint').textContent=renderer.turnTool?'Drag a sticker to turn a layer':'Drag to orbit · Scroll to zoom';};$('zoomIn').onclick=()=>renderer.setZoom(1.13);$('zoomOut').onclick=()=>renderer.setZoom(1/1.13);$('track').onchange=e=>{renderer.track=e.target.checked;renderer.draw();};
$('undo').onclick=undo;$('redo').onclick=redoMove;$('scramble').onclick=scramble;$('reset').onclick=reset;$('quickCase').onclick=loadCase;$('loadCase').onclick=loadCase;$('complete').onclick=toggleLearned;$('favorite').onclick=()=>selected&&toggleFavorite(selected.id);
$('detailFormula').onclick=play;$('runCustom').onclick=custom;$('custom').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();custom();}});
$('rewind').onclick=()=>seek(0);$('prev').onclick=prev;$('play').onclick=play;$('step').onclick=step;$('seek').oninput=e=>seek(Number(e.target.value));$('speed').oninput=()=>{$('speedLabel').textContent=$('speed').value+'×';};$('loop').onclick=()=>{loop=!loop;updatePlayer()};$('reverse').onclick=()=>{if(busy||playing)return;const was=reverseFlag;setSequence(invert(seq));reverseFlag=!was;updateDetails();sync();};
$('toggleNet').onclick=()=>{$('netGrid').hidden=!$('netGrid').hidden;$('toggleNet').textContent=$('netGrid').hidden?'+':'−';};
document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)||$('helpDialog').open)return;if(e.code==='Space'){if(document.activeElement?.tagName==='BUTTON')return;e.preventDefault();play();}else if(e.key==='ArrowRight'){e.preventDefault();step();}else if(e.key==='ArrowLeft'){e.preventDefault();prev();}else if(/^[rludfbmesxyz]$/i.test(e.key)&&!e.metaKey&&!e.ctrlKey&&!e.altKey){const l='xyz'.includes(e.key.toLowerCase())?e.key.toLowerCase():e.key.toUpperCase();manual(l+(e.shiftKey?"'":''));}});
loadCase();renderList();updateDetails();sync();
