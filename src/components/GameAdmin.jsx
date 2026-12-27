import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

// #admin 에서 선생님이 학생별 게임 기록을 보는 곳 (supabase/schema.sql 7번 game_progress)
const roomDone = (state, n) => Object.keys(state?.done || {}).filter((id) => state.done[id] && id.startsWith(`R${n}-`)).length;
const countOf = (obj) => Object.values(obj || {}).filter(Boolean).length;
// 음운 탐정 사무소: 사건 id 가 '1-3' 처럼 '챕터-번호' 예요.
const caseDone = (state, ch) => Object.entries(state?.cases || {}).filter(([id, c]) => c?.solved && id.startsWith(`${ch}-`)).length;
const hintCases = (state) => Object.values(state?.cases || {}).filter((c) => c?.hint > 0).length;
const TAGS = { phoneme: '음운의 뜻', syll: '음절', jamo: '자음과 모음', name: '글자 이름', ieung: '두 가지 ㅇ', type: '단모음·이중 모음', vowel: '단모음 분류', place: '소리 나는 위치', manner: '소리 내는 방법', voice: '울림 여부', strength: '소리의 세기' };
const topTags = (state) =>
  Object.entries(state?.tags || {})
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([t]) => TAGS[t] || t)
    .join(', ');

// 게임마다 표의 칸(parts)과 마지막 칸(extra)을 정해요.
const GAMES = {
  'sentence-dragon': {
    title: '문장 드래곤', grade: 3, semester: 1, total: 60, doneLabel: '60문제 완료',
    parts: ['주어·서술어', '홑·겹문장', '이어진문장', '안긴문장 찾기', '절의 종류', '표현 효과'].map((head, i) => ({
      head, csv: head, max: 10,
      count: (s) => Object.keys(s?.done || {}).filter((key) => s.done[key] && key.startsWith(`D${i + 1}-`)).length,
    })),
    extra: { head: '미션 완료일 / 복습 필요', csv: ['미션 완료일 수', '복습 필요 문항 수'], cells: (s) => [s?.sessions || 0, countOf(s?.wrong)] },
  },
  'sarajin-munbeop': {
    title: '사라진 문법 열쇠', grade: 1, semester: 2, total: 75, doneLabel: '탈출',
    parts: ['품사의 방', '단어 분류의 방', '단어 공방'].map((x, i) => ({ head: `${i + 1}번 방`, csv: `${i + 1}번 방(${x})`, max: 25, count: (s) => roomDone(s, i + 1) })),
    extra: { head: '틀림/힌트', csv: ['틀렸던 활동', '힌트 본 활동'], cells: (s) => [countOf(s?.wrong), countOf(s?.helped)] },
  },
  'eumun-tamjeong': {
    title: '음운 탐정 사무소', grade: 2, semester: 2, total: 31, doneLabel: '모두 해결',
    parts: [['챕터 1', 1, 5], ['챕터 2', 2, 6], ['챕터 3', 3, 20]].map(([h, ch, max]) => ({ head: h, csv: `${h} 해결`, max, count: (s) => caseDone(s, ch) })),
    extra: { head: '힌트 본 사건/다시 볼 개념', csv: ['힌트 본 사건', '다시 볼 개념'], cells: (s) => [hintCases(s), topTags(s) || '-'] },
  },
};
const fmt = (t) => new Date(t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function GameAdmin() {
  const [game, setGame] = useState('sarajin-munbeop');
  const [rows, setRows] = useState([]);
  const [cls, setCls] = useState('all');
  const [msg, setMsg] = useState('');
  const info = GAMES[game];
  const [members, setMembers] = useState({});
  const [galleryError, setGalleryError] = useState('');
  const dragon = game === 'sentence-dragon';
  const requestId = useRef(0);
  const galleryRequest = useRef(0);
  const manage = useCallback(async (action = 'list', no = null, alias = null) => {
    const id = ++galleryRequest.current;
    const { data, error } = await supabase.rpc('dragon_teacher', {p_action: action, p_no: no, p_alias: alias});
    if (id !== galleryRequest.current) return;
    setGalleryError(error ? '전시관 권한을 확인하고 새로고침해 주세요.' : '');
    if (!error) setMembers(data || {});
  }, []);
  function galleryCell(r) {
    const no = r.student_no, m = members[no];
    const btn = 'rounded-lg border border-ink px-2 py-1 text-xs whitespace-nowrap';
    if (galleryError) return '확인 필요';
    if (!m?.approved) return <button disabled={!r.pin_hash} className={btn+' bg-mint'} onClick={()=>{
      if (window.confirm(no+' '+r.student_name+' 학생이 우리 반 학생인지 확인하셨나요? 승인 후 학생이 직접 전시할 수 있습니다.')) manage('approve',no);
    }}>전시관 승인</button>;
    return <div className="flex flex-wrap items-center gap-1 min-w-[190px]">
      <span className="text-xs">{m.visible ? '전시 중 · '+m.alias : '승인됨'}</span>
      {m.visible && <><button className={btn} onClick={()=>{
        const alias=window.prompt('전시 이름 변경 · 한글 1~8자, 실명 제외',m.alias);
        if (alias===null) return;
        if (!/^[가-힣]{1,8}$/.test(alias)) return window.alert('한글 1~8자로 적어 주세요.');
        manage('rename',no,alias);
      }}>이름 변경</button>
      <button className={btn} onClick={()=>manage('hide',no)}>전시 내림</button></>}
      <button className={btn} onClick={()=>{if(window.confirm('승인을 취소하고 전시물도 숨길까요?')) manage('revoke',no)}}>승인 취소</button>
    </div>;
  }

  const reload = useCallback(async () => {
    const id = ++requestId.current;
    if (dragon) manage();
    const { data, error } = await supabase
      .from('game_progress')
      .select('student_no, student_name, state, done_count, total_count, escaped, fail_count, pin_hash, updated_at')
      .eq('game', game)
      .order('student_no');
    if (id !== requestId.current) return;
    if (error) setMsg('게임 기록을 불러오지 못했어요. supabase/schema.sql 의 7번을 실행했는지 확인해 주세요. (' + error.message + ')');
    else {
      setRows(data);
      setMsg('');
    }
  }, [game, dragon, manage]);
  useEffect(() => {
    reload();
  }, [reload]);

  const resetPin = async (r) => {
    if (!window.confirm(`${r.student_no} ${r.student_name} 학생의 비밀번호를 초기화할까요?\n다음에 들어올 때 적는 숫자 4자리가 새 비밀번호가 돼요. 기록은 그대로 남아요.`)) return;
    const { error } = await supabase.from('game_progress').update({ pin_hash: null, fail_count: 0 }).eq('game', game).eq('student_no', r.student_no);
    if (error) setMsg('초기화 실패: ' + error.message);
    else reload();
  };
  const remove = async (r) => {
    if (!window.confirm(`${r.student_no} ${r.student_name} 학생의 게임 기록을 모두 지울까요? 되돌릴 수 없어요.`)) return;
    const { error } = await supabase.from('game_progress').delete().eq('game', game).eq('student_no', r.student_no);
    if (error) setMsg('삭제 실패: ' + error.message);
    else setRows((list) => list.filter((x) => x.student_no !== r.student_no));
  };

  const classes = [...new Set(rows.map((r) => r.student_no.slice(0, 3)))].sort();
  const shown = cls === 'all' ? rows : rows.filter((r) => r.student_no.startsWith(cls));

  const csv = () => {
    const head = ['학번', '이름', ...info.parts.map((p) => p.csv), '전체 완료', info.doneLabel, ...info.extra.csv, '마지막 저장'];
    const lines = shown.map((r) => [r.student_no, r.student_name, ...info.parts.map((p) => p.count(r.state)), `${r.done_count}/${r.total_count || info.total}`, r.escaped ? 'O' : '', ...info.extra.cells(r.state), fmt(r.updated_at)]);
    const text = '﻿' + [head, ...lines].map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
    a.download = `${info.title}_기록_${cls === 'all' ? '전체' : cls}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl">
          게임 기록 🎮 ({shown.length}명)
        </h2>
        <div className="flex flex-wrap gap-2">
          {Object.keys(GAMES).length > 1 && (
            <select value={game} onChange={(e) => {setCls('all');setRows([]);setMembers({});setGame(e.target.value);}} className="rounded-full border-2 border-ink bg-white px-3 font-jua text-sm">
              {Object.entries(GAMES).map(([k, g]) => (
                <option key={k} value={k}>{g.title}</option>
              ))}
            </select>
          )}
          <select value={cls} onChange={(e) => setCls(e.target.value)} className="rounded-full border-2 border-ink bg-white px-3 font-jua text-sm">
            <option value="all">전체 반</option>
            {classes.map((c) => (
              <option key={c} value={c}>{c[0]}학년 {Number(c.slice(1))}반</option>
            ))}
          </select>
          <button onClick={csv} disabled={!shown.length} className="rounded-full border-2 border-ink bg-mint px-3 font-jua text-sm">엑셀(CSV) 내려받기</button>
          <button onClick={reload} className="rounded-full border-2 border-ink bg-white px-3 font-jua text-sm">새로고침</button>
        </div>
      </div>
      <p className="mt-1 text-sm text-ink/70">
        {info.grade}학년 {info.semester}학기 「{info.title}」 · 학생은 학번·이름·비밀번호 4자리로 들어와요. 비밀번호를 잊었거나 10번 틀려 잠긴 학생은 [비번 초기화]를 눌러 주세요.
      </p>
      {dragon && <p className="mt-2 text-sm">{galleryError || '전시관은 실제 학급을 확인한 학생만 승인해 주세요. 승인 후 학생이 직접 전시합니다. 비밀번호 초기화 시 전시 승인이 취소됩니다.'}</p>}
      {msg && <p className="card my-3 p-3 font-jua text-sm">{msg}</p>}
      {!msg && !shown.length && <p className="card my-3 p-3 font-jua text-sm">아직 기록이 없어요.</p>}
      {shown.length > 0 && (
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-lilac font-jua">
              <tr>
                <th className="p-2 text-left">학번</th>
                <th className="p-2 text-left">이름</th>
                {info.parts.map((p) => (
                  <th key={p.head} className="p-2">{p.head}</th>
                ))}
                {dragon && <th className="p-2">우리 반 전시관</th>}
                <th className="p-2">전체</th>
                <th className="p-2">{info.extra.head}</th>
                <th className="p-2">마지막 저장</th>
                <th className="p-2" />
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.student_no} className="border-t-2 border-ink/10">
                  <td className="p-2 font-jua">{r.student_no}</td>
                  <td className="p-2">
                    {r.student_name}
                    {r.fail_count >= 10 && <span className="chip ml-1 bg-pink">잠김</span>}
                    {!r.pin_hash && <span className="chip ml-1 bg-butter">비번 새로 정함</span>}
                  </td>
                  {info.parts.map((p) => (
                    <td key={p.head} className="p-2 text-center">{p.count(r.state)}/{p.max}</td>
                  ))}
                  {dragon && <td className="p-2">{galleryCell(r)}</td>}
                  <td className="p-2 text-center font-jua">
                    {r.done_count}/{r.total_count || info.total} {r.escaped && '🎉'}
                  </td>
                  <td className="p-2 text-center">{info.extra.cells(r.state).join(' / ')}</td>
                  <td className="p-2 text-center text-ink/70">{fmt(r.updated_at)}</td>
                  <td className="whitespace-nowrap p-2 text-right">
                    <button onClick={() => resetPin(r)} className="mr-1 rounded-full border-2 border-ink bg-butter px-2 font-jua text-xs">비번 초기화</button>
                    <button onClick={() => remove(r)} className="rounded-full border-2 border-ink bg-pink px-2 font-jua text-xs">삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
