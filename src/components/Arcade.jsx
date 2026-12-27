import { useState } from 'react';
import { GameShelf } from './UnitExplorer';

const quiz = {
  1: [
    ['‘구름이 웃는다’에서 쓰인 표현은?', '의인법', '한 단어를 반복하는 표현', '구름에 사람처럼 웃는 행동을 부여했어요.'],
    ['‘지우가 아주 빨리 달린다’에서 동사는?', '아주', '달린다', '움직임을 나타내는 달리다가 동사예요.'],
    ['두 어근이 만난 합성어는?', '눈사람', '풋사과', '눈과 사람이 결합했어요. 풋사과의 풋-은 접두사예요.'],
  ],
  2: [
    ['피동 표현이 들어간 문장은?', '민수가 문을 열었다.', '바람에 문이 열렸다.', '열리다는 열다에 피동 접미사 -리-가 붙은 말이에요.'],
    ['‘밤’과 ‘맘’의 뜻을 구별해 주는 소리는?', 'ㅂ과 ㅁ', 'ㅏ와 ㅓ', '첫소리 하나만 바꾸어도 뜻이 달라져요.'],
    ['훈민정음 자음 기본자를 만든 원리는?', '별자리의 모양', '발음 기관의 모양', 'ㄱ, ㄴ, ㅁ, ㅅ, ㅇ은 발음 기관의 모양을 본떴어요.'],
  ],
  3: [
    ['‘비가 내리고 바람이 분다’는 어떤 문장일까요?', '홑문장', '겹문장', '주어와 서술어의 관계가 두 번 나타나요.'],
    ['토론에서 주장을 뒷받침하기 좋은 근거는?', '출처와 조사 방법이 명확한 통계', '친구가 들었다는 소문', '근거의 출처와 신뢰성을 확인해야 해요.'],
    ['같은 사건을 다룬 두 기사를 비교할 때 먼저 볼 것은?', '글자 수', '강조하거나 생략한 사실', '어떤 정보를 선택했는지 살펴보면 관점을 파악할 수 있어요.'],
  ],
};

export default function Arcade({grade,onUnit}) {
  const [answers,setAnswers]=useState([]);
  const [i,setIndex]=useState(0);
  const set=quiz[grade.grade];
  const row=set[i];
  const correct=[0,1,0][i] ^ Number(grade.grade!==1);
  const done=i===set.length;
  const games=Object.entries(grade.games||{}).filter(([,v])=>v.length);
  return <section id="games">
    <h2 className="mb-4 text-3xl">🎮 {grade.label} 국어 오락실</h2>
    <div className="card p-5 sm:p-7">
      <span className="chip bg-butter">도전! 국어 퀴즈 · {done?'결과':(i+1)+' / '+set.length}</span>
      {done ? <>
        <h3 className="my-4 text-2xl">{set.length}문제 중 {answers.filter(Boolean).length}문제 정답!</h3>
        <button className="btn bg-mint" onClick={()=>{setAnswers([]);setIndex(0);}}>다시 도전</button>
      </> : <>
        <h3 className="my-4 text-2xl">{row[0]}</h3>
        <div className="grid gap-3 sm:grid-cols-2">{[0,1].map(j=>
          <button key={j} disabled={answers.length>i} className={'btn p-3 text-lg '+(answers.length<=i?'bg-cream':correct===j?'bg-mint':'bg-pink')}
            onClick={()=>setAnswers([...answers,j===correct])}>{row[j+1]}</button>)}</div>
        {answers.length>i && <div role="status" className="mt-4">
          <b>{answers[i]?'정답이에요!':'정답은 ‘'+row[correct+1]+'’이에요.'}</b> {row[3]}
          <div><button className="btn mt-4 bg-butter" onClick={()=>setIndex(i+1)}>{i===set.length-1?'결과 보기':'다음 문제'}</button></div>
        </div>}
      </>}
    </div>
    {games.map(([semester,list])=><GameShelf key={semester} games={list} semester={semester} grade={grade.grade}
      onOpen={no=>onUnit(grade.grade,{no,semester})}/>)}
  </section>;
}
