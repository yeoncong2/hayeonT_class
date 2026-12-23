import { useCallback, useEffect, useRef, useState } from 'react';
import Today, { sharedLesson } from './components/Today';
import Header from './components/Header';
import GradePicker from './components/GradePicker';
import UnitExplorer from './components/UnitExplorer';
import AssessmentGallery from './components/AssessmentGallery';
import LottoRules from './components/LottoRules';
import Footer from './components/Footer';
import Toast from './components/Toast';
import AdminPanel from './components/AdminPanel';
import useContent from './lib/useContent';

// 주소창의 #grade-2 같은 해시로 학년을 바로 열 수 있어요.
function gradeFromHash() {
  const fromLink = location.hash.match(/^#grade-([123])$/);
  if (fromLink) return Number(fromLink[1]);
  try {
    const last = Number(localStorage.getItem('explorer.grade'));
    if ([1, 2, 3].includes(last)) return last;
  } catch { /* 저장이 제한된 브라우저 */ }
  return 1;
}

export default function App() {
  const [admin, setAdmin] = useState(window.location.hash === '#admin');
  useEffect(() => {
    const on = () => setAdmin(window.location.hash === '#admin');
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return admin ? <AdminPanel /> : <Site />;
}

function Site() {
  const { content, live } = useContent();
  const [shared, setShared] = useState(() => sharedLesson(content));
  const [grade, setGrade] = useState(() => shared ? Number(shared.id.split('-')[0]) : gradeFromHash());
  const [semester, setSemester] = useState(shared?.semester || '1');
  const [openNo, setOpenNo] = useState(null);
  const [toast, setToast] = useState('');
  const timer = useRef(null);

  const notify = useCallback((msg) => {
    clearTimeout(timer.current);
    setToast(msg);
    timer.current = setTimeout(() => setToast(''), 2400);
  }, []);

  const scrollToUnits = () => document.getElementById('units')?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    try { localStorage.setItem('explorer.grade', String(grade)); } catch { /* private mode */ }
  }, [grade]);

  const changeGrade = (g) => {
    setGrade(g);
    setOpenNo(null);
    if (location.hash.startsWith('#grade-')) history.replaceState(null, '', '#grade-' + g);
  };

  const pickGrade = (g) => {
    changeGrade(g);
    history.replaceState(null, '', `#grade-${g}`);
    requestAnimationFrame(scrollToUnits);
  };

  // 수행평가 카드의 관련 단원을 누르면 그 단원 창을 바로 열어 줘요.
  const showUnit = (g, ref) => {
    setGrade(g);
    history.replaceState(null, '', `#grade-${g}`);
    if (ref?.semester) {
      setSemester(String(ref.semester));
      setOpenNo(ref.no);
    }
    requestAnimationFrame(scrollToUnits);
  };

  useEffect(() => {
    if (shared) {
      history.replaceState(null, '', location.pathname + '#today');
      setShared(null);
      requestAnimationFrame(() => document.getElementById('today')?.scrollIntoView());
    }
    if (/^#grade-\d/.test(window.location.hash)) setTimeout(scrollToUnits, 300);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Header {...content.site} onStart={() => document.getElementById('grades')?.scrollIntoView({ behavior: 'smooth' })} />
      <main>
        <Today key={grade} shared={shared?.id.startsWith(grade + '-') ? shared : null} content={content} grade={grade} onGrade={changeGrade} onUnit={showUnit} />
        <GradePicker grades={content.grades} current={grade} onPick={pickGrade} />
        <UnitExplorer
          grades={content.grades}
          grade={grade}
          semester={semester}
          onGrade={changeGrade}
          onSemester={setSemester}
          openNo={openNo}
          onOpen={setOpenNo}
          notify={notify}
        />
        <AssessmentGallery grade={grade} onGrade={changeGrade} tasks={content.tasks} years={content.years} grades={content.grades} reading={content.readingPortfolio} onUnit={showUnit} />
        <LottoRules lotto={content.lotto} />
      </main>
      <Footer title={content.site.title} questions={content.questions} live={live} />
      <Toast message={toast} />
    </div>
  );
}
