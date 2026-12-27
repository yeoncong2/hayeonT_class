import { useCallback, useEffect, useRef, useState } from 'react';
import Today, { sharedLesson } from './components/Today';
import Header from './components/Header';
import GradePicker from './components/GradePicker';
import UnitExplorer from './components/UnitExplorer';
import AssessmentGallery from './components/AssessmentGallery';
import Arcade from './components/Arcade';
import LottoRules from './components/LottoRules';
import Toast from './components/Toast';
import AdminPanel from './components/AdminPanel';
import TodayQuestion from './vue/TodayQuestion.vue';
import VueIsland from './components/VueIsland';
import useContent from './lib/useContent';
import { TONE } from './lib/colors';

const tabs = [['units','수업 자료'],['assessment','수행평가'],['tree','생각 나무'],['games','국어 오락실']];
function lastGrade() {
  try {
    const n = Number(localStorage.getItem('explorer.grade'));
    if ([1,2,3].includes(n)) return n;
  } catch {}
  return 1;
}
function route() {
  const hash = location.hash.slice(1);
  const match = hash.match(/^grade-([123])(?:\/(units|assessment|tree|games|today))?$/);
  const dest = match?.[2] || (match ? 'class' : hash);
  return {grade: match ? Number(match[1]) : lastGrade(),
    page: tabs.some(([id])=>id===dest) ? dest : 'units', dest};
}
function jump(dest) {
  const id = tabs.some(([key])=>key===dest) ? 'class' : dest;
  (document.getElementById(id || 'top') || (id==='today' && document.getElementById('class')))?.scrollIntoView({block:'start'});
}
export default function App() {
  const [admin,setAdmin] = useState(location.hash==='#admin');
  useEffect(()=>{
    const change=()=>setAdmin(location.hash==='#admin');
    window.addEventListener('hashchange',change);
    return ()=>window.removeEventListener('hashchange',change);
  },[]);
  return admin ? <AdminPanel/> : <Site/>;
}

function Site() {
  const {content}=useContent();
  const [shared,setShared]=useState(()=>sharedLesson(content));
  const [view,setView]=useState(()=>shared ? {grade:Number(shared.id[0]), page:'units', dest:'today'} : route());
  const {grade,page,dest}=view;
  const current=content.grades.find(g=>g.grade===grade);
  const [semester,setSemester]=useState(()=>{
    const month=Number(new Intl.DateTimeFormat('en',{timeZone:'Asia/Seoul',month:'numeric'}).format(new Date()));
    return shared?.semester || (month >= 8 || month < 3 ? '2' : '1');
  });
  const [openNo,setOpenNo]=useState(null);
  const [toast,setToast]=useState('');
  const timer=useRef(null);
  const notify=useCallback(msg=>{
    clearTimeout(timer.current);
    setToast(msg);
    timer.current=setTimeout(()=>setToast(''),2400);
  },[]);
  const go = hash => {
    if (location.hash===hash) jump(route().dest);
    else location.hash=hash;
  };
  useEffect(()=>{
    const change=()=>{
      if (new URLSearchParams(location.search).has('lesson')) {
        const url=new URL(location.href);
        url.searchParams.delete('lesson');
        history.replaceState(null,'',url);
      }
      setShared(null);setOpenNo(null);setView(route());
    };
    window.addEventListener('hashchange',change);
    return ()=>{window.removeEventListener('hashchange',change);clearTimeout(timer.current);};
  },[]);
  useEffect(()=>{
    try {localStorage.setItem('explorer.grade',String(grade));} catch {}
    if (!dest) return;
    const frame=requestAnimationFrame(()=>jump(dest));
    return ()=>cancelAnimationFrame(frame);
  },[view]);
  const showUnit=(g,ref)=>{
    if (grade!==g || !ref.no) return;
    if (ref.semester) setSemester(String(ref.semester));
    if (page!=='units') {
      history.pushState(null,'','#grade-'+grade);
      setView(route());
    }
    setOpenNo(ref.no);
  };
  return <>
    <Header {...content.site} onStart={()=>go('#grades')}/>
    <main>
      <GradePicker grades={content.grades} current={grade} onPick={n=>go('#grade-'+n)}/>
      <section id="class" data-grade={grade} className="classroom" key={grade}>
        <div className="class-title">
          <h2 className={'chip text-xl px-4 py-2 '+TONE[current.color].bg}>{current.emoji} {current.label} 국어 교실</h2>
          <a href="#grades" className="font-jua underline underline-offset-4">학년 변경 ↑</a>
        </div>
        <nav aria-label="교실 메뉴" className="roomnav">
          {tabs.map(([id,label])=><a key={id} aria-current={page===id?'page':undefined}
            href={'#grade-'+grade+'/'+id}>{label}</a>)}
        </nav>
        {page==='units' && <>
          {shared && <Today {...{content,grade,shared}} onUnit={showUnit}/>}
          <a href={'#grade-'+grade+'/tree'} className="prompt-link">
            <b>🌳 오늘의 질문</b><span>{daily(content.questions)}</span><b>→</b>
          </a>
        </>}
        {page==='assessment' && <AssessmentGallery grade={grade} grades={content.grades} tasks={content.tasks}
          years={content.years} reading={content.readingPortfolio} onUnit={showUnit}/>}
        {page==='tree' && <Tree questions={content.questions} grade={grade}/>}
        {page==='games' && <Arcade grade={current} onUnit={showUnit}/>}
        <div hidden={page!=='units'}>
          <UnitExplorer grades={content.grades} {...{grade,semester,openNo,notify}} onSemester={setSemester} onOpen={setOpenNo}/>
        </div>
      </section>
      <details id="lotto" className="extra" open={dest==='lotto'}>
        <summary className="card bg-lilac p-4 font-jua text-xl cursor-pointer">🎁 특별 이벤트 · 내 성적 맞춰봐</summary>
        <LottoRules lotto={content.lotto}/>
      </details>
    </main>
    <footer className="bg-lilac/50 border-t-2 border-ink p-7 text-center font-jua">
      <a href="#top">© {content.site.title} · 맨 위로 ↑</a>
    </footer>
    <Toast message={toast}/>
  </>;
}

