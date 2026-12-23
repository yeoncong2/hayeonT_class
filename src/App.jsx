import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, ClipboardCheck, Sprout, Ticket } from 'lucide-react';
import Today, { sharedLesson } from './components/Today';
import Header, { Lobby, Scout } from './components/Header';
import UnitExplorer from './components/UnitExplorer';
import AssessmentGallery from './components/AssessmentGallery';
import LottoRules from './components/LottoRules';
import Toast from './components/Toast';
import AdminPanel from './components/AdminPanel';
import TodayQuestion from './vue/TodayQuestion.vue';
import VueIsland from './components/VueIsland';
import useContent from './lib/useContent';

const tabs = [
  ['units', '수업 자료', BookOpen], ['assessment', '수행평가', ClipboardCheck],
  ['tree', '생각 나무', Sprout], ['lotto', '이벤트', Ticket],
];
function lastGrade() {
  try {
    const n = Number(localStorage.getItem('explorer.grade'));
    return [1,2,3].includes(n) ? n : null;
  } catch { return null; }
}
function route() {
  const match = location.hash.match(/^#grade-([123])(?:\/(units|assessment|tree|lotto))?$/);
  if (match) return {grade:Number(match[1]), page:match[2] || 'units'};
  const name = location.hash.slice(1);
  if (name === 'admin') return {page:name};
  if (name === 'today' || tabs.some(([key]) => key === name))
    return {grade:lastGrade() || 1, page:name === 'today' ? 'units' : name};
  return {};
}

export default function App() {
  const {content} = useContent();
  const [shared, setShared] = useState(() => location.hash !== '#admin' && sharedLesson(content));
  const [{grade,page}, navigate] = useState(() => shared ? {grade:Number(shared.id[0]),page:'units'} : route());
  useEffect(() => {
    if (shared) history.replaceState(null, '', location.pathname + '#grade-' + shared.id[0]);
    const onHash = () => {
      setShared(null);
      navigate(route());
      window.scrollTo({top:0, behavior:'instant'});
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [shared]);
  useEffect(() => {
    if (grade) try { localStorage.setItem('explorer.grade', String(grade)); } catch {}
  }, [grade]);
  if (page === 'admin') return <AdminPanel/>;
  return <>
    <Header grade={grade}/>
    {grade ? <Classroom key={grade} {...{grade,page,content,shared}}/> :
      <Lobby grades={content.grades} last={lastGrade()}/>}
  </>;
}

function Classroom({grade, page, content, shared}) {
  const [semester,setSemester] = useState(() => {
    const month = Number(new Intl.DateTimeFormat("en", {timeZone:"Asia/Seoul", month:"numeric"}).format(new Date()));
    return shared?.semester || (month >= 8 || month < 3 ? "2" : "1");
  });
  const [openNo,setOpenNo] = useState(null);
  const [toast,setToast] = useState('');
  const timer = useRef(null);
  const notify = useCallback(msg => {
    clearTimeout(timer.current);
    setToast(msg);
    timer.current=setTimeout(() => setToast(''),2400);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (page !== 'units') setOpenNo(null); }, [page]);
  function showUnit(g,ref) {
    if (!ref?.no || g !== grade) return;
    if (ref.semester) setSemester(String(ref.semester));
    setOpenNo(ref.no);
    if (page !== 'units') location.hash = 'grade-' + grade;
  }
  return <main className="classroom" data-grade={grade}>
    <div className="roomtitle"><Scout grade={grade}/><h1>{grade}학년 국어</h1></div>
    <nav aria-label="교실 메뉴" className="roomnav">
      {tabs.map(([id,title,Icon]) => <a key={id} aria-current={id===page ? 'page' : undefined}
        href={'#grade-'+grade+(id==='units' ? '' : '/'+id)}><Icon size={19}/>{title}</a>)}
    </nav>
    {page==='units' && <>
      <Today {...{content,grade,shared}} onUnit={showUnit} onSemester={setSemester}/>
      <UnitExplorer grades={content.grades} {...{grade,semester,openNo,notify}} onSemester={setSemester} onOpen={setOpenNo}/>
    </>}
    {page==='assessment' && <AssessmentGallery grades={content.grades} grade={grade} tasks={content.tasks} years={content.years}
      reading={content.readingPortfolio} onUnit={showUnit}/>}
    {page==='tree' && <section className="mx-auto max-w-2xl rounded-3xl border-2 border-ink bg-white p-5 sm:p-8">
      <p className="mb-4 font-bold">전 학년 공통 질문</p>
      <VueIsland component={TodayQuestion} props={{questions:content.questions}}/>
    </section>}
    {page==='lotto' && <LottoRules lotto={content.lotto}/>}
    <Toast message={toast}/>
  </main>;
}
