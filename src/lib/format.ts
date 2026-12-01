const MONTHS = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MONTHS_N = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
/** '2020-06-28' -> '28 июня 2020' (дата события, без времени). */
export function fmtDate(ymd: string | null | undefined): string {
  if (!ymd) return 'дата не указана';
  const [y, m, d] = ymd.slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
export function fmtDateShort(ymd: string): string {
  const [y, m, d] = ymd.slice(0, 10).split('-');
  return `${d}.${m}.${y}`;
}
export function fmtMonth(ymd: string): string {
  const [y, m] = ymd.slice(0, 10).split('-').map(Number);
  return `${MONTHS_N[m - 1]} ${y}`;
}
/** ISO UTC -> '28 июня 2020, 10:27 UTC' (дата публикации). */
export function fmtUtc(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${hh}:${mm} UTC`;
}
export function plural(n: number, one: string, few: string, many: string) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b > 1 && b < 5) return few;
  if (b === 1) return one;
  return many;
}
export const nf = (n: number) => n.toLocaleString('ru-RU');
