import { useEffect, useState } from 'react';
import { Resources } from './UnitExplorer';

const day = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const goals = {
  '길':'인상 깊은 구절을 골라 작품 속 길의 의미를 설명할 수 있다.',
  '사랑하는 별 하나':'시 속 표현에서 말하는 이의 마음을 짐작할 수 있다.',
  '매체로 소통하기':'전하려는 내용과 상대에 맞는 매체를 고를 수 있다.',
  '요약하며 읽기':'문단별 중심 내용을 찾아 글 전체를 요약할 수 있다.',
  '정보를 전달하는 글 쓰기':'독자가 궁금해할 정보를 골라 순서에 맞게 쓸 수 있다.',
  '추론하며 듣기':'말투와 상황을 바탕으로 말하는 이의 의도를 짐작할 수 있다.',
  '품사의 종류와 특성':'단어를 품사별로 나누고 그 기준을 설명할 수 있다.',
  '옥수수 뺑소니':'인물의 말과 행동을 근거로 사건을 설명할 수 있다.',
  '정서를 표현하는 글 쓰기':'경험한 장면과 그때의 감정이 드러나는 글을 쓸 수 있다.',
  '동백꽃':'점순이의 행동을 나와 점순이의 관점에서 비교할 수 있다.',
  '슬기로운 매체 생활':'매체 정보를 공유하기 전에 출처를 확인할 수 있다.',
  '존중하며 말하기':'상대의 입장을 고려해 같은 뜻을 다르게 표현할 수 있다.',
  '어휘의 양상과 쓰임':'상황과 대상에 따라 어휘가 어떻게 달라지는지 설명할 수 있다.',
  '주장하는 글 쓰기':'주장을 뒷받침하는 근거를 골라 설득하는 글을 쓸 수 있다.',
  '세상에서 가장 따뜻했던 저녁':'작품 속 장면을 내 경험과 연결해 감상을 말할 수 있다.',
  '멍키 스패너':'인물의 행동에서 드러나는 가치관을 설명할 수 있다.',
  '설명과 논증 파악하며 읽기':'글쓴이가 내용을 설명하고 주장을 뒷받침한 방법을 찾을 수 있다.',
  '설명하는 글 쓰기':'대상의 특징에 어울리는 설명 방법을 골라 글을 쓸 수 있다.',
  '피동 표현과 인용 표현':'피동 표현과 인용 표현을 상황에 맞게 사용할 수 있다.',
  '자신감 있는 발표':'청중의 반응을 살피며 말의 속도와 크기를 조절할 수 있다.',
  '매체로 만나는 세상':'같은 사건을 다룬 두 매체의 표현 방식을 비교할 수 있다.',
  '따져 보며 바르게 읽기':'글에 제시된 근거가 믿을 만한지 판단할 수 있다.',
  '양반전':'작품이 풍자하는 대상을 찾고 그 이유를 설명할 수 있다.',
  '마음을 잇는 대화':'상대의 감정에 공감하며 대화를 이어 갈 수 있다.',
  '점검하고 조정하며 읽기':'이해가 어려운 부분을 찾아 읽기 방법을 바꿀 수 있다.',
  '짜임새 있는 글 쓰기':'글의 목적에 맞게 개요를 짜고 문단을 연결할 수 있다.',
  '개성적인 발상과 표현':'익숙한 대상을 새로운 시각으로 표현할 수 있다.',
  '영상 매체 자료로 전하는 이야기':'화면과 소리를 활용해 이야기를 영상으로 구성할 수 있다.',
  '푸른 머리카락':'인물의 선택에 대한 생각을 작품 속 근거와 함께 말할 수 있다.',
  '함께 읽고 나누기':'친구와 감상을 나누며 작품을 다르게 해석한 부분을 찾을 수 있다.',
  '문장의 짜임과 표현 효과':'홑문장과 겹문장의 표현 효과를 비교할 수 있다.',
  '설득 전략 분석하며 듣기':'말하는 이의 설득 전략을 찾아 그 효과를 설명할 수 있다.',
  '논리적으로 토론하기':'상대의 주장과 근거를 검토해 논리적으로 반박할 수 있다.',
  '책임 있게 주장하는 글 쓰기':'자료의 출처를 밝히고 반대 의견을 고려해 글을 쓸 수 있다.',
  '한 그림이 다른 그림에게':'작품에서 인상 깊은 표현을 고르고 그 효과를 설명할 수 있다.',
  '매체 자료의 공정성 평가하기':'강조하거나 생략한 정보를 찾아 매체 자료의 공정성을 판단할 수 있다.',
  '설득의 힘을 기르는 토론':'예상 반론을 검토하고 내 주장의 근거를 보완할 수 있다.',
  '토의하기':'다른 의견을 듣고 공동의 문제를 해결할 방안을 제안할 수 있다.',
  '단어의 짜임과 새말':'단어의 짜임을 분석하고 새말이 만들어지는 원리를 설명할 수 있다.',
  '국어의 음운 체계':'자음과 모음을 소리의 특징에 따라 분류할 수 있다.',
  '국어의 문자 체계':'훈민정음의 창제 원리를 예로 들어 설명할 수 있다.',
  '추론하며 읽기':'글에 나타난 단서를 찾아 생략된 내용을 짐작할 수 있다.',
  '논리적으로 읽기':'주장과 근거를 구분하고 근거의 타당성을 판단할 수 있다.',
};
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

export default function Today({ content, grade, onSemester, onUnit, shared }) {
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
    if (id) onSemester(id.split("-")[1]);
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
    <section id="today" aria-label="오늘의 수업" className="today">
        <div className="todayrow">
          <h2>📌 오늘의 수업</h2>
          <select aria-label="오늘의 소단원" value={selected?.id || ''} onChange={e => choose(e.target.value)}>
            <option value="">{selected ? '선택 해제' : '소단원 선택'}</option>
            {entries.map(item => <option key={item.id} value={item.id}>
              {item.semester}학기 {item.unit.no}단원 · {item.lesson.title}{item.ready ? ' ✓' : ''}
            </option>)}
          </select>
          {selected && <button className="btn bg-butter" onClick={copy}>수업 링크 복사</button>}
        </div>
        {selected && <div className="mt-4">
            <p className="text-sm">{grade}학년 {selected.semester}학기 · {selected.unit.no}단원 {selected.unit.title}</p>
            <h3 className="my-2 text-2xl">{selected.lesson.title}</h3>
            <p className="mb-3 text-base"><b>학습 목표</b> · {selected.lesson.goal || goals[selected.lesson.title] || ('‘'+selected.lesson.title+'’에서 배운 내용을 내 말로 설명할 수 있다.')}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Resources lesson={selected.lesson} />
              {selected.tasks.map(task => <a key={task.id} href={task.url} target="_blank" rel="noopener noreferrer"
                className="btn bg-mint px-3 py-2 text-sm">{task.title} · 결과물</a>)}
              <button className="btn bg-cream px-3 py-2 text-sm" onClick={() => onUnit(grade, {...selected.unit, semester:selected.semester})}>단원 전체 보기</button>
            </div>
          </div>}
          <p role="status" className="text-sm">{message}</p>
          {message && selected && <input aria-label="수업 링크" className="w-full rounded-lg bg-cream p-2 text-sm" readOnly value={url.href} onFocus={e => e.target.select()} />}
    </section>
  );
}
