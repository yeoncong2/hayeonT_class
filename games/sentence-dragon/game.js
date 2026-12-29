'use strict';
const $=s=>document.querySelector(s), pane=$('#pane'), dlg=$('#dialog');
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names=['새싹','화염','바다','숲','얼음','달빛','번개','은하','보석'];
const colors=[
 ['#4bc8aa','#148178','#ffb343'],['#ff7761','#c34d34','#ffca4b'],
 ['#58c5f3','#1772b2','#9af6eb'],['#8ac945','#327b46','#ffe07a'],
 ['#a9efff','#5390cd','#f4fbff'],['#b690f9','#7550bc','#ffe583'],
 ['#ffd044','#ae641e','#724ebb'],['#8072e4','#493e90','#ff8bc0'],['#fb93b5','#b73576','#67efe0']
];
const stages=['부화 직전','아기','유년기','청소년기','성체','전설'];
const limits=[0,0,5,15,30,50],grounds=['초록 언덕','벚꽃 언덕','바다 정원','별빛 언덕'],wardrobe=['장식 없음','베레모','리본','동그란 안경'];
const loot=['🍎 사과','🍇 포도','🍑 복숭아','🫐 블루베리','🍓 딸기','🥝 키위','🍊 귤','🍐 배'];
const treats=['신선한 사과','달콤한 포도','말랑한 복숭아','새콤한 블루베리','향긋한 딸기','달콤한 키위','상큼한 귤','시원한 배'];
const notes=['통통 튀는','호기심 많은','햇살처럼 밝은','꿈이 많은'];
const sets=Object.fromEntries(bank.map(q=>[q.id,q]));
const today=()=>Math.floor((Date.now()+9*3600000)/86400000);
function fresh(){
 return {v:1,name:'모찌',born:false,food:2,xp:0,affinity:24,full:52,energy:75,clean:63,wear:0,bg:0,type:0,seen:[0],friends:[],done:{},wrong:{},due:{},sessions:0,day:null,personality:Math.floor(Math.random()*4)};
}
function restore(data){return data?.v===1?{...fresh(),...data}:fresh()}
let state=restore(getLocal(localKey)),island,visitor=null;
let still=!!getLocal('dragon-quiet');
const level=()=>state.born?limits.reduce((n,x,i)=>state.xp>=x?i:n,1):0;
const icon=(id,label,cls='',v='',attr='')=>'<button type="button" class="'+cls+'" data-a="'+id+'" data-v="'+v+'" '+attr+'>'+label+'</button>';
const wide=(a,label,v='')=>icon(a,label,'primary full',v);
const tag=t=>'<span class="tag">'+t+'</span>';
const dot=i=>'<i class="dot" style="background:'+colors[i][0]+'"></i>';
const progress=(v,color='#42b98d')=>'<div class="meter"><i style="width:'+Math.min(100,v)+'%;--color:'+color+'"></i></div>';
const nameOf=()=>escapeHTML(state.name);
function popup(title,html,lock=false){
 dlg.classList.remove('roomy');
 pane.innerHTML='<div class="line"><h2 tabindex="-1" id="title">'+title+'</h2>'+(lock?'':icon('close','×','close','','aria-label="닫기"'))+'</div>'+html;
 dlg.dataset.lock=lock?'yes':'';
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('#title').focus({preventScroll:true});
}
dlg.oncancel=e=>{if(dlg.dataset.lock)e.preventDefault()};
dlg.onclick=e=>{if(e.target===dlg&&!dlg.dataset.lock)dlg.close()};
function toast(t){
 $('#toast').textContent=t;clearTimeout(toast.id);toast.id=setTimeout(()=>$('#toast').textContent='',3000);
}
function speak(t,act){
 $('#bubble').textContent=t;clearTimeout(speak.id);speak.id=setTimeout(()=>$('#bubble').textContent='',2500);
 island?.react(act);
}
function shuffle(a){
 a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
// 한 학생이 날짜별로 같은 5문제를 이어 풀도록 묶음을 저장한다.
function plan(){
 if(state.day?.date===today())return;
 const ids=[],add=id=>{if(id&&ids.length<5&&!ids.includes(id))ids.push(id)};
 const due=Object.keys(state.due).filter(id=>sets[id]&&state.due[id]<=today()).sort((a,b)=>state.due[a]-state.due[b]);
 const ordered=bank.slice().sort((a,b)=>Number(a.id.split('-')[1])-Number(b.id.split('-')[1])||a.t-b.t);
 due.slice(0,2).forEach(add);
 ordered.filter(q=>!state.done[q.id]).forEach(q=>add(q.id));
 due.forEach(add);shuffle(bank).forEach(q=>add(q.id));
 state.day={date:today(),ids,solved:[],tried:[],bonus:today()%8};
 save();
}
function render(){
 if(!visitor)plan();
 const s=state,d=s.day,lv=level(),n=d.solved.length;
 const time=(new Date().getUTCHours()+9)%24;
 const look=visitor||myLook();
 const night=(time>=19||time<6)&&look.background===0;
 $('#scene').className='diorama bg'+look.background+(night?' night':'');
 island?.update({...look,palette:colors[look.type],still,night});
 if(!island){
   $('#scene').classList.add('flat');
   const canvas=$('canvas');
   canvas.style.background='url(fallback-'+look.stage+'.webp) center / contain no-repeat';
   canvas.setAttribute('aria-label','기본 그림 모드 · 쓰다듬기');
 }
 $('#name').innerHTML=visitor?'<b>'+safeAlias(look.alias||'친구의 '+names[look.type]+' 드래곤')+'</b><small>'+stages[look.stage]+'</small>':'<b>'+nameOf()+' ✎</b><small>'+names[s.type]+' 드래곤 · '+stages[lv]+'</small>';
 $('#name').disabled=!!visitor;
 $('#hatch').hidden=!!lv||!!visitor;
 $('#dress').hidden=!!visitor;
 $('#care').innerHTML=visitor?'<div style="grid-column:1/-1">'+'<div class="row">'+icon('return','내 둥지','soft')+icon('photo','기념사진','soft')+icon('gallery','전시관','primary')+'</div>'+'</div>':
 [['feed',s.gift==null?'🍎':loot[s.gift].split(' ')[0],'먹이 '+s.food],['play','🎾','놀아 주기'],['wash','🫧','목욕'],['sleep','🌙','재우기']].map(([a,e,t])=>icon(a,'<b>'+e+'</b>'+t)).join('');
 $('#today').innerHTML='<div class="line"><h2>오늘의 문장 미션</h2>'+tag(n+' / 5')+'</div><div class="steps">'+d.ids.map((id,i)=>'<i class="'+(i<n?'on':i===n?'now':'')+'">'+(i<n?'✓':i+1)+'</i>').join('')+'</div>'+
 wide(n===5?'review':'mission',n===5?'오늘의 미션 완료 · 복습하기':n?'이어서 풀기　→':'미션 시작하기　→')+
 '<div class="reward">'+(n===5?'오늘의 선물 '+loot[d.bonus]+' 획득!':'한 문제마다 🍎 먹이 1개　✦ 경험치 1')+'</div>';
 const desc=lv===5?'최종 진화 완료':lv?'다음 성장까지 '+(limits[lv+1]-s.xp)+'문제':'알을 눌러 드래곤을 깨워 주세요.';
 $('#stats').innerHTML='<div class="line"><h2>성장 기록</h2>'+tag('✦ '+s.xp+' XP')+'</div>'+progress(lv===5?100:lv?(s.xp-limits[lv])/(limits[lv+1]-limits[lv])*100:0,'#ffb43e')+
 '<div class="line muted"><span>'+desc+'</span><b>'+s.sessions+'일 완료</b></div><hr>'+
 [['🍖 포만감','full','#f5aa42'],['💗 친밀도','affinity','#f17f97'],['💧 청결도','clean','#57b6ce'],['⚡ 체력','energy','#9586e2']].map(([t,key,c])=>'<div class="stat"><span>'+t+'</span>'+progress(s[key],c)+'<b>'+s[key]+'</b></div>').join('');
 badge();
}
function nameForm(hatching=false){
 popup(hatching?'드래곤이 깨어났어요!':'이름 바꾸기','<p>'+notes[state.personality]+' 새끼 용이에요. 별명을 지어 주세요.</p><form id="naming"><label>드래곤 이름<input name="nickname" maxlength="8" value="'+nameOf()+'" required></label><p class="muted">이름은 나중에도 바꿀 수 있어요.</p><button class="primary full">'+(hatching?'내 둥지로':'저장')+'</button></form>');
 $('#naming').onsubmit=e=>{
  e.preventDefault();const value=e.target.nickname.value.trim();
  if(!value){e.target.nickname.focus();return;}
  state.name=value;save();render();dlg.close();speak(hatching?'만나서 반가워!':'이름이 마음에 들어!','play');
 };
}
function hatch(){
 if(state.born)return;
 state.born=true;save();render();nameForm(true);
}
function care(action){
 if(visitor){if(action==='pet')speak('놀러 와 줘서 고마워!','pet');return}
 if(!state.born)return hatch();
 const s=state,inc=(k,n)=>s[k]=Math.max(0,Math.min(100,s[k]+n));
 if(action==='feed'){
  if(!s.food)return speak('먹이는 매일 미션에서 받아!');
  const snack=s.gift;
  if(snack!=null)s.gift=null;
  s.food--;inc('full',24);inc('affinity',4);inc('energy',6);speak(snack!=null?treats[snack]+' 최고!':'냠냠, 정말 맛있다!','feed');
 }else if(action==='play'){
  if(s.energy<12)return speak('잠깐 재워 주면 다시 놀 수 있어.');
  inc('energy',-12);inc('clean',-13);inc('full',-6);inc('affinity',10);speak('한 바퀴, 휘리릭!','play');
 }else if(action==='wash'){inc('clean',38);inc('affinity',2);speak('보글보글, 상쾌해!','wash')}
 else if(action==='sleep'){inc('energy',45);speak('잠깐 눈 좀 붙일게…','sleep')}
 else{inc('affinity',2);speak(['쓰다듬어 주니 좋아!','같이 모험할래?','오늘도 와 줬구나!'][Math.floor(Math.random()*3)],'pet')}
 save();render();
}
function styleMenu(){
 const options=(arr,key,unlock)=>arr.map((v,i)=>{
  const needs=unlock[i],locked=state.xp<needs;
  return icon('wear',v+(locked?' · '+needs+' XP':''),'item '+(state[key]===i?'chosen':''),key+i,locked?'disabled':'')
 }).join('');
 popup('내 드래곤 꾸미기','<div class="row">'+icon('atelier','생김새 · 특별한 모습','primary')+icon('photo','📷 기념사진','soft')+'</div>'+(island?'':'<p class="note">이 기기는 기본 그림 모드예요. 속성과 장식은 저장되며 3D 지원 기기에서 볼 수 있어요.</p>')+'<h3>장식</h3><div class="grid">'+options([...wardrobe,petals[season()]+' 장식'],'wear',[0,1,3,5,1])+'</div><h3>둥지</h3><div class="grid">'+options(grounds,'bg',[0,2,5,10])+'</div><h3>속성 열매</h3><p class="muted">5문제를 마치면 원하는 열매를 골라 속성을 바꿀 수 있어요. 먹이는 줄어들지 않아요.</p><div class="grid">'+names.slice(1).map((v,j)=>icon('type',dot(j+1)+v+' 드래곤','item '+(state.type===j+1?'chosen':''),j+1,state.xp<5?'disabled':'')).join('')+'</div>');
}
function guide(){
 popup('성장 도감','<p>'+nameOf()+' · '+notes[state.personality]+' '+names[state.type]+' 드래곤</p>'+
 stages.map((n,i)=>'<div class="line note"><b>'+(i<=level()?'✓ ':'')+n+'</b><span>'+(i>1?limits[i]+' XP':i?'알 깨우기':'첫 만남')+'</span></div>').join('')+
 '<h3>만난 속성 '+state.seen.length+' / 9</h3><div class="grid">'+names.map((v,i)=>'<div>'+dot(i)+v+(state.seen.includes(i)?' ✓':'')+'</div>').join('')+'</div><p class="muted">유년기부터 꾸미기에서 속성 열매를 선택해 보세요.</p>'+wide('dress','꾸미기 열기'));
}
function friends(error=''){
 const code='D'+encodeLook(myLook());
 popup('친구 드래곤','<p>이름이나 학번 없이 친구의 드래곤 모습을 만날 수 있어요. 친구가 성장하면 새 코드를 받아 주세요.</p><div class="note line"><span>내 모습 코드</span><b>'+code+'</b></div>'+
 '<form id="postcard"><label>친구의 모습 코드<input name="code" maxlength="13" placeholder="D로 시작하는 모습 코드" autocapitalize="characters" required></label><p class="no">'+error+'</p><button class="primary full">친구의 둥지 방문</button></form>'+
 '<h3>최근에 만난 모습</h3><div class="grid">'+state.friends.map(v=>icon('visit',dot(+v[2])+names[+v[2]]+' · '+stages[+v[1]],'item',v)).join('')+'</div>');
 $('#postcard').onsubmit=e=>{
  e.preventDefault();const v=e.target.code.value.toUpperCase().trim();
  if(!validCode(v))return friends('모습 코드를 다시 확인해 주세요.');
  state.friends=[v,...state.friends.filter(c=>c!==v)].slice(0,8);save();visit(v)
 };
}
function validCode(v){return v[0]==='D'&&!!decodeLook(v.slice(1)+(v.length===5?'00000000':''))}
function visit(v){
 if(!validCode(v))return;
 visitor=decodeLook(v.slice(1)+(v.length===5?'00000000':''));dlg.close();render();speak('내 둥지에 온 걸 환영해!','pet');
}
function help(){
 popup('드래곤 사육 안내','<h3>1. 첫 만남</h3><p>알을 깨우고 별명을 붙여 주세요. 드래곤을 누르면 친밀도가 올라가요.</p><h3>2. 하루 5분에서 10분</h3><p>한국 시간 자정마다 미션 5개가 준비돼요. 고쳐 맞혀도 먹이와 경험치를 똑같이 받아요. 맞히기 어려웠던 문제는 이틀 뒤부터 다시 나와요.</p><h3>3. 함께 성장하기</h3><p>미션 5개를 다 풀면 추가 먹이를 받아요. 놀아 주면 체력과 청결도가 줄고, 목욕과 잠으로 회복할 수 있어요. 쉬는 날에도 능력치는 그대로예요.</p><p>복습 노트의 연습 문제에는 보상이 없어요. 도감에서 성장 단계를 확인해 보세요.</p><h3>4. 우리 반 전시관</h3><p>학교 기록으로 로그인한 뒤 선생님 승인을 받으면 내 드래곤을 전시할 수 있어요. 친구의 둥지로 놀러 가고, 전시관을 열어 선물받은 먹이를 받아 보세요.</p>'+wide('guide','성장 도감 보기'));
}
// 미션과 복습은 풀이 화면을 공유하되 미션에서만 보상한다.
function review(){
 const mistakes=Object.keys(state.wrong).filter(id=>sets[id]);
 popup('복습 노트','<p>60문제 중 <b>'+Object.keys(state.done).length+'문제</b>를 해결했어요. 복습은 횟수 제한 없이 연습할 수 있어요.</p>'+
 (mistakes.length?wide('retry','틀렸던 문제 다시 풀기 · '+mistakes.length):'')+
 topics.map((t,i)=>{
  const qs=bank.filter(q=>q.t===i);
  return '<details><summary>'+t+'　'+qs.filter(q=>state.done[q.id]).length+'/10</summary><p>'+tips[i]+'</p><div class="grid">'+qs.map((q,j)=>icon('practice',(j+1)+'번 '+(state.wrong[q.id]?'· 다시 보기':state.done[q.id]?'✓':''),'item',q.id)).join('')+'</div></details>';
 }).join(''));
}
function mission(){
 if(visitor){visitor=null;render()}
 if(!state.born){state.born=true;save();render()}
 plan();
 const d=state.day,id=d.ids[d.solved.length];
 if(!id)return review();
 quiz([id],true);
}
function quiz(ids,daily=false){
 if(!ids.length)return review();
 const q=sets[ids[0]],pos=state.day.solved.length;
 const pair=q.kind==='pair',span=q.kind==='span',picked=[];
 const choices=q.choices?shuffle(q.choices):null;
 const words=q.line.split(' '),correct=choices?[]:q.answer.split(' ').map(Number);
 const word=n=>words[n-1].replace(/[.?!]$/,'');
 const instruction=pair?'주어에 해당하는 어절 하나를 누르세요.':span?'연속된 어절 '+correct.length+'개를 고르세요.':'보기에서 하나를 고르세요.';
 const example=escapeHTML(q.line).replace(/\[([^\]]+)\]/g,'<mark>[$1]</mark>');
 let finished=false;
 popup(daily?'오늘의 미션 '+(pos+1)+' / 5':'복습 연습',tag(topics[q.t])+
 '<div id="task" aria-live="polite" aria-atomic="true">'+
 (pair?'<div class="pairSteps"><b aria-current="step">① 주어</b> → <b>② 서술어</b></div>':'')+
 '<h3 id="prompt">'+escapeHTML(q.prompt)+'</h3><p id="instruction">'+instruction+'</p></div>'+
 (choices?'<div class="sentence">'+example+'</div><div class="choices">'+choices.map((o,i)=>'<button class="pick" data-choice="'+i+'">'+escapeHTML(o)+'</button>').join('')+'</div>':
 '<div class="sentence pieces">'+words.map((w,i)=>'<button class="chip" data-word="'+(i+1)+'" aria-pressed="false">'+escapeHTML(w)+'<small></small></button>').join('')+'</div>')+
 (span?'<p class="hint">'+(['D4-1','D4-3','D4-10'].includes(q.id)?'마지막 어절은 조사가 붙은 채로 고르세요. ':'')+'다시 누르면 선택이 풀려요.</p><button id="check" class="primary full" disabled></button>':'')+
 '<details id="clue"><summary>개념 힌트</summary><p>'+tips[q.t]+'</p></details><div role="status" id="feedback"></div>'+
 (daily?'':icon('review','← 복습 노트로','soft')));
 const answer=Array.from(pane.querySelectorAll('.pick,.chip'));
 const feedback=$('#feedback');
 function mark(txt){
   feedback.innerHTML='<div class="explain no">'+escapeHTML(txt)+'</div>';feedback.scrollIntoView({block:'nearest'});
 }
 function paint(){
  answer.forEach((el,j)=>{
   const rank=picked.indexOf(j+1);
   el.classList.toggle('chosen',rank>=0);el.classList.toggle('second',pair&&rank===1);
   el.setAttribute('aria-pressed',String(rank>=0));
   el.querySelector('small').textContent=rank<0?'':pair?['주어','서술어'][rank]:'✓';
  });
  if(span){
   const remaining=correct.length-picked.length;
   $('#check').disabled=remaining!==0;
   $('#check').textContent=remaining?remaining+'개 더 고르세요 · '+picked.length+' / '+correct.length:'정답 확인 · '+picked.length+' / '+correct.length;
  }
 }
 function check(value){
  if(finished)return;
  if(daily&&state.day.date!==today()){plan();render();return popup('새로운 하루','<p>오늘의 문제가 새로 준비됐어요.</p>'+wide('mission','시작하기'))}
  const d=state.day;
  if(pair&&value===correct[picked.length]){
   picked.push(value);paint();
   if(picked.length===1){
    answer[value-1].disabled=true;
    $('#task').innerHTML='<div class="pairSteps"><b>✓ 주어</b> → <b aria-current="step">② 서술어</b></div><h3 id="prompt" tabindex="-1">'+escapeHTML(q.followUp)+'</h3><p id="instruction">서술어에 해당하는 어절 하나를 누르세요.</p>';
    $('#prompt').focus({preventScroll:true});dlg.scrollTop=0;
    return;
   }
   value=q.answer;
  }
  if(value!==q.answer){
   if(daily){
    if(!d.tried.includes(q.id))d.tried.push(q.id);
    state.wrong[q.id]=true;state.due[q.id]=today()+2;save();
   }
   if(choices){
    const b=answer[choices.indexOf(value)];b.classList.add('wrong');b.disabled=true;
    mark(retryHint(q,value));
   }else if(pair){
    const role=value===correct[1]?'서술어예요. 주어부터 찾아보세요.':wordHints[q.id]?.[value]||'문장에서 이 말이 하는 역할을 다시 살펴보세요.';
    mark('‘'+word(value)+'’ → '+role+' '+(picked.length?q.followUp:q.prompt));
   }else{
    const outside=picked.filter(i=>!correct.includes(i));
    mark('선택한 어절 중 '+outside.map(n=>'‘'+word(n)+'’').join(', ')+' 부분은 안긴문장 밖에 있어요. 이 부분을 눌러 빼고 다시 골라 보세요.');
   }
   return;
  }
  finished=true;const before=level();
  if(daily&&!d.solved.includes(q.id)){
   d.solved.push(q.id);state.done[q.id]=true;
   if(!d.tried.includes(q.id)){delete state.due[q.id];delete state.wrong[q.id]}
   state.xp++;state.food++;
   if(d.solved.length===5){state.sessions++;state.food++;state.gift=d.bonus}
   save();render();
  }else if(!daily&&state.wrong[q.id]){
   delete state.wrong[q.id];save();
  }
  answer.forEach((b,i)=>{b.disabled=true;if(choices&&choices[i]===value)b.classList.add('good')});
  if($('#check'))$('#check').hidden=true;
  $('#clue').hidden=true;
  const evolved=level()>before;
  const last=daily&&d.solved.length===5;
  const label=daily?last?'둥지로 돌아가기':'다음 문제 →':ids.length>1?'다음 복습 →':'복습 노트로';
  const summary=pair?'주어 ‘'+word(correct[0])+'’ · 서술어 ‘'+word(correct[1])+'’':span?'선택한 부분 ‘'+correct.map(word).join(' ')+'’':q.answer;
  feedback.innerHTML='<div class="explain"><b>✓ 정답이에요! '+(daily?'　🍎 +1　✦ +1 XP':'')+'</b><p class="solution">'+escapeHTML(summary)+'</p><p>'+escapeHTML(q.why)+'</p>'+
    (evolved?'<b>✨ '+stages[level()]+' 단계로 진화했어요!</b>':'')+
    (last?'<p>오늘 5문제 완료! '+loot[d.bonus]+' 한 개를 더 받았어요.</p>':'')+'</div><button id="advance" class="primary full">'+label+'</button>';
  $('#advance').onclick=()=>{
   if(!daily)return quiz(ids.slice(1));
   if(!last)return mission();
   dlg.close();speak(evolved?'나 자랐어!':'오늘도 해냈어!','up');
   if(level()===2&&state.type===0)styleMenu();
  };
  feedback.scrollIntoView({block:'nearest'});$('#advance').focus({preventScroll:true});
 }
 if(span)paint();
 answer.forEach((b,i)=>b.onclick=()=>{
  if(finished)return;
  feedback.innerHTML='';
  if(choices)return check(choices[i]);
  const n=i+1;
  if(pair)return check(n);
  const at=picked.indexOf(n);
  if(at>=0)picked.splice(at,1);
  else if(picked.length===correct.length)return mark('바꿀 어절을 한 번 더 눌러 선택을 풀어 주세요.');
  else picked.push(n);
  paint();
 });
 if(span)$('#check').onclick=()=>{
  const selection=[...picked].sort((a,b)=>a-b);
  if(selection.some((n,i)=>n!==selection[0]+i))return mark('안긴문장은 한 덩어리예요. 중간에 빠진 어절이 없도록 이어서 고르세요.');
  check(selection.join(' '));
 };
}
function login(){
 if(account){
   popup('내 학교 기록','<p>'+escapeHTML(account.no)+' · '+statusText()+'</p><p>다른 기기에서도 같은 학번과 비밀번호로 들어오면 이어서 키울 수 있어요. 공용 기기에서는 사용 후 로그아웃해 주세요.</p>'+
   (pendingSave?wide('sync','저장 다시 시도'):'')+icon('logout','로그아웃하고 연습으로','soft full'));
   return;
 }
 popup('학교 기록으로 키우기','<p class="muted">처음 입력한 4자리가 이 게임의 비밀번호가 돼요. 학번·이름과 미션·육성 기록을 학교 서버에 저장해요. 연습 기록은 별도로 유지돼요.</p><form id="loginForm">'+
 '<label>학번<input name="num" inputmode="numeric" maxlength="5" pattern="[1-3][0-9]{4}" placeholder="예) 30105" required></label>'+
 '<label>이름<input name="student" maxlength="10" required autocomplete="off"></label>'+
 '<label>비밀번호<input type="password" name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label>'+
 '<p id="err" role="alert"></p><button class="primary full">학번으로 들어가기</button></form>');
 $('#loginForm').onsubmit=async e=>{
  e.preventDefault();
  const f=e.target,go=f.querySelector('button'),err=$('#err');
  const no=f.num.value,pin=f.pin.value,student=f.student.value.trim();
  if(!student||/[<>=+@]/.test(student))return err.textContent='이름을 확인해 주세요.';
  go.disabled=true;err.textContent='학교 서버에서 기록을 확인하고 있어요…';
  try{
   const data=await school('load',{p_no:no,p_pin:pin,p_name:student});
   if(!dlg.open||!f.isConnected)return;
   if(!['ok','new'].includes(data.status)){
    err.textContent=data.status==='locked'?'잠긴 기록이에요. 선생님께 비밀번호 초기화를 부탁하세요.':'비밀번호를 확인해 주세요. 10회 오류 시 잠겨요.';return
   }
   const unsent=getLocal(gameKey+'-pending-'+no);
   const newer=unsent?.v===1&&(unsent.saved||0)>(data.state?.saved||0);
   galleryData=null;account={no,pin};visitor=null;state=restore(newer?unsent:data.state);
   dlg.close();render();if(newer)save();
   toast('학교 기록으로 들어왔어요.');
  }catch{err.textContent='서버와 연결하지 못했어요. 연습 모드로 계속할 수 있어요.'}
  finally{go.disabled=false}
 };
}
const actions={
 close:()=>dlg.close(),mission,guide,help,login,review,hatch,
 practice:id=>quiz([id]),retry:()=>quiz(Object.keys(state.wrong).filter(id=>sets[id])),
 settings:()=>popup('환경 설정',wide('motion',still?'움직임 다시 켜기':'드래곤 움직임 멈추기')+'<p class="muted">기기의 동작 줄이기 설정이 켜져 있으면 동작이 줄어들어요.</p>'+icon('help','게임 방법','soft full')+(account?'':icon('reset','이 기기의 연습 기록 초기화','soft full'))),
 motion:()=>{still=!still;storeLocal('dragon-quiet',still);document.body.classList.toggle('quiet',still);render();dlg.close()},
 reset:()=>popup('연습 기록을 지울까요?','<p>이 기기의 연습 드래곤과 풀이 기록을 되돌릴 수 없어요. 학교 기록은 그대로 유지돼요.</p>'+wide('erase','연습 기록 지우기')),
 erase:()=>{if(account)return;state=fresh();visitor=null;save();render();dlg.close()},
 name:()=>nameForm(false),dress:styleMenu,
 wear:v=>{const i=Number(v.slice(-1)),key=v.slice(0,-1);state[key]=i;save();render();dlg.close();speak('마음에 쏙 들어!','pet')},
 type:v=>{if(state.xp<5)return;state.type=+v;if(!state.seen.includes(+v))state.seen.push(+v);save();render();dlg.close();speak(names[+v]+'의 힘이 솟아나!','up')},
 friends:()=>friends(),visit,return:()=>{visitor=null;render()},
 sync:()=>{sendPending();dlg.close()},
 logout:()=>{if(saving||pendingSave)return popup('저장 확인','<p>학교에 아직 보내지 못한 기록이 있어요. 연결을 확인하고 다시 시도해 주세요.</p>'+wide('sync','저장 다시 시도')+icon('leave','이 기기에 임시 저장하고 나가기','soft full')) ;actions.leave()},
 leave:()=>{if(saving){dlg.close();return toast('저장 중이에요. 잠시 후 다시 시도해 주세요.')}galleryData=null;account=null;pendingSave=null;offline=false;state=restore(getLocal(localKey));visitor=null;dlg.close();render()}
};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b||b.disabled)return;
 const a=b.dataset.a;if(actions[a])actions[a](b.dataset.v);else care(a);
});
$('canvas').addEventListener('webglcontextlost',()=>{island=null;render()});
$('canvas').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();care('pet')}};
function boot(){
 try{island=makeIsland($('canvas'))}catch(e){console.warn('3D 렌더링을 지원하지 않아 기본 그림을 사용해요.',e)}
 document.body.classList.toggle('quiet',still);render();
}
document.addEventListener('DOMContentLoaded',boot);
setInterval(()=>{if(!dlg.open&&state.day.date!==today()){visitor=null;render()}},60000);
