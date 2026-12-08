/**
 * 날짜 포맷팅 및 월간 달력 셀 생성 유틸리티
 */

const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'] as const;

export interface CalendarCell {
  dateKey: string; // "YYYY-MM-DD"
  day: number;
  inCurrentMonth: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** 로컬 타임존 기준 "YYYY-MM-DD" 반환 */
export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

/** "YYYY-MM-DD" -> Date (로컬 자정) */
export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** 예: "2026년 12월 7일 (월)" */
export function formatKoreanFullDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  const weekday = WEEKDAYS_KO[date.getDay()];
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${weekday})`;
}

/** 예: "2026.12.07 (월)" */
export function formatDotDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  const weekday = WEEKDAYS_KO[date.getDay()];
  return `${date.getFullYear()}.${pad2(date.getMonth() + 1)}.${pad2(date.getDate())} (${weekday})`;
}

/** 예: "2026년 12월" */
export function formatYearMonthLabel(year: number, month: number): string {
  return `${year}년 ${month}월`;
}

/** "YYYY-MM-DD"에서 "YYYY-MM" 추출 */
export function toMonthKey(dateKey: string): string {
  return dateKey.slice(0, 7);
}

/** "YYYY-MM" -> "YYYY년 M월" */
export function formatMonthKeyLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  return `${y}년 ${m}월`;
}

/**
 * 해당 연/월의 달력 그리드(일~토 7열) 생성
 * 앞뒤 빈 칸은 null로 반환하여 달력 레이아웃 정렬 유지
 */
export function buildMonthCalendar(
  year: number,
  month: number
): (CalendarCell | null)[] {
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells: (CalendarCell | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      dateKey: `${year}-${pad2(month)}-${pad2(day)}`,
      day,
      inCurrentMonth: true,
    });
  }

  const remainder = cells.length % 7;
  if (remainder !== 0) {
    for (let i = 0; i < 7 - remainder; i++) {
      cells.push(null);
    }
  }

  return cells;
}
