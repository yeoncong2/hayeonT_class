import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

// #admin 에서 선생님이 학생별 게임 기록을 보는 곳 (supabase/schema.sql 7번 game_progress)
const GAMES = { 'sarajin-munbeop': { title: '사라진 문법 열쇠', grade: 1, semester: 2, rooms: ['품사의 방', '단어 분류의 방', '단어 공방'] } };

const roomDone = (state, n) => Object.keys(state?.done || {}).filter((id) => state.done[id] && id.startsWith(`R${n}-`)).length;
const countOf = (obj) => Object.values(obj || {}).filter(Boolean).length;
const fmt = (t) => new Date(t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function GameAdmin() {
  const [game, setGame] = useState('sarajin-munbeop');
  const [rows, setRows] = useState([]);
  const [cls, setCls] = useState('all');
  const [msg, setMsg] = useState('');
  const info = GAMES[game];

  const reload = useCallback(async () => {
    const { data, error } = await supabase
      .from('game_progress')
      .select('student_no, student_name, state, done_count, total_count, escaped, fail_count, pin_hash, updated_at')
      .eq('game', game)
      .order('student_no');
    if (error) setMsg('게임 기록을 불러오지 못했어요. supabase/schema.sql 의 7번을 실행했는지 확인해 주세요. (' + error.message + ')');
    else {
      setRows(data);
      setMsg('');
    }
  }, [game]);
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
    const head = ['학번', '이름', ...info.rooms.map((x, i) => `${i + 1}번 방(${x})`), '전체 완료', '탈출', '틀렸던 활동', '힌트 본 활동', '마지막 저장'];
    const lines = shown.map((r) => [r.student_no, r.student_name, ...info.rooms.map((_, i) => roomDone(r.state, i + 1)), `${r.done_count}/${r.total_count}`, r.escaped ? 'O' : '', countOf(r.state?.wrong), countOf(r.state?.helped), fmt(r.updated_at)]);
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
          게임 기록 🗝️ ({shown.length}명)
        </h2>
        <div className="flex flex-wrap gap-2">
          {Object.keys(GAMES).length > 1 && (
            <select value={game} onChange={(e) => setGame(e.target.value)} className="rounded-full border-2 border-ink bg-white px-3 font-jua text-sm">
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
      {msg && <p className="card my-3 p-3 font-jua text-sm">{msg}</p>}
      {!msg && !shown.length && <p className="card my-3 p-3 font-jua text-sm">아직 기록이 없어요.</p>}
      {shown.length > 0 && (
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-lilac font-jua">
              <tr>
                <th className="p-2 text-left">학번</th>
                <th className="p-2 text-left">이름</th>
                {info.rooms.map((x, i) => (
                  <th key={x} className="p-2">{i + 1}번 방</th>
                ))}
                <th className="p-2">전체</th>
                <th className="p-2">틀림/힌트</th>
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
                  {info.rooms.map((x, i) => (
                    <td key={x} className="p-2 text-center">{roomDone(r.state, i + 1)}/25</td>
                  ))}
                  <td className="p-2 text-center font-jua">
                    {r.done_count}/{r.total_count || 75} {r.escaped && '🎉'}
                  </td>
                  <td className="p-2 text-center">
                    {countOf(r.state?.wrong)} / {countOf(r.state?.helped)}
                  </td>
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
