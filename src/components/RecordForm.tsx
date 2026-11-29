import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, type HeadacheLog, type HeadacheLogInput } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { formatDateJP, TIME_OF_DAY_LABELS } from '@/lib/utils';
import { fetchWeather } from '@/lib/weather';
import { Moon, Utensils, FileText, Activity, Brain, Pill, Clock, Sparkles, MapPin, CloudSun, Settings, Loader2 } from 'lucide-react';

interface RecordFormProps {
  initialData?: HeadacheLog | null;
  onSaved: () => void;
  onCancel: () => void;
}

export function RecordForm({ initialData, onSaved, onCancel }: RecordFormProps) {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const isEdit = !!initialData;
  const hasLocation = profile?.weather_lat != null && profile?.weather_lon != null;

  const [recordDate, setRecordDate] = useState(
    initialData ? new Date(initialData.occurred_at).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
  );
  const [headacheLevel, setHeadacheLevel] = useState(initialData?.headache_level ?? 3);
  const [hasHeadache, setHasHeadache] = useState(initialData ? initialData.headache_level > 0 : true);
  const [stressLevel, setStressLevel] = useState(initialData?.stress_level ?? 3);
  const [medicationTaken, setMedicationTaken] = useState(initialData?.medication_taken ?? false);
  const [timeOfDay, setTimeOfDay] = useState(initialData?.time_of_day ?? 'morning');
  const [sleepHours, setSleepHours] = useState(initialData?.sleep_hours?.toString() ?? '');
  const [mealContent, setMealContent] = useState(initialData?.meal_content ?? '');
  const [memo, setMemo] = useState(initialData?.memo ?? '');
  const [pressure, setPressure] = useState(initialData?.pressure?.toString() ?? '');
  const [weather, setWeather] = useState(initialData?.weather ?? '');
  const [temperature, setTemperature] = useState(initialData?.temperature?.toString() ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchingWeather, setFetchingWeather] = useState(false);
  const [weatherFetchError, setWeatherFetchError] = useState<string | null>(null);

  const doFetchWeather = async () => {
    if (!profile?.weather_lat || !profile?.weather_lon) return;
    setFetchingWeather(true);
    setWeatherFetchError(null);
    try {
      const data = await fetchWeather(profile.weather_lat, profile.weather_lon);
      if (data.pressure !== null) setPressure(data.pressure.toString());
      if (data.temperature !== null) setTemperature(data.temperature.toString());
      if (data.weather) setWeather(data.weather);
    } catch {
      setWeatherFetchError('天気データの取得に失敗しました。');
    }
    setFetchingWeather(false);
  };

  // Auto-fetch weather on mount if location is set and not editing existing data
  useEffect(() => {
    if (hasLocation && !isEdit) {
      doFetchWeather();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    if (!user) {
      setError('ログインが必要です。');
      setSaving(false);
      return;
    }

    const input: HeadacheLogInput = {
      occurred_at: new Date(recordDate + 'T' + (initialData ? new Date(initialData.occurred_at).toTimeString().slice(0, 8) : new Date().toTimeString().slice(0, 8))).toISOString(),
      headache_level: hasHeadache ? headacheLevel : 0,
      stress_level: stressLevel,
      medication_taken: medicationTaken,
      time_of_day: timeOfDay,
      sleep_hours: sleepHours ? parseFloat(sleepHours) : null,
      meal_content: mealContent || null,
      memo: memo || null,
      pressure: pressure ? parseFloat(pressure) : null,
      weather: weather || null,
      temperature: temperature ? parseFloat(temperature) : null,
    };

    let result;
    if (isEdit && initialData) {
      result = await supabase.from('headache_logs').update(input).eq('id', initialData.id);
    } else {
      result = await supabase.from('headache_logs').insert({ ...input, user_id: user.id });
    }

    setSaving(false);

    if (result.error) {
      setError('保存に失敗しました。もう一度お試しください。');
      return;
    }

    onSaved();
  };

  const hasUnsavedData = !isEdit && (memo || mealContent || sleepHours);

  const handleCancel = () => {
    if (hasUnsavedData) {
      if (!window.confirm('入力中のデータがあります。破棄しますか？')) return;
    }
    onCancel();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Record date */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">記録日</label>
        <input
          type="date"
          value={recordDate}
          onChange={(e) => setRecordDate(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition"
        />
        <p className="text-xs text-slate-400 mt-1">{formatDateJP(recordDate + 'T00:00:00')}</p>
      </div>

      {/* Headache level */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <label className="block text-sm font-medium text-slate-700 mb-3">痛みの度合い</label>
        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => setHasHeadache(true)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
              hasHeadache ? 'bg-teal-700 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-500'
            }`}
          >
            頭痛あり
          </button>
          <button
            type="button"
            onClick={() => setHasHeadache(false)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
              !hasHeadache ? 'bg-teal-700 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-500'
            }`}
          >
            頭痛なし
          </button>
        </div>

        {hasHeadache && (
          <>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setHeadacheLevel(n)}
                  className={`flex-1 py-3 rounded-xl font-bold text-sm transition ${
                    headacheLevel === n
                      ? 'bg-teal-700 text-white shadow-md scale-105'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-xs text-slate-400">1 弱い</span>
              <span className="text-xs text-slate-400">5 とても痛い</span>
            </div>
          </>
        )}
      </div>

      {/* Stress level */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <label className="block text-sm font-medium text-slate-700 mb-3">ストレス度合い</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setStressLevel(n)}
              className={`flex-1 py-3 rounded-xl font-bold text-sm transition ${
                stressLevel === n
                  ? 'bg-teal-700 text-white shadow-md scale-105'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs text-slate-400">1 ほとんどない</span>
          <span className="text-xs text-slate-400">5 とても強い</span>
        </div>
      </div>

      {/* Medication */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-3">
          <Pill className="w-4 h-4 text-slate-500" />
          薬の服用
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMedicationTaken(true)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
              medicationTaken ? 'bg-teal-700 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-500'
            }`}
          >
            飲んだ
          </button>
          <button
            type="button"
            onClick={() => setMedicationTaken(false)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
              !medicationTaken ? 'bg-teal-700 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-500'
            }`}
          >
            飲んでいない
          </button>
        </div>
      </div>

      {/* Time of day */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-3">
          <Clock className="w-4 h-4 text-slate-500" />
          発生時間帯
        </label>
        <div className="flex gap-2">
          {Object.entries(TIME_OF_DAY_LABELS).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTimeOfDay(value)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
                timeOfDay === value
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Sleep */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
          <Moon className="w-4 h-4 text-slate-500" />
          睡眠時間
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            step="0.5"
            min="0"
            max="24"
            value={sleepHours}
            onChange={(e) => setSleepHours(e.target.value)}
            placeholder="例：7.5"
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition"
          />
          <span className="text-sm text-slate-500">時間</span>
        </div>
      </div>

      {/* Weather auto-fetch section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <div className="flex items-center gap-2 mb-3">
          <CloudSun className="w-5 h-5 text-teal-600" />
          <label className="text-sm font-medium text-slate-700">気象データ</label>
        </div>

        {hasLocation ? (
          <>
            {/* Current weather display */}
            <div className="rounded-xl bg-teal-50 p-4 mb-3">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-teal-600" />
                <span className="text-sm font-medium text-teal-800">{profile!.weather_city}</span>
                {fetchingWeather && (
                  <Loader2 className="w-4 h-4 text-teal-500 animate-spin ml-auto" />
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <div className="text-xs text-teal-500">天気</div>
                  <div className="text-sm font-bold text-teal-800">{weather || '—'}</div>
                </div>
                <div>
                  <div className="text-xs text-teal-500">気圧</div>
                  <div className="text-sm font-bold text-teal-800">{pressure ? `${pressure} hPa` : '—'}</div>
                </div>
                <div>
                  <div className="text-xs text-teal-500">気温</div>
                  <div className="text-sm font-bold text-teal-800">{temperature ? `${temperature} ℃` : '—'}</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={doFetchWeather}
              disabled={fetchingWeather}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 text-teal-700 text-sm font-semibold hover:bg-teal-100 transition disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {fetchingWeather ? '取得中...' : '最新の天気を取得'}
            </button>

            {weatherFetchError && (
              <div className="mt-3 px-3 py-2 rounded-lg bg-red-50 text-red-600 text-xs">{weatherFetchError}</div>
            )}
          </>
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-slate-400 mb-3">
              気象データを自動取得するには、設定画面で地点を設定してください。
            </p>
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-sm font-medium hover:bg-slate-200 transition"
            >
              <Settings className="w-4 h-4" />
              設定画面へ
            </button>
          </div>
        )}
      </div>

      {/* Meal content */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
          <Utensils className="w-4 h-4 text-slate-500" />
          食事内容
        </label>
        <textarea
          value={mealContent}
          onChange={(e) => setMealContent(e.target.value)}
          rows={2}
          placeholder="今日食べたものを入力してください"
          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition resize-none"
        />
      </div>

      {/* Memo */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2">
          <FileText className="w-4 h-4 text-slate-500" />
          メモ（任意）
        </label>
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          rows={3}
          placeholder="痛みの様子や、気づいたことを入力"
          maxLength={500}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition resize-none"
        />
        <div className="text-right text-xs text-slate-400 mt-1">{memo.length}/500</div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 text-red-600 text-sm">{error}</div>
      )}

      {/* Submit */}
      <Button type="submit" size="lg" className="w-full" disabled={saving}>
        {saving ? '保存中...' : '記録を保存する'}
      </Button>

      <button
        type="button"
        onClick={handleCancel}
        className="w-full text-center text-sm text-slate-400 hover:text-slate-600 py-2"
      >
        キャンセル
      </button>
    </form>
  );
}
