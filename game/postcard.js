// The greeting and name live only on this local canvas.
export async function savePostcard(name = '') {
  const who = Array.from(String(name).trim().replace(/\s+/gu, ' '))
    .slice(0, 24)
    .join('');
  const art = new Image();
  art.src = new URL('./art/A.webp', import.meta.url).href;
  await Promise.all([
    art.decode(),
    document.fonts.load('550 68px Wide', 'С Рождеством'),
    document.fonts.load('500 36px Onest', 'Снежный город'),
  ]);

  const canvas = document.createElement('canvas');
  const w = (canvas.width = art.naturalWidth);
  const h = (canvas.height = art.naturalHeight);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(art, 0, 0);
  const shade = ctx.createLinearGradient(0, 0, w * 0.56, 0);
  shade.addColorStop(0, '#071832f5');
  shade.addColorStop(0.52, '#091938e5');
  shade.addColorStop(0.78, '#091938ab');
  shade.addColorStop(1, '#09193800');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);

  const gold = '#ffdb91',
    cream = '#fff6e2';
  ctx.strokeStyle = '#ffdd91bc';
  ctx.lineWidth = 2;
  ctx.strokeRect(29, 29, w - 58, h - 58);
  function star(x, y, size) {
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    for (const [a, b] of [
      [0.75, 0],
      [0, 1],
      [-0.75, 0],
      [0, -1],
    ])
      ctx.quadraticCurveTo(x, y, x + size * a, y + size * b);
    ctx.fill();
  }
  for (const x of [29, w - 29]) for (const y of [29, h - 29]) star(x, y, 18);
  for (const [x, y, r] of [
    [455, 140, 21],
    [522, 201, 12],
    [583, 103, 30],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, 29);
    ctx.lineTo(x, y - r);
    ctx.stroke();
    star(x, y, r);
  }
  function line(text, y, size, ink, font = 'Onest') {
    ctx.fillStyle = ink;
    ctx.font = '540 ' + size + 'px ' + font;
    const scale = Math.min(1, 662 / ctx.measureText(text).width);
    if (scale < 1) ctx.font = '540 ' + size * scale + 'px ' + font;
    ctx.fillText(text, 92, y);
  }
  line('СНЕЖНЫЙ ГОРОД', 130, 24, gold, 'Wide');
  line(
    who ? 'С Рождеством,' : 'С Рождеством!',
    who ? 324 : 377,
    72,
    cream,
    'Wide',
  );
  if (who) line(who + '!', 417, 78, gold, 'Wide');
  const wishes = [
    'Пусть в доме пахнет мандаринами,',
    'а за столом соберутся все,',
    'по кому вы скучали.',
  ];
  wishes.forEach((s, i) => line(s, 509 + 49 * i, 36, cream));

  // One glowing light per house, six per district.
  for (let i = 0; i < 18; i++) {
    const x = 99 + 27 * i + 22 * Math.floor(i / 6);
    ctx.shadowColor = '#ffad39';
    ctx.shadowBlur = 15;
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(x, 741, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  line('Все 18 домов сияют!', 801, 33, gold, 'Wide');
  line('Clipmkr   ·   Суфлёр   ·   Тарелка', 855, 26, cream);

  const file = await new Promise((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  );
  if (!file) throw new Error('Не удалось создать открытку.');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'snow-city.png';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
