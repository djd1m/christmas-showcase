export const stages = 6;
export const total = 18;
export const chapters = [
  {
    mode: 'A',
    name: 'Огни города',
    project: 'Clipmkr',
    color: '#ff9585',
    id: 'clip',
    start: 'Выберите первую фишку',
  },
  {
    mode: 'B',
    name: 'Рейс за подарками',
    project: 'Суфлёр',
    color: '#87ccff',
    id: 'rag',
    start: 'Найдите группу для отправки',
  },
  {
    mode: 'C',
    name: 'Хрустальный шар',
    project: 'Тарелка',
    color: '#6de9b5',
    id: 'tarelka',
    start: 'Нажмите стрелку у ряда',
  },
];
export const chapterOf = (index) =>
  Math.floor(Math.min(index, total - 1) / stages);
export const fields = (index) => [1, 1, 1, 2, 2, 3][index % stages];
export const initial = () => ({ done: 0, part: 0, shuffle: 0 });
const key = 'christmas-showcase.winter.v1';
const within = (value, max) =>
  Number.isInteger(value) && value >= 0 && value <= max;
export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (
      saved &&
      within(saved.done, total) &&
      within(saved.part, fields(saved.done) - 1) &&
      within(saved.shuffle, 9999)
    )
      return saved;
  } catch {}
  return initial();
}
export function save(state) {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
export function objective(mode, required) {
  if (mode === 'B')
    return (
      'Нажмите на группу из ' +
      required +
      ' или более одинаковых фишек. Считаются соседи по стороне.'
    );
  if (mode === 'C')
    return required === 3
      ? 'Сдвиньте ряд на одну клетку, чтобы собрать три одинаковые фишки по вертикали.'
      : 'Сдвиньте ряд и соберите от 4 фишек за ход. Считаются все вертикальные ряды от трёх.';
  return required === 3
    ? 'Поменяйте соседние фишки местами, чтобы собрать три одинаковые в ряд.'
    : 'Поменяйте соседние фишки и соберите от 4 за ход. Считаются все ряды от трёх.';
}
