import { useNavigate } from 'react-router-dom';
import { Brain, Plus, CheckCircle, Activity, Pill, ArrowRight, Check, Minus } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useHeadacheLogs } from '@/lib/useHeadacheLogs';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { todayKey, toDateKey, getWeekRange, formatDateShort, formatTime, TIME_OF_DAY_LABELS } from '@/lib/utils';

export function DashboardPage() {
  const { profile } = useAuth();
  const { logs, loading } = useHeadacheLogs();
  const navigate = useNavigate();

  const today = new Date();
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const todayDateStr = `${today.getMonth() + 1}月${today.getDate()}日 ${weekdays[today.getDay()]}曜日`;
  const tKey = todayKey();

  const todayLogs = logs.filter((l) => toDateKey(l.occurred_at) === tKey);
  const hasTodayLog = todayLogs.length > 0;

  // Week data
  const { start, end, label: weekLabel } = getWeekRange();
  const weekLogs = logs.filter((l) => {
    const d = new Date(l.occurred_at);
    return d >= start && d <= end;
  });

  const headacheDays = new Set<string>();
  const noHeadacheDays = new Set<string>();
  weekLogs.forEach((l) => {
    const key = toDateKey(l.occurred_at);
    if (l.headache_level > 0) headacheDays.add(key);
    else noHeadacheDays.add(key);
  });

  const weekDays: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    weekDays.push(d);
  }

  const recentLogs = logs.slice(0, 5);

  const firstName = profile?.display_name?.split(' ')[0] ?? 'ユーザー';

  return (
    <div>
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-700 flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-800">頭痛記録アプリ</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded-md">ダッシュボード</span>
            <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center">
              <span className="text-xs font-bold text-teal-700">{firstName[0]}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="px-4 py-5 space-y-4 max-w-2xl mx-auto">
        {/* Today's date */}
        <div>
          <p className="text-sm text-slate-500">{todayDateStr}</p>
        </div>

        {/* Today's check-in card */}
        <div className="bg-teal-700 rounded-2xl p-5 text-white shadow-md">
          <h2 className="text-lg font-bold mb-1">今日の体調はいかがですか？</h2>
          <p className="text-sm text-teal-50 mb-4">小さな変化も、あなたの大切な記録になります。</p>
          <button
            onClick={() => navigate('/records/new')}
            className="w-full bg-white text-teal-700 font-semibold py-3 rounded-xl hover:bg-teal-50 transition flex items-center justify-center gap-2"
          >
            {hasTodayLog ? (
              <>今日の記録を確認・編集する</>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                頭痛を記録する
              </>
            )}
          </button>
        </div>

        {/* Today's status */}
        <Card>
          <h3 className="text-sm font-bold text-slate-700 mb-3">今日の記録状況</h3>
          {loading ? (
            <p className="text-sm text-slate-400">読み込み中...</p>
          ) : hasTodayLog ? (
            <div className="space-y-2">
              {todayLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-teal-600" />
                    <span className="text-slate-700">記録済み</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-slate-600">痛み {log.headache_level}/5</span>
                    <span className="text-slate-600">ストレス {log.stress_level}/5</span>
                    <span className="text-slate-600">{log.medication_taken ? '服薬あり' : '服薬なし'}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">今日はまだ記録されていません</p>
          )}
        </Card>

        {/* Weekly summary */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-700">今週のようす</h3>
            <span className="text-xs text-slate-400">{weekLabel}</span>
          </div>
          <div className="flex gap-4 mb-4">
            <div className="flex-1 text-center bg-rose-50 rounded-xl py-3">
              <div className="text-2xl font-bold text-rose-600">{headacheDays.size}</div>
              <div className="text-xs text-slate-500">頭痛あり</div>
            </div>
            <div className="flex-1 text-center bg-teal-50 rounded-xl py-3">
              <div className="text-2xl font-bold text-teal-700">{noHeadacheDays.size}</div>
              <div className="text-xs text-slate-500">頭痛なし</div>
            </div>
          </div>
          {/* Mini calendar */}
          <div className="flex justify-between gap-1">
            {weekDays.map((d, i) => {
              const key = toDateKey(d.toISOString());
              const hasHeadache = headacheDays.has(key);
              const noHeadache = noHeadacheDays.has(key);
              const isToday = key === tKey;
              return (
                <button
                  key={i}
                  onClick={() => navigate(`/calendar?date=${key}`)}
                  className={`flex flex-col items-center gap-1 flex-1 py-2 rounded-lg transition hover:bg-slate-50 ${
                    isToday ? 'ring-1 ring-teal-400' : ''
                  }`}
                >
                  <span className="text-[10px] text-slate-400">{weekdays[d.getDay()]}</span>
                  <span className="text-xs font-medium text-slate-600">{d.getDate()}</span>
                  <div className="w-5 h-5 flex items-center justify-center">
                    {hasHeadache ? (
                      <Check className="w-4 h-4 text-rose-500" />
                    ) : noHeadache ? (
                      <div className="w-3 h-3 rounded-full bg-amber-200" />
                    ) : (
                      <Minus className="w-3 h-3 text-slate-200" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Recent records */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-700">今週の記録</h3>
            <button
              onClick={() => navigate('/calendar')}
              className="text-xs text-teal-700 font-medium hover:text-teal-800 flex items-center gap-1"
            >
              すべて見る <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {loading ? (
            <p className="text-sm text-slate-400">読み込み中...</p>
          ) : recentLogs.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">
              まだ記録がありません。今日の体調を記録してみましょう。
            </p>
          ) : (
            <div className="space-y-2">
              {recentLogs.map((log) => (
                <button
                  key={log.id}
                  onClick={() => navigate(`/records/${log.id}`)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition text-left"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-700">
                      {formatDateShort(log.occurred_at)} {formatTime(log.occurred_at)}
                    </div>
                    {log.memo && (
                      <div className="text-xs text-slate-400 mt-0.5 truncate max-w-[200px]">{log.memo}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-xs text-slate-500">痛み</div>
                      <div className="text-sm font-bold text-rose-600">{log.headache_level}/5</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500">ストレス</div>
                      <div className="text-sm font-bold text-amber-600">{log.stress_level}/5</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500">服薬</div>
                      <div className="text-xs font-medium text-slate-600">
                        {log.medication_taken ? 'あり' : 'なし'}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
