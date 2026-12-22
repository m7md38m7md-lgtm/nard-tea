/* نرد تي — مشهد الكاونتر المتحرك (كاونتر المحل نفسه من صوره).
   ساعة واحدة مدتها 36 ثانية (حركة الزبون customerJourney) تقود كل شي: خطوات الزبون وثوبه، المعلم الثاني، يد الكاشير، وكاميرا الجوال.
   الأماكن بوحدات المشهد: العرض 1600، ومن -104 فوق إلى 452 تحت. والوقت بالمية من الدورة.
   مكتوب باليد بدون أي مكتبة. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const bar = document.querySelector('.hero-counter');
  const hero = $('top'), scene = $('shop-scene'), customer = $('customer-pair');
  if (!bar || !hero || !scene || !customer) return;
  const root = document.documentElement;
  const narrow = matchMedia('(max-width: 767px)');
  /* الحركة موقوفة لما يكون على <html> الصنف no-motion (زر الإيقاف، أو إعداد الجهاز مع motion: 'auto') */
  const reduced = { get matches() { return root.classList.contains('no-motion'); } };
  const TOP = -104, HIGH = 556, WIDE = 1600;
  let manual = false, frame = 0, scale = .66, side = 0, width = 390, limit = 0, journey, now = 0;

  /* ---------- أدوات مشتركة ---------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const soft = s => s * s * (3 - 2 * s);
  const between = (p, a, b) => soft(clamp((p - a) / (b - a), 0, 1));
  const n = v => +v.toFixed(2);
  const cache = new Map();
  const set = (el, name, value) => {
    const key = cache.get(el) || {}; cache.set(el, key);
    if (key[name] !== value) { key[name] = value; if (value === null) el.removeAttribute(name); else el.setAttribute(name, value); }
  };
  const show = (el, on) => set(el, 'visibility', on ? 'inherit' : 'hidden');
  /* محطات: [الوقت، قيم…، 1 = يمر بدون ما يوقف] */
  function at(keys, p, size) {
    let i = 1;
    while (i < keys.length - 1 && keys[i][0] < p) i++;
    const a = keys[i - 1], b = keys[i], span = b[0] - a[0], s = clamp((p - a[0]) / span, 0, 1);
    const speed = (k, c) => keys[k][size + 1] ? (keys[k + 1][c] - keys[k - 1][c]) / (keys[k + 1][0] - keys[k - 1][0]) * span : 0;
    const h = soft(s), out = s * (1 - s) * (1 - s), into = -s * s * (1 - s), v = [];
    for (let c = 1; c <= size; c++) v.push(a[c] + (b[c] - a[c]) * h + speed(i - 1, c) * out + speed(i, c) * into);
    return v;
  }

  /* ---------- زر إيقاف / تشغيل الحركة: يوقف حركة الصفحة كلها ويتذكر الاختيار ---------- */
  const motionButton = $('barMotionToggle');
  function updateBarLabels() {
    if (!motionButton) return;
    const off = reduced.matches;
    $('barMotionLabel').textContent = off ? 'تشغيل الحركة' : 'إيقاف الحركة';
    $('barMotionIcon').textContent = off ? '▷' : 'Ⅱ';
    motionButton.setAttribute('aria-pressed', String(off));
  }
  if (motionButton) {
    updateBarLabels();
    motionButton.addEventListener('click', () => {
      const off = !reduced.matches;
      root.classList.toggle('no-motion', off);
      try { localStorage.setItem('nard-motion', off ? 'off' : 'on'); } catch (_) { /* ignore */ }
      updateBarLabels();
    });
  }

  /* أوقف الحركة لما يختفي المشهد عن الشاشة */
  let heroVisible = true;
  const updateMotionVisibility = () => hero.classList.toggle('motion-idle', !heroVisible || document.hidden);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; updateMotionVisibility(); }).observe(hero);
  }
  document.addEventListener('visibilitychange', updateMotionVisibility);

  /* ============================================================
     الزبون: نفس شخصية المالك (الشماغ «بنت البكار»)، يدخل من اليمين، يطلب عند الكاشير، ويستلم كيسه عند الصاج
     ============================================================ */
  const ORDER = 1175, PICKUP = 580, STILL = 1345, SIZE = 1.12;   // وين يوقف، وتكبيره في الرسمة
  let enter = 1690, leave = -240;
  const guest = (() => {
    const part = s => customer.querySelector(s);
    const body = part('.customer-step'), frontFoot = part('.customer-leg-front'), backFoot = part('.customer-leg-back');
    const frontArm = part('.customer-arm-front'), backArm = part('.customer-arm-back'), head = part('.customer-head'), sway = part('.customer-bag-sway');
    const cloth = $('guest-thobe-silhouette'), folds = $('guest-thobe-folds'), hem = $('guest-thobe-hem');
    const mouth = $('guest-mouth-shape'), lip = $('guest-lower-lip');
    const carry = part('.customer-carry-limb'), sleeve = part('.customer-carry-sleeve');
    const carryCloth = $('customer-carry-cloth'), carryShadow = $('customer-carry-shadow'), carryCrease = $('customer-carry-crease');
    let carryTransform, standing = false, quiet = false;

    function position(p) {
      if (p < .12) return enter + (ORDER - enter) * p / .12;
      if (p < .28) return ORDER;
      if (p < .46) return ORDER + (PICKUP - ORDER) * (p - .28) / .18;
      if (p < .76) return PICKUP;
      if (p < .96) return PICKUP + (leave - PICKUP) * (p - .76) / .2;
      return leave;
    }
    function expression(p) {
      const ordering = p > .12 && p < .25 && !reduced.matches;
      if (!ordering && quiet) return;
      quiet = !ordering;
      const time = (p - .12) * 36;
      let speech = 0, incline = 0;
      if (ordering) {
        // جمل قصيرة بينها وقفات استماع، على ساعة الرحلة نفسها
        for (const [start, end] of [[.25, 1.35], [1.7, 2.8], [3.15, 4.25]]) speech = Math.max(speech, soft(clamp(Math.min((time - start) / .16, (end - time) / .16), 0, 1)));
        speech *= .12 + .88 * (.5 - .5 * Math.cos(time * Math.PI * 6.4));
        incline = soft(Math.min(1, (p - .12) / .012, (.25 - p) / .012)) * (-1.4 + .65 * Math.sin(time * 4.1));
      }
      set(mouth, 'd', `M-8 48.7 Q-1.5 49.1 5 48.7 Q-1.5 ${(49.5 + speech * 5).toFixed(3)} -8 48.7Z`);
      set(lip, 'transform', `translate(0 ${(speech * .9).toFixed(3)})`);
      set(head, 'transform', `rotate(${incline.toFixed(3)} 0 58)`);
    }
    // كم اليد اللي تاخذ الكيس يمشي مع حركتها
    function alignSleeve() {
      const transform = getComputedStyle(carry).transform;
      if (transform === carryTransform) return;
      carryTransform = transform;
      const rotation = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform);
      const angle = Math.atan2(rotation.b, rotation.a) * 180 / Math.PI, lowered = clamp(-angle / 80, 0, 1);
      const mix = (raised, down) => raised + (down - raised) * lowered;
      const point = (rx, ry, dx, dy) => `${mix(rx, dx).toFixed(2)} ${mix(ry, dy).toFixed(2)}`;
      const arm = new DOMMatrix().translate(-28, 73).multiply(rotation).translate(28, -73);
      const cuff = (x, y) => { const q = new DOMPoint(x, y).matrixTransform(arm); return `${q.x.toFixed(2)} ${q.y.toFixed(2)}`; };
      set(sleeve, 'transform', `rotate(${-angle} -28 73)`);
      set(carryCloth, 'd', `M-28 74 C-39 74 -44 85 ${point(-48, 94, -45, 101)} Q${point(-55, 102, -50, 111)} ${point(-65, 94, -50, 119)} Q${point(-85, 84, -48, 137)} ${cuff(-103, 68)} L${cuff(-104, 83)} Q${point(-86, 103, -31, 137)} ${point(-63, 112, -32, 124)} Q${point(-46, 115, -26, 112)} ${point(-36, 100, -25, 99)} Q-19 88 -21 82 Q-23 76 -28 74Z`);
      set(carryShadow, 'd', `M-29 92 Q${point(-46, 109, -37, 112)} ${point(-63, 108, -36, 125)} Q${point(-85, 97, -34, 138)} ${cuff(-104, 79)} L${cuff(-104, 84)} Q${point(-84, 106, -39, 140)} ${point(-63, 113, -42, 123)} Q${point(-45, 116, -41, 108)} -29 92Z`);
      set(carryCrease, 'd', `M${point(-62, 102, -46, 116)} Q${point(-58, 100, -40, 120)} ${point(-56, 96, -33, 117)} M${point(-58, 106, -45, 122)} Q${point(-53, 105, -40, 125)} ${point(-50, 101, -36, 123)}`);
    }
    function gait(p) {
      // خطوات كاملة عند كل محطة، عشان القدمين تثبت بدون قفزة
      let from = 0, length = 0;
      if (p < .12) { from = enter; length = enter - ORDER; }
      else if (p >= .28 && p < .46) { from = ORDER; length = ORDER - PICKUP; }
      else if (p >= .76 && p < .96) { from = PICKUP; length = PICKUP - leave; }
      if (!length && standing) return;
      standing = !length;
      const distance = length ? from - position(p) : 0, stride = length ? length / Math.max(1, Math.round(length / 102)) : 1;
      const phase = distance / stride % 1, blend = length ? clamp(Math.min(distance, length - distance) / 12, 0, 1) : 0;
      const bob = -.65 * (1 - Math.cos(phase * Math.PI * 4)) * blend;
      set(body, 'transform', `translate(0 ${bob.toFixed(3)})`);
      const foot = (el, q, rest) => {
        const swing = q >= .5, u = swing ? (q - .5) * 2 : q * 2, reach = stride / SIZE;
        // القدم الثابتة تبقى مكانها على الأرض، والثانية بس ترتفع
        const x = swing ? reach / 4 * Math.cos(u * Math.PI) : reach * (q - .25), lift = swing ? Math.sin(u * Math.PI) * 8 * blend : 0;
        set(el, 'transform', `translate(${(rest + (x - rest) * blend).toFixed(3)} ${(-lift - bob).toFixed(3)})`);
      };
      foot(frontFoot, phase, -18);
      foot(backFoot, (phase + .5) % 1, 18);
      const swing = Math.sin(phase * Math.PI * 2) * blend, s = swing * 2.2;
      frontArm.style.transform = `rotate(${(-swing * 3).toFixed(3)}deg)`;
      backArm.style.transform = `rotate(${(swing * 3).toFixed(3)}deg)`;
      sway.style.transform = `rotate(${(swing * 2.4).toFixed(3)}deg)`;
      set(cloth, 'd', `M-12 57 Q-30 58 -39 74 Q-31 113 -29 160 L-32 214 Q${n(-35 + s)} 268 ${n(-38 + s)} 309 Q${n(s)} 314 ${n(38 + s)} 309 Q${n(36 + s)} 260 32 211 L29 158 Q32 111 39 77 Q29 61 15 57Z`);
      set(folds, 'd', `M-14 163 Q${n(-24 + s)} 238 ${n(-21 + s)} 311 L${n(-16 + s)} 311 Q${n(-20 + s)} 244 -14 163Z M9 172 Q${n(8 + s)} 236 ${n(15 + s)} 312 L${n(20 + s)} 311 Q${n(12 + s)} 240 9 172Z`);
      set(hem, 'd', `M${n(-36 + s)} 306 Q${n(s)} 311 ${n(36 + s)} 306`);
    }
    return { position, move(p) { alignSleeve(); gait(p); expression(p); } };
  })();

  /* ============================================================
     يدين المعلمين: كل يد لها كتف وكوع ومعصم، والغرض اللي بيده يمشي مع كفه
     الوضعية: [مكان الكف x y، اتجاه الأصابع بالدرجات، الكوع (1 لبرا، -1 لداخل)]
     ============================================================ */
  const limb = side => {
    const el = $(side), one = name => el.querySelector(`.arm-${name}`);
    return {
      el, right: /right/.test(side), upper: one('upper'), fore: one('fore'), joint: one('joint'), shade: one('shade'), cuff: one('cuff'), hand: one('hand'),
      cloth: one('cloth'), crease: one('crease'), stitch: one('stitch'), hem: one('hem'), hands: [...el.querySelectorAll('[data-hand]')]
    };
  };
  const taper = (ax, ay, ra, bx, by, rb) => {
    const d = Math.hypot(bx - ax, by - ay) || 1, x = -(by - ay) / d, y = (bx - ax) / d;
    return `M${n(ax + x * ra)} ${n(ay + y * ra)} A${ra} ${ra} 0 0 1 ${n(ax - x * ra)} ${n(ay - y * ra)} L${n(bx - x * rb)} ${n(by - y * rb)} A${rb} ${rb} 0 0 1 ${n(bx + x * rb)} ${n(by + y * rb)}Z`;
  };
  function draw(arm, [x, y, turn, out], grip) {
    const sx = arm.right ? 99.6 : 20.4, sy = 97.2, rad = turn * Math.PI / 180;
    const wx = x - 10 * Math.cos(rad), wy = y - 10 * Math.sin(rad), dx = wx - sx, dy = wy - sy, d = Math.hypot(dx, dy) || 1;
    const grow = Math.max(1, d / 54), u = 29 * grow, f = 25.5 * grow, along = (u * u - f * f + d * d) / (2 * d);
    const high = Math.sqrt(Math.max(0, u * u - along * along)) * out * (arm.right ? 1 : -1);
    const ex = sx + dx / d * along + dy / d * high, ey = sy + dy / d * along - dx / d * high;
    const ul = Math.hypot(ex - sx, ey - sy) || 1, fl = Math.hypot(wx - ex, wy - ey) || 1, ux = (ex - sx) / ul, uy = (ey - sy) / ul, fx = (wx - ex) / fl, fy = (wy - ey) / fl;
    set(arm.upper, 'd', taper(sx, sy, 6.8, ex, ey, 6.2));
    set(arm.fore, 'd', taper(ex, ey, 6.2, wx, wy, 4.8));
    set(arm.joint, 'd', taper(ex - ux * 3.4, ey - uy * 3.4, 5.85, ex + fx * 3.6, ey + fy * 3.6, 5.6));
    // الظل على الجهة البعيدة عن الإضاءة (النور من فوق يسار)
    const away = -fy * .5 + fx * .86, s = away > 0 ? 1 : -1, k = Math.min(1, Math.abs(away) * 1.6), px = -fy * s, py = fx * s;
    const p = (o, r) => `${n(o[0] + px * r)} ${n(o[1] + py * r)}`, E = [ex + fx * 2, ey + fy * 2], W = [wx, wy];
    set(arm.shade, 'd', `M${p(E, 5.8)} L${p(W, 4.45)} L${p(W, 4.45 - 2.8 * k)} Q${p([(ex + wx) / 2, (ey + wy) / 2], 5.2 - 3.4 * k)} ${p(E, 5.8)}Z`);
    const flip = arm.right ? ' scale(1 -1)' : '';
    set(arm.cuff, 'transform', `translate(${n(wx)} ${n(wy)}) rotate(${n(Math.atan2(-fy, -fx) * 180 / Math.PI)})${flip}`);
    set(arm.hand, 'transform', `translate(${n(wx)} ${n(wy)}) rotate(${n(turn)})${flip}`);
    for (const hand of arm.hands) show(hand, hand.dataset.hand === grip);
    // الكم: مدوّر على الكتف، وطرفه فوق الكوع بشوي مثل بولو المحل
    const L = Math.max(15, 26 * Math.min(1, ul / 29)), R = 8.7, H = 9.3, q = (a, b) => `${n(sx + ux * a - uy * b)} ${n(sy + uy * a + ux * b)}`;
    set(arm.cloth, 'd', `M${q(0, R)} C${q(L * .45, R + .6)} ${q(L * .8, H)} ${q(L, H)} Q${q(L + 1.9, 0)} ${q(L, -H)} C${q(L * .8, -H)} ${q(L * .45, -R - .6)} ${q(0, -R)} A${R} ${R} 0 0 0 ${q(0, R)}Z`);
    set(arm.crease, 'd', `M${q(1.5, R - 3.4)} Q${q(L * .5, R - 4.8)} ${q(L - 3.2, H - 2.8)} M${q(3, -1)} Q${q(L * .5, .6)} ${q(L - 4, 1.4)}`);
    set(arm.stitch, 'd', `M${q(L - 2.5, H)} Q${q(L - .6, 0)} ${q(L - 2.5, -H)}`);
    set(arm.hem, 'd', `M${q(L, H)} Q${q(L + 1.9, 0)} ${q(L, -H)}`);
  }

  /* ---------- الكاشير: يده على جهازه، وقارئ البطاقة يطلع للزبون وقت الطلب (CSS) ---------- */
  const cashier = (() => {
    const arms = [limb('cashier-arm-left'), limb('cashier-arm-right')], head = $('cashier-head');
    const LEFT = [
      [0, 57, 141, 18, .9], [11, 57, 141, 18, .9], [12.6, 60, 137, 12, .9], [25, 60, 137, 12, .9], [27, 57, 141, 18, .9], [44, 57, 141, 18, .9],
      [46, 40, 146, 30, .8], [50, 48, 147, 22, .8], [54, 40, 146, 30, .8], [57, 57, 141, 18, .9], [100, 57, 141, 18, .9]
    ];
    const LOOK = [[0, 2.5], [10.5, 2.5], [12.5, 5], [25, 5], [28, -4], [37, -4], [41, 1], [45, -2.5], [55, -2.5], [58, 1], [72, -3], [78, -3], [84, 2.5], [100, 2.5]];
    return p => {
      const pose = at(LEFT, p, 4);
      // يدق الطلب على الشاشة
      if (p > 12.6 && p < 25) pose[1] += 2.6 * Math.max(0, Math.sin((p - 12.6) * 2.9)) * Math.min(1, (p - 12.6) / .4, (25 - p) / .4);
      draw(arms[0], pose, 'rest');
      draw(arms[1], [92, 132, 110, 1], 'rest');
      set(head, 'transform', `rotate(${n(at(LOOK, p, 1)[0])} 60 77)`);
    };
  })();

  /* ---------- المعلم الثاني ----------
     القصة: يقلب المدورة على الصاج ← ينزّل المقلب ويروح لمكينة الشاي ← ياخذ كوب ويصب الشاي من فوق ← يغطيه
     ← يلف ويغلّف (يبان NARD على ظهره) ← يطلع بالكيس ← يسلّمه للزبون ← يرجع للصاج */
  const helper = (() => {
    const SIZE = .86, HEAD = 36, HALF = 51.6;                     // تكبيره، ومكان راسه، ونص عرضه
    const WALK = [[0, 408], [19.6, 408], [26, 636], [42.4, 636], [47.9, 425], [62, 425], [67, 372], [75.6, 372], [79.6, 408], [100, 408]];
    const BREAD = [41, 121, 50, 1], UNDER = [45.5, 126, 46, 1], UP = [46, 113, 26, 1], REST = [6.5, 153.3, 8, 1], SIDE = [8, 160, 93, 1], IDLE = [112.5, 160, 87, 1];
    const POT = [83.36, 132.86, 180, 1], POUR = [110.2, 68.35, 140, 1], CUP = [61.4, 140.3, 8, 1], WITH = [24, 118, 8, 1], GIVE = [141.6, 123.7, 14, -.6], CHEST = [62, 87, 176, 1];
    const LEFT = [
      [0, ...BREAD], [4.1, ...BREAD], [4.75, ...UNDER], [5.4, ...UP, 1], [6.4, ...BREAD], [12.6, ...BREAD], [13.25, ...UNDER], [13.9, ...UP, 1], [14.9, ...BREAD], [17.2, ...BREAD],
      [18.9, ...REST], [19.3, ...REST], [20.1, 5, 134, 60, 1, 1], [21.6, ...SIDE], [25, ...SIDE], [26.3, 34, 188, 60, 1], [26.6, 34, 188, 60, 1], [27.9, ...CUP], [37.2, ...CUP],
      [38.7, 34, 114, 6, 1], [42.2, 34, 114, 6, 1], [43.6, ...WITH], [55, ...WITH], [56, ...SIDE], [78.9, ...SIDE], [80.1, 5, 134, 60, 1, 1], [81.2, ...REST], [81.5, ...REST], [83.2, ...BREAD],
      [84.9, ...BREAD], [85.55, ...UNDER], [86.2, ...UP, 1], [87.2, ...BREAD], [93.1, ...BREAD], [93.75, ...UNDER], [94.4, ...UP, 1], [95.4, ...BREAD], [100, ...BREAD]
    ];
    const RIGHT = [
      [0, ...IDLE], [25.2, ...IDLE], [26.8, ...POT], [27.6, ...POT], [29.1, 91, 94, 180, 1, 1], [30.5, ...POUR], [36.7, ...POUR], [38, 91, 94, 180, 1, 1], [39.3, ...POT], [39.6, ...POT],
      [40.1, 90, 124, 176, 1, 1], [41, 44, 92, 172, 1], [41.6, 44, 92, 172, 1], [43.2, ...IDLE], [54, ...IDLE], [55, ...CHEST], [61.6, ...CHEST],
      [67.2, 98, 74, 60, 1, 1], [71.6, ...GIVE], [72.4, ...GIVE], [74, 119, 116, 40, .4, 1], [75.6, ...IDLE], [100, ...IDLE]
    ];
    // وش بيده؟ (من وقت إلى وقت)
    const HELD = [[[0, 19.3, 'spatula'], [26.45, 41.3, 'cup'], [41.3, 55, 'lidded'], [81.2, 100, 'spatula']], [[27.5, 39.45, 'kettle'], [54, 72, 'bag']]];
    const GRIP = { spatula: 'fist', cup: 'hold', lidded: 'hold', kettle: 'fist', bag: 'fist' };
    // متى تكون اليد فوق الكاونتر (المقلب تحت المدورة، والكيس فوق كل شي)، والباقي وراه
    const FRONT = [[[0, 20.1], [80.1, 100]], [[67.6, 74.3]]];
    const FLIPS = [4.75, 13.25, 85.55, 93.75], FLIGHT = 1.25;
    const LOOK = [[0, 4], [17, 4], [19, -5], [21, 3], [27, 3], [29.5, -2], [38, -2], [40, -4], [42, 0], [44, -4], [48, -2], [56.5, 0], [62, 0], [68, 3], [70.5, 6], [73.5, 6], [76, 2], [80, -5], [82.5, 4], [100, 4]];

    const inside = (ranges, p) => ranges.find(([a, b]) => p >= a && p < b);
    const arms = [limb('helper-arm-left'), limb('helper-arm-right')], sets = [$('helper-set-left'), $('helper-set-right')], pour = $('tea-pour');
    const behind = $('hands-behind'), front = [$('hands-low'), $('hands-front')], rigs = [...scene.querySelectorAll('.helper-rig')];
    const facing = scene.querySelector('.helper-front'), away = scene.querySelector('.helper-back');
    const heads = [facing, away].map(el => el.querySelector('.helper-turn-head')), look = facing.querySelector('.helper-head'), nape = away.querySelector('.helper-nape'), busy = away.querySelector('.helper-back-arms');
    const tools = sets.map(el => [...el.querySelectorAll('[data-tool]')]);
    const kettleSide = behind.querySelector('.kettle-side'), kettleFront = behind.querySelector('.kettle-front'), bagSize = behind.querySelector('.bag-size');
    const stream = pour.querySelector('.pour-stream'), shine = pour.querySelector('.pour-shine'), splash = pour.querySelector('.pour-splash');
    const pot = $('pot-3'), tea = scene.querySelectorAll('.cup-tea'), spare = $('spatula-rest');
    const bread = $('bread'), rim = bread.querySelector('.bread-rim'), face = bread.querySelector('.bread-face'), sides = [...bread.querySelectorAll('[data-face]')], shadow = $('bread-shadow');
    let depth = '';

    // وين هو، وكم مشى من الخطوة: المشي يهز الجسم واليدين
    function walk(p) {
      let i = 1;
      while (i < WALK.length - 1 && WALK[i][0] < p) i++;
      const [t0, a] = WALK[i - 1], [t1, b] = WALK[i], length = Math.abs(b - a);
      if (!length) return [a, 0, 0];
      const done = length * soft(clamp((p - t0) / (t1 - t0), 0, 1)), steps = Math.max(1, Math.round(length / 40)), q = steps * done / length;
      return [a + Math.sign(b - a) * done, -.75 * (1 - Math.cos(q * Math.PI * 2)), Math.sin(q * Math.PI) * clamp(Math.min(done, length - done) / 16, 0, 1)];
    }
    // يلف: الجسم يضيق لنصه (كأنه بجنبه) وهنا يتبدل الوجه بالظهر
    function turning(p) {
      const spin = (a, b) => { const s = clamp((p - a) / (b - a), 0, 1); return s < .5 ? [1 - .5 * (2 * s) ** 2, false] : [.5 + .5 * (1 - (2 - 2 * s) ** 2), true]; };
      if (p < 48.2 || p >= 57.4) return [1, false];
      if (p < 50) return spin(48.2, 50);
      if (p < 55.6) return [1, true];
      const [size, half] = spin(55.6, 57.4);
      return [size, !half];
    }
    // المدورة تطير وتنقلب، ووجهها الذهبي يبان كامل وهي بالهوا
    function flip(p) {
      const count = FLIPS.filter(t => p >= t + FLIGHT).length, start = FLIPS.find(t => p >= t && p < t + FLIGHT), q = start === undefined ? 0 : (p - start) / FLIGHT;
      const v = Math.sin((14.5 - 180 * q) * Math.PI / 180), high = Math.sin(q * Math.PI), top = (count + (v < 0 ? 1 : 0)) % 2, tall = n(Math.max(.03, Math.abs(v)));
      set(bread, 'transform', `translate(0 ${n(-23 * high)})`);
      set(rim, 'transform', `translate(0 ${n(2.6 * (1 - Math.abs(v)) / .75)}) scale(1 ${tall})`);
      set(face, 'transform', `scale(1 ${tall})`);
      sides.forEach((el, i) => show(el, i === top));
      set(shadow, 'opacity', n(.4 - .22 * high));
    }
    const move = p => {
      const [centre, bob, sway] = walk(p), [size, back] = turning(p), held = HELD.map(list => (inside(list, p) || [])[2]);
      const place = `translate(${n(centre - HALF)} ${n(HEAD + bob)}) scale(${SIZE})${size < 1 ? ` translate(60 0) scale(${n(size)} 1) translate(-60 0)` : ''}`;
      rigs.forEach(el => set(el, 'transform', place));
      show(facing, !back); show(away, back);
      heads.forEach(el => set(el, 'transform', size < 1 ? `translate(60 0) scale(${n(1 + (1 - size) * 1.1)} 1) translate(-60 0)` : null));
      set(look, 'transform', `rotate(${n(at(LOOK, p, 1)[0])} 60 77)`);
      if (back) {
        set(nape, 'transform', `rotate(${n(-3 * Math.sin((p - 48) * 1.5))} 60 77)`);
        set(busy, 'transform', `translate(0 ${n(-1.6 * (1 - Math.cos((p - 50) * 3.2)) * between(p, 49.6, 50.4) * (1 - between(p, 55, 55.8)))})`);
      }
      // اليدين
      const poses = [at(LEFT, p, 4), at(RIGHT, p, 4)];
      poses[0][0] += sway * (held[0] ? .9 : 3.4); poses[1][0] -= sway * (held[1] ? 1 : 3.4);
      if (held[1] === 'kettle' && p > 30.5 && p < 36.7) poses[1][2] += .7 * Math.sin((p - 30.5) * 4) * Math.min(1, p - 30.5, 36.7 - p);
      const order = [0, 1].map(i => (inside(FRONT[i], p) ? 'f' : 'b')).join('');
      if (order !== depth) {
        depth = order;
        [0, 1].forEach(i => (order[i] === 'f' ? front[i] : behind).append(sets[i]));
        behind.append(pour);
      }
      poses.forEach((pose, i) => {
        show(sets[i], !back);
        if (back) return;
        draw(arms[i], pose, held[i] ? GRIP[held[i]] : 'rest');
        for (const tool of tools[i]) {
          const on = tool.dataset.tool === held[i];
          show(tool, on);
          if (!on) continue;
          const [x, y, turn] = pose;
          set(tool, 'transform', held[i] === 'spatula' ? `translate(${n(x)} ${n(y)}) rotate(${n(turn)})` : held[i] === 'kettle' ? `translate(${n(x)} ${n(y)}) rotate(${n(turn - 180)})` : held[i] === 'bag' ? `translate(${n(x)} ${n(y)})` : `translate(${n(x)} ${n(y - 10.3)})`);
        }
      });
      // الإبريق: على المكينة وجهه لنا، ولما يرتفع يلف على جنبه ويبان فمه
      const open = between(p, 27.7, 29.1) * (1 - between(p, 38, 39.2));
      set(kettleSide, 'transform', `translate(-22 0) scale(${n(Math.max(.02, open))} 1) translate(22 0)`);
      show(kettleSide, open > .04);
      set(kettleFront, 'opacity', n(1 - Math.min(1, open * 1.6)));
      show(pot, !(p >= 27.5 && p < 39.45));
      // صب الشاي: خيط أحمر من فم الإبريق لين الكوب
      const pouring = !back && p >= 30.45 && p < 37;
      show(pour, pouring);
      if (pouring) {
        const rad = (poses[1][2] - 180) * Math.PI / 180, x = poses[1][0] - 50 * Math.cos(rad) + 16.3 * Math.sin(rad), y = poses[1][1] - 50 * Math.sin(rad) - 16.3 * Math.cos(rad);
        const end = 126, y0 = y + (end - y) * between(p, 36.5, 37), y1 = y + (end - y) * Math.min(1, ((p - 30.45) / .4) ** 2), m = (y0 + y1) / 2, w = 1.5 + .12 * Math.sin(p * 21);
        set(stream, 'd', `M${n(x - w)} ${n(y0)} Q${n(x - 1.1)} ${n(m)} ${n(x - .85)} ${n(y1)} L${n(x + .85)} ${n(y1)} Q${n(x + 1.1)} ${n(m)} ${n(x + w)} ${n(y0)}Z`);
        set(shine, 'd', `M${n(x - .3)} ${n(y0 + .6)} L${n(x - .2)} ${n(Math.max(y0 + .6, y1 - 1))}`);
        set(splash, 'transform', `translate(${n(x)} ${n(124.6 - .9 * Math.abs(Math.sin(p * 23)))})`);
        show(splash, p > 30.95 && p < 36.9);
      }
      tea.forEach(el => set(el, 'visibility', p >= 31.4 && p < 48 ? 'inherit' : 'hidden'));
      // الكيس يكبر وهو يقرّب من الزبون
      set(bagSize, 'transform', `scale(${n(1 + .302 * between(p, 68.4, 71.6))})`);
      show(spare, p >= 19.3 && p < 81.2);
      flip(p);
    };
    move.x = p => walk(p)[0];
    return move;
  })();

  /* ============================================================
     اضغط على أي شي بالكاونتر يوديك لقسمه، ولوحة خشبية صغيرة تعلّمك باسمه وأقل سعر فيه
     (نفس أزرار الأقسام اللي تحت المشهد، عشان كذا المشهد كله مخفي عن قارئ الشاشة)
     ============================================================ */
  const signs = (() => {
    const layer = $('scene-spots'), menu = window.NARD;
    if (!layer || !menu) return null;
    // [القسم، المكان: x y العرض الطول، رأس اللوحة: x y وجهتها، وكم تميل عن راسها عشان ما تغطي وجه أحد]
    const SPOTS = [
      ['madoora', 345, 130, 150, 66, 334, 176, 'left'], ['hot', 548, 116, 188, 160, 640, 216, 'down'], ['hot', 733, 72, 52, 124, 757, 70, 'up'], ['cold', 838, 28, 68, 98, 871, 26, 'up'],
      ['nuts', 868, 126, 44, 70, 888, 124, 'up', -66], ['games', 812, 148, 32, 50, 828, 156, 'up'], ['khaliya', 1114, 60, 50, 42, 1139, 46, 'up'], ['bakery', 1164, 60, 98, 42, 1212, 46, 'up'],
      ['kunafa', 1116, 103, 46, 52, 1141, 104, 'up'], ['luqaimat', 1163, 103, 36, 52, 1181, 104, 'up'], ['balah', 1200, 103, 35, 52, 1217, 104, 'up'], ['madoora', 1236, 103, 46, 52, 1257, 104, 'up'],
      ['lucky', 330, 208, 182, 136, 420, 346, 'down'], ['lucky', 28, -60, 244, 176, 150, 114, 'down'], ['games', 18, 262, 276, 164, 152, 262, 'up'], ['lucky', 1470, 330, 106, 98, 1527, 336, 'up']
    ];
    const TOUR = [0, 3, 6, 1, 7, 4, 8, 9, 12, 10, 11, 13, 14, 15], STAY = [2800, 2200, 1700], ROUND = 36000;   // دور اللوحات لحالها، وكم تبقى
    const word = {};
    for (const c of menu.categories) {
      const prices = c.items.flatMap(i => (i.sizes ? i.sizes.map(s => +s.price) : [+i.price])).filter(v => v > 0);
      const low = Math.min(...prices), high = Math.max(...prices);
      word[c.id] = [c.title, prices.length ? (low === high ? `${low} ريال` : `من ${low} ريال`) : ''];
    }
    word.lucky = ['محتار وش تطلب؟', 'ارمِ النرد'];

    const tag = document.createElement('div'), name = document.createElement('b'), price = document.createElement('span');
    tag.className = 'scene-tag'; tag.dir = 'auto';
    tag.append(name, price); layer.append(tag);
    const px = x => `${n(x / WIDE * 100)}%`, py = y => `${n((y - TOP) / HIGH * 100)}%`, sizes = new Map();
    const guestAt = p => (reduced.matches ? STILL : guest.position(p % 1)), during = stay => [0, 1, 2, 3, 4].map(k => now + stay * k / 4 / ROUND);
    let shown = -1, hovered = -1, turn = 0, timer = 0, run = 0;

    // مقاس اللوحة بعد ما ينترجم كلامها
    async function size(i) {
      const id = SPOTS[i][0], key = `${root.lang} ${id}`;
      if (tag.dataset.of !== key) {
        [name.textContent, price.textContent] = word[id]; tag.dataset.of = key;
        await null;
      }
      if (!sizes.has(key)) sizes.set(key, [tag.offsetWidth, tag.offsetHeight]);
      return sizes.get(key);
    }
    // وين تنحط: كاملة بالشاشة، وراسها على الشي، وما تغطي وجه أحد طول ما هي طالعة. ما لها مكان = null
    function seat(i, [w, h], stay) {
      const [, , , , , tx, ty, way, lean = 0] = SPOTS[i], half = w / scale / 2, tall = h / scale, gap = 7 / scale, tip = 18 / scale;
      const from = (bar.scrollLeft - side + 8) / scale + half, to = from + (width - 16) / scale - 2 * half, top = way === 'up' ? ty - gap - tall : way === 'down' ? ty + gap : ty - tall / 2;
      const base = way === 'left' ? tx - gap - half : tx, ideal = base + lean, low = Math.max(from, way === 'left' ? base : tx + tip - half), high = Math.min(to, way === 'left' ? base : tx - tip + half);
      const faces = [[946, 1001, 44, 109]];
      for (const p of during(stay)) { const g = guestAt(p), c = helper.x(p % 1 * 100); faces.push([g - 50, g + 58, 38, 170], [c - 27, c + 29, 45, 108]); }
      const taken = faces.filter(f => f[2] < top + tall && f[3] > top).map(f => [f[0] - half, f[1] + half]);
      const middle = [ideal, low, high, ...taken.flat()].filter(m => m >= low && m <= high && !taken.some(([a, b]) => m > a && m < b)).sort((a, b) => Math.abs(a - ideal) - Math.abs(b - ideal))[0];
      return middle === undefined ? (stay ? null : (clamp(ideal, from, Math.max(from, to)) - base) * scale) : (middle - base) * scale;
    }
    function hide() { shown = -1; tag.classList.remove('is-on'); }
    // stay: طالعة لحالها بالدور. بدونها: الزبون أشّر عليها بنفسه
    async function put(i, stay = 0) {
      if (i === shown) return true;
      hide(); shown = i;
      const box = await size(i);
      if (shown !== i) return true;
      const move = seat(i, box, stay);
      if (move === null) { shown = -1; return false; }
      const [, , , , , tx, ty, way] = SPOTS[i], end = box[0] / 2 - 15;
      tag.style.transition = 'none';                                                     // ما تنزلق من مكانها القديم
      tag.dataset.way = way; tag.style.left = px(tx); tag.style.top = py(ty);
      tag.style.setProperty('--move', `${n(move)}px`); tag.style.setProperty('--tip', `${n(clamp(-move, -end, end))}px`);
      tag.offsetWidth;
      tag.style.transition = '';
      tag.classList.add('is-on');
      return true;
    }
    function find(clientX, clientY, slack) {
      const q = scene.getBoundingClientRect(), x = (clientX - q.left - side) / scale, y = (clientY - q.top) / scale + TOP;
      let best = -1, near = slack / scale;
      SPOTS.forEach(([id, a, b, w, h], i) => {
        const d = Math.hypot(Math.max(a - x, 0, x - a - w), Math.max(b - y, 0, y - b - h));
        if (word[id] && (d < near || (d === 0 && near === 0))) { near = d; best = i; }
      });
      return best;
    }
    function open(i) {
      const id = SPOTS[i][0], chip = document.querySelector(`.chip[data-cat="${id}"]`), target = $(id);
      if (chip) chip.click(); else if (target) target.scrollIntoView({ block: 'start' });
    }
    // الشي نفسه باين بالشاشة، وما أحد يوقف قدامه
    function clear(i, stay) {
      const [, x, , w] = SPOTS[i], from = (bar.scrollLeft - side) / scale, to = from + width / scale;
      return x >= from && x + w <= to && during(stay).every(p => Math.abs(guestAt(p) - x - w / 2) > w / 2 + 60);
    }
    // كم باقي للكاميرا وهي واقفة (الجوال)
    function rest() {
      if (!narrow.matches || manual) return Infinity;
      let t = 0;
      while (t < .1 && camera((now + t) % 1) === camera(now)) t += .004;
      return t * ROUND;
    }
    async function next() {
      clearTimeout(timer);
      const me = ++run;
      if (!canAnimate()) { hide(); return; }                                             // يرجع يبدأ مع schedule
      let wait = 700;
      if (hovered < 0 && shown >= 0) { hide(); wait = 1500; }
      else if (hovered < 0 && hero.classList.contains('is-lit')) {
        const calm = rest();
        look: for (const stay of STAY) {
          for (let k = 0; k < TOUR.length && stay < calm; k++) {
            const i = TOUR[(turn + k) % TOUR.length];
            if (!word[SPOTS[i][0]] || !clear(i, stay) || !(await put(i, stay))) continue;
            turn = (turn + k + 1) % TOUR.length; wait = stay;
            break look;
          }
        }
      }
      if (me === run) timer = setTimeout(next, wait);
    }
    bar.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      hovered = find(e.clientX, e.clientY, 4);
      bar.style.cursor = hovered < 0 ? '' : 'pointer';
      if (hovered >= 0) put(hovered);
    }, { passive: true });
    bar.addEventListener('pointerleave', () => { if (hovered >= 0) { hovered = -1; hide(); } });
    bar.addEventListener('click', e => { const i = find(e.clientX, e.clientY, 12); if (i >= 0) { put(i); open(i); } });
    return { start() { run++; clearTimeout(timer); sizes.clear(); if (hovered < 0) hide(); timer = setTimeout(next, 1000); } };
  })();

  /* ---------- الكاميرا (الجوال): تبدأ عند الكاشير، تمشي مع الزبون لين الصاج، توري زاوية اللعب وهو طالع، وترجع ---------- */
  const FIRST = 1085, LAST = PICKUP - 40, CORNER = 292;
  function camera(p) {
    if (p < .28) return FIRST;
    if (p < .76) return clamp(guest.position(p) - 40, LAST, FIRST);
    if (p < .92) return LAST + (CORNER - LAST) * soft(clamp((p - .765) / .06, 0, 1));
    return CORNER + (FIRST - CORNER) * soft((p - .92) / .08);
  }
  function focus(x) { bar.scrollLeft = clamp(x * scale + side - width / 2, 0, limit); }

  /* ---------- الساعة ---------- */
  function canAnimate() { return !reduced.matches && !document.hidden && !hero.classList.contains('motion-idle'); }
  function pose(p) { now = p; guest.move(p); cashier(p * 100); helper(p * 100); }
  function tick() {
    frame = 0;
    if (!canAnimate() || !journey) return;
    const p = journey.effect.getComputedTiming().progress;
    if (p !== null) {
      pose(p);
      if (narrow.matches && !manual) focus(camera(p));
    }
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    journey = customer.getAnimations().find(a => a.animationName === 'customerJourney');
    if (reduced.matches) {
      pose(0); guest.move(.5);
      if (narrow.matches && !manual) focus(1120);
    } else if (canAnimate() && journey) frame = requestAnimationFrame(tick);
    if (signs) signs.start();
  }
  function measure() {
    width = bar.clientWidth;
    scale = scene.clientHeight / HIGH || .66;
    side = Math.max(0, (scene.clientWidth - WIDE * scale) / 2);        // جدار زيادة على الجنبين بالشاشات العريضة
    limit = Math.max(0, bar.scrollWidth - width);
    enter = Math.max(1690, WIDE + side / scale + 90); leave = Math.min(-240, -side / scale - 90);
    customer.style.setProperty('--enter', `${n(enter)}px`); customer.style.setProperty('--leave', `${n(leave)}px`);
    if (narrow.matches && !manual) focus(reduced.matches ? 1120 : camera(now));
    schedule();
  }
  // السحب باليد يوقف الكاميرا، والضغطة العادية ما توقفها
  let dragged = false;
  bar.addEventListener('pointerdown', () => { dragged = manual; manual = true; }, { passive: true });
  bar.addEventListener('click', () => { manual = dragged; });
  bar.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > 0) manual = true; }, { passive: true });
  narrow.addEventListener('change', () => { manual = false; bar.scrollLeft = 0; measure(); });
  document.addEventListener('visibilitychange', schedule);
  new MutationObserver(schedule).observe(hero, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['class', 'lang'] });
  new ResizeObserver(measure).observe(bar);
  requestAnimationFrame(measure);
})();
