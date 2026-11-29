import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, AlertCircle, MapPin, Search, Check, CloudSun } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { getCitySuggestions, fetchWeather, type GeoLocation } from '@/lib/weather';

export function SettingsPage() {
  const { profile, user, signOut, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [saving, setSaving] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Weather location state
  const [weatherQuery, setWeatherQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeoLocation[]>([]);
  const [weatherLocation, setWeatherLocation] = useState<GeoLocation | null>(
    profile?.weather_lat != null && profile?.weather_lon != null
      ? { city: profile.weather_city ?? '', lat: profile.weather_lat, lon: profile.weather_lon }
      : null
  );
  const [savingWeather, setSavingWeather] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [weatherTest, setWeatherTest] = useState<string | null>(null);
  const [testingWeather, setTestingWeather] = useState(false);

  const handleSaveName = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: displayName.trim() })
      .eq('id', user.id);
    setSaving(false);
    if (!error) {
      await refreshProfile();
      setEditing(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const handleWeatherSearch = (q: string) => {
    setWeatherQuery(q);
    setSuggestions(getCitySuggestions(q));
  };

  const handleSelectCity = (geo: GeoLocation) => {
    setWeatherLocation(geo);
    setWeatherQuery(geo.city);
    setSuggestions([]);
  };

  const handleSaveWeather = async () => {
    if (!user || !weatherLocation) return;
    setSavingWeather(true);
    setWeatherError(null);
    const { error } = await supabase
      .from('profiles')
      .update({
        weather_city: weatherLocation.city,
        weather_lat: weatherLocation.lat,
        weather_lon: weatherLocation.lon,
      })
      .eq('id', user.id);
    setSavingWeather(false);
    if (error) {
      setWeatherError('保存に失敗しました。');
      return;
    }
    await refreshProfile();
  };

  const handleTestWeather = async () => {
    if (!weatherLocation) return;
    setTestingWeather(true);
    setWeatherError(null);
    try {
      const data = await fetchWeather(weatherLocation.lat, weatherLocation.lon);
      setWeatherTest(
        `${weatherLocation.city}: ${data.weather ?? '不明'} / ${data.temperature ?? '—'}℃ / ${data.pressure ?? '—'}hPa`
      );
    } catch {
      setWeatherError('天気データの取得に失敗しました。');
    }
    setTestingWeather(false);
  };

  const initial = (profile?.display_name ?? 'U')[0];

  return (
    <div>
      <PageHeader title="設定" />

      <div className="px-4 py-5 max-w-2xl mx-auto space-y-4">
        {/* Account info */}
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-teal-100 flex items-center justify-center shrink-0">
              <span className="text-2xl font-bold text-teal-700">{initial}</span>
            </div>
            <div className="min-w-0">
              <div className="text-base font-bold text-slate-800">{profile?.display_name ?? 'ユーザー'}</div>
              <div className="text-sm text-slate-400 truncate">{user?.email}</div>
            </div>
          </div>
        </Card>

        {/* Weather location settings */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <CloudSun className="w-5 h-5 text-teal-600" />
            <h3 className="text-sm font-bold text-slate-700">気象データの地点設定</h3>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            お住まいの地域を設定すると、記録時に気圧・天気・気温を自動取得できます。
          </p>

          {/* Current location */}
          {weatherLocation && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-teal-50 mb-3">
              <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
              <span className="text-sm font-medium text-teal-800">{weatherLocation.city}</span>
            </div>
          )}

          {/* Search input */}
          <div className="relative">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={weatherQuery}
                  onChange={(e) => handleWeatherSearch(e.target.value)}
                  placeholder="都市名で検索（例：東京、大阪）"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition"
                />
              </div>
            </div>

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-white rounded-xl border border-slate-200 shadow-lg max-h-48 overflow-y-auto">
                {suggestions.map((s) => (
                  <button
                    key={`${s.lat}-${s.lon}`}
                    onClick={() => handleSelectCity(s)}
                    className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-slate-50 transition text-left"
                  >
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-sm text-slate-700">{s.city}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Test & Save buttons */}
          {weatherLocation && (
            <div className="flex gap-2 mt-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleTestWeather}
                disabled={testingWeather}
              >
                {testingWeather ? '取得中...' : 'テスト取得'}
              </Button>
              <Button
                size="sm"
                onClick={handleSaveWeather}
                disabled={savingWeather || !weatherLocation}
              >
                {savingWeather ? '保存中...' : '地点を保存'}
              </Button>
            </div>
          )}

          {weatherTest && (
            <div className="mt-3 px-3 py-2.5 rounded-xl bg-slate-50 text-sm text-slate-600">
              <span className="font-medium">取得結果: </span>{weatherTest}
            </div>
          )}

          {weatherError && (
            <div className="mt-3 px-3 py-2.5 rounded-xl bg-red-50 text-sm text-red-600">
              {weatherError}
            </div>
          )}
        </Card>

        {/* Account settings */}
        <Card>
          <h3 className="text-sm font-bold text-slate-700 mb-4">アカウント設定</h3>

          {/* Display name change */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <User className="w-4 h-4 text-slate-400" />
              表示名
            </div>
            {editing ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition"
                />
                <Button size="sm" onClick={handleSaveName} disabled={saving}>
                  {saving ? '保存中' : '保存'}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => { setEditing(false); setDisplayName(profile?.display_name ?? ''); }}>
                  キャンセル
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">{profile?.display_name ?? '未設定'}</span>
                <button
                  onClick={() => setEditing(true)}
                  className="text-sm font-semibold text-teal-700 hover:text-teal-800"
                >
                  変更
                </button>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 mt-4 pt-4">
            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 font-medium"
            >
              <LogOut className="w-4 h-4" />
              ログアウト
            </button>
          </div>
        </Card>
      </div>

      {/* Logout confirmation */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold text-slate-800">ログアウトしますか？</h3>
            </div>
            <p className="text-sm text-slate-500 mb-6">ログアウト後は再度ログインが必要です。</p>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setShowLogoutConfirm(false)}>
                キャンセル
              </Button>
              <Button className="flex-1 bg-red-500 hover:bg-red-600" onClick={handleLogout}>
                ログアウト
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
