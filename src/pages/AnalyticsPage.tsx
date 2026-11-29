import { useState, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ScatterChart, Scatter, ZAxis, Legend,
} from 'recharts';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { useHeadacheLogs } from '@/lib/useHeadacheLogs';
import { toDateKey } from '@/lib/utils';

type Period = 'week' | 'month' | '3months';

const PERIOD_DAYS: Record<Period, number> = { week: 7, month: 30, '3months': 90 };

const WEEKDAY_LABELS = ['月', '火', '水', '木', '金', '土', '日'];

export function AnalyticsPage() {
  const { logs, loading } = useHeadacheLogs();
  const [period, setPeriod] = useState<Period>('week');

  const filteredLogs = useMemo(() => {
    const days = PERIOD_DAYS[period];
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    cutoff.setHours(0, 0, 0, 0);
    return logs.filter((l) => new Date(l.occurred_at) >= cutoff);
  }, [logs, period]);

  // Summary stats
  const headacheDays = new Set(
    filteredLogs.filter((l) => l.headache_level > 0).map((l) => toDateKey(l.occurred_at))
  );
  const recordDays = new Set(filteredLogs.map((l) => toDateKey(l.occurred_at)));
  const avgHeadache =
    filteredLogs.filter((l) => l.headache_level > 0).length > 0
      ? filteredLogs.filter((l) => l.headache_level > 0).reduce((a, b) => a + b.headache_level, 0) /
        filteredLogs.filter((l) => l.headache_level > 0).length
      : 0;

  // Headache level trend (line chart)
  const trendData = useMemo(() => {
    const byDate = new Map<string, number>();
    filteredLogs.forEach((l) => {
      const key = toDateKey(l.occurred_at);
      const existing = byDate.get(key);
      if (existing === undefined || l.headache_level > existing) {
        byDate.set(key, l.headache_level);
      }
    });
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, level]) => ({ date: date.slice(5), level }));
  }, [filteredLogs]);

  // By weekday (bar chart)
  const weekdayData = useMemo(() => {
    const counts = [0, 0, 0, 0, 0, 0, 0];
    const seen = new Set<string>();
    filteredLogs.forEach((l) => {
      if (l.headache_level > 0) {
        const key = toDateKey(l.occurred_at);
        if (seen.has(key)) return;
        seen.add(key);
        const day = new Date(l.occurred_at).getDay();
        const idx = day === 0 ? 6 : day - 1;
        counts[idx]++;
      }
    });
    return WEEKDAY_LABELS.map((label, i) => ({ day: label, count: counts[i] }));
  }, [filteredLogs]);

  // By time of day (bar chart)
  const timeOfDayData = useMemo(() => {
    const counts: Record<string, number> = { morning: 0, afternoon: 0, evening: 0 };
    filteredLogs.forEach((l) => {
      if (l.headache_level > 0 && l.time_of_day) {
        counts[l.time_of_day] = (counts[l.time_of_day] ?? 0) + 1;
      }
    });
    return [
      { time: '朝', count: counts.morning },
      { time: '昼', count: counts.afternoon },
      { time: '夜', count: counts.evening },
    ];
  }, [filteredLogs]);

  // Sleep vs headache (scatter)
  const sleepScatterData = useMemo(() => {
    return filteredLogs
      .filter((l) => l.sleep_hours !== null)
      .map((l) => ({ sleep: l.sleep_hours!, level: l.headache_level }));
  }, [filteredLogs]);

  // Stress vs headache (scatter)
  const stressScatterData = useMemo(() => {
    return filteredLogs
      .filter((l) => l.headache_level > 0)
      .map((l) => ({ stress: l.stress_level, level: l.headache_level }));
  }, [filteredLogs]);

  // Pressure vs headache (line comparison)
  const pressureData = useMemo(() => {
    const byDate = new Map<string, { pressure: number; level: number }>();
    filteredLogs.forEach((l) => {
      if (l.pressure === null) return;
      const key = toDateKey(l.occurred_at);
      const existing = byDate.get(key);
      if (!existing) {
        byDate.set(key, { pressure: l.pressure, level: l.headache_level });
      }
    });
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, v]) => ({ date: date.slice(5), pressure: v.pressure, level: v.level }));
  }, [filteredLogs]);

  // Weather vs headache (bar chart)
  const weatherData = useMemo(() => {
    const counts: Record<string, { total: number; headache: number }> = {};
    filteredLogs.forEach((l) => {
      if (!l.weather) return;
      if (!counts[l.weather]) counts[l.weather] = { total: 0, headache: 0 };
      counts[l.weather].total++;
      if (l.headache_level > 0) counts[l.weather].headache++;
    });
    return Object.entries(counts).map(([weather, v]) => ({
      weather,
      count: v.headache,
      total: v.total,
    }));
  }, [filteredLogs]);

  const hasPressureData = pressureData.length > 0;
  const hasEnoughData = filteredLogs.length >= 3;

  const periodButtons: { value: Period; label: string }[] = [
    { value: 'week', label: '1週間' },
    { value: 'month', label: '1か月' },
    { value: '3months', label: '3か月' },
  ];

  return (
    <div>
      <PageHeader title="頭痛の発生パターン" subtitle="日々の記録から、自分の状態を振り返りましょう。" />

      <div className="px-4 py-5 max-w-2xl mx-auto space-y-4">
        {/* Period selector */}
        <div className="flex gap-2">
          {periodButtons.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
                period === p.value
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 text-sm">読み込み中...</div>
        ) : !hasEnoughData ? (
          <Card>
            <div className="text-center py-8">
              <p className="text-sm text-slate-500">
                記録が蓄積されると、頭痛の発生パターンを確認できます。
              </p>
              <p className="text-sm text-slate-400 mt-1">毎日の記録を続けてみましょう。</p>
            </div>
          </Card>
        ) : (
          <>
            {/* Summary */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 text-center">
                <div className="text-2xl font-bold text-rose-600">{headacheDays.size}</div>
                <div className="text-xs text-slate-500 mt-1">頭痛があった日数</div>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 text-center">
                <div className="text-2xl font-bold text-teal-700">{avgHeadache.toFixed(1)}</div>
                <div className="text-xs text-slate-500 mt-1">平均頭痛度</div>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 text-center">
                <div className="text-2xl font-bold text-slate-700">{recordDays.size}</div>
                <div className="text-xs text-slate-500 mt-1">記録した日数</div>
              </div>
            </div>

            {/* Headache level trend */}
            <Card>
              <h3 className="text-sm font-bold text-slate-700 mb-4">頭痛度合いの推移</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <Tooltip />
                  <Line type="monotone" dataKey="level" stroke="#0f766e" strokeWidth={2} dot={{ r: 3, fill: '#0f766e' }} />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            {/* By weekday */}
            <Card>
              <h3 className="text-sm font-bold text-slate-700 mb-4">曜日別の頭痛発生状況</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={weekdayData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0f766e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* By time of day */}
            <Card>
              <h3 className="text-sm font-bold text-slate-700 mb-4">時間帯別の頭痛発生状況</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={timeOfDayData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Sleep vs headache scatter */}
            <Card>
              <h3 className="text-sm font-bold text-slate-700 mb-4">睡眠時間と頭痛の関係</h3>
              {sleepScatterData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis type="number" dataKey="sleep" name="睡眠時間" unit="h" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis type="number" dataKey="level" name="頭痛度合い" domain={[0, 5]} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <ZAxis range={[60, 60]} />
                    <Tooltip />
                    <Scatter data={sleepScatterData} fill="#0f766e" />
                  </ScatterChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-slate-400 text-center py-8">睡眠時間のデータがありません</p>
              )}
            </Card>

            {/* Stress vs headache scatter */}
            <Card>
              <h3 className="text-sm font-bold text-slate-700 mb-4">ストレス度と頭痛の関係</h3>
              {stressScatterData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis type="number" dataKey="stress" name="ストレス度" domain={[0, 6]} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis type="number" dataKey="level" name="頭痛度合い" domain={[0, 6]} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <ZAxis range={[60, 60]} />
                    <Tooltip />
                    <Scatter data={stressScatterData} fill="#d97706" />
                  </ScatterChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-slate-400 text-center py-8">データがありません</p>
              )}
            </Card>

            {/* Pressure vs headache */}
            <Card>
              <h3 className="text-sm font-bold text-slate-700 mb-4">気圧と頭痛の関係</h3>
              {hasPressureData ? (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={pressureData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis yAxisId="left" domain={[0, 5]} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="level" name="頭痛度合い" stroke="#0f766e" strokeWidth={2} dot={{ r: 3 }} />
                    <Line yAxisId="right" type="monotone" dataKey="pressure" name="気圧(hPa)" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-slate-400 text-center py-8">気象データを取得できませんでした</p>
              )}
            </Card>

            {/* Weather vs headache */}
            <Card>
              <h3 className="text-sm font-bold text-slate-700 mb-4">天気と頭痛の関係</h3>
              {weatherData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={weatherData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="weather" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                    <Tooltip />
                    <Bar dataKey="count" name="頭痛あり" fill="#0d9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-slate-400 text-center py-8">天気データがありません</p>
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
