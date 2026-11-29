import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useHeadacheLogs } from '@/lib/useHeadacheLogs';
import { toDateKey, TIME_OF_DAY_LABELS, getMonthDays } from '@/lib/utils';

const WEEKDAY_LABELS = ['月', '火', '水', '木', '金', '土', '日'];

function levelColor(level: number): string {
  if (level === 0) return 'bg-teal-100 text-teal-700';
  if (level <= 2) return 'bg-amber-100 text-amber-700';
  if (level === 3) return 'bg-orange-200 text-orange-800';
  return 'bg-rose-200 text-rose-800';
}

export function CalendarPage() {
  const { logs, loading } = useHeadacheLogs();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const today = new Date();
  const initialDate = searchParams.get('date');
  const initial = initialDate ? new Date(initialDate) : today;

  const [year, setYear] = useState(initial.getFullYear());
  const [month, setMonth] = useState(initial.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(
    initialDate ?? toDateKey(today.toISOString())
  );

  const days = useMemo(() => getMonthDays(year, month), [year, month]);

  const logsByDate = useMemo(() => {
    const map = new Map<string, typeof logs>();
    logs.forEach((l) => {
      const key = toDateKey(l.occurred_at);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(l);
    });
    return map;
  }, [logs]);

  const prevMonth = () => {
    if (month === 0) {
      setYear(year - 1);
      setMonth(11);
    } else {
      setMonth(month - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setYear(year + 1);
      setMonth(0);
    } else {
      setMonth(month + 1);
    }
  };

  const selectedLogs = selectedDate ? logsByDate.get(selectedDate) ?? [] : [];

  return (
    <div>
      <PageHeader title="カレンダー" subtitle={`${year}年${month + 1}月`} />

      <div className="px-4 py-5 max-w-2xl mx-auto space-y-4">
        {/* Month switcher */}
        <div className="flex items-center justify-between">
          <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-slate-100 transition">
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
          <span className="text-base font-bold text-slate-800">{year}年{month + 1}月</span>
          <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-slate-100 transition">
            <ChevronRight className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        {/* Calendar */}
        <Card>
          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {WEEKDAY_LABELS.map((w, i) => (
              <div
                key={i}
                className={`text-center text-xs font-medium py-1 ${i >= 5 ? 'text-slate-400' : 'text-slate-500'}`}
              >
                {w}
              </div>
            ))}
          </div>

          {/* Days */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((d, i) => {
              if (!d) return <div key={i} className="aspect-square" />;
              const key = toDateKey(d.toISOString());
              const dayLogs = logsByDate.get(key) ?? [];
              const hasLog = dayLogs.length > 0;
              const maxLevel = hasLog ? Math.max(...dayLogs.map((l) => l.headache_level)) : 0;
              const isToday = key === toDateKey(today.toISOString());
              const isSelected = key === selectedDate;

              return (
                <button
                  key={i}
                  onClick={() => setSelectedDate(key)}
                  className={`aspect-square rounded-lg flex flex-col items-center justify-center text-sm transition relative ${
                    isSelected ? 'ring-2 ring-teal-500' : ''
                  } ${
                    hasLog
                      ? levelColor(maxLevel)
                      : 'hover:bg-slate-50'
                  } ${isToday && !hasLog ? 'ring-1 ring-teal-300' : ''}`}
                >
                  <span className={`font-medium ${hasLog ? '' : 'text-slate-600'}`}>{d.getDate()}</span>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-teal-100" />
              <span className="text-xs text-slate-500">頭痛なし</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-amber-100" />
              <span className="text-xs text-slate-500">軽い頭痛</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-orange-200" />
              <span className="text-xs text-slate-500">中程度</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-rose-200" />
              <span className="text-xs text-slate-500">強い頭痛</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-white border border-slate-200" />
              <span className="text-xs text-slate-500">未記録</span>
            </div>
          </div>
        </Card>

        {/* Selected day details */}
        {selectedDate && (
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-700">
                {selectedDate.replace(/-/g, '/')}
              </h3>
            </div>

            {loading ? (
              <p className="text-sm text-slate-400">読み込み中...</p>
            ) : selectedLogs.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-sm text-slate-400 mb-3">この日の記録はありません</p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/records/new')}
                >
                  この日の記録を追加する
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {selectedLogs.map((log) => (
                  <button
                    key={log.id}
                    onClick={() => navigate(`/records/${log.id}`)}
                    className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition text-left"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-slate-500">
                        {log.time_of_day ? TIME_OF_DAY_LABELS[log.time_of_day] : ''}
                      </span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-slate-700">痛み {log.headache_level}/5</span>
                      <span className="text-slate-700">ストレス {log.stress_level}/5</span>
                      <span className="text-slate-600">{log.medication_taken ? '服薬あり' : '服薬なし'}</span>
                    </div>
                    {log.memo && <p className="text-xs text-slate-400 mt-1 truncate">{log.memo}</p>}
                  </button>
                ))}
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
