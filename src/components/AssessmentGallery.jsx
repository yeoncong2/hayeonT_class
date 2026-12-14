import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, ChevronRight, Download, ExternalLink, FileText, Hourglass, Image as ImageIcon, Link2, Paperclip, Presentation, Table, Trophy } from 'lucide-react';
import { TONE } from '../lib/colors';
import SectionTitle from './SectionTitle';

export const FILE_TYPE = {
  pdf: { label: 'PDF 보기', icon: FileText, tone: 'bg-pink' },
  sheet: { label: '구글 시트', icon: Table, tone: 'bg-mint' },
  doc: { label: '문서 보기', icon: FileText, tone: 'bg-sky' },
  slide: { label: '슬라이드', icon: Presentation, tone: 'bg-butter' },
  image: { label: '사진 보기', icon: ImageIcon, tone: 'bg-lilac' },
  link: { label: '링크 열기', icon: Link2, tone: 'bg-white' },
  file: { label: '파일 받기', icon: Paperclip, tone: 'bg-white' },
};

function Filter({ items, value, onChange, label, id }) {
  return (
    <div className="flex flex-wrap rounded-full border-2 border-ink bg-white p-1 shadow-pop-sm" role="tablist" aria-label={label}>
      {items.map((it) => {
        const on = it.value === value;
        return (
          <button key={it.value} role="tab" aria-selected={on} onClick={() => onChange(it.value)} className="relative rounded-full px-3 py-1 font-jua text-sm sm:text-base">
            {on && <motion.span layoutId={id} className={`absolute inset-0 rounded-full border-2 border-ink ${it.tone}`} />}
            <span className="relative">{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// 관련 단원 표시: 교과서 단원이 정해진 것은 눌러서 그 단원 창으로 바로 가요.
const unitText = (ref) => ref.label || `${ref.semester}학기 ${ref.no}단원 · ${ref.lesson}`;

// 결과물 주소를 보고 어느 사이트로 가는지 알려 줘요.
const siteName = (url) => {
  if (/padlet/i.test(url)) return '패들릿';
  if (/quizn/i.test(url)) return '퀴즈앤';
  return '바로 가기';
};

// 수행평가마다 결과물 칸 하나. content.json 의 url 에 퀴즈앤·패들릿 주소를 넣으면 새 탭으로 열려요.
function ResultSlot({ url }) {
  const link = url?.trim();
  if (!link) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/50 bg-white/70 px-3 py-3 text-center">
        <Hourglass size={16} strokeWidth={2.5} className="text-ink/60" />
        <span className="font-jua text-ink">결과물</span>
        <span className="text-sm text-ink/70">링크 준비 중이에요</span>
      </div>
    );
  }
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2 rounded-xl border-2 border-ink bg-pink px-3 py-3 font-jua text-lg shadow-pop-sm transition-transform hover:-translate-y-0.5"
    >
      <Trophy size={18} strokeWidth={2.5} /> 결과물
      <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2 py-0.5 text-xs">
        {siteName(link)} <ExternalLink size={12} strokeWidth={2.5} />
      </span>
    </a>
  );
}


// 1~3학년 공통 독서 성장 포트폴리오 칸.
// 위쪽: 독서 일지·독서감상문 양식 (content.json readingPortfolio.forms 의 url 에 링크나 'worksheets/파일이름' 을 넣으면 열려요)
// 아래쪽: 학년 탭으로 나눠 그 학년 결과물 칸 (readingPortfolio.grades[].url)
const isFile = (url) => /\.(hwpx?|pdf|docx?|pptx?|xlsx?|zip)$/i.test(url);

// 학년마다 양식이 다르면 forms[].byGrade {"3": 'worksheets/...'} 에 넣어요. 그 학년 탭에서만 그 파일이 열려요.
function FormSlot({ form, grade }) {
  const link = (form.byGrade?.[grade] ?? form.url)?.trim();
  if (!link) {
    return (
      <div className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/50 bg-white/70 px-3 py-3 text-center">
        <span aria-hidden>{form.emoji}</span>
        <span className="font-jua text-ink">{form.label}</span>
        <span className="text-sm text-ink/70">준비 중</span>
      </div>
    );
  }
  const file = isFile(link) && !/^https?:/i.test(link);
  return (
    <a
      href={link}
      {...(file ? { download: '' } : { target: '_blank', rel: 'noopener noreferrer' })}
      className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-ink bg-butter px-3 py-3 font-jua text-lg shadow-pop-sm transition-transform hover:-translate-y-0.5"
    >
      <span aria-hidden>{form.emoji}</span> {form.label}
      {file ? <Download size={16} strokeWidth={2.5} /> : <ExternalLink size={16} strokeWidth={2.5} />}
    </a>
  );
}

function ReadingPortfolio({ data, grades, grade, onGrade }) {
  const tone = TONE[data.color] || TONE.sky;
  // 왼쪽 학년 메뉴와 같은 학년을 보여 주고, 여기 탭을 눌러도 왼쪽 메뉴가 같이 바뀌어요.
  const tab = grade;
  const setTab = onGrade;
  const items = data.grades.map((x) => {
    const g = grades.find((y) => y.grade === x.grade);
    return { value: x.grade, label: g?.label || `${x.grade}학년`, tone: TONE[g?.color]?.bg || 'bg-white' };
  });
  const cur = data.grades.find((x) => x.grade === tab);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="card mb-8 flex flex-col gap-4 p-3 sm:flex-row"
    >
      <div className={`dots relative grid aspect-[16/9] shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-ink sm:aspect-auto sm:w-64 ${tone.bg}`}>
        <span className="absolute left-1/2 top-1 h-5 w-16 -translate-x-1/2 -rotate-3 rounded-sm bg-white/70" aria-hidden />
        <motion.span className="text-6xl drop-shadow-[3px_3px_0_#3D3552]" whileHover={{ scale: 1.15, rotate: 8 }}>
          {data.emoji}
        </motion.span>
        <span className="chip absolute bottom-2 left-2 bg-butter">1~3학년 공통 · 1년 내내</span>
      </div>
      <div className="flex flex-1 flex-col px-2 pb-1 pt-2">
        <h3 className="flex items-center gap-2 text-2xl leading-snug">
          <BookOpen size={22} strokeWidth={2.5} /> {data.title}
        </h3>
        <p className="mt-1 text-sm text-ink/80">{data.desc}</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          {data.forms.map((f) => (
            <FormSlot key={f.label} form={f} grade={tab} />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Filter items={items} value={tab} onChange={setTab} label="독서 포트폴리오 학년" id="readingGradePill" />
        </div>
        <div className="mt-3">
          <ResultSlot url={cur?.url} />
        </div>
      </div>
    </motion.article>
  );
}

// 왼쪽 학년 메뉴: 넓은 화면에서는 세로로, 휴대폰에서는 위쪽에 가로로 나란히 보여요.
function GradeMenu({ grades, value, onChange, counts }) {
  return (
    <nav aria-label="학년 고르기" className="lg:sticky lg:top-20">
      <p className="mb-2 hidden font-jua text-sm text-ink/70 lg:block">학년 고르기</p>
      <div role="tablist" aria-orientation="vertical" className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-3">
        {grades.map((g) => {
          const on = g.grade === value;
          const tone = TONE[g.color] || TONE.sky;
          return (
            <button
              key={g.grade}
              role="tab"
              aria-selected={on}
              onClick={() => onChange(g.grade)}
              className={`relative flex items-center justify-center gap-1.5 rounded-2xl border-2 border-ink px-2 py-2.5 font-jua text-lg transition-all sm:text-xl lg:justify-start lg:px-4 lg:py-4 ${
                on ? `${tone.bg} -translate-y-0.5 shadow-pop lg:translate-x-1` : 'bg-white/80 text-ink/60 shadow-pop-sm hover:bg-white hover:text-ink'
              }`}
            >
              <span className={`text-2xl transition-transform lg:text-3xl ${on ? 'scale-110' : 'grayscale-[40%]'}`} aria-hidden>
                {g.emoji}
              </span>
              <span>{g.label}</span>
              {counts[g.grade] > 0 && (
                <span className={`ml-auto hidden rounded-full border-2 border-ink px-2 text-xs lg:inline ${on ? 'bg-white' : 'bg-cream'}`}>{counts[g.grade]}</span>
              )}
              {on && <span className={`absolute -right-[9px] top-1/2 hidden h-4 w-4 -translate-y-1/2 rotate-45 border-r-2 border-t-2 border-ink lg:block ${tone.bg}`} aria-hidden />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

const SEMESTERS = [
  { value: 1, label: '1학기', tone: 'bg-peach' },
  { value: 2, label: '2학기', tone: 'bg-sky' },
];

// year 가 없는 예전 항목은 2026학년도로 봐요.
const yearOf = (t) => t.year || 2026;
const YEAR_TONES = ['bg-lilac', 'bg-mint', 'bg-peach', 'bg-butter'];

export default function AssessmentGallery({ tasks, grades, years: yearConf, reading, onUnit }) {
  // 학년도 탭: content.json 의 years.list 와 tasks 에 있는 year 를 모아 최신 학년도부터 보여 줘요.
  // 처음 열리는 탭은 years.current(올해 학년도)이고, 없으면 가장 최신 학년도예요.
  const years = useMemo(
    () => [...new Set([...(yearConf?.list || []), ...tasks.map(yearOf), ...(reading ? [yearOf(reading)] : [])])].sort((a, b) => b - a),
    [tasks, yearConf]
  );
  const yearItems = useMemo(() => years.map((y, i) => ({ value: y, label: `${y}학년도`, tone: YEAR_TONES[i % YEAR_TONES.length] })), [years]);
  const [year, setYear] = useState(() => (years.includes(yearConf?.current) ? yearConf.current : years[0] ?? 2026));
  const [grade, setGrade] = useState(grades[0]?.grade || 1);
  const [semester, setSemester] = useState(2);

  // semester 가 없는 예전 항목은 2학기로 봐요.
  const semOf = (t) => t.semester || 2;
  const list = useMemo(
    () => tasks.filter((t) => yearOf(t) === year && semOf(t) === semester && t.grade === grade),
    [tasks, year, grade, semester]
  );
  // 학년 메뉴에 그 학년 수행평가 개수를 작게 보여 줘요.
  const counts = useMemo(() => {
    const c = {};
    tasks.forEach((t) => {
      if (yearOf(t) === year && semOf(t) === semester) c[t.grade] = (c[t.grade] || 0) + 1;
    });
    return c;
  }, [tasks, year, semester]);
  const cur = grades.find((g) => g.grade === grade);
  const curTone = TONE[cur?.color] || TONE.sky;

  return (
    <section id="assessment" className="scroll-mt-16 px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionTitle
          no={3}
          tag="수행평가 전시관"
          tone="bg-mint"
          title="학년별 수행평가 🖼️"
          desc="학년도와 학기를 고르고, 학년 메뉴(넓은 화면은 왼쪽)에서 학년을 골라 수행평가를 살펴봐요. 관련 단원을 누르면 그 단원 자료로 바로 갈 수 있고, 결과물 칸을 누르면 결과물을 올리고 친구들 작품도 볼 수 있는 곳이 열려요."
        >
          <div className="mt-2 flex flex-wrap gap-3">
            <Filter items={yearItems} value={year} onChange={setYear} label="학년도" id="galleryYearPill" />
            <Filter items={SEMESTERS} value={semester} onChange={setSemester} label="학기" id="gallerySemesterPill" />
          </div>
        </SectionTitle>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-8">
          <div className="shrink-0 lg:w-44">
            <GradeMenu grades={grades} value={grade} onChange={setGrade} counts={counts} />
          </div>

          <div className={`min-w-0 flex-1 rounded-3xl border-2 border-ink p-3 sm:p-5 ${curTone.soft}`}>
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className={`rounded-full border-2 border-ink px-4 py-1 font-jua text-xl shadow-pop-sm sm:text-2xl ${curTone.bg}`}>
                {cur?.emoji} {cur?.label} 수행평가
              </span>
              <span className="text-sm text-ink/70">
                {year}학년도 {semester}학기
              </span>
            </div>

        {reading && yearOf(reading) === year && <ReadingPortfolio data={reading} grades={grades} grade={grade} onGrade={setGrade} />}

        {list.length === 0 && (
          <motion.div
            key={`empty-${year}-${semester}-${grade}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card mx-auto flex max-w-md flex-col items-center gap-2 px-6 py-10 text-center"
          >
            <span className="text-5xl" aria-hidden>🌱</span>
            <p className="font-jua text-xl">{year}학년도 {semester}학기 {grade}학년 수행평가는 곧 채워져요</p>
            <p className="text-sm text-ink/70">조금만 기다려 주세요!</p>
          </motion.div>
        )}

        <motion.div layout className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((t, i) => {
              const tone = TONE[t.color] || TONE.sky;
              const g = grades.find((x) => x.grade === t.grade);
              const order = tasks.filter((x) => yearOf(x) === yearOf(t) && x.grade === t.grade && semOf(x) === semOf(t)).indexOf(t) + 1;
              return (
                <motion.article
                  layout
                  key={t.id}
                  initial={{ opacity: 0, y: 30, rotate: i % 2 ? 2 : -2 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  className="card flex flex-col p-3"
                >
                  <div className={`dots relative grid aspect-[16/9] place-items-center overflow-hidden rounded-2xl border-2 border-ink ${tone.bg}`}>
                    <span className="absolute left-1/2 top-1 h-5 w-16 -translate-x-1/2 -rotate-3 rounded-sm bg-white/70" aria-hidden />
                    <motion.span className="text-6xl drop-shadow-[3px_3px_0_#3D3552]" whileHover={{ scale: 1.15, rotate: 8 }}>
                      {t.emoji}
                    </motion.span>
                    <span className={`chip absolute bottom-2 left-2 ${TONE[g?.color]?.bg || 'bg-white'}`}>
                      {t.grade}학년 {semOf(t)}학기 수행평가 {order}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
                    <h3 className="text-xl leading-snug">{t.title}</h3>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-bold text-ink/80">관련 단원</span>
                      {t.units.map((ref) =>
                        ref.semester ? (
                          <button key={unitText(ref)} onClick={() => onUnit(t.grade, ref)} className="chip bg-white transition-colors hover:bg-butter" title="이 단원 자료 열기">
                            📖 {unitText(ref)} <ChevronRight size={12} strokeWidth={3} />
                          </button>
                        ) : (
                          <span key={unitText(ref)} className="chip bg-cream">
                            {unitText(ref)}
                          </span>
                        )
                      )}
                    </div>
                    <p className="mt-2 text-sm text-ink/80">{t.desc}</p>
                    <div className="mt-auto pt-4">
                      <ResultSlot url={t.url} />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
