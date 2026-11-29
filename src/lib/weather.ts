export type WeatherData = {
  pressure: number | null;
  temperature: number | null;
  weather: string | null;
};

export type GeoLocation = {
  city: string;
  lat: number;
  lon: number;
};

const JAPAN_CITIES: { name: string; lat: number; lon: number }[] = [
  { name: '札幌', lat: 43.06, lon: 141.35 },
  { name: '仙台', lat: 38.27, lon: 140.87 },
  { name: '東京', lat: 35.68, lon: 139.76 },
  { name: '横浜', lat: 35.45, lon: 139.64 },
  { name: '名古屋', lat: 35.18, lon: 136.91 },
  { name: '京都', lat: 35.01, lon: 135.68 },
  { name: '大阪', lat: 34.69, lon: 135.50 },
  { name: '神戸', lat: 34.69, lon: 135.19 },
  { name: '広島', lat: 34.40, lon: 132.46 },
  { name: '岡山', lat: 34.66, lon: 133.93 },
  { name: '松山', lat: 33.84, lon: 132.77 },
  { name: '高松', lat: 34.35, lon: 134.04 },
  { name: '福岡', lat: 33.59, lon: 130.42 },
  { name: '熊本', lat: 32.79, lon: 130.74 },
  { name: '鹿児島', lat: 31.58, lon: 130.56 },
  { name: '那覇', lat: 26.21, lon: 127.68 },
  { name: '金沢', lat: 36.56, lon: 136.65 },
  { name: '新潟', lat: 37.91, lon: 139.02 },
  { name: '静岡', lat: 34.98, lon: 138.38 },
  { name: '宇都宮', lat: 36.56, lon: 139.88 },
  { name: '千葉', lat: 35.61, lon: 140.12 },
  { name: '埼玉（さいたま）', lat: 35.86, lon: 139.65 },
  { name: '長野', lat: 36.65, lon: 138.18 },
  { name: '岐阜', lat: 35.40, lon: 136.76 },
  { name: '三重（津）', lat: 34.73, lon: 136.51 },
  { name: '和歌山', lat: 34.23, lon: 135.17 },
  { name: '鳥取', lat: 35.50, lon: 134.24 },
  { name: '島根（松江）', lat: 35.47, lon: 133.05 },
  { name: '山口', lat: 34.19, lon: 131.47 },
  { name: '徳島', lat: 34.07, lon: 134.56 },
  { name: '高知', lat: 33.56, lon: 133.53 },
  { name: '佐賀', lat: 33.25, lon: 130.30 },
  { name: '長崎', lat: 32.74, lon: 129.87 },
  { name: '大分', lat: 33.24, lon: 131.61 },
  { name: '宮崎', lat: 31.91, lon: 131.42 },
];

export function getCitySuggestions(query: string): GeoLocation[] {
  if (!query.trim()) return [];
  const q = query.trim();
  const matches = JAPAN_CITIES.filter((c) => c.name.includes(q) || q.includes(c.name));
  return matches.slice(0, 8).map((c) => ({ city: c.name, lat: c.lat, lon: c.lon }));
}

export function getCityList(): { name: string; lat: number; lon: number }[] {
  return JAPAN_CITIES;
}

function weatherCodeToString(code: number): string {
  if (code === 0) return '晴れ';
  if (code <= 3) return 'くもり';
  if (code <= 48) return '霧';
  if (code <= 67) return '雨';
  if (code <= 77) return '雪';
  if (code <= 82) return '雨';
  if (code <= 99) return '雷雨';
  return 'くもり';
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,pressure_msl,weather_code`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('天気データの取得に失敗しました');
  const data = await res.json();
  const current = data.current;
  return {
    pressure: current.pressure_msl ? Math.round(current.pressure_msl * 10) / 10 : null,
    temperature: current.temperature_2m ? Math.round(current.temperature_2m * 10) / 10 : null,
    weather: current.weather_code !== undefined ? weatherCodeToString(current.weather_code) : null,
  };
}
