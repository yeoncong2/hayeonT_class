import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { TONE } from '../lib/colors';
import SectionTitle from './SectionTitle';

function countLessons(g) {
  return Object.values(g.semesters).flat().reduce((n, u) => n + u.lessons.length, 0);
}

// 학년 고르기: 작고 가벼운 가로 카드 3개. 누르면 단원 탐험으로 내려가요.
export default function GradePicker({ grades, current, onPick }) {
  return (
    <section id="grades" className="scroll-mt-16 px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          no={1}
          tag="학년 고르기"
          tone="bg-pink"
          title="몇 학년 탐구 대원인가요? 🎒"
          desc="학년을 고르면 우리 학년의 수업과 수행평가가 함께 열려요."
          compact
        />

        <div className="grid grid-cols-3 gap-3 sm:gap-5">
          {grades.map((g, i) => {
            const t = TONE[g.color];
            const on = current === g.grade;
            return (
              <motion.button
                key={g.grade}
                onClick={() => onPick(g.grade)}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20, delay: i * 0.06 }}
                aria-pressed={on}
                aria-label={`${g.label} 국어 교실로 이동`}
                className={`group card flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center sm:flex-row sm:gap-4 sm:p-4 sm:text-left ${
                  on ? 'ring-4 ' + t.ring : ''
                }`}
              >
                <span className={`dots grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink text-3xl sm:h-16 sm:w-16 sm:text-4xl ${t.bg}`} aria-hidden>
                  {g.emoji}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-center gap-2 sm:justify-start">
                    <span className="font-jua text-xl sm:text-2xl">{g.label}</span>
                    {!g.ready && <span className="chip hidden bg-butter sm:inline-flex">교과서 준비 중</span>}
                  </span>
                  <span className="mt-0.5 hidden text-sm leading-snug text-ink/80 sm:block">{g.tagline}</span>
                  <span className="mt-1 hidden text-xs text-ink/70 md:block">
                    {g.ready ? `1·2학기 · 소단원 ${countLessons(g)}개` : '새 교과서가 나오면 채워져요'}
                  </span>
                </span>
                <span
                  className={`hidden h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink ${t.deep} text-white shadow-pop-sm transition-transform group-hover:translate-x-1 sm:grid`}
                  aria-hidden
                >
                  <ArrowRight size={18} strokeWidth={3} />
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

