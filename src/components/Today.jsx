import { useEffect, useState } from 'react';
import { Resources } from './UnitExplorer';

const day = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const key = grade => 'explorer.today.' + grade;

function options(content, grade) {
  const g = content.grades.find(x => x.grade === grade);
  if (!g?.ready) return [];
  return Object.entries(g.semesters).flatMap(([semester, units]) =>
    units.flatMap(unit => unit.lessons.map((lesson, index) => {
      const tasks = content.tasks.filter(task =>
        task.grade === grade && task.url?.trim() && task.year === content.years?.current &&
        task.units?.some(ref => String(ref.semester) === semester && ref.no === unit.no && ref.lesson === lesson.title));
      return {
        id: [grade, semester, unit.no, index + 1].join('-'),
        semester, unit, lesson, tasks,
        ready: Boolean(lesson.textbook || lesson.worksheet || lesson.video || lesson.game || tasks.length),
      };
    })));
}

export function sharedLesson(content) {
  const id = new URLSearchParams(location.search).get('lesson');
  if (!id) return null;
  return options(content, Number(id.split('-')[0])).find(item => item.id === id);
}

function read(grade) {
  try {
    const saved = JSON.parse(localStorage.getItem(key(grade)));
    if (saved?.day === day()) return saved.id;
  } catch { /* 저장이 제한돼도 링크로 바로 열 수 있어요. */ }
  return '';
}

export default function Today({ content, grade, onGrade, onUnit, shared }) {
  const [choice, setChoice] = useState(() => shared?.id || read(grade));
  const [message, setMessage] = useState('');
  const entries = options(content, grade);
  const selected = entries.find(item => item.id === choice);
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('lesson', choice);
  url.hash = 'today';

  useEffect(() => {
    if (!selected) return;
    try { localStorage.setItem(key(grade), JSON.stringify({ day: day(), id: choice })); }
    catch { setMessage('이 기기에서는 저장할 수 없어요. 수업 링크를 복사해 주세요.'); }
  }, [grade, choice]);

  function choose(id) {
    setChoice(id);
    setMessage('');
    if (!id) {
      try { localStorage.removeItem(key(grade)); } catch {}
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url.href);
      setMessage('수업 링크를 복사했어요. 학생들에게 이 링크를 보내 주세요.');
    } catch {
      setMessage('아래 주소를 길게 눌러 복사해 주세요.');
    }
  }

  return (
    <section id="today" aria-label="오늘의 수업" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-6">
      <div className="card overflow-hidden">
        <div className="stripes flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink bg-butter px-5 py-4">
          <h2 className="text-2xl">📌 오늘의 수업</h2>
          <div className="flex gap-2">
            {content.grades.map(g => <button key={g.grade} aria-pressed={grade === g.grade}
              className={'btn px-3 py-2 ' + (grade === g.grade ? 'bg-pink' : 'bg-white')}
              onClick={() => onGrade(g.grade)}>{g.label}</button>)}
          </div>
        </div>
        <div className="space-y-4 bg-white p-5">
          {selected && <div>
            <p className="text-sm">{grade}학년 {selected.semester}학기 · {selected.unit.no}단원 {selected.unit.title}</p>
            <h3 className="my-2 text-2xl">{selected.lesson.title}</h3>
            <div className="flex flex-wrap items-center gap-3">
              <Resources lesson={selected.lesson} />
              {selected.tasks.map(task => <a key={task.id} href={task.url} target="_blank" rel="noopener noreferrer"
                className="btn bg-mint px-3 py-2 text-sm">{task.title} · 결과물</a>)}
              <button className="btn bg-cream px-3 py-2 text-sm" onClick={() => onUnit(grade, selected.unit)}>단원 전체 보기</button>
            </div>
          </div>}
          <div className="flex flex-wrap gap-3">
            <select aria-label="오늘의 소단원" value={selected?.id || ''} onChange={e => choose(e.target.value)}
              className="min-w-0 w-full flex-1 basis-64 rounded-xl border-2 border-ink bg-cream p-3">
              <option value="">{selected ? '선택 해제' : '오늘 배울 소단원을 골라요'}</option>
              {entries.map(item => <option key={item.id} value={item.id}>
                {item.semester}학기 {item.unit.no}단원 · {item.lesson.title}{item.ready ? ' ✓' : ''}
              </option>)}
            </select>
            {selected && <button className="btn bg-pink px-4 py-2" onClick={copy}>수업 링크 복사</button>}
          </div>
          <p className="text-sm text-ink/80">✓ 자료나 결과물 링크가 있어요. 선택은 오늘 이 기기에만 저장돼요. 다른 기기에서는 수업 링크를 열어 주세요.</p>
          <p role="status" className="text-sm">{message}</p>
          {message && selected && <input aria-label="수업 링크" className="w-full rounded-lg bg-cream p-2 text-sm" readOnly value={url.href} onFocus={e => e.target.select()} />}
        </div>
      </div>
    </section>
  );
}
