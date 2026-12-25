'use client';

import React, { useState,useEffect } from 'react';
import {
  SBT_RANKS,
  NFT_RELICS,
  AL_FAJR_PUZZLE,
  verifyAlFajrAnswer,
} from '@/lib/iram/ranks-and-relics';

export function AlFajrPuzzleCard() {
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('iram_alfajr_solved') === 'true') {
      setStatus('correct');
      const savedAnswer = localStorage.getItem('iram_alfajr_answer');
      if (savedAnswer) setAnswer(savedAnswer);
    }
  }, []);

  const handleCheck = () => {
    if (verifyAlFajrAnswer(answer)) {
      setStatus('correct');
            if (typeof window !== 'undefined') {
        localStorage.setItem('iram_alfajr_solved', 'true');
        localStorage.setItem('iram_alfajr_answer', answer);
      }

    } else {
      setStatus('wrong');
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-amber-500/30 bg-[#121622]/90 p-4 text-right backdrop-blur-md">
      {/* لغز سورة الفجر */}
      <div>
        <h3 className="text-lg font-bold text-amber-400">
          {AL_FAJR_PUZZLE.titleAr}
        </h3>
        <p className="mt-1 text-sm text-gray-300">
          {AL_FAJR_PUZZLE.questionAr}
        </p>

        <ul className="mt-3 space-y-2 text-xs text-gray-300">
          {AL_FAJR_PUZZLE.clues.map((clue) => (
            <li
              key={clue.id}
              className="rounded-lg border border-white/10 bg-white/5 p-2"
            >
              <span className="font-semibold text-amber-300">
                دليل {clue.order}:{' '}
              </span>
              {clue.clueAr}
            </li>
          ))}
        </ul>

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="اكتب اسم السورة..."
            className="flex-1 rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-amber-400"
          />
          <button
            onClick={handleCheck}
            className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-black hover:bg-amber-400"
          >
            تحقق
          </button>
        </div>

        {status === 'correct' && (
          <div className="mt-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-300">
            أحسنت! لقد حللت اللغز الأعظم واستحققت أعلى رتبة SBT:
            <strong className="mr-1 text-amber-300">
              سرّ الفجر (حارس الفجر)
            </strong>
          </div>
        )}

        {status === 'wrong' && (
          <div className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 p-2 text-xs text-red-300">
            إجابة غير صحيحة، راجع الأدلة وحاول مجدداً.
          </div>
        )}
      </div>

      {/* قائمة الرتب SBT */}
      <div className="border-t border-white/10 pt-3">
        <h4 className="mb-2 text-sm font-bold text-amber-300">
          خريطة رتب الشارات الدائمة (SBT)
        </h4>
        <div className="space-y-2">
          {SBT_RANKS.map((rank) => (
            <div
              key={rank.id}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2"
            >
              <div>
                <p className="text-sm font-semibold text-white">
                  {rank.level}. {rank.titleAr}
                </p>
                <p className="text-[11px] text-gray-400">{rank.perkAr}</p>
              </div>
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: rank.badgeColor }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* قائمة المقتنيات NFT */}
      <div className="border-t border-white/10 pt-3">
        <h4 className="mb-2 text-sm font-bold text-amber-300">
          المقتنيات النادرة (NFT)
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {NFT_RELICS.map((relic) => (
            <div
              key={relic.id}
              className="rounded-xl border border-white/10 bg-white/5 p-2"
            >
              <p className="text-xs font-bold text-white">{relic.nameAr}</p>
              <p className="text-[10px] text-amber-300">{relic.rarity}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