function daily(questions,date=new Date()) {
  const n=Math.floor((Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())-Date.UTC(date.getFullYear(),0,0))/86400000);
  return questions[n%questions.length];
}

function Tree({questions,grade}) {
  const [present,setPresent]=useState(false);
  const [offset,setOffset]=useState(0);
  const [legacy,setLegacy]=useState(false);
  const [draft,setDraft]=useState(['','']);
  useEffect(()=>{
    const onKey=e=>{if(e.key==='Escape')setPresent(false);};
    window.addEventListener('keydown',onKey);
    return ()=>window.removeEventListener('keydown',onKey);
  },[]);
  return <div className={'tree-box '+(present?'present':'')}>
    <div className="flex flex-wrap gap-2 mb-4">
      <select aria-label="질문 날짜" className="rounded-xl border-2 border-ink p-2" value={offset} onChange={e=>setOffset(+e.target.value)}>
        {Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);
          return <option key={i} value={i}>{i?d.toLocaleDateString('ko-KR'):'오늘의 질문'}</option>;})}
      </select>
      <button className="btn bg-white" onClick={()=>setLegacy(!legacy)}>{legacy?grade+'학년으로 돌아가기':'기존 공통 열매'}</button>
      <button className="btn bg-butter" onClick={()=>setPresent(!present)}>{present?'발표 끝내기':'발표 모드'}</button>
    </div>
    <VueIsland key={offset+'-'+legacy} component={TodayQuestion}
      props={{questions,grade:legacy?0:grade,offset,present}}/>
    {!present && !offset && !legacy && <details className="mt-5 rounded-2xl bg-cream p-4">
      <summary className="cursor-pointer font-jua text-lg">수업 전후 내 생각 비교하기</summary>
      <p className="text-sm my-2">나만 보는 메모예요. 메뉴를 떠나면 사라져요.</p>
      {['수업 전','수업 후'].map((label,i)=><label className="block mt-2" key={label}>{label}
        <textarea className="block w-full rounded-xl border p-2" value={draft[i]} maxLength={300}
          onChange={e=>setDraft(draft.map((v,j)=>i===j?e.target.value:v))}/>
      </label>)}
    </details>}
  </div>;
}
