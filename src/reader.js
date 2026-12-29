import {getDocument,GlobalWorkerOptions,PasswordResponses} from 'pdfjs-dist/legacy/build/pdf.mjs';
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import data from './data/content.json';
GlobalWorkerOptions.workerSrc=worker;
const $=id=>document.getElementById(id);
const id=new URLSearchParams(location.search).get('id');
const book=data.grades.flatMap(g=>Object.values(g.semesters).flat()).flatMap(u=>u.lessons)
  .find(l=>l.textbook==='https://drive.google.com/file/d/'+id+'/view');
let doc,send,pending='',page=1,zoom=1,serial=0,render;
$('exit').onclick=e=>{if(history.length===1){e.preventDefault();window.close();setTimeout(()=>location.replace('/'),200)}};
$('retry').onclick=()=>location.reload();
function error(message){
  $('bar').hidden=$('sheet').hidden=$('unlock').hidden=true;
  $('card').hidden=$('retry').hidden=false;
  $('msg').textContent=message;
}
function submit(){
  if(!send||!pending)return;
  const reply=send;
  send=null;reply(pending);pending='';
}
$('unlock').onsubmit=e=>{
  e.preventDefault();pending=$('pass').value;$('pass').value='';
  $('unlock').hidden=true;$('msg').textContent='교과서를 여는 중이에요…';submit();
};
async function open(){
  if(!book)return error('소단원에서 교과서 자료를 다시 선택해 주세요.');
  $('lesson').textContent=$('title').textContent=document.title=book.title;
  try{
    const response=await fetch('/books/'+id+'.pdf',{credentials:'omit'});
    if(!response.ok)throw Error();
    const bytes=new Uint8Array(await response.arrayBuffer());
    if(String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error();
    const task=getDocument({data:bytes,isEvalSupported:false});
    task.onPassword=(reply,reason)=>{
      send=reply;
      if(reason===PasswordResponses.INCORRECT_PASSWORD){
        $('unlock').hidden=false;$('msg').textContent='비밀번호가 맞지 않아요. 다시 입력해 주세요.';$('pass').focus();
      }else if(!pending)$('msg').textContent='준비됐어요.';
      submit();
    };
    doc=await task.promise;
    $('card').hidden=true;$('bar').hidden=$('sheet').hidden=false;draw();
  }catch{error('교과서를 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.')}
}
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
open();
