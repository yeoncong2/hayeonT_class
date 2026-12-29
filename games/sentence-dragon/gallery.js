// 전시용 외형에는 이름, 학번, 학습 기록을 넣지 않는다.
const features=['뿔','날개','꼬리','귀','눈매','체형'];
const shapes=[['작은 뿔','긴 뿔','사슴뿔'],['기본 날개','넓은 날개','하늘 날개'],['별 꼬리','긴 꼬리','꽃 꼬리'],['작은 귀','토끼 귀','늘어진 귀'],['동글동글','날렵한 눈','웃는 눈'],['기본 체형','통통한 체형','길쭉한 체형']];
const rareItems=['기본','무지개 날개','황금 뿔과 보랏빛 눈','별빛 오라','오로라 비늘'];
const milestones=[0,1,2,4,6];
const petals=['눈꽃','벚꽃','해바라기','단풍'];
const season=()=>Math.floor(((new Date(Date.now()+32400000).getUTCMonth()+1)%12)/3);
const myLook=()=>({stage:level(),type:state.type,wear:state.wear,background:state.bg,parts:state.parts||[0,0,0,0,0,0],rare:state.rare||0,season:season()});
const encodeLook=l=>[l.stage,l.type,l.wear,l.background,...l.parts,l.rare,l.season].join('');
function decodeLook(value){
 if(!/^[0-5][0-8][0-4][0-3][0-2]{6}[0-4][0-3]$/.test(value))return null;
 const v=[...value].map(Number);
 return {stage:v[0],type:v[1],wear:v[2],background:v[3],parts:v.slice(4,10),rare:v[10],season:v[11]};
}
const safeAlias=a=>escapeHTML(a||'드래곤');
function atelier(){
 const look=myLook();
 const group=(title,labels,selected,action,open)=>'<h3>'+title+'</h3><div class="grouping">'+labels.map((l,i)=>icon(action,l+(open(i)?'':' · '+milestones[i]+'일'),'item '+(i===selected?'chosen':''),i,open(i)?'':'disabled')).join('')+'</div>';
 popup('나만의 생김새','<p class="muted">원하는 모습을 골라 보세요. 꼬리는 유년기부터 보여요.</p>'+
 features.map((t,j)=>group(t,shapes[j],look.parts[j],'shape'+j,()=>true)).join('')+
 group('특별한 모습',rareItems,look.rare,'rare',i=>state.sessions>=milestones[i])+
 '<p class="muted">미션을 마친 날이 쌓이면 하나씩 열려요. 연속 출석은 필요 없어요.</p>'+wide('close','둥지에서 확인하기'));
}
function changeLook(part,n){
 const y=dlg.scrollTop;
 if(part===6){if(state.sessions<milestones[n])return;state.rare=n}
 else {state.parts=[...myLook().parts];state.parts[part]=n}
 save();render();atelier();dlg.scrollTop=y;
}
// 친구 카드용 소형 초상화. 실물은 둥지 방문 시 같은 외형 코드로 3D 렌더링.
function portrait(l){
 const [skin,deep,membrane]=l.rare===4?['#eeaaff','#4361cb','#62e9ff']:colors[l.type];
 const horn=l.rare===2?'#ffbe30':'#ffedb9',band=['#ff6e7f','#fc8f38','#ffd442','#4ccc91','#53b6ee','#986fe1'];
 const wingShapes=['M35 76Q13 44 3 47L10 62 6 74 20 72 24 82Z','M37 76Q22 58 1 58L5 74 14 73 18 82Z','M34 76Q7 24 4 34L10 51 4 70 18 66 20 84Z'];
 return `<svg class="portrait ground${l.background}" aria-hidden="true" viewBox="0 0 140 104">
 <circle cx="109" cy="20" r="11" fill="#fff0a9"/><path d="M0 64Q40 36 75 70Q110 40 140 56V104H0Z" fill="#fff" opacity=".39"/>
 <ellipse cx="70" cy="100" rx="86" ry="24" fill="#86bb83"/>
 <ellipse cx="70" cy="95" rx="38" ry="5" fill="#135f44" opacity=".3"/>
 ${[0,1].map(i=>`<g transform="${i?'translate(140) scale(-1 1)':''}">
 <path d="${wingShapes[l.parts[1]]}" fill="${l.rare===1?'#ff80a7':membrane}" stroke="${deep}" stroke-width="3"/>
 <path d="M45 36Q${l.parts[0]===1?19:36} 0 41 12L59 28Z" fill="${horn}" stroke="${deep}" stroke-width="2"/>
 ${l.parts[0]===2?'<path d="M43 20 32 17 29 9" stroke="#e19538" stroke-width="5" fill="none"/>':''}
 <ellipse cx="37" cy="38" rx="9" ry="21" fill="${deep}" transform="rotate(${[-54,-18,-110][l.parts[3]]} 37 38)"/>
 </g>`).join('')}
 <ellipse cx="70" cy="73" rx="${[28,35,23][l.parts[5]]}" ry="25" fill="${skin}"/><ellipse cx="70" cy="79" rx="17" ry="17" fill="#ffecb2"/>
 <ellipse cx="70" cy="48" rx="37" ry="30" fill="${skin}"/>
 <ellipse cx="70" cy="61" rx="20" ry="11" fill="#ffedbc"/>
 ${[53,87].map(x=>`<g transform="translate(${x} 47)">${l.parts[4]===2?'<path d="M-5 1Q0-9 5 1" fill="none" stroke="#2c1934" stroke-width="3"/>':`<ellipse rx="5" ry="${l.parts[4]===1?4:7}" fill="#352039"/><circle cx="-1" cy="-3" r="2" fill="white"/>`}
 <ellipse cx="${x<70?-7:7}" cy="9" rx="5" ry="2.5" fill="#ff968c"/></g>`).join('')}
 <path d="M65 62Q70 67 75 62" stroke="#392439" stroke-width="2" fill="none"/>
 ${l.wear===3?'<g fill="none" stroke="#3d2847" stroke-width="2"><circle cx="53" cy="47" r="11"/><circle cx="87" cy="47" r="11"/><path d="M64 47H76"/></g>':''}
 <text x="70" y="29" text-anchor="middle" font-size="21">${l.wear===1?'🧢':l.wear===2?'🎀':l.wear===4?'🌸':l.stage===5?'👑':''}</text>
 ${l.rare===3?'<text x="9" y="29" fill="#fff3a4" font-size="22">✦</text>':''}
 </svg>`;
}
let galleryData=null,galleryBusy=false;
function renderCards(data){
 const own=data.cards.find(c=>c.mine);
 const tile=c=>{
  const l=decodeLook(c.look);if(!l)return '';
  return '<article class="exhibit">'+icon('meet',portrait(l)+'<b>'+safeAlias(c.alias)+(c.mine?' · 나':'')+'</b><small>'+names[l.type]+' · '+stages[l.stage]+'</small>','portraitBtn',c.id)+
   '<div class="react">'+(c.mine?'<small>♥ '+c.likes+'　·　내 전시</small>':icon('heart',(c.liked?'❤️':'♡')+' '+c.likes,'',c.id,'aria-label="좋아요 '+c.likes+'개" aria-pressed="'+c.liked+'"')+icon('gift','🍎 선물','',c.id,data.sent?'disabled':''))+'</div></article>';
 };
 return '<div class="line"><span class="tag">전시 중 '+data.cards.length+'마리</span>'+icon('gallery','새로고침','soft')+'</div>'+
  (data.demo?'<p class="muted">연습 전시관이에요. 아래 드래곤 세 마리는 예시예요. 학번 로그인과 선생님 승인 후 우리 반에 전시할 수 있어요.</p>':'')+
  '<div class="row">'+(data.demo?icon('login','학번 로그인','primary'):icon('share',own?'모습 갱신':'내 드래곤 전시하기','primary')+(own?icon('withdraw','전시 내리기','soft'):''))+icon('photo','📷 기념사진','soft')+'</div>'+
  '<p class="muted">카드를 눌러 둥지를 방문해 보세요. '+(data.demo?'연습 반응은 친구에게 전송되지 않아요.':data.sent?'오늘 간식을 보냈어요.':'하루 한 친구에게 무료 간식을 보낼 수 있어요.')+'</p>'+
  (data.cards.length?'<div class="exhibits">'+data.cards.map(tile).join('')+'</div>':'<div class="note">아직 전시된 드래곤이 없어요. 우리 반 첫 전시를 열어 보세요!</div>')+
  '<div class="row">'+icon('friends','모습 코드로 방문','soft')+icon('close','닫기','soft')+'</div>';
}
const demoCards=['371100202232','431220021211','524310122123'].map((look,i)=>({look,id:'sample'+i,alias:['구름콩','겨울별','달빛용'][i],likes:0,liked:false}));
function showGallery(data,msg=''){
 galleryData=data;
 popup(data.demo?'전시관 미리보기':'우리 반 전시관',(msg?'<p class="note" role="status">'+msg+'</p>':'')+renderCards(data));
 dlg.classList.add('roomy');
}
function card(id){return galleryData?.cards.find(c=>c.id===id)}
async function gallery(action='list',id=null,alias=null){
 if(galleryBusy)return;
 const user=account;
 if(!user){
  const demo={demo:true,cards:demoCards,sent:false};
  if(action==='gift')return showGallery(demo,'연습용 간식이에요. 학교 기록에는 남지 않아요.');
  if(action==='heart'||action==='unheart'){
    const c=demoCards.find(o=>o.id===id);
    if(c){c.liked=action==='heart';c.likes=Number(c.liked)}
  }
  return showGallery(demo)
 }
 const pos=action==='heart'||action==='unheart'||action==='gift'?dlg.scrollTop:0;
 galleryBusy=true;popup('우리 반 전시관','<p>전시관을 확인하고 있어요…</p>');
 const title=$('#title');
 try{
  const data=await school('gallery',{p_no:user.no,p_pin:user.pin,p_action:action,p_target:id,p_alias:alias,p_look:action==='publish'?encodeLook(myLook()):null});
  if(account!==user||!dlg.open||!title.isConnected)return;
  if(data.status==='pending')return popup('승인을 기다리고 있어요','<p>선생님이 게임 기록에서 내 학번을 승인하면 우리 반 전시관에 들어갈 수 있어요. 승인 후에도 내가 전시하기를 눌러야만 모습이 공개돼요.</p>'+wide('gallery','승인 확인')+'<div class="row">'+icon('friends','모습 코드','soft')+icon('photo','기념사진','soft')+'</div>');
  if(data.status!=='ok')return popup('전시관 안내','<p>'+(data.status==='login'?'다시 로그인하거나 선생님께 계정 확인을 부탁하세요.':data.status==='gone'?'전시가 종료된 드래곤이에요.':'전시할 모습을 다시 확인해 주세요.')+'</p>'+wide('close','확인'));
  const gifts=Math.max(0,data.gifts-(state.giftsSeen||0));
  if(gifts){state.giftsSeen=data.gifts;state.food+=gifts;save();render()}
  const msg={publish:'내 드래곤을 전시했어요!',withdraw:'전시를 내렸어요.',gift:'오늘의 간식 선물을 보냈어요.'}[action]||'';
  showGallery(data,msg+(gifts?' 친구가 준 간식 '+gifts+'개를 받았어요!':''));
  if(pos&&!msg)dlg.scrollTop=pos;
 }catch{
  if(dlg.open&&title.isConnected)popup('연결을 확인해 주세요','<p>전시관을 불러오지 못했어요. 내 둥지와 미션은 계속 이용할 수 있어요.</p>'+wide('gallery','다시 시도'));
 }finally{galleryBusy=false}
}
function shareLook(){
 if(!account)return login();
 if(!state.born)return popup('첫 만남','<p>먼저 알을 깨워 드래곤을 만나 주세요.</p>'+wide('hatch','깨우기'));
 const options=arr=>arr.map(x=>'<option>'+x+'</option>').join('');
 const fixed=galleryData?.alias;
 popup('전시할 모습 확인','<div class="mini-preview">'+portrait(myLook())+'</div>'+
  (fixed?'<h3>전시 이름 · '+safeAlias(fixed)+'</h3>':'<p>전시 이름을 골라 주세요. 처음 정한 이름은 선생님이 바꿀 수 있어요.</p><div class="row"><select aria-label="이름 앞부분" id="prefix">'+options(['봄빛','여름','가을','겨울','달빛','별빛','구름','노을','새벽','바다'])+'</select><select aria-label="이름 뒷부분" id="suffix">'+options(['콩','별','송이','날개','용','푸딩','구슬','단추','토리','밤비'])+'</select></div>')+
  '<p class="muted">승인받은 같은 반 친구들에게 지금 모습과 전시 이름만 보여요. 학번, 실명, 점수는 공유되지 않아요. 성장하거나 꾸민 뒤에는 직접 모습을 갱신해 주세요.</p>'+wide('publish','이 모습으로 전시하기'));
}
function meet(id){
 const c=card(id);if(!c)return gallery();
 visitor={...decodeLook(c.look),alias:c.alias,exhibit:id};
 dlg.close();render();speak('쓰다듬어 줘!','pet');
}
function photo(){
 dlg.close();const look=visitor||myLook();
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1080;
 const ctx=canvas.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,1040);
 grad.addColorStop(0,['#a3e7ff','#fec6cb','#8dcbe8','#534581'][look.background]);
 grad.addColorStop(1,'#fff9dc');ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1080);
 ctx.fillStyle='#fffde4';ctx.beginPath();ctx.arc(894,142,64,0,Math.PI*2);ctx.fill();
 const frame=island?island.capture():null;
 function download(img){
  const ratio=Math.min(1200/img.width,865/img.height);
  ctx.drawImage(img,(1080-img.width*ratio)/2,37,img.width*ratio,img.height*ratio);
  ctx.fillStyle='#fffef5';ctx.fillRect(0,888,1080,192);ctx.fillStyle='#19483d';ctx.textAlign='center';
  ctx.font='bold 48px sans-serif';ctx.fillText(visitor?.alias||(!visitor?state.name:'친구')+'의 둥지',540,973);
  ctx.font='30px sans-serif';ctx.fillText('문장 드래곤  ·  '+names[look.type]+'  ·  '+stages[look.stage],540,1031);
  const link=document.createElement('a');link.download='dragon.png';link.href=canvas.toDataURL();link.click();
 }
 if(frame)download(frame);else{const img=new Image();img.onload=()=>download(img);img.src='fallback-'+look.stage+'.webp'}
}
Object.assign(actions,{
 gallery:()=>{visitor=null;render();gallery()},share:shareLook,meet,photo,atelier,
 publish:()=>gallery('publish',null,$('#prefix')?$('#prefix').value+$('#suffix').value:null),
 withdraw:()=>gallery('withdraw'),heart:id=>gallery(card(id)?.liked?'unheart':'heart',id),gift:id=>gallery('gift',id),
 rare:n=>changeLook(6,+n)
});
features.forEach((_,i)=>actions['shape'+i]=n=>changeLook(i,+n));
