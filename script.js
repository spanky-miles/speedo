const $ = id => document.getElementById(id);
const R = 97;
const angle = f => -135 + 270 * f; // 0° = atas
const pt = (r, a) => [r * Math.sin(a * Math.PI / 180), -r * Math.cos(a * Math.PI / 180)];
const arc = (r, a, b) => `M${pt(r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${pt(r, b)}`;

function el(parent, tag, attrs, text) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  return parent.appendChild(e);
}

function gauge(id, labels, unit, unitY) {
  const g = $(id);
  // lingkaran dengan bagian bawah terpotong rata
  el(g, 'path', { class: 'face', d: `M-66 71A${R} ${R} 0 1 1 66 71Z` });
  el(g, 'path', { class: 'ring', d: arc(86, -135, 135) });
  labels.forEach((v, i) => {
    const a = angle(i / (labels.length - 1));
    const [x, y] = pt(70, a);
    el(g, 'path', { class: 'tick', d: `M${pt(86, a)}L${pt(80, a)}` });
    el(g, 'text', { x, y }, v);
  });
  const progress = el(g, 'path', { class: 'red' });
  const needle = el(g, 'line', { class: 'needle', x1: 0, y1: -28, x2: 0, y2: -84 });
  el(g, 'text', { class: 'unit', y: unitY }, unit);
  const big = el(g, 'text', { class: 'big', y: 56 }, '0');
  return {
    set(f, text) {
      f = Math.max(0, Math.min(1, f));
      needle.setAttribute('transform', `rotate(${angle(f)})`);
      progress.setAttribute('d', f > 0.005 ? arc(94, -135, angle(f)) : '');
      big.textContent = text;
    }
  };
}

const tach = gauge('tach', [0,1,2,3,4,5,6,7,8], 'RPM x1000', 0);
const speedo = gauge('speedo', [0,40,80,120,160,200,240,280,320], 'mph', 76);
el($('tach'), 'path', { class: 'red zone', d: arc(94, angle(7 / 8), 135) });

function bar(id, v) {
  v = Math.round(Math.max(0, Math.min(100, v)));
  $(id).style.width = v + '%';
  $(id + 'T').textContent = v + '%';
}

function update(d) {
  $('hud').style.display = d.show ? 'block' : 'none';
  if (!d.show) return;
  tach.set(d.rpm / 8, d.gear);
  speedo.set(d.mph / 320, Math.round(d.mph));
  bar('fuel', d.fuel);
  bar('body', d.body);
  $('miles').textContent = d.miles.toFixed(1) + ' Miles';
  $('lights').classList.toggle('on', d.lights);
  $('engine').classList.toggle('on', d.engine);
  $('belt').classList.toggle('on', d.belt);
  $('left').classList.toggle('on', (d.ind & 1) !== 0);
  $('right').classList.toggle('on', (d.ind & 2) !== 0);
}

addEventListener('message', e => update(e.data));

// pratinjau saat dibuka di browser biasa
if (!window.invokeNative) {
  document.body.style.background = '#555';
  update({ show: true, rpm: 1.8, mph: 0, gear: 1, fuel: 56, body: 100, miles: 87, lights: false, engine: false, belt: false, ind: 0 });
}
