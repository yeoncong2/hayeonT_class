import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, FileText, ChevronRight, PackageOpen, Clapperboard, Gamepad2, Cloud } from 'lucide-react';
import { TONE, UNIT_TONES, AREA_TONE } from '../lib/colors';
import SectionTitle from './SectionTitle';
import Modal from './Modal';
import SideMenu from './SideMenu';

function LinkButton({ href, icon: Icon, label, className, onMissing }) {
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        // 한글(HWP) 파일은 브라우저에서 열 수 없어서 바로 내려받게 해요.
        download={/\.hwpx?$/i.test(href) ? href.split('/').pop() : undefined}
        className={`btn px-3 py-1.5 text-sm ${className}`}>
        <Icon size={16} strokeWidth={2.5} /> {label}
      </a>
    );
  }
  return (
    <button
      onClick={onMissing}
      className="inline-flex items-center gap-1.5 rounded-full border-2 border-dashed border-ink/40 bg-white px-3 py-1.5 font-jua text-sm text-ink/50"
    >
      <Icon size={16} strokeWidth={2.5} /> {label}
      <span className="rounded-full bg-ink/10 px-1.5 text-xs">준비 중</span>
    </button>
  );
}

// 학년·학기별 게임 칸 (content.json 의 grades[].games["1"|"2"])
function GameShelf({ games, grade, semester, onOpen }) {
  if (!games?.length) return null;
  return (
    <div className="mt-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="chip -rotate-2 bg-lilac px-3 py-1 text-sm shadow-pop-sm">
          <Gamepad2 size={14} /> <span className="font-jua">문법 게임</span>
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
            {grade}학년 {semester}학기 · 소단원을 골라 교과서 자료, 활동지, 동기 유발 영상 자료{unit.lessons.some((l) => l.game) ? ', 문법 게임' : ''}을 열어 보세요.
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
                    <LinkButton href={l.textbook} icon={BookOpen} label="교과서 자료" className="bg-sky" onMissing={() => notify('📘 교과서 자료를 준비하고 있어요!')} />
                    <LinkButton href={l.worksheet} icon={FileText} label="활동지" className="bg-butter" onMissing={() => notify('📝 활동지를 준비하고 있어요!')} />
                    <LinkButton href={l.video} icon={Clapperboard} label="동기 유발 영상 자료" className="bg-pink" onMissing={() => notify('🎬 동기 유발 영상 자료를 준비하고 있어요!')} />
                    {l.game && <LinkButton href={l.game} icon={Gamepad2} label="문법 게임" className="bg-lilac" />}
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </>
      )}
    </Modal>
  );
}

// 소단원마다 자료가 있는지 작은 칸으로 보여 줘요. 있으면 색칠, 없으면 점선 빈칸.
const KINDS = [
  { key: 'textbook', label: '자료', icon: BookOpen, on: 'bg-sky' },
  { key: 'worksheet', label: '활동지', icon: FileText, on: 'bg-butter' },
  { key: 'video', label: '영상', icon: Clapperboard, on: 'bg-pink' },
];

function StatusBoxes({ lesson }) {
  return (
    <span className="ml-auto flex shrink-0 gap-1">
      {KINDS.map(({ key, label, icon: Icon, on }) => {
        const has = !!lesson[key];
        return (
          <span
            key={key}
            title={`${label} ${has ? '있음' : '준비 중'}`}
            aria-label={`${label} ${has ? '있음' : '준비 중'}`}
            className={`grid h-6 w-6 place-items-center rounded-md border-2 ${has ? `border-ink ${on} text-ink` : 'border-dashed border-ink/35 bg-white text-ink/25'}`}
          >
            <Icon size={13} strokeWidth={2.5} />
          </span>
        );
      })}
    </span>
  );
}

function StatusLegend() {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border-2 border-ink/20 bg-white/70 px-3 py-2 text-sm text-ink/80">
      <span className="font-jua text-ink">자료 표시</span>
      {KINDS.map(({ key, label, icon: Icon, on }) => (
        <span key={key} className="inline-flex items-center gap-1">
          <span className={`grid h-5 w-5 place-items-center rounded-md border-2 border-ink ${on}`}>
            <Icon size={11} strokeWidth={2.5} />
          </span>
          {label}
        </span>
      ))}
      <span className="inline-flex items-center gap-1">
        <span className="h-5 w-5 rounded-md border-2 border-dashed border-ink/35 bg-white" /> 준비 중
      </span>
    </div>
  );
}

const SEM_ITEMS = [
  { value: '1', label: '1학기', emoji: '🌸', tone: 'peach' },
  { value: '2', label: '2학기', emoji: '🍁', tone: 'sky' },
];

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
            자료 · 활동지 · 영상 열기 <ChevronRight size={16} strokeWidth={3} />
          </span>
        )}
      </div>
    </motion.button>
  );
}

export default function UnitExplorer({ grades, grade, semester, onGrade, onSemester, openNo, onOpen, notify }) {
  const g = grades.find((x) => x.grade === grade) || grades[0];
  const units = g.semesters[semester] || [];
  const openIdx = units.findIndex((u) => u.no === openNo && u.lessons.length > 0);
  const t = TONE[g.color];
  const gradeItems = grades.map((x) => ({ value: x.grade, label: x.label, emoji: x.emoji, tone: x.color }));

  return (
    <section id="units" className="scroll-mt-16 border-y-2 border-ink bg-white/40 px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          no={2}
          tag="단원 탐험"
          tone="bg-butter"
          title="단원별 수업 자료 📚"
          desc="학년과 학기를 고르고 단원을 누르면 교과서 자료 · 활동지 · 동기 유발 영상을 볼 수 있어요."
        />

        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-8">
          {/* 왼쪽 메뉴: 학년 → 학기 */}
          <nav aria-label="학년·학기 고르기" className="flex shrink-0 flex-col gap-4 lg:sticky lg:top-20 lg:w-44 lg:gap-6">
            <SideMenu title="학년" items={gradeItems} value={grade} onChange={onGrade} />
            <SideMenu title="학기" items={SEM_ITEMS} value={semester} onChange={onSemester} size="sm" />
          </nav>

          {/* 오른쪽: 고른 학년·학기의 단원 */}
          <div className={`min-w-0 flex-1 rounded-3xl border-2 border-ink p-3 sm:p-5 ${t.soft}`}>
            <div className="mb-4 flex flex-wrap items-center gap-2 sm:mb-5">
              <span className={`rounded-full border-2 border-ink px-4 py-1 font-jua text-xl shadow-pop-sm sm:text-2xl ${t.bg}`}>
                {g.emoji} {g.label} {semester}학기
              </span>
              <span className="text-sm text-ink/80">국어 {g.grade}-{semester} · 미래엔(신유식) · {units.length}개 단원</span>
            </div>

            {g.ready && units.some((u) => u.lessons.length) && <StatusLegend />}

            <AnimatePresence mode="wait">
              <motion.div
                key={`${grade}-${semester}`}
                className="grid gap-4 md:grid-cols-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
              >
                {units.map((u, i) => {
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

            <GameShelf games={g.games?.[semester]} grade={g.grade} semester={semester} onOpen={onOpen} />
          </div>
        </div>
      </div>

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
