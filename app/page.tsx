'use client';
import { useState } from 'react';
import { REGIONS, SCHOOL_MAP, STAT_LABELS, SCOUT_DATA } from './data';

export default function BaseballGame() {
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'SELECT' | 'END'>('START');
  const [formData, setFormData] = useState({ name: '', hometown: '광주', position: '투수' });
  const [player, setPlayer] = useState<any>(null);
  const [availablePositions, setAvailablePositions] = useState<string[]>([]);

  const startGame = () => {
    if (!formData.name) return alert('이름을 입력하세요.');
    const school = SCHOOL_MAP[formData.hometown as keyof typeof SCHOOL_MAP].elementary;
    setPlayer({
      name: formData.name, hometown: formData.hometown, position: formData.position,
      positionDetail: formData.position, school: school,
      grade: 1, month: 1, stage: '초등학교',
      stats: { s1: 50, s2: 50, s3: 50, s4: 50, s5: 50 },
      points: 10
    });
    setGameState('PLAYING');
  };

  const nextMonth = () => {
    setPlayer((prev: any) => {
      let { grade, month, stage, stats, hometown, school, position, positionDetail } = prev;
      month++;
      if (month > 12) {
        month = 1; grade++;
        if (stage === '초등학교' && grade > 6) {
          stage = '중학교'; grade = 1;
          school = SCHOOL_MAP[hometown as keyof typeof SCHOOL_MAP].middle;
          Object.keys(stats).forEach(k => stats[k] = Math.round(stats[k] * 0.8));
          if (position === '야수') { setAvailablePositions(['내야수', '외야수']); setGameState('SELECT'); }
        } else if (stage === '중학교' && grade > 3) {
          stage = '고등학교'; grade = 1;
          school = SCHOOL_MAP[hometown as keyof typeof SCHOOL_MAP].high;
          Object.keys(stats).forEach(k => stats[k] = Math.round(stats[k] * 0.95));
          setAvailablePositions(position === '투수' ? ['선발투수', '마무리투수'] : (positionDetail === '내야수' ? ['1루수', '2루수', '3루수', '유격수'] : ['좌익수', '중견수', '우익수']));
          setGameState('SELECT');
        }
      }
      if (stage === '고등학교' && grade === 3 && month === 9) setGameState('END');
      const roll = Math.random();
      const gain = stage === '초등학교' ? (roll < 0.5 ? 1 : roll < 0.8 ? 2 : 3) : (roll < 0.4 ? 1 : roll < 0.7 ? 2 : roll < 0.85 ? 3 : roll < 0.95 ? 4 : 5);
      return { ...prev, month, grade, stage, school, stats, points: prev.points + gain };
    });
  };

  const addStat = (key: string) => {
    if (player.points > 0) setPlayer({ ...player, points: player.points - 1, stats: { ...player.stats, [key]: player.stats[key] + 1 } });
  };

  if (gameState === 'START') return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-4xl font-black mb-8 text-blue-400 uppercase italic">Baseball Manager</h1>
      <div className="bg-slate-800 p-8 rounded-lg border border-slate-700 w-full max-w-md">
        <input className="w-full bg-slate-700 p-3 mb-4 rounded" placeholder="이름" onChange={(e) => setFormData({...formData, name: e.target.value})} />
        <select className="w-full bg-slate-700 p-3 mb-4 rounded" onChange={(e) => setFormData({...formData, hometown: e.target.value})}>{REGIONS.map(r => <option key={r} value={r}>{r}</option>)}</select>
        <div className="flex gap-4 mb-6">{['투수', '야수'].map(pos => <label key={pos} className="flex-1 text-center bg-slate-700 p-2 rounded cursor-pointer"><input type="radio" name="pos" value={pos} className="hidden" onChange={(e) => setFormData({...formData, position: e.target.value})} /> {pos}</label>)}</div>
        <button onClick={startGame} className="w-full bg-blue-600 p-3 font-bold rounded">시작하기</button>
      </div>
    </div>
  );

  if (gameState === 'SELECT') return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
      <h2 className="text-2xl mb-6 font-bold">포지션을 선택하세요</h2>
      {availablePositions.map(pos => <button key={pos} onClick={() => { setPlayer({...player, positionDetail: pos}); setGameState('PLAYING'); }} className="bg-blue-600 p-4 m-2 rounded w-64">{pos}</button>)}
    </div>
  );

  if (gameState === 'END') return <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-2xl font-bold">드래프트 종료! 최종 오버롤: {Math.floor(Object.values(player.stats as any).reduce((a: number, b: number) => a + b, 0) / 5)}</div>;

  const labels = STAT_LABELS[player.position as keyof typeof STAT_LABELS];
  const overall = Math.floor(Object.values(player.stats as any).reduce((a: number, b: number) => a + b, 0) / 5);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6">
      <div className="grid grid-cols-12 gap-6 max-w-6xl mx-auto">
        <div className="col-span-12 md:col-span-8 bg-slate-900 border border-slate-800 p-6 rounded-lg">
          <h3 className="text-blue-400 font-bold mb-4 uppercase text-sm border-b border-slate-800 pb-2">선수 능력치</h3>
          <div className="grid gap-3">{Object.keys(player.stats).map((key, i) => (
            <div key={key} className="flex justify-between items-center bg-slate-800 p-3 rounded">
              <span className="font-medium">{labels[i]}</span>
              <div className="flex items-center gap-4"><span className="text-2xl font-bold">{player.stats[key]}</span><button onClick={() => addStat(key)} className="bg-slate-700 px-4 py-1 rounded">+</button></div>
            </div>
          ))}</div>
          <button onClick={nextMonth} className="w-full mt-8 bg-green-700 text-white font-bold py-4 rounded">다음 달 진행</button>
        </div>
                <div className="col-span-12 md:col-span-4 space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg">
            <h2 className="text-xl font-bold text-white border-b border-slate-700 pb-2 mb-2">{player.name}</h2>
            <div className="bg-blue-900/30 p-2 rounded mb-4 text-center border border-blue-800"><p className="text-xl font-bold">{player.positionDetail}</p></div>
            <div className="text-sm space-y-1 text-slate-400">
              <p>소속: <span className="text-white">{player.school}</span></p>
              <p>단계: <span className="text-white">{player.stage} {player.grade}학년 {player.month}월</span></p>
              <p>포인트: <span className="text-yellow-400 font-bold">{player.points}</span></p>
            </div>
            <div className="mt-6 text-center"><p className="text-xs text-slate-500 uppercase">Overall</p><p className="text-5xl font-black text-white">{overall}</p></div>
            
            {/* 드래프트 정보 추가된 부분 */}
            {player.stage === '고등학교' && (
  <div className="mt-6 text-sm border-t border-slate-700 pt-4 text-slate-400">
    <p className="mb-1">예상: <span className="text-white font-bold">
      {overall < 50 ? "지명 불가" : 
       overall < 55 ? "6-11라운드" : 
       overall < 60 ? "3-5라운드" : 
       overall < 70 ? "1-2라운드" : 
       "전체 1번 (최상위)"}
    </span></p>
    <p>스카우터: <span className="text-white font-bold">
      {overall < 50 ? "없음" : 
       overall < 55 ? SCOUT_DATA[player.hometown as keyof typeof SCOUT_DATA] : 
       overall < 60 ? "지역 스카우터 전원" : 
       overall < 70 ? "전 구단 스카우터" : 
       "전 구단 & 메이저리그 스카우터"}
    </span></p>
  </div>
)}
          </div>
        </div>
      </div>
    </div>
  );
}