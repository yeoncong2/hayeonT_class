import { motion } from 'framer-motion';

// compact: 제목과 내용 사이 간격을 조금 줄여요 (학년 고르기처럼 짧은 섹션용).
export default function SectionTitle({ no, tag, tone = 'bg-pink', title, desc, children, compact = false }) {
  return (
    <motion.div
      className={`flex flex-col items-start gap-2.5 ${compact ? 'mb-6' : 'mb-7 sm:mb-8'}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5 }}
    >
      <span className={`chip -rotate-2 ${tone} px-3 py-1 text-sm shadow-pop-sm`}>
        <span className="font-jua">SECTION {no}</span> · {tag}
      </span>
      <h2 className={`leading-tight ${compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'}`}>{title}</h2>
      {desc && <p className="max-w-3xl text-base leading-relaxed text-ink/80 sm:text-lg">{desc}</p>}
      {children}
    </motion.div>
  );
}
