import React, { useEffect, useState } from 'react';
import { Activity, Banknote, Clock3, Gamepad2, TrendingUp } from 'lucide-react';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { formatETB } from '../../lib/store';

interface GameCounterDailySummary {
  dateKey: string;
  completedSessions: number;
  grossSalesEtb: number;
  paymentsReceivedEtb: number;
  outstandingBalanceEtb: number;
  matchCount: number;
  activeSeconds: number;
}

export const GameCounterDailySummaryCard: React.FC<{ hideBalances: boolean }> = ({ hideBalances }) => {
  const [summaries, setSummaries] = useState<GameCounterDailySummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => onSnapshot(
    query(collection(db, 'game_counter_daily_summaries'), orderBy('dateKey', 'desc'), limit(7)),
    snapshot => {
      setSummaries(snapshot.docs.map(doc => doc.data() as GameCounterDailySummary));
      setError(null);
    },
    err => {
      console.error('Unable to load Game Counter daily summaries:', err);
      setError('Daily Game Counter totals are unavailable.');
    }
  ), []);

  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-[#1C2638] bg-white dark:bg-[#111622] p-4 sm:p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Gamepad2 className="w-4 h-4 text-emerald-500" />
            Game Counter • Daily Summary
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-[#8899BB] mt-1">
            Automatically sent after closing at 10:30 PM EAT
          </p>
        </div>
        {summaries[0] && (
          <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-300">
            {summaries[0].dateKey.slice(0, 4)}-{summaries[0].dateKey.slice(4, 6)}-{summaries[0].dateKey.slice(6, 8)}
          </span>
        )}
      </div>

      {error ? (
        <p role="status" className="mt-4 text-xs text-rose-600 dark:text-rose-400">{error}</p>
      ) : summaries.length === 0 ? (
        <p className="mt-4 text-xs text-slate-500 dark:text-[#8899BB]">
          No daily totals received yet. Connect Game Counter and its first summary will appear here.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {[
            { label: 'Gross Sales', value: hideBalances ? 'ETB ••••••' : formatETB(summaries[0].grossSalesEtb), Icon: TrendingUp },
            { label: 'Payments Received', value: hideBalances ? 'ETB ••••••' : formatETB(summaries[0].paymentsReceivedEtb), Icon: Banknote },
            { label: 'Outstanding', value: hideBalances ? 'ETB ••••••' : formatETB(summaries[0].outstandingBalanceEtb), Icon: Activity },
            { label: 'Sessions / Matches', value: `${summaries[0].completedSessions} / ${summaries[0].matchCount}`, Icon: Gamepad2 }
          ].map(({ label, value, Icon }) => (
            <div key={label} className="rounded-xl border border-slate-200/70 dark:border-[#223147] bg-slate-50 dark:bg-[#141B2A] p-3">
              <span className="text-[10px] text-slate-500 dark:text-[#8899BB] flex items-center gap-1">
                <Icon className="w-3 h-3" />{label}
              </span>
              <p className="mt-1 text-sm font-black font-mono text-slate-900 dark:text-white">{value}</p>
            </div>
          ))}
          <div className="col-span-2 lg:col-span-4 flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-[#8899BB]">
            <Clock3 className="w-3 h-3" />
            Play time: {Math.floor(summaries[0].activeSeconds / 3600)}h {Math.floor((summaries[0].activeSeconds % 3600) / 60)}m
          </div>
          {summaries.slice(1).map(summary => (
            <div key={summary.dateKey} className="col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 dark:border-[#223147] pt-2 text-[10px] text-slate-500 dark:text-[#8899BB]">
              <span className="font-mono font-bold">
                {summary.dateKey.slice(0, 4)}-{summary.dateKey.slice(4, 6)}-{summary.dateKey.slice(6, 8)}
              </span>
              <span>{summary.completedSessions} sessions</span>
              <span>{hideBalances ? 'ETB ••••••' : `Sales ${formatETB(summary.grossSalesEtb)}`}</span>
              <span>{hideBalances ? 'ETB ••••••' : `Received ${formatETB(summary.paymentsReceivedEtb)}`}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
