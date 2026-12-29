import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, FileText, ChevronRight, PackageOpen, Clapperboard, Gamepad2, Cloud } from 'lucide-react';
import { TONE, UNIT_TONES, AREA_TONE } from '../lib/colors';
import Modal from './Modal';

const KINDS = [
  { key: 'textbook', label: '교과서 자료', icon: BookOpen, on: 'bg-sky' },
  { key: 'worksheet', label: '활동지', icon: FileText, on: 'bg-butter' },
  { key: 'video', label: '영상', icon: Clapperboard, on: 'bg-pink' },
  { key: 'game', label: '복습 게임', icon: Gamepad2, on: 'bg-lilac' },
];
const available = (l) => KINDS.filter(({key}) => l[key]?.trim());
const hasLinks = (u) => u.lessons.some(l => available(l).length);

export function Resources({ lesson }) {
  const links = available(lesson);
  if (!links.length) return <span className="text-sm text-ink/70">자료 준비 중</span>;
  return links.map(({key,label,on,icon: Icon}) => {
    const original = lesson[key].trim();
    const book = key === 'textbook' && original.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)\/view/);
    const href = book ? '/reader.html?id=' + book[1] : original;
    return <a key={key} href={href} target="_blank" rel="noopener noreferrer"
      download={/\.hwpx?$/i.test(href) ? href.split('/').pop() : undefined}
      className={'btn px-3 py-2 text-sm ' + on}><Icon size={16} /> {label}</a>;
  });
}

// 학년·학기별 게임 칸 (content.json 의 grades[].games["1"|"2"])
export function GameShelf({ games, grade, semester, onOpen }) {
  if (!games?.length) return null;
  return (
    <div className="mt-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="chip -rotate-2 bg-lilac px-3 py-1 text-sm shadow-pop-sm">
          <Gamepad2 size={14} /> <span className="font-jua">복습 게임</span>
        </span>
        <h3 className="text-xl sm:text-2xl">
          {grade}학년 {semester}학기 놀면서 복습해요
        </h3>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {games.map((gm, i) => (
          <motion.article
            key={gm.url}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07, type: 'spring', stiffness: 260, damping: 22 }}
            className="card flex flex-col overflow-hidden sm:flex-row"
          >
            <div className="stripes grid place-items-center border-b-2 border-ink bg-lilac px-6 py-5 sm:border-b-0 sm:border-r-2">
              <motion.span className="text-6xl" animate={{ rotate: [0, -10, 10, 0] }} transition={{ repeat: Infinity, duration: 2.4, repeatDelay: 1.2 }}>
                {gm.emoji || '🎮'}
              </motion.span>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-4">
              <h4 className="text-2xl leading-snug">{gm.title}</h4>
              <p className="text-[15px] leading-relaxed text-ink/80">{gm.desc}</p>
              <div className="flex flex-wrap gap-1.5">
                {(gm.chips || []).map((c) => (
                  <span key={c} className="chip bg-white">{c}</span>
                ))}
                {gm.time && <span className="chip bg-butter">⏱ {gm.time}</span>}
              </div>
              {gm.unit && (
                <button onClick={() => onOpen(gm.unit.no)} className="self-start font-jua text-sm text-ink/80 underline decoration-2 underline-offset-2">
                  관련 단원: {gm.unit.no}단원{gm.unit.lesson ? ` · ${gm.unit.lesson}` : ''}
                </button>
              )}
              <p className="flex items-center gap-1.5 text-xs text-ink/70">
                <Cloud size={14} /> 학번·이름·비밀번호 4자리로 들어오면 다른 기기에서도 이어서 할 수 있어요.
              </p>
              <a href={gm.url} target="_blank" rel="noreferrer" className="btn mt-1 self-start bg-lilac px-4 py-2">
                <Gamepad2 size={18} strokeWidth={2.5} /> 게임 시작하기
              </a>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}

function LessonLink({ id }) {
  const [message,setMessage] = useState('');
  const url = new URL(location.pathname,location.origin);
  url.searchParams.set('lesson',id);
  url.hash = 'today';
  async function copy() {
    try {
      await navigator.clipboard.writeText(url.href);
      setMessage('수업 링크를 복사했어요.');
    } catch {
      setMessage('아래 주소를 복사해 주세요.');
    }
  }
  return <div className="mt-3 text-sm">
    <button className="font-bold underline underline-offset-4" onClick={copy}>수업 링크 복사</button>
    <p role="status">{message}</p>
    {message && <input aria-label="수업 링크" className="w-full rounded-lg bg-cream p-2" readOnly value={url.href} onFocus={e=>e.target.select()}/>}
  </div>;
}

function UnitModal({ unit, tone, grade, semester, onClose, notify }) {
  return (
    <Modal
      open={!!unit}
      onClose={onClose}
      title={unit ? `${unit.no}. ${unit.title}` : ''}
      icon={unit?.emoji}
      headerColor={TONE[tone].bg}
      maxWidth="max-w-xl"
    >
      {unit && (
        <>
          <p className="mb-4 text-sm text-ink/80">
            {grade}학년 {semester}학기 · 소단원별로 등록된 자료를 열어 보세요.
          </p>
          <ol className="space-y-3">
            {unit.lessons.map((l, i) => {
              const at = TONE[AREA_TONE[l.area] || 'sky'];
              return (
                <motion.li
                  key={l.title}
                  className="card p-4 shadow-pop-sm"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.07 }}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-ink bg-white font-jua text-sm">({i + 1})</span>
                    <h4 className="text-lg">{l.title}</h4>
                    <span className={`chip ${at.bg}`}>{l.area}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Resources lesson={l} />
                  </div>
                  <LessonLink id={[grade,semester,unit.no,i+1].join('-')}/>
                </motion.li>
              );
            })}
          </ol>
        </>
      )}
    </Modal>
  );
}

