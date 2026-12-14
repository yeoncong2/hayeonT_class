import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, FileText, ChevronRight, PackageOpen, Clapperboard, Gamepad2, Cloud } from 'lucide-react';
import { TONE, UNIT_TONES, AREA_TONE } from '../lib/colors';
import SectionTitle from './SectionTitle';
import Modal from './Modal';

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
    <button onClick={onMissing} className={`btn px-3 py-1.5 text-sm opacity-80 ${className}`}>
      <Icon size={16} strokeWidth={2.5} /> {label}
    </button>
  );
}

// 학년·학기별 게임 칸 (content.json 의 grades[].games["1"|"2"])
function GameShelf({ games, grade, semester, onOpen }) {
  if (!games?.length) return null;
  return (
    <div className="mt-12">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="chip -rotate-2 bg-lilac px-3 py-1 text-sm shadow-pop-sm">
          <Gamepad2 size={14} /> <span className="font-jua">문법 게임</span>
        </span>
        <h3 className="text-2xl">
          {grade}학년 {semester}학기 놀면서 복습해요
        </h3>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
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
              <p className="text-sm text-ink/80">{gm.desc}</p>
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

export default function UnitExplorer({ grades, grade, semester, onGrade, onSemester, openNo, onOpen, notify }) {
  const g = grades.find((x) => x.grade === grade) || grades[0];
  const units = g.semesters[semester] || [];
  const openIdx = units.findIndex((u) => u.no === openNo && u.lessons.length > 0);
  const t = TONE[g.color];

  return (
    <section id="units" className={`scroll-mt-16 border-y-2 border-ink px-4 py-14 sm:py-20 ${t.soft}`}>
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          no={2}
          tag="단원 탐험"
          tone="bg-butter"
          title={`${g.emoji} ${g.label} 국어 · 1~4단원`}
          desc="단원을 누르면 소단원별 교과서 자료, 활동지, 동기 유발 영상 자료로 이동할 수 있어요."
        >
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <div className="flex rounded-full border-2 border-ink bg-white p-1 shadow-pop-sm" role="tablist" aria-label="학년">
              {grades.map((x) => (
                <button
                  key={x.grade}
                  role="tab"
                  aria-selected={x.grade === grade}
                  onClick={() => onGrade(x.grade)}
                  className={`relative rounded-full px-3 py-1 font-jua text-sm sm:px-4 sm:text-base`}
                >
                  {x.grade === grade && (
                    <motion.span layoutId="gradePill" className={`absolute inset-0 rounded-full border-2 border-ink ${TONE[x.color].bg}`} />
                  )}
                  <span className="relative">{x.label}</span>
                </button>
              ))}
            </div>
            <div className="flex rounded-full border-2 border-ink bg-white p-1 shadow-pop-sm" role="tablist" aria-label="학기">
              {['1', '2'].map((s) => (
                <button key={s} role="tab" aria-selected={s === semester} onClick={() => onSemester(s)} className="relative rounded-full px-3 py-1 font-jua text-sm sm:px-4 sm:text-base">
                  {s === semester && <motion.span layoutId="semPill" className="absolute inset-0 rounded-full border-2 border-ink bg-butter" />}
                  <span className="relative">{s}학기</span>
                </button>
              ))}
            </div>
            <span className="font-jua text-base text-ink/80">국어 {g.grade}-{semester} · 미래엔(신유식)</span>
          </div>
        </SectionTitle>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${grade}-${semester}`}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
          >
            {units.map((u, i) => {
              const ut = TONE[UNIT_TONES[i % 4]];
              const empty = !g.ready || u.lessons.length === 0;
              return (
                <motion.button
                  key={u.no}
                  onClick={() => (empty ? notify(`📦 ${g.grade}학년 ${semester}학기 교과서가 나오면 채워질 거예요!`) : onOpen(u.no))}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07, type: 'spring', stiffness: 260, damping: 22 }}
                  whileHover={{ y: -5 }}
                  whileTap={{ scale: 0.97 }}
                  className={`group card flex flex-col overflow-hidden text-left ${empty ? 'border-dashed' : ''}`}
                >
                  <div className={`stripes flex items-center justify-between border-b-2 border-ink px-4 py-3 ${ut.bg} ${empty ? 'border-dashed' : ''}`}>
                    <span className="font-jua text-4xl leading-none">{String(u.no).padStart(2, '0')}</span>
                    <span className="text-4xl">{u.emoji}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start gap-2">
                      <h3 className="text-xl leading-snug">{empty ? `${u.no}단원` : u.title}</h3>
                      {u.badge && <span className="chip mt-1 shrink-0 bg-lilac">{u.badge}</span>}
                    </div>
                    {empty ? (
                      <div className="mt-3 flex flex-1 flex-col items-start gap-2 text-sm text-ink/80">
                        <span className="chip bg-butter">
                          <PackageOpen size={12} /> 교과서 준비 중
                        </span>
                        <span>새 교과서가 나오면 단원과 자료가 여기에 채워져요.</span>
                      </div>
                    ) : (
                      <ul className="mt-3 flex-1 space-y-1.5 text-sm">
                        {u.lessons.map((l, j) => (
                          <li key={l.title} className="flex items-center gap-1.5">
                            <span className="font-jua text-ink/70">({j + 1})</span> {l.title}
                          </li>
                        ))}
                      </ul>
                    )}
                    {!empty && (
                      <span className="mt-4 inline-flex items-center gap-1 self-end font-jua text-sm text-ink/80 transition-transform group-hover:translate-x-1">
                        자료 · 활동지 · 영상 열기 <ChevronRight size={16} strokeWidth={3} />
                      </span>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        </AnimatePresence>

        <GameShelf games={g.games?.[semester]} grade={g.grade} semester={semester} onOpen={onOpen} />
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
