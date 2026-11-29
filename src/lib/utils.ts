export function formatDateJP(iso: string): string {
  const d = new Date(iso);
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${weekdays[d.getDay()]}）`;
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  return `${d.getMonth() + 1}/${d.getDate()} ${weekdays[d.getDay()]}`;
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function toDateKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function todayKey(): string {
  return toDateKey(new Date().toISOString());
}

export const TIME_OF_DAY_LABELS: Record<string, string> = {
  morning: '朝',
  afternoon: '昼',
  evening: '夜',
};

export const HEADACHE_LEVEL_LABELS: Record<number, string> = {
  0: '頭痛なし',
  1: 'ほとんど痛くない',
  2: '軽い',
  3: '中程度',
  4: '強い',
  5: 'とても強い',
};

export const STRESS_LEVEL_LABELS: Record<number, string> = {
  1: 'ほとんど感じない',
  2: '少し感じる',
  3: '普通',
  4: '強い',
  5: 'とても強い',
};

export function getWeekRange(date = new Date()): { start: Date; end: Date; label: string } {
  const now = new Date(date);
  const day = now.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const start = new Date(now);
  start.setDate(now.getDate() + mondayOffset);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  const label = `${start.getMonth() + 1}/${start.getDate()}〜${end.getMonth() + 1}/${end.getDate()}`;
  return { start, end, label };
}

export function getMonthDays(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startWeekday = firstDay.getDay();
  const startMondayOffset = startWeekday === 0 ? -6 : 1 - startWeekday;

  const days: (Date | null)[] = [];
  const calStart = new Date(firstDay);
  calStart.setDate(1 + startMondayOffset);

  const totalCells = Math.ceil((lastDay.getDate() - startMondayOffset) / 7) * 7;
  for (let i = 0; i < totalCells; i++) {
    const d = new Date(calStart);
    d.setDate(calStart.getDate() + i);
    if (d.getMonth() === month) {
      days.push(d);
    } else {
      days.push(null);
    }
  }
  return days;
}
