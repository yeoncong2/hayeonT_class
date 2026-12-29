import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist/legacy/build/pdf.mjs';
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import data from './data/content.json';
GlobalWorkerOptions.workerSrc=worker;
const $=id=>document.getElementById(id);
const id=new URLSearchParams(location.search).get('id');
const book=data.grades.flatMap(g=>Object.values(g.semesters).flat()).flatMap(u=>u.lessons)
  .find(l=>l.textbook==='https://drive.google.com/file/d/'+id+'/view');
let doc,send,page=1,zoom=1,serial=0,render;
const input=$('pass'), button=$('unlock').querySelector('button');
function ready(message){
  input.readOnly=false;button.disabled=false;button.textContent='교과서 열기';
  $('msg').textContent=message;
}
function error(message){
  $('bar').hidden=$('sheet').hidden=true;
  $('card').hidden=$('retry').hidden=false;
  $('msg').textContent=message;
}
$('retry').onclick=()=>location.reload();
if(book){
  $('lesson').textContent=$('title').textContent=document.title=book.title;
  ready('');
}else{button.disabled=true;$('msg').textContent='소단원에서 교과서 자료를 다시 선택해 주세요.'}
$('unlock').onsubmit=async e=>{
  e.preventDefault();
  if(!book||button.disabled)return;
  const password=input.value.trim();
  if(!password)return;
  input.readOnly=true;button.disabled=true;button.textContent='열고 있어요…';
  $('msg').textContent='교과서를 불러오는 중이에요.';
  if(send){const reply=send;send=null;reply(password);return}
  let step='파일 요청',task;
  try{
    let bytes;
    for(const url of ['/api/textbook?id='+id,'/books/'+id+'.pdf']){
      try{
        const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout?.(60000)});
        if(!response.ok)continue;
        const data=new Uint8Array(await response.arrayBuffer());
        if(String.fromCharCode(...data.slice(0,5))==='%PDF-'){bytes=data;break}
      }catch{continue}
    }
    if(!bytes)throw Error('PDF unavailable');
    step='문서 읽기';
    $('msg').textContent='비밀번호를 확인하고 있어요.';
    task=getDocument({data:bytes,password,isEvalSupported:false});
    task.onPassword=reply=>{
      send=reply;input.value='';
      ready('비밀번호가 맞지 않아요. 다시 입력해 주세요.');input.focus();
    };
    doc=await task.promise;
    input.value='';$('card').hidden=true;$('bar').hidden=$('sheet').hidden=false;draw();
  }catch(err){
    console.warn('교과서',step,err.name,err.message);
    send=null;task?.destroy().catch(()=>{});
    ready(step+' 단계에서 문제가 생겼어요. 교과서 열기를 다시 눌러 주세요.');
  }
};
async function draw(){
  const n=++serial,box=$('sheet');
  render?.cancel();
  $('prev').disabled=page===1;$('next').disabled=page===doc.numPages;
  $('count').textContent=page+' / '+doc.numPages+'쪽';
  try{
    const p=await doc.getPage(page);
    if(n!==serial)return;
    const base=p.getViewport({scale:1});
    const width=Math.min(box.clientWidth-12,960)*zoom;
    const scale=Math.min(width/base.width*Math.max(1.5,devicePixelRatio),Math.sqrt(6000000/(base.width*base.height)));
    const view=p.getViewport({scale}),canvas=document.createElement('canvas');
    canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height);canvas.style.width=width+'px';
    canvas.setAttribute('aria-label',book.title+' '+page+'쪽');
    render=p.render({canvasContext:canvas.getContext('2d'),viewport:view});
    await render.promise;
    if(n===serial){box.replaceChildren(canvas);box.scrollTo(0,0);p.cleanup()}
  }catch{if(n===serial)error('이 쪽을 표시할 수 없어요. 다시 시도해 주세요.')}
}
$('prev').onclick=()=>{if(page>1){page--;draw()}};
$('next').onclick=()=>{if(page<doc.numPages){page++;draw()}};
$('plus').onclick=()=>{zoom=Math.min(3,zoom+.25);draw()};
$('minus').onclick=()=>{zoom=Math.max(.5,zoom-.25);draw()};
$('fit').onclick=()=>{zoom=1;draw()};
let timer;
window.onresize=()=>{clearTimeout(timer);if(doc)timer=setTimeout(draw,200)};
window.onkeydown=e=>{if(doc&&e.key==='ArrowLeft')$('prev').click();if(doc&&e.key==='ArrowRight')$('next').click()};
