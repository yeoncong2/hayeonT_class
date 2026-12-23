import { BookOpen, ArrowRight, Music2, VolumeX, House } from 'lucide-react';
import useChiptune from '../hooks/useChiptune';

// 같은 탐구 대원이 학년마다 새로운 도구를 들고 등장해요.
export function Scout({ grade }) {
  const ink = '#312c47';
  return <svg className="scout" viewBox="0 0 240 192" aria-hidden="true" fill="none" stroke={ink} strokeWidth="3.8" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="120" cy="174" rx="86" ry="8" stroke="none" fill={ink} opacity=".11"/>
    <path fill="#fffdf5" d="M35 46q1 13 12 14-11 2-12 14-3-12-13-14 11-1 13-14zM198 84q2 10 11 12-9 1-11 11-2-10-11-11 9-2 11-12z" strokeWidth="2.6"/>
    <path d="M182 43l7-13m6 23 15-6" strokeWidth="5"/>
    <path fill="#ffdb60" d="M104 43C82 21 110 11 120 34c2-26 28-24 14 5 20-18 27 4 7 9C192 65 185 111 191 135c11 54-155 54-142-2 7-29 0-76 55-90z"/>
    <path stroke="#fff0a2" strokeWidth="7" d="M72 75q8-15 24-19"/>
    {[92,148].map(x=><g key={x}>
      <ellipse cx={x} cy="88" rx="5" ry="8" fill={ink} stroke="none"/>
      <ellipse cx={x+(x<120?-14:14)} cy="104" rx="11" ry="6" fill="#ff9887" stroke="none"/>
    </g>)}
    <path fill="#ff9255" d="M108 100q11-15 24 0-13 15-24 0z" strokeWidth="3"/>
    {grade===1 && <g>
      <path d="M51 112l28 19 15-16 25 19 17-19 24 15 23-17c9 89-130 87-132-1z" fill="#fffdf5"/>
      <path d="M83 152l12 3m40 6 9-5" stroke="#ec94ac" strokeWidth="6"/>
      <path d="M37 105q-9-16-18-6-7 12 19 21 16-21 5-25-8-3-6 10z" fill="#fc7193" strokeWidth="3"/>
    </g>}
    {grade===2 && <g>
      <g fill="#fff" fillOpacity=".25"><circle cx="91" cy="88" r="19"/><circle cx="149" cy="88" r="19"/></g>
      <path d="M110 86q10-7 20 0"/>
      <path fill="#5ab796" d="M120 133l-61-14 4 46 57 13 56-13 5-46z"/>
      <path fill="#fffdf5" d="M120 133q-27-18-56-20v10l56 13 55-13v-10q-30 2-55 20z"/>
      <path d="M120 135v42"/>
      <path fill="#ffdb60" d="M61 131q31 12 5 25-23 5-17-19m130-6q-31 12-5 25 23 5 17-19"/>
    </g>}
    {grade===3 && <g>
      <path fill="#9d87ed" d="M79 56V34h82v22q-42-16-82 0z"/>
      <path d="M60 30l60-21 61 21-61 16z" fill="#bea8ff"/>
      <path d="M64 32v24"/><circle cx="64" cy="58" r="5" fill="#fff"/>
      <path d="M162 110l23 44" strokeWidth="14"/><path d="M162 110l23 44" stroke="#fff" strokeWidth="6"/>
      <circle cx="151" cy="88" r="29" fill="#fff" fillOpacity=".22" strokeWidth="6"/>
      <path d="M134 80l8-8" stroke="white" strokeWidth="5"/>
      <path d="M183 123c-26 0-22 38 2 27q16-7 4-26" fill="#ffdb60"/>
      <path d="M54 121q20 46 38 21 6-10-12-20" fill="#ffdb60"/>
    </g>}
  </svg>;
}

export default function Header({ grade }) {
  const { playing, toggle } = useChiptune();
  return <header className="labbar">
    <a href="#grades" className="wordmark"><span><BookOpen size={22}/></span>짱하연T의 국어 탐구소</a>
    <div className="tools">
      {grade && <a href="#grades"><House size={17}/>학년 변경</a>}
      <button data-bgm-toggle onClick={toggle} aria-label="배경 음악" aria-pressed={playing}>
        {playing ? <Music2 size={17}/> : <VolumeX size={17}/>}<span>BGM</span>
      </button>
    </div>
  </header>;
}

export function Lobby({grades, last}) {
  return <main className="lobby">
    <div className="intro">
      <h1>국어 <em>탐구소</em></h1>
      <p>내 학년을 골라 교실로 들어가요.</p>
    </div>
    <div className="doors">
      {grades.map(g => <a className="door" key={g.grade} href={'#grade-'+g.grade} data-grade={g.grade}>
        <Scout grade={g.grade}/>
        <div><h2>{g.label}{last===g.grade && <small>최근 방문</small>}</h2>
        <p>{g.tagline}</p></div>
        <span className="enter">교실 들어가기 <ArrowRight size={21}/></span>
      </a>)}
    </div>
    <p className="signature">미래엔(신유식) 국어 교과서와 함께해요</p>
  </main>;
}
