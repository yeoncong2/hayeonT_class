import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, ChevronRight, Download, ExternalLink, FileText, Hourglass, Image as ImageIcon, Link2, Paperclip, Presentation, Table, Trophy } from 'lucide-react';
import { TONE } from '../lib/colors';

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
function ResultSlot({ url, label="결과물" }) {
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
      <Trophy size={18} strokeWidth={2.5} /> {label}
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

function ReadingPortfolio({ data, grade }) {
  const tone = TONE[data.color] || TONE.sky;
  const tab = grade;
  const cur = data.grades.find((x) => x.grade === tab);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="card mb-8 flex flex-col gap-4 p-3 sm:flex-row"
    >
      <div className={`dots relative grid aspect-[5/2] shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-ink sm:aspect-auto sm:w-44 ${tone.bg}`}>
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
        <p className="mt-1 text-[15px] leading-relaxed text-ink/80">{data.desc}</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          {data.forms.map((f) => (
            <FormSlot key={f.label} form={f} grade={tab} />
          ))}
        </div>

        <div className="mt-3">
          {cur?.url && <ResultSlot url={cur.url} />}
        </div>
      </div>
    </motion.article>
  );
}

const SEMESTERS = [
  { value: 1, label: '1학기', tone: 'bg-peach' },
  { value: 2, label: '2학기', tone: 'bg-sky' },
];

// year 가 없는 예전 항목은 2026학년도로 봐요.
const yearOf = (t) => t.year || 2026;
const YEAR_TONES = ['bg-lilac', 'bg-mint', 'bg-peach', 'bg-butter'];

const tips = {
  'g1-energy':'에너지 관련 글에서 핵심 정보와 출처를 확인하고 카드 순서대로 정리해요.',
  'g1-argue':'주장과 근거가 잘 연결되는지 소리 내어 읽어 봐요.',
  'g2-hunmin':'네 컷의 흐름 속에서 훈민정음 창제 정신이 드러나는지 확인해요.',
  'g2-news':'인터뷰 내용과 사진 사용에 동의를 받았는지 확인해요.',
  'g3-era':'시대적 배경을 보여 주는 사건과 기사 속 사실을 대조해요.',
  'g3-argue':'예상되는 반론과 그에 대한 답을 생각해 봐요.',
};
function TaskGuide({task:t}) {
  return <div className="mt-auto pt-4">
    <div className="mb-3 flex flex-wrap gap-2 text-sm">
      {t.date && <span className="chip bg-sky">실시 {t.date}</span>}
      {t.deadline && <span className="chip bg-butter">마감 {t.deadline}</span>}
    </div>
    <details className="mb-4 rounded-xl bg-cream p-3 text-sm">
      <summary className="cursor-pointer font-jua text-base">준비물과 제출 방법</summary>
      <p className="my-2">{tips[t.id] || t.desc}</p>
      <p>{t.instructions || (t.url ? '아래 결과물 게시판에서 게시 방법을 확인하고 완성한 작품을 올려요. 친구 작품에는 구체적인 칭찬과 질문을 남겨요.' : '제출 방법은 수업 중 선생님 안내를 확인해요.')}</p>
      {(!t.date || !t.deadline) && <p className="mt-2">일정은 선생님 공지를 확인해요.</p>}
      {[[t.rubricUrl,'평가 기준표'],[t.exampleUrl,'예시 작품']].map(([url,label])=>url &&
        <a className="btn mt-3 mr-2 bg-white" href={url} target="_blank" rel="noreferrer" key={label}>{label}</a>)}
    </details>
    {t.url && <ResultSlot url={t.url} label="제출 · 작품 감상"/>}
  </div>;
}

export default function AssessmentGallery({ tasks, grades, years: yearConf, reading, onUnit, grade }) {
  // 학년도 탭: content.json 의 years.list 와 tasks 에 있는 year 를 모아 최신 학년도부터 보여 줘요.
  // 처음 열리는 탭은 years.current(올해 학년도)이고, 없으면 가장 최신 학년도예요.
  const years = useMemo(
    () => [...new Set([...(yearConf?.list || []), ...tasks.map(yearOf), ...(reading ? [yearOf(reading)] : [])])].sort((a, b) => b - a),
    [tasks, yearConf, reading]
  );
  const yearItems = useMemo(() => years.map((y, i) => ({ value: y, label: `${y}학년도`, tone: YEAR_TONES[i % YEAR_TONES.length] })), [years]);
  const [year, setYear] = useState(() => (years.includes(yearConf?.current) ? yearConf.current : years[0] ?? 2026));
  const [semester, setSemester] = useState(2);

  // semester 가 없는 예전 항목은 2학기로 봐요.
  const semOf = (t) => t.semester || 2;
  const list = useMemo(
    () => tasks.filter((t) => yearOf(t) === year && semOf(t) === semester && t.grade === grade),
    [tasks, year, grade, semester]
  );

  return (
    <section id="assessment">
      <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Filter items={yearItems} value={year} onChange={setYear} label="학년도" id="galleryYearPill" />
            <Filter items={SEMESTERS} value={semester} onChange={setSemester} label="학기" id="gallerySemesterPill" />
          </div>
        <div>
          <div>
        {reading && yearOf(reading) === year && <ReadingPortfolio data={reading} grade={grade} />}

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

        <motion.div layout className="grid gap-5 sm:grid-cols-2">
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
                  <div className={`dots relative grid aspect-[5/2] place-items-center overflow-hidden rounded-2xl border-2 border-ink ${tone.bg}`}>
                    <span className="absolute left-1/2 top-1 h-5 w-16 -translate-x-1/2 -rotate-3 rounded-sm bg-white/70" aria-hidden />
                    <motion.span className="text-6xl drop-shadow-[3px_3px_0_#3D3552]" whileHover={{ scale: 1.15, rotate: 8 }}>
                      {t.emoji}
                    </motion.span>
                    <span className={`chip absolute bottom-2 left-2 ${TONE[g?.color]?.bg || 'bg-white'}`}>
                      {t.grade}학년 {semOf(t)}학기 수행평가 {order}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
                    <h3 className="text-[22px] leading-snug">{t.title}</h3>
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
                    <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{t.desc}</p>
                    <TaskGuide task={t}/>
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
