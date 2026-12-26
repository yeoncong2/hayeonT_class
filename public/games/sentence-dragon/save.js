const SB_URL = 'https://vxibkqjikevjwicqzarj.supabase.co';
const SB_KEY = 'sb_publishable_HMc64M7BLAcAPNvUOFDErw_dmNXeQkC';
const gameKey='sentence-dragon',localKey=gameKey+'-practice-v1';
let account=null,pendingSave=null,saving=false,offline=false,canStore=true;
function getLocal(key){
 try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}
}
function storeLocal(key,data){
 try {if(data===null)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(data));canStore=true}
 catch{canStore=false}
}
async function school(fn,args,keepalive=false){
 const res=await fetch(SB_URL+'/rest/v1/rpc/game_'+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:SB_KEY},body:JSON.stringify({p_game:gameKey,...args}),keepalive,signal:AbortSignal.timeout(11000)});
 if(!res.ok)throw Error('server');
 return res.json();
}
function statusText(){
 return account?(offline?'저장 재시도 필요':pendingSave||saving?'저장 중…':'학교에 저장됨'):canStore?'연습 · 이 기기에 저장':'임시 연습 · 저장 불가';
}
function badge(){
 const el=document.querySelector('#status');
 el.textContent=statusText();el.classList.toggle('warn',account?offline:!canStore);
 document.querySelector('#user span').textContent=account?'내 기록':'학번 로그인';
}
function save(){
 state.saved=Date.now();
 if(account){
  pendingSave=JSON.parse(JSON.stringify(state));
  storeLocal(gameKey+'-pending-'+account.no,pendingSave);
  sendPending();
 }else storeLocal(localKey,state);
 badge();
}
async function sendPending(){
 if(!account||saving||!pendingSave)return;
 saving=true;offline=false;badge();
 try {
  while(pendingSave){
   const sent=pendingSave,done=Object.keys(sent.done).length;
   const result=await school('save',{p_no:account.no,p_pin:account.pin,p_state:sent,p_done:done,p_total:bank.length,p_escaped:done>=bank.length},true);
   if(result!=='ok')throw Error('save');
   if(sent===pendingSave){pendingSave=null;storeLocal(gameKey+'-pending-'+account.no,null)}
  }
 }catch{offline=true}finally{saving=false;badge()}
}
window.addEventListener('online',sendPending);
document.addEventListener('visibilitychange',()=>{if(document.hidden)sendPending()});