function StatusBoxes({ lesson }) {
  const age = Date.now() - Date.parse(lesson.updatedAt);
  return <span className="ml-auto flex flex-wrap justify-end gap-1">
    {age >= 0 && age < 7 * 86400000 && available(lesson).length > 0 &&
      <span className="rounded-lg bg-pink px-2 py-1 text-xs font-bold">NEW</span>}
    {available(lesson).filter(x => x.key !== 'textbook').map(({key,label,on}) =>
      <span key={key} className={'whitespace-nowrap rounded-lg px-2 py-1 text-xs font-bold ' + on}>{label}</span>)}
  </span>;
}

function UnitCard({ u, i, empty, onClick }) {
  const ut = TONE[UNIT_TONES[i % 4]];
  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.06, type: 'spring', stiffness: 260, damping: 22 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className={`group card flex flex-col overflow-hidden rounded-2xl text-left ${empty ? 'border-dashed' : ''}`}
    >
      <div className={`stripes flex items-center gap-3 border-b-2 border-ink px-4 py-3 ${ut.bg} ${empty ? 'border-dashed' : ''}`}>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-ink bg-white font-jua text-xl leading-none shadow-pop-sm">
          {u.no}
        </span>
        <h3 className="min-w-0 flex-1 text-xl leading-snug sm:text-[22px]">{empty ? `${u.no}단원` : u.title}</h3>
        {u.badge && <span className="chip shrink-0 bg-lilac">{u.badge}</span>}
        <span className="shrink-0 text-3xl" aria-hidden>{u.emoji}</span>
      </div>
      <div className="flex flex-1 flex-col px-4 pb-3 pt-3">
        {empty ? (
          <div className="flex flex-1 flex-col items-start gap-2 text-[15px] text-ink/80">
            <span className="chip bg-butter">
              <PackageOpen size={12} /> 교과서 준비 중
            </span>
            <span>새 교과서가 나오면 단원과 자료가 여기에 채워져요.</span>
          </div>
        ) : (
          <ol className="flex-1 space-y-1.5 text-base leading-snug">
            {u.lessons.map((l, j) => (
              <li key={l.title} className="flex items-center gap-2">
                <span className="w-6 shrink-0 font-jua text-ink/60">({j + 1})</span>
                <span className="min-w-0">{l.title}</span>
                <StatusBoxes lesson={l} />
              </li>
            ))}
          </ol>
        )}
        {!empty && (
          <span className="mt-3 inline-flex items-center gap-1 self-end rounded-full border-2 border-ink bg-white px-3 py-1 font-jua text-sm shadow-pop-sm transition-transform group-hover:translate-x-1">
            {hasLinks(u) ? '수업 자료 열기' : '단원 살펴보기'} <ChevronRight size={16} strokeWidth={3} />
          </span>
        )}
      </div>
    </motion.button>
  );
}

export default function UnitExplorer({ grades, grade, semester, onSemester, openNo, onOpen, notify }) {
  const g = grades.find((x) => x.grade === grade) || grades[0];
  const [only, setOnly] = useState(false);
  const units = g.semesters[semester] || [];
  const openIdx = units.findIndex((u) => u.no === openNo && u.lessons.length > 0);
  return (
    <section id="units" aria-label="단원별 수업 자료">
        <div className="unitbar">
          <div className="terms">
            {['1','2'].map(s => <button key={s} aria-pressed={s===semester} onClick={()=>onSemester(s)}>{s}학기</button>)}
          </div>
          <label className="flex cursor-pointer items-center gap-2 font-bold">
              <input type="checkbox" className="h-5 w-5 accent-ink" checked={only} onChange={e => setOnly(e.target.checked)} />
              자료 있는 단원만 ({units.filter(hasLinks).length})
            </label>
        </div>
            {only && !units.some(hasLinks) && (
              <div className="card p-5" role="status">
                <p>이번 학기에 등록된 자료가 없어요.</p>
                <button className="btn mt-3 bg-butter px-4 py-2" onClick={() => setOnly(false)}>전체 단원 보기</button>
                {g.semesters[semester === '1' ? '2' : '1']?.some(hasLinks) &&
                  <button className="btn ml-2 mt-3 bg-mint px-4 py-2" onClick={() => onSemester(semester === '1' ? '2' : '1')}>
                    {semester === '1' ? '2' : '1'}학기 자료 보기
                  </button>}
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={`${grade}-${semester}`}
                className="unitgrid grid gap-5 md:grid-cols-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
              >
                {units.map((u, i) => {
                  if (only && !hasLinks(u)) return null;
                  const empty = !g.ready || u.lessons.length === 0;
                  return (
                    <UnitCard
                      key={u.no}
                      u={u}
                      i={i}
                      empty={empty}
                      onClick={() => (empty ? notify(`📦 ${g.grade}학년 ${semester}학기 교과서가 나오면 채워질 거예요!`) : onOpen(u.no))}
                    />
                  );
                })}
              </motion.div>
            </AnimatePresence>


      <UnitModal
        unit={g.ready && openIdx >= 0 ? units[openIdx] : null}
        tone={UNIT_TONES[Math.max(openIdx, 0) % 4]}
        grade={g.grade}
        semester={semester}
        onClose={() => onOpen(null)}
        notify={notify}
      />
    </section>
  );
}
