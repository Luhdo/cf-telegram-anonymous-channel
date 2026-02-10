/** Returns a weighted random cooldown duration in minutes (1-120). */
export function getCoolDown(): number {
  const r = Math.random();

  if (r < 0.2) return 1;
  if (r < 0.7) return 2;
  if (r < 0.8) return 5;
  if (r < 0.9) return 10;
  if (r < 0.95) return 20;
  if (r < 0.99) return 60;
  return 120;
}

interface TimeRemaining {
  years: number;
  months: number;
  weeks: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Calculates the remaining time from now until `targetTimestamp` (ms). */
export function timeRemaining(targetTimestamp: number): TimeRemaining {
  let diff = targetTimestamp - Date.now();

  if (diff < 0) {
    return {
      years: 0,
      months: 0,
      weeks: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const msInSecond = 1000;
  const msInMinute = msInSecond * 60;
  const msInHour = msInMinute * 60;
  const msInDay = msInHour * 24;
  const msInWeek = msInDay * 7;
  const msInMonth = msInDay * 30.44;
  const msInYear = msInDay * 365;

  const years = Math.floor(diff / msInYear);
  diff -= years * msInYear;

  const months = Math.floor(diff / msInMonth);
  diff -= months * msInMonth;

  const weeks = Math.floor(diff / msInWeek);
  diff -= weeks * msInWeek;

  const days = Math.floor(diff / msInDay);
  diff -= days * msInDay;

  const hours = Math.floor(diff / msInHour);
  diff -= hours * msInHour;

  const minutes = Math.floor(diff / msInMinute);
  diff -= minutes * msInMinute;

  const seconds = Math.floor(diff / msInSecond);

  return { years, months, weeks, days, hours, minutes, seconds };
}
