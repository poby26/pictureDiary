/**
 * @file date.ts
 * @description
 * 일기 고유 키("YYYY-MM-DD") 생성, 한국어 날짜 문자열 포맷팅,
 * 홈 화면 월간 달력(7열 그리드) 셀 배열 생성을 담당하는 날짜 유틸리티입니다.
 */

const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'] as const;

/** 월간 달력의 개별 날짜 칸 데이터 */
export interface CalendarCell {
  /** 일기 조회/라우팅 키로 사용하는 "YYYY-MM-DD" 문자열 */
  dateKey: string;
  /** 1~31 일자 숫자 */
  day: number;
  inCurrentMonth: boolean;
}

/** 1자리 숫자를 2자리 0-패딩 문자열로 변환 */
function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * 로컬 타임존 기준으로 "YYYY-MM-DD" 키를 반환합니다.
 * UTC 변환(`toISOString`) 시 한국 시간 자정 전후로 날짜가 하루 밀리는 문제를 방지하기 위해 로컬 Getter를 사용합니다.
 */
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
 * 해당 연/월의 달력 그리드(일~토 7열)를 생성합니다.
 * 1일 이전의 앞쪽 빈 칸과 마지막 날 이후의 뒤쪽 빈 칸은 `null`로 채워
 * 7열 Flex Wrap 레이아웃이 항상 정사각형 행 단위로 정렬되도록 보장합니다.
 */
export function buildMonthCalendar(
  year: number,
  month: number
): (CalendarCell | null)[] {
  // 해당 월 1일의 요일(0: 일요일 ~ 6: 토요일)과 말일 일수(다음 달 0일 트릭) 계산
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells: (CalendarCell | null)[] = [];
  // 1일 시작 요일 앞쪽을 빈 칸(null)으로 패딩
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

  // 마지막 주가 7칸 미만이 되지 않도록 뒤쪽을 빈 칸(null)으로 채움
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    for (let i = 0; i < 7 - remainder; i++) {
      cells.push(null);
    }
  }

  return cells;
}
