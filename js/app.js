/* نرد تي — منطق المنيو (بدون مكتبات) */
(() => {
  'use strict';

  const D = window.NARD;
  if (!D) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const CUR = D.shop.currency;
  const root = document.documentElement;
  /* order في menu-data.js: 'off' = منيو للعرض بس، 'whatsapp' = زر «اطلب واتساب» مع كل صنف، 'cart' = السلة كاملة */
  const CART = D.shop.order === 'cart', WA = D.shop.order === 'whatsapp', ORDER = CART || WA;
  root.classList.toggle('order-wa', WA);
  /* الحركة موقوفة؟ (من زر «إيقاف الحركة»، أو من إعداد الجهاز لو motion: 'auto' في menu-data.js) */
  const motionOff = () => root.classList.contains('no-motion');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const ICON = {
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.3 4.3L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    wa: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.8-1.2A9.4 9.4 0 1 0 12 2.6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.7 7.8c.2-.5.5-.6.8-.6h.5c.2 0 .5.1.6.5l.8 1.8c.1.3 0 .5-.1.7l-.5.7c-.2.2-.2.4-.1.6.5.9 1.5 1.9 2.7 2.5.2.1.5.1.6-.1l.7-.8c.2-.2.5-.3.7-.2l1.8.9c.3.1.4.3.4.5 0 .7-.4 1.4-.9 1.8-.7.5-1.6.6-2.7.2-2.7-.9-4.9-3.1-5.9-5.6-.4-1.1-.2-2.1.6-2.9z" fill="currentColor"/></svg>'
  };
  const MARK = `<span class="mark">${'<i></i>'.repeat(9)}</span>`;
  const DIMS = { board: [800, 800], round: [480, 480], fill: [720, 346], white: [640, 480], plain: [640, 480] };

  /* صورة الصنف: صورته الأصلية، أو صورة قسمه، وإن ما فيه يطلع شعار نرد تي مكانها */
  function artOf(it, c) {
    if (it.photo) return { src: it.photo, style: c.photoStyle || 'round' };
    if (c.layout === 'list' && c.photo) return { src: c.photo, style: 'round' };
    return { src: '', style: 'none' };
  }
  /* «افتحها»: صورة الصنف وهو مفتوح (الحشوة باينة) جنب صورته بنفس الاسم + -open-<الحشوة>، مثل kunafa-s-open-cheese.webp */
  // صورة مفتوحة مو موجودة في js/open-shapes.js = الصنف يبقى مقفل (ولا تطلع صورة مكسورة)
  const OPENED = (window.NARD_OPEN && window.NARD_OPEN.d) || {};
  const BESIDE = (window.NARD_OPEN && window.NARD_OPEN.side) || {};   // إضافة تنحط جنب الصنف: وين مكانها في كل صورة
  const openSrc = (src, key) => {
    if (!src || !key) return src;
    const o = src.replace(/\.webp$/, `-open-${key}.webp`);
    return OPENED[(o.split('/').pop() || '').replace(/\.webp$/, '')] ? o : src;
  };
  const photoEl = (src, style, lazy = true) => {
    if (!src) return `<span class="photo photo--none" aria-hidden="true">${MARK}</span>`;
    const [w, h] = DIMS[style] || DIMS.round;
    return `<img class="photo photo--${style}" src="${esc(src)}" alt="" width="${w}" height="${h}" decoding="async"${lazy ? ' loading="lazy"' : ''}>`;
  };

  /* ------------------------------------------------------------------
     الفهرس: كل شيء ينضاف للطلب له مفتاح
     ------------------------------------------------------------------ */
  // إضافات الصنف = إضافات قسمه، ما عدا المكتوبة عنده في without (الجبن ما يركب على مدورة نوتيلا)
  const addonsOf = (it, c) => {
    const a = c.addons;
    if (!a || !it.without) return a;
    const fit = a.items.filter(n => !it.without.includes(n));
    return fit.length ? { ...a, items: fit } : undefined;
  };
  const items = new Map();   // id ← { الصنف، قسمه }
  for (const c of D.categories) for (const it of c.items) items.set(it.id, { it, c });
  const catalogue = new Map();
  const reg = e => { catalogue.set(e.key, e); return e; };

  for (const c of D.categories) {
    for (const it of c.items) {
      const art = artOf(it, c);
      const shown = a => (it.open && a.src ? { ...a, src: openSrc(a.src, it.open) } : a);   // النرد يعرضه مفتوح
      if (it.sizes) {
        it.sizes.forEach(s => reg({ key: `${it.id}@${s.label}`, name: it.name, note: s.label, price: s.price, art: shown(s.photo ? { ...art, src: s.photo } : art) }));
      } else if (c.bread) {
        reg({ key: it.id, name: it.name, note: c.bread.white, price: it.price, art });
        reg({ key: `${it.id}@burr`, name: it.name, note: c.bread.burr, price: it.priceBurr, art, alt: true });
      } else {
        reg({ key: it.id, name: it.name, note: it.note || it.per || '', price: it.price, art: shown(art), noLucky: c.lucky === false });
      }
    }
  }
  /* الإضافة تخص الصنف نفسه: «مدورة دجاج + جبن» سطر لحاله في الطلب غير «مدورة دجاج»، بسعره (الصنف + الإضافة) وعدده.
     مفتاحه = مفتاح الصنف (بحجمه أو خبزه) + أسماء الإضافات بترتيبها في menu-data.js */
  function variantKey(base, tops) {
    const be = catalogue.get(base);
    const rec = be && items.get(base.split('@')[0]);
    const add = rec && addonsOf(rec.it, rec.c);
    const names = add && tops && tops.length ? add.items.filter(n => tops.includes(n)) : [];
    if (!names.length) return base;
    const key = `${base}+${names.join('+')}`;
    if (!catalogue.has(key)) {
      reg({ key, name: `${be.name} + ${names.join(' + ')}`, note: be.note, price: be.price + names.length * (add.price || 0), art: be.art, noLucky: true });
    }
    return key;
  }

  /* ------------------------------------------------------------------
     بناء الصفحة
     ------------------------------------------------------------------ */
  // per: سعر بالوقت (إيجار الطاولة)، ينكتب مع السعر: «10 ريال للساعة»
  const price = (n, cls = '', per = '') => `<span class="price ${cls}"><b class="num">${n}</b><span class="cur">${CUR}</span>${per ? `<span class="per">${esc(per)}</span>` : ''}</span>`;

  // أكثر من حبة؟ ينكتب الحساب قبل السعر: «2 × 3 = 6 ريال»، عشان ما ينقرا السعر على إنه للحبة
  const times = (n, each) => (n > 1 ? `${n} × ${each} =` : '');

  // set: عدّاد طلب النرد، يعدّ الطلب المقترح نفسه، مو اللي في «طلبي». بدون سلة ما فيه عدّاد غيره، وفي منيو العرض ما فيه ولا عدّاد
  const qty = (key, label, set) => (!(set ? ORDER : CART) ? '' : `
    <div class="qty${set ? ' qty--set' : ''}" data-key="${esc(key)}" data-label="${esc(label)}" data-n="0">
      <button class="qty__btn qty__minus" type="button" aria-label="نقّص ${esc(label)}">${ICON.minus}</button>
      <output class="qty__n num">0</output>
      <button class="qty__btn qty__plus" type="button" aria-label="${set ? `زد ${esc(label)}` : `أضف ${esc(label)} للطلب`}">${ICON.plus}</button>
    </div>`);

  /* الطلب واتساب (order: 'whatsapp'): زر مكان «أضف»، يفتح محادثة المحل والصنف (أو طلب النرد) مكتوب فيها.
     label = اسم الصنف لقارئ الشاشة، ورابطه ينحط بعدين مع كل تغيير (waLink) */
  const waBtn = (cls, label) => `
    <a class="btn btn--wa ${cls}" target="_blank" rel="noopener"${label ? ` aria-label="اطلب ${esc(label)} واتساب"` : ''}>${ICON.wa}<span>اطلب واتساب</span></a>`;

  /* اختيار الحجم (أو نوع الخبز): كل خيار بسعره ومفتاحه */
  const choicesOf = (it, c) => {
    if (it.sizes) return it.sizes.map(s => ({ label: s.label, pieces: s.pieces, price: s.price, key: `${it.id}@${s.label}` }));
    if (c && c.bread) return [{ label: c.bread.white, price: it.price, key: it.id }, { label: c.bread.burr, price: it.priceBurr, key: `${it.id}@burr` }];
    return null;
  };
  const piecesText = n => `${n} ${n % 100 >= 3 && n % 100 <= 10 ? 'حبات' : 'حبة'}`;      // 8 حبات، 16 حبة
  const segFrom = (opts, name, aria, sel = 0) => `
    <div class="seg" role="group" aria-label="${esc(aria)}" style="--n:${opts.length};--i:${sel}">
      <span class="seg__thumb" aria-hidden="true"></span>
      ${opts.map((o, i) => `
      <button class="seg__btn" type="button" data-i="${i}" data-price="${o.price}" data-key="${esc(o.key)}" data-label="${esc(`${name} ${o.label}`)}" aria-pressed="${i === sel}">
        <span class="seg__label">${esc(o.label)}</span>
        ${o.pieces ? `<span class="seg__count">${piecesText(o.pieces)}</span>` : ''}
        <span class="seg__price"><b class="num">${o.price}</b><span class="cur">${CUR}</span></span>
        <span class="seg__badge num" hidden></span>
      </button>`).join('')}
    </div>`;
  const segHTML = it => segFrom(choicesOf(it), it.name, `حجم ${it.name}`);
  const firstKey = it => (it.sizes ? `${it.id}@${it.sizes[0].label}` : it.id);
  const firstLabel = it => (it.sizes ? `${it.name} ${it.sizes[0].label}` : it.name);
  const firstPrice = it => (it.sizes ? it.sizes[0].price : it.price);

  /* صف في قائمة القسم */
  const rowHTML = it => `
    <article class="row${it.sizes ? ' row--sized' : ''}" data-item="${it.id}" data-base="${esc(firstKey(it))}">
      <h3 class="row__name">${esc(it.name)}</h3>
      ${price(firstPrice(it), '', it.per)}
      ${it.sizes ? segHTML(it) : ''}
      ${qty(firstKey(it), firstLabel(it))}
    </article>`;

  /* بطاقة صنف بصورته الأصلية. وبدون سلة: السعر جنب الاسم مثل أي منيو، وما فيه شي تحته */
  const cardHTML = (it, c, i) => {
    const art = artOf(it, c);
    const name = `<h3 class="pcard__name">${esc(it.name)}</h3>`;
    const src = it.sizes && it.sizes[0].photo ? it.sizes[0].photo : art.src;   // صورة أول حجم (الصغير)
    return `
    <article class="pcard reveal" data-item="${it.id}" data-base="${esc(firstKey(it))}" style="--i:${i}">
      <button class="pcard__media pcard__media--${art.style === 'none' ? 'round' : art.style}" type="button" data-open="${it.id}" aria-label="تفاصيل ${esc(it.name)}">${photoEl(src, art.style)}</button>
      <div class="pcard__body">
        ${CART ? name : `<div class="pcard__head" data-open="${it.id}">${name}${price(firstPrice(it), '', it.per)}</div>`}
        ${it.desc ? `<p class="pcard__desc">${esc(it.desc)}</p>` : ''}
        ${it.sizes ? segHTML(it) : ''}
        ${addonsOf(it, c) ? addonsHTML(c, it) : ''}
        ${CART ? `<div class="pcard__foot">${price(firstPrice(it), '', it.per)}${qty(firstKey(it), firstLabel(it))}</div>` : ''}
      </div>
    </article>`;
  };

  const breadHTML = c => `
    <div class="seg seg--bread reveal" role="group" aria-label="نوع الخبز" style="--n:2;--i:0">
      <span class="seg__thumb" aria-hidden="true"></span>
      <button class="seg__btn" type="button" data-bread="white" aria-pressed="true"><span class="seg__label">${esc(c.bread.white)}</span></button>
      <button class="seg__btn" type="button" data-bread="burr" aria-pressed="false"><span class="seg__label">${esc(c.bread.burr)}</span></button>
    </div>`;

  /* أزرار الإضافات: لكل بطاقة أزرارها (وللتفاصيل كذلك). الزر يحط الإضافة على هالصنف بس، وضغطة ثانية تشيلها */
  const chipIcon = (svg, cls) => svg.replace('<svg ', `<svg class="${cls}" `);
  const addonsHTML = (c, it, inSheet) => {
    const a = addonsOf(it, c);
    const label = inSheet ? a.label : (a.items.length > 1 ? 'إضافات' : 'إضافة');
    return `
    <div class="addons ${inSheet ? 'addons--sheet' : 'addons--card'}">
      <span class="addons__label">${esc(label)}${a.price ? `<span class="addons__price">+<b class="num">${a.price}</b> ${CUR}</span>` : ''}</span>
      <span class="addons__chips">
        ${a.items.map(n => `<button class="addon" type="button" data-top="${esc(n)}" aria-pressed="false" aria-label="${esc(`${n} ${a.word || 'على'} ${it.name}${a.price ? ` (+${a.price} ${CUR})` : ''}`)}">${chipIcon(ICON.plus, 'addon__plus')}${chipIcon(ICON.check, 'addon__check')}<span>${esc(n)}</span></button>`).join('')}
      </span>
    </div>`;
  };

  // أربع بطاقات في الصف على الكمبيوتر، إلا لو بتطلع آخر بطاقة لحالها: 9 أصناف = 3 صفوف × 3
  const threes = n => n > 4 && n % 4 === 1 && n % 3 !== 1;

  const panelHTML = (c, idx) => {
    const prices = c.items.flatMap(it => (it.sizes ? it.sizes.map(s => s.price) : [it.price]));
    const min = Math.min(...prices);
    // one price for several items (the games) reads «كلها بـ 10»; a lone item «السعر»; else «الأسعار من»
    const fromLabel = new Set(prices).size > 1 ? 'الأسعار من' : (c.items.length > 1 ? 'كلها بـ' : 'السعر');
    const span = c.span || 12;
    const list = c.layout === 'list';
    return `
    <section class="sec${list && span === 12 ? ' sec--wide' : ''}" id="${c.id}" data-cat="${c.id}" style="--items:${c.items.length}" aria-labelledby="t-${c.id}">
      <header class="sec__head">
        <span class="sec__orn" aria-hidden="true">${MARK}</span>
        <h2 id="t-${c.id}">${esc(c.title)}</h2>
        <span class="sec__rule" aria-hidden="true"></span>
        <p class="sec__from">${fromLabel} <b class="num">${min}</b> ${CUR}</p>
      </header>
      ${c.bread ? breadHTML(c) : ''}
      ${list ? `
      <div class="lcard reveal" style="--i:0">
        <figure class="lcard__photo">${photoEl(c.photo, c.photo ? 'round' : 'none', idx > 1)}</figure>
        <div class="rows">${c.items.map(rowHTML).join('')}</div>
      </div>` : `
      <div class="grid"${threes(c.items.length) ? ' style="--per:3"' : ''}>
        ${c.items.map((it, i) => cardHTML(it, c, i)).join('')}
      </div>`}
    </section>`;
  };

  const panelsEl = $('#panels');
  // قسمين صغار ورا بعض (span: 6) = صف واحد في الكمبيوتر
  const rows = [];
  D.categories.forEach((c, i) => {
    const span = c.span || 12, last = rows[rows.length - 1];
    if (span < 12 && last && last.room >= span) { last.html += panelHTML(c, i); last.room -= span; last.shared = true; }
    else rows.push({ html: panelHTML(c, i), room: 12 - span });
  });
  panelsEl.innerHTML = rows.map(r => (r.shared ? `<div class="sec-row">${r.html}</div>` : r.html)).join('');

  const scroller = $('#shelf-scroller');
  scroller.innerHTML = D.categories.map(c => `<a class="chip" href="#${c.id}" data-cat="${c.id}">${esc(c.short || c.title)}</a>`).join('');

  /* الفوتر: روابط الأقسام وبيانات المحل الاختيارية */
  const footLinks = $('#foot-links');
  if (footLinks) footLinks.innerHTML = D.categories.map(c => `<li><a href="#${c.id}">${esc(c.title)}</a></li>`).join('');
  const safeUrl = u => (/^https:\/\//i.test(u || '') ? u : '');
  const footInfo = $('#foot-info');
  if (footInfo) {
    const S = D.shop;
    const bits = [];
    if (S.location) bits.push(`<p class="foot__info"><small>الموقع</small>${safeUrl(S.mapUrl) ? `<a href="${esc(safeUrl(S.mapUrl))}" target="_blank" rel="noopener">${esc(S.location)}</a>` : esc(S.location)}</p>`);
    if (S.hours) bits.push(`<p class="foot__info"><small>أوقات العمل</small>${esc(S.hours)}</p>`);
    footInfo.innerHTML = bits.join('');
    footInfo.hidden = bits.length === 0;
  }
  const snapUser = (D.shop.snapchat || '').replace(/[^\w.\-]/g, '');
  if (snapUser) {
    const snapUrl = `https://www.snapchat.com/add/${encodeURIComponent(snapUser)}`;
    for (const a of $$('[data-snap-link]')) { a.href = snapUrl; a.target = '_blank'; a.rel = 'noopener'; }
    const handle = $('#snap-handle');
    if (handle) { handle.textContent = `@${snapUser}`; handle.hidden = false; }
  }
  /* تيك توك: القسم والأيقونات تظهر بس لو الحساب مكتوب في menu-data.js */
  const tiktokUser = (D.shop.tiktok || '').replace(/^@/, '').replace(/[^\w.\-]/g, '');
  if (tiktokUser) {
    const tiktokUrl = `https://www.tiktok.com/@${encodeURIComponent(tiktokUser)}`;
    for (const el of $$('[data-tiktok-link]')) { el.href = tiktokUrl; el.target = '_blank'; el.rel = 'noopener'; el.hidden = false; }
    for (const el of $$('[data-tiktok-handle]')) el.textContent = `@${tiktokUser}`;
    const followBlock = $('#tiktok');
    if (followBlock) followBlock.hidden = false;
  }
  const mapUrl = safeUrl(D.shop.mapUrl);
  if (mapUrl) for (const el of $$('[data-map-link]')) { el.href = mapUrl; el.target = '_blank'; el.rel = 'noopener'; el.hidden = false; }

  /* ------------------------------------------------------------------
     الطلب
     ------------------------------------------------------------------ */
  const cart = new Map(); // key -> qty (تبقى فاضية والسلة مقفلة)
  try {
    const saved = JSON.parse((CART && sessionStorage.getItem('nard-cart')) || '[]');
    for (const [k, q] of saved) {
      // سطر صنف مع إضافاته يتسجّل من جديد من مفتاحه
      const [base, ...tops] = String(k).split('+');
      const key = catalogue.has(k) ? k : (tops.length && catalogue.has(base) ? variantKey(base, tops) : '');
      if (key === k && q > 0) cart.set(k, q);
    }
  } catch (_) { /* تخزين الجلسة غير متاح */ }
  const save = () => { try { sessionStorage.setItem('nard-cart', JSON.stringify([...cart])); } catch (_) { /* ignore */ } };

  /* ------------------------------------------------------------------
     الصورة تتبع اختيار الزبون: الحجم يبيّن الكمية (صغير، وسط، كبير)،
     والإضافة (نوتيلا، نستلة، جبن…) تنصب على صورة الصنف
     ------------------------------------------------------------------ */
  const cats = new Map(D.categories.map(c => [c.id, c]));
  // إضافات الصنف بترتيب اختيارها (الأخيرة هي اللي تنصب على الصورة): محفوظة على بطاقته، وعلى التفاصيل لحالها
  const topsOf = scope => (scope && scope._tops) || [];

  const plus = (src, slug) => src.replace(/\.webp$/, `-plus-${slug}.webp`);
  const sizeSrc = (it, label) => {
    const z = it.sizes && (it.sizes.find(x => x.label === label) || it.sizes[0]);
    return (z && z.photo) || it.photo || '';
  };
  // addons.mix: كل الإضافات المختارة على الصورة مع بعض، بترتيب المنيو مهما كان ترتيب الضغط (بدونه: آخر وحدة بس)
  // mix: 'over' (خلية النحل) = مخلوطة على الصنف كله، والجديدة تنزل فوق اللي قبلها. mix: true (الكنافة) = كل وحدة في جهتها
  function lookOf(it, c, label, opened, tops) {
    const base = it.sizes ? sizeSrc(it, label) : (it.photo || '');
    const a = addonsOf(it, c) || {}, looks = a.looks;
    const on = looks && base && tops ? tops.filter(n => looks[n]) : [];
    const show = a.mix ? a.items.filter(n => on.includes(n)) : on.slice(-1);
    const set = show.map(n => looks[n]).join('-');
    const at = src => (opened ? openSrc(src, it.open) : src);
    return {
      src: at(set ? plus(base, set) : base),
      bare: at(base),                                // نفس الصورة بدون أي إضافة
      size: it.sizes ? Math.max(0, it.sizes.findIndex(x => x.label === label)) : 0,
      top: on.length ? on[on.length - 1] : '',
      mix: !!a.mix,
      over: a.mix === 'over',
      on, show, set
    };
  }
  const sizeIn = (scope, it) => {
    if (!it.sizes) return '';
    const b = $('.seg__btn[aria-pressed="true"]', scope);
    const k = b ? b.dataset.key : '';
    return k.startsWith(`${it.id}@`) ? k.slice(it.id.length + 1) : it.sizes[0].label;
  };

  const AT = 'at 50% 54%';
  const LOOK_FX = {
    // دائرة حادة تتسع من نص اللوح: الكمية الزايدة تبان وهي تنفرد (بداية سريعة وتهدأ عند حدود الأكل)
    up: [[
      // تسارع كل خاصية يمشي من الإطار اللي يحددها للي بعده: التسارع هنا لاتساع الدائرة لين 42%
      { clipPath: `circle(4% ${AT})`, opacity: 0, easing: 'cubic-bezier(.3,.7,.4,1)' },
      { opacity: 1, offset: 0.1 },
      { clipPath: `circle(42% ${AT})`, offset: 0.72, easing: 'linear' },
      { clipPath: `circle(76% ${AT})`, opacity: 1 }
    ], 900, 'linear'],
    // العكس: الكمية الكبيرة تنضم لنص اللوح وتختفي
    down: [[
      { clipPath: `circle(76% ${AT})`, opacity: 1, easing: 'linear' },
      { clipPath: `circle(42% ${AT})`, offset: 0.25, easing: 'cubic-bezier(.45,0,.55,1)' },
      { opacity: 1, offset: 0.85 },
      { clipPath: `circle(4% ${AT})`, opacity: 0 }
    ], 720, 'linear'],
    // الإضافة تنصب من فوق لتحت بحافة ناعمة (القناع في .look--pour)
    top: [[{ maskPosition: '0 64%', opacity: 0.2 }, { opacity: 1, offset: 0.2 }, { maskPosition: '0 0', opacity: 1 }], 1150, 'cubic-bezier(.4,.15,.45,1)'],
    off: [[{ opacity: 1 }, { opacity: 0 }], 380, 'cubic-bezier(.25,1,.5,1)'],
    // الصلصات مع بعض: الكنافة ترجع سادة لحظة، وبعدها كل صلصة تنزل بنقاطها في جهتها (القناع في .look__pic--pour)
    clear: [[{ opacity: 0 }, { opacity: 1 }], 300, 'cubic-bezier(.3,.6,.4,1)'],
    pour: y => [[{ maskPosition: `0 ${((117 - y) / 1.5).toFixed(1)}%`, opacity: 0 }, { opacity: 1, offset: 0.12 }, { maskPosition: '0 0%', opacity: 1 }], 1050, 'cubic-bezier(.4,.1,.45,1)']
  };
  // جهة كل صلصة على الكنافة (نسبة من الصورة)، والفاصل يمشي على شريط الكنافة المكشوف بينها. الترتيب ترتيب المنيو:
  // ثنتين = يمين، يسار. ثلاث = يمين ورا، يسار ورا، قدام. وحدة = السطح كله
  const SEAM = [[49.6, 0], [49.6, 31], [50.1, 35], [49.6, 40], [49.3, 47], [49.1, 55], [49.3, 64], [49, 69], [49.1, 100]];
  const SIDES = {
    2: [[...SEAM, [100, 100], [100, 0]], [...SEAM, [0, 100], [0, 0]]],
    3: [[[49.3, 0], [49.3, 47.5], [100, 81.3], [100, 0]], [[49.3, 0], [49.3, 47.5], [0, 78.1], [0, 0]], [[49.3, 47.5], [100, 81.3], [100, 100], [0, 100], [0, 78.1]]]
  };
  const BACK = [31, 22, 17];                         // من وين يبدأ سطح الكنافة في صورة كل حجم (صغير، وسط، كبير)

  const decode = el => (el.decode ? el.decode() : new Promise((ok, no) => {
    if (el.complete && el.naturalWidth) ok(); else { el.onload = ok; el.onerror = no; }
  }));
  const onScreen = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight; };

  function setLook(img, src, kind, look) {
    if (!img || !src || img._want === src) return;
    img._want = src;
    const prev = img._layer;
    const from = img.getAttribute('src');
    const still = !kind || motionOff() || !img.animate || !img.naturalWidth || !onScreen(img) ||
      img.getAnimations().some(a => a.playState === 'running');
    if (kind === 'mix' && !still) { pourSet(img, look, from); return; }
    if (prev) { prev.getAnimations({ subtree: true }).forEach(a => a.cancel()); prev.remove(); img._layer = null; }
    if (from === src) return;
    if (still) { img.src = src; return; }
    if (kind === 'top' && BESIDE[fileOf(src)]) { setDown(img, src, BESIDE[fileOf(src)]); return; }
    const over = kind === 'up' || kind === 'top';    // الجديدة تدخل فوق القديمة، أو القديمة تطلع من فوق الجديدة
    const layer = new Image();
    layer.className = kind === 'top' ? 'look look--pour' : 'look';
    layer.alt = '';
    layer.decoding = 'async';
    layer.src = over ? src : from;
    img._layer = layer;
    const live = () => img._layer === layer;
    const done = () => { if (live()) { layer.remove(); img._layer = null; } };
    const [frames, duration, easing] = LOOK_FX[kind];
    const play = () => layer.animate(frames, { duration, easing, fill: 'both' }).finished;
    decode(layer).then(() => {
      if (!live()) return null;
      img.after(layer);
      if (over) return play().then(() => { if (live()) { img.src = src; return decode(img); } return null; });
      img.src = src;
      return decode(img).then(() => (live() ? play() : null));
    }).then(done, done);
  }

  // إضافة تنحط جنب الصنف (المكسرات مع الشاي): العلبة تنزل على اللوح كأن أحد حطها بيده، وظلها يطلع أول ما توصل
  function setDown(img, src, outline) {
    const box = document.createElement('span');
    box.className = 'look';
    box.setAttribute('aria-hidden', 'true');
    const [all, dish] = [0, 1].map(() => {
      const i = new Image();
      i.className = 'look__pic';
      i.alt = '';
      i.decoding = 'async';
      i.src = src;
      return i;
    });
    dish.style.clipPath = frameOf(img).poly(outline);
    img._layer = box;
    const live = () => img._layer === box;
    const done = () => { if (live()) { box.remove(); img._layer = null; } };
    Promise.all([all, dish].map(decode)).then(() => {
      if (!live()) return null;
      box.append(all, dish);
      img.after(box);
      return Promise.all([
        dish.animate([{ transform: 'translate(3%, -20%)', opacity: 0 }, { opacity: 1, offset: 0.22 }, { transform: 'none', opacity: 1 }],
          { duration: 760, easing: 'cubic-bezier(.3,.75,.25,1)', fill: 'both' }).finished,
        all.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 440, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' }).finished
      ]).then(() => { if (live()) { img.src = src; return decode(img); } return null; });
    }).then(done, done);
  }

  // الصلصات مع بعض: ما تنصب وحدة فوق الثانية. الكنافة ترجع سادة، وبعدها كل صلصة تنصب في جهتها، من ورا لقدام
  function pourSet(img, look, from) {
    const f = frameOf(img);
    const prev = img._layer;                         // ضغطة ثانية وهي لسا تنصب: اللي تحت يكمل وتغطيه الكنافة السادة بهدوء
    const pic = (src, pour) => {
      const i = new Image();
      i.className = pour ? 'look__pic look__pic--pour' : 'look__pic';
      i.alt = '';
      i.decoding = 'async';
      i.src = src;
      return i;
    };
    const box = document.createElement('span');
    box.className = 'look';
    box.setAttribute('aria-hidden', 'true');
    const bare = prev || from !== look.bare ? pic(look.bare) : null;
    const sides = SIDES[look.show.length];
    const pours = look.show.map((_, i) => {
      const p = pic(look.src, true);
      if (sides) p.style.clipPath = f.poly(sides[i]);
      return { p, fx: LOOK_FX.pour(i === 2 ? 48 : BACK[look.size] || 17) };
    });
    if (prev) box.append(prev);
    img.after(box);
    img._layer = box;
    const live = () => img._layer === box;
    const done = () => { if (live()) { box.remove(); img._layer = null; } };
    const run = (el, [frames, duration, easing], delay = 0) => {
      box.append(el);
      return el.animate(frames, { duration, easing, delay, fill: 'both' }).finished;
    };
    Promise.all((bare ? [bare] : []).concat(pours.map(x => x.p)).map(decode)).then(() => {
      if (!live()) return null;
      return Promise.resolve(bare && run(bare, LOOK_FX.clear)).then(() => {
        if (!live()) return null;
        if (prev) prev.remove();
        if (bare) img.src = look.bare;
        return Promise.all(pours.map((x, i) => run(x.p, x.fx, i * 130)));   // تقريباً مع بعض: لو تأخرت الثانية يبان نص الكنافة مقصوص
      }).then(() => { if (live()) { img.src = look.src; return decode(img); } return null; });
    }).then(done, done);
  }

  // أسماء الإضافات على الصورة، كل وحدة في شارة بلون زرها (الجديدة تنط)
  function tagLook(host, on, fresh, up) {
    let box = host._tags;
    if (!on.length) { if (box) box.classList.remove('is-on'); return; }
    if (!box) {
      box = host._tags = document.createElement('span');
      box.className = 'look-tags';
      box.setAttribute('aria-hidden', 'true');
      host.appendChild(box);
    }
    const key = on.join('|');
    if (box.dataset.on !== key) {
      box.dataset.on = key;
      box.innerHTML = on.map(n => `<span class="look-tag${n === fresh ? ' is-new' : ''}">+ ${esc(n)}</span>`).join('');
    }
    box.classList.toggle('look-tags--up', !!up);
    box.classList.toggle('look-tags--three', on.length > 2);   // ثلاث شارات في سطر واحد، عشان الخلطة تبان كلها
    box.classList.add('is-on');
  }

  function paint(t, instant) {
    const look = lookOf(t.it, t.c, sizeIn(t.scope, t.it), t.opened, topsOf(t.scope));
    const was = t.look;
    let kind = '';
    if (!instant && was) {
      if (look.size !== was.size) kind = look.size > was.size ? 'up' : 'down';
      else if (look.set !== was.set) kind = look.over ? (look.on.length > was.on.length ? 'top' : 'off') : look.mix ? 'mix' : look.set ? 'top' : 'off';
    }
    t.look = look;
    setLook(t.img, look.src, kind, look);
    // شارات الكنافة فوق (ما تغطي الصلصة اللي قدام)، وبترتيب الصلصات على الصورة: اليمين يمين واليسار يسار
    // إضافة علبتها باينة جنب الصنف ما تحتاج شارة (وما تغطي العلبة)
    tagLook(t.host, BESIDE[fileOf(look.src)] ? [] : look.mix ? look.show : look.on, kind === 'top' || (kind === 'mix' && look.on.length > was.on.length) ? look.top : '', look.mix && !look.over);
    if (kind && look.mix && look.set) warmSet(t);
  }
  const hasLooks = (it, c) => !!it.photo && !!((it.sizes && it.sizes.some(x => x.photo)) || (addonsOf(it, c) || {}).looks);
  const hasState = (it, c) => hasLooks(it, c) || !!(it.open && it.photo);
  // بدون حركة (أو متصفح قديم) الصنف يطلع مفتوح على طول
  const openNow = () => motionOff() || !('IntersectionObserver' in window);
  const lookTargets = [];
  for (const card of $$('.pcard[data-item]')) {
    const rec = items.get(card.dataset.item);
    const img = $('.pcard__media .photo', card);
    if (rec && img && hasState(rec.it, rec.c)) lookTargets.push({ scope: card, img, host: img.parentElement, it: rec.it, c: rec.c, opened: openNow() });
  }
  let sheetLook = null;
  let looksReady = false;
  function paintLooks() {
    for (const t of lookTargets) paint(t, !looksReady);
    if (sheetLook && pdlg && pdlg.open) paint(sheetLook, false);
    looksReady = true;
  }

  /* ------------------------------------------------------------------
     «افتحها»: الأصناف اللي تشترك في نفس الصورة (الكنافة الثلاث، السمبوسة)
     تنفتح قدام الزبون أول ما توصل الشاشة، عشان يبان الفرق من جوّا:
     الكنافة: السكين تقطع والقطعة تنسحب (الجبن يمطّط، المشكّلة قشطة، السادة مقرمشة)
     السمبوسة: تنكسر بقرمشة والحشوة تبان (دجاج، أو جبن يمطّط)
     أصابع الجبن: الحبة تنكسر نصين، والجبن يمطّط بينهم لين يصير خيوط
     ------------------------------------------------------------------ */
  const SHAPES = window.NARD_OPEN || null;          // من js/open-shapes.js: وين تنقطع القطعة ووين تروح
  const fileOf = src => (src.split('/').pop() || '').replace(/\.webp$/, '');
  function shapeOf(closed, open) {
    const s = SHAPES && SHAPES.stems[fileOf(closed).replace(/-plus-.+$/, '')];
    return s ? { ...s, d: (SHAPES.d && SHAPES.d[fileOf(open)]) || s.d } : null;
  }
  // الفتحة اللي تتركها القطعة وهي تنسحب = غلاف القطعة ونسختها المسحوبة. نقاط النسخة المسحوبة
  // تبدأ من مكانها الأصلي، فالفتحة تكبر مع القطعة خطوة بخطوة
  function sweep(poly, d) {
    const pts = poly.map(p => ({ at: p, from: p })).concat(poly.map(p => ({ at: [p[0] + d[0], p[1] + d[1]], from: p })));
    pts.sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1]);
    const turn = (o, a, b) => (a.at[0] - o.at[0]) * (b.at[1] - o.at[1]) - (a.at[1] - o.at[1]) * (b.at[0] - o.at[0]);
    const chain = list => {
      const h = [];
      for (const q of list) {
        while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], q) <= 1e-9) h.pop();
        h.push(q);
      }
      h.pop();
      return h;
    };
    const hull = chain(pts).concat(chain(pts.slice().reverse()));
    return { from: hull.map(q => q.from), to: hull.map(q => q.at) };
  }
  // من نسبة في الصورة إلى نسبة في إطارها (الصورة مقصوصة على قد الإطار: object-fit: cover)
  function frameOf(img) {
    const w = img.clientWidth || 1, h = img.clientHeight || 1;
    const nw = img.naturalWidth || 800, nh = img.naturalHeight || 800;
    const k = Math.max(w / nw, h / nh), dw = nw * k, dh = nh * k, ox = (w - dw) / 2, oy = (h - dh) / 2;
    const at = p => [(ox + p[0] / 100 * dw) / w * 100, (oy + p[1] / 100 * dh) / h * 100];
    return {
      w, at,
      poly: pts => `polygon(${pts.map(p => at(p).map(v => `${v.toFixed(2)}%`).join(' ')).join(', ')})`,
      px: d => [d[0] / 100 * dw, d[1] / 100 * dh]
    };
  }
  // لكل حشوة سحبتها: الجبن يقاوم ثم يمطّط، المشكّلة أهدى، السادة والدجاج مقرمشة وأسرع
  const OPEN_FX = {
    cheese:  { pull: 1250, ease: 'cubic-bezier(.62,0,.18,1)', steam: 3, crumbs: 0 },
    mixed:   { pull: 1050, ease: 'cubic-bezier(.5,0,.2,1)', steam: 3, crumbs: 0 },
    plain:   { pull: 640, ease: 'cubic-bezier(.22,.62,.2,1)', steam: 2, crumbs: 6 },
    chicken: { pull: 780, ease: 'cubic-bezier(.3,.5,.2,1)', steam: 3, crumbs: 6 }
  };
  const NS = 'http://www.w3.org/2000/svg';
  function playOpen(img, from, to, shape, key) {
    const prev = img._layer;
    if (prev) { prev.getAnimations({ subtree: true }).forEach(a => a.cancel()); prev.remove(); img._layer = null; }
    img._want = to;
    const fx = OPEN_FX[key] || OPEN_FX.cheese;
    const slice = shape.kind === 'slice';
    const f = frameOf(img);
    const pic = (src, cls) => { const i = new Image(); i.className = cls; i.alt = ''; i.decoding = 'async'; i.src = src; return i; };
    const wrap = document.createElement('span');
    wrap.className = 'open-fx';
    wrap.setAttribute('aria-hidden', 'true');
    const sw = sweep(shape.piece, shape.d);
    const inside = pic(to, 'open-fx__inside');      // الصورة المفتوحة، تنكشف ورا القطعة
    inside.style.clipPath = f.poly(sw.from);
    const lift = document.createElement('span');     // القطعة نفسها (من الصورة المقفلة) وظلها
    lift.className = 'open-fx__lift';
    const part = pic(from, 'open-fx__part');
    part.style.clipPath = f.poly(shape.piece);
    lift.appendChild(part);
    const svg = document.createElementNS(NS, 'svg'); // خط السكين (أو الكسر) ولمعة تجري عليه
    svg.setAttribute('class', `open-fx__cut open-fx__cut--${shape.kind}`);
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    const cuts = shape.cuts.map(([a, b]) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return ['score', 'glint'].map(k => {
        const l = document.createElementNS(NS, 'line');
        [['x1', a[0]], ['y1', a[1]], ['x2', b[0]], ['y2', b[1]]].forEach(([n, v]) => l.setAttribute(n, v));
        l.setAttribute('class', `cut-${k}`);
        l.style.strokeDasharray = k === 'score' ? `${len} ${len}` : `${len * 0.16} ${len * 1.4}`;
        l.style.strokeDashoffset = k === 'score' ? `${len}` : `${len * 0.16}`;
        l._len = len;
        svg.appendChild(l);
        return l;
      });
    });
    const dot = (cls, x, y) => { const e = document.createElement('span'); e.className = cls; e.style.left = `${x}%`; e.style.top = `${y}%`; return e; };
    const [sx, sy] = f.at(shape.steam);
    const wisp = f.px([shape.steamW || 8, 0])[0];           // البخار على قد القطعة: خيوط رفيعة مو غيمة
    const puffs = Array.from({ length: fx.steam }, (_, i) => {
      const p = dot('open-fx__steam', sx + (i - (fx.steam - 1) / 2) * (wisp / f.w * 75), sy);
      p.style.width = `${wisp.toFixed(1)}px`;
      p.style.filter = `blur(${(wisp * 0.16).toFixed(1)}px)`;
      return p;
    });
    const c0 = slice ? f.at(shape.steam) : f.at(shape.cuts[0].length ? [(shape.cuts[0][0][0] + shape.cuts[0][1][0]) / 2, (shape.cuts[0][0][1] + shape.cuts[0][1][1]) / 2] : shape.steam);
    const crumbs = Array.from({ length: fx.crumbs || (slice ? 0 : 5) }, () => dot('open-fx__crumb', c0[0], c0[1]));
    const settle = pic(to, 'open-fx__settle');       // تستقر على الصورة المفتوحة الحقيقية
    wrap.append(inside, lift, svg, ...puffs, ...crumbs, settle);
    img._layer = wrap;
    const live = () => img._layer === wrap;
    const end = () => { if (live()) { wrap.remove(); img._layer = null; } };
    Promise.all([decode(inside), decode(part), decode(settle)]).then(() => {
      if (!live()) return null;
      img.after(wrap);
      const all = [];
      const run = (el, frames, o) => { const a = el.animate(frames, { fill: 'both', ...o }); all.push(a); return a; };
      const t0 = slice ? 430 : 300;                  // السكين أول، وبعدها السحب
      // 1. السكين تخط من الحافة للنص (الكنافة)، أو السمبوسة تنكسر بقرمشة
      cuts.forEach(([score, glint], i) => {
        const at = slice ? i * 170 : 90, len = score._len;
        run(score, [{ strokeDashoffset: `${len}`, opacity: 1 }, { strokeDashoffset: '0', opacity: 1, offset: 0.6 }, { strokeDashoffset: '0', opacity: 0 }],
          { duration: t0 + 300 - at, delay: at, easing: 'cubic-bezier(.5,0,.3,1)' });
        run(glint, [{ strokeDashoffset: `${len * 0.16}`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { strokeDashoffset: `${-len}`, opacity: 0 }],
          { duration: 360, delay: at, easing: 'cubic-bezier(.45,0,.35,1)' });
      });
      if (!slice) {
        const j = f.w * 0.006;
        run(part, [{ transform: 'translate(0,0)' }, { transform: `translate(${j}px,${-j * 0.5}px)` }, { transform: `translate(${-j}px,${j * 0.4}px)` },
          { transform: `translate(${j * 0.6}px,0)` }, { transform: 'translate(0,0)' }], { duration: 260, easing: 'linear' });
      }
      // 2. القطعة تنسحب وظلها يكبر، والفتحة ورا تنكشف بنفس الخطوة
      const [dx, dy] = f.px(shape.d);
      const sh = f.w * 0.016;
      const shadow = (k, a) => `drop-shadow(0 ${(sh * k).toFixed(1)}px ${(sh * k * 1.7).toFixed(1)}px rgba(46,26,16,${a}))`;
      const pull = { duration: fx.pull, delay: t0, easing: fx.ease };
      run(lift, [{ transform: 'translate(0px,0px)', filter: shadow(0, 0) }, { filter: shadow(1, 0.34), offset: 0.55 },
        { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`, filter: shadow(0.5, 0.2) }], pull);
      run(inside, [{ clipPath: f.poly(sw.from) }, { clipPath: f.poly(sw.to) }], pull);
      // 3. فتات مقرمش يطير من الكسر
      crumbs.forEach((c, i) => {
        const ang = (-160 + i * (140 / Math.max(1, crumbs.length - 1))) * Math.PI / 180;
        const r = f.w * (0.045 + (i % 3) * 0.018);
        const x = Math.cos(ang) * r, y = Math.sin(ang) * r;
        run(c, [
          { transform: 'translate(-50%,-50%) rotate(0deg) scale(.6)', opacity: 0 },
          { opacity: 1, offset: 0.12 },
          { transform: `translate(calc(-50% + ${x.toFixed(1)}px),calc(-50% + ${y.toFixed(1)}px)) rotate(${140 + i * 35}deg) scale(1)`, offset: 0.45 },
          { transform: `translate(calc(-50% + ${(x * 1.35).toFixed(1)}px),calc(-50% + ${(y + f.w * 0.08).toFixed(1)}px)) rotate(${250 + i * 40}deg) scale(.9)`, opacity: 0 }
        ], { duration: 860, delay: t0 - 60 + i * 28, easing: 'cubic-bezier(.2,.6,.4,1)' });
      });
      // 4. بخار حار طالع من الفتحة
      puffs.forEach((p, i) => run(p, [
        { transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 },
        { transform: `translate(${i % 2 ? -42 : -58}%,-85%) scale(.9)`, opacity: 0.8, offset: 0.35 },
        { transform: `translate(${i % 2 ? -60 : -40}%,-150%) scale(1.3)`, opacity: 0 }
      ], { duration: 1700, delay: t0 + fx.pull * 0.35 + i * 240, easing: 'cubic-bezier(.3,.55,.35,1)' }));
      // 5. تستقر على الصورة المفتوحة الحقيقية
      const calm = run(settle, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: t0 + fx.pull - 80, easing: 'cubic-bezier(.25,1,.5,1)' });
      const swapped = calm.finished.then(() => { if (live()) { img.src = to; return decode(img); } return null; }).catch(() => null);   // مقطوعة بتغيير حجم أو إضافة = عادي
      return Promise.all(all.map(a => a.finished)).then(() => swapped);
    }).then(end, end);
  }
  /* أصابع الجبن: حبة سليمة تنكسر بقرمشة، ونصينها يتباعدون على مهل والجبن يمطّط بينهم لين يصير خيوط.
     كل لحظة تنرسم من قطع مقصوصة من الصورة نفسها (ملف fx): الخشب تحت الحبة، ظل كل نص وقشرته وفتحته،
     القشرة اللي تغطي الكسر قبل ما ينكسر، الفتات، وصور حقيقية للجبن وهو ينسحب (cheese.t = وقت كل صورة).
     صور الجبن معمولة على توقيت pose: تغيّر التوقيت؟ لازم تنعمل من جديد. القياسات كلها على صورة 800×800 */
  const PULL = { crack: 230, settle: 2440, all: 2600, zoom: 1.4 };   // ملي ثانية: الطقّة، متى تستقر على الصورة، النهاية. zoom: كم تقرّب الكاميرا من الجبن
  function pullRig(S, sheet) {
    const RAD = Math.PI / 180, C = S.cheese, [wx, wy, wl, wh] = S.whole, [, , bw, bh, bx, by] = S.parts.board;
    const one = x => Math.min(1, Math.max(0, x)), mix = (a, b, x) => a + (b - a) * x;
    const soft = x => { x = one(x); return x * x * (3 - 2 * x); };
    const slow = x => { x = one(x); const a = x ** 1.75, b = (1 - x) ** 2.05; return a / (a + b); };   // الجبن يقاوم، ثم يطاوع، ثم يهدى
    const kick = x => { x = one(x) - 1; return 1 + 2.6 * x ** 3 + 1.6 * x * x; };                      // الطقّة تزيد شوي وترجع
    // مصفوفات الحركة، بنفس ترتيب setTransform
    const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
    const all = (...m) => m.reduce(mul);
    const turn = a => [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0];
    const move = (x, y) => [1, 0, 0, 1, x, y];
    const size = (x, y) => [x, 0, 0, y, 0, 0];
    const on = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
    // وين كل نص في هذي اللحظة: d البعد و r الميلان (0 = الحبة سليمة، 1 = مثل الصورة)، و m كم انفتح طرفه
    const pose = t => {
      const cracked = t >= PULL.crack, snap = kick((t - PULL.crack) / 190);
      const r = cracked ? 0.22 * snap + 0.78 * slow((t - 330) / 1600) : 0;
      const d = cracked ? 0.075 * snap + 0.925 * slow((t - 330) / 1720) : 0;
      const m = Math.max(0.02, one(r) ** 0.9), fit = soft(r * 1.2), sl = mix(wl, 1, fit), sn = mix(wh, 1, fit);
      const strain = cracked ? 0 : soft((t - 40) / 190);          // ترتجف شوي قبل ما تنكسر
      const half = ([cx, cy, deg], side) => {
        const a = deg * RAD, home = all(turn(-a), move(-cx, -cy));
        const spot = all(move(mix(wx, cx, d) + Math.sin(t * 0.13) * 0.55 * strain, mix(wy, cy, d)), turn(a * r + Math.sin(t * 0.1) * 0.3 * strain * side * RAD));
        return { a: a * r, body: all(spot, size(sl, sn), home), mouth: all(spot, size(sl * m, sn), home), whole: all(spot, size(sl / wl, sn / wh), move(-wx, -wy)) };
      };
      const L = half(S.L, -1), R = half(S.R, 1), p = on(L.mouth, C.from), q = on(R.mouth, C.to), gap = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const lean = mix((L.a + R.a) / 2, Math.atan2(q[1] - p[1], q[0] - p[0]), one((gap - 5) / 8));   // اتجاه السحب
      return { L, R, m, d, sn, lean, mid: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], span: gap + 28 * m * sl };
    };
    // الفتات: يطير من الكسر وينزل على الخشب قدام الحبة
    const crumbs = Array.from({ length: 12 }, (_, i) => {
      const n = k => { const v = Math.sin((i + 1) * 91.7 + k * 47.3) * 9973; return v - Math.floor(v); };
      const y = wy + mix(-26, 28, n(1)), vy = -mix(30, 110, n(3)), floor = mix(531, 552, n(4));
      return { pic: `crumb${i % 5}`, y, vy, floor, vx: (i % 2 ? 1 : -1) * mix(12, 74, n(2)), land: (-vy + Math.sqrt(vy * vy + 1280 * (floor - y))) / 640, spin: mix(-8, 8, n(5)), a: n(6) * 6, k: mix(0.5, 1, n(7)) };
    });
    const melt = document.createElement('canvas');
    return (ctx, view, t) => {                                   // view: من قياسات الصورة إلى بكسلات اللوحة
      const cv = ctx.canvas, now = pose(t), { L, R, m, d } = now, cracked = t >= PULL.crack;
      const put = (name, at, alpha = 1) => {
        const [x, y, w, h, px, py, z] = S.parts[name];
        ctx.globalAlpha = alpha; ctx.setTransform(...mul(view, at)); ctx.drawImage(sheet, x, y, w, h, px, py, w * z, h * z);
      };
      const bits = shade => {
        const s = (t - PULL.crack - 5) / 1000;
        if (s > 0) crumbs.forEach(c => {
          const left = 1 - soft((t - 1500 - c.a * 40) / 380), u = Math.min(s, c.land), x = wx + c.vx * u, y = c.y + c.vy * u + 320 * u * u;
          if (left <= 0) return;
          if (shade) {
            const up = one((c.floor - y) / 60);
            ctx.globalAlpha = 0.45 * left * (1 - up) * (1 - up); ctx.fillStyle = '#2d0f02'; ctx.setTransform(...view);
            ctx.beginPath(); ctx.ellipse(x + 0.8, c.floor + 1.2, (2.6 + up * 2) * c.k, 1.3 * c.k, 0, 0, 7); ctx.fill();
          } else put(c.pic, all(move(x, y), turn(c.a + c.spin * u), size(c.k, c.k), move(-8, -8)), left);
        });
      };
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.imageSmoothingQuality = 'high';
      const still = move(0, 0);
      put('board', still);
      ctx.globalCompositeOperation = 'multiply';                // الظل يغمّق الخشب وعروقه تبقى باينة
      put('shM', still, soft((d - 0.45) / 0.55)); put('shC', still, 1 - soft(d / 0.4)); put('shL', L.body); put('shR', R.body);
      ctx.globalCompositeOperation = 'source-over';
      bits(true);
      if (cracked) { put('mouthL', L.mouth); put('mouthR', R.mouth); pull(ctx, view, t, now); }
      put('crustL', L.body); put('crustR', R.body);
      // القشرة فوق الكسر: تنشق على خط الطقّة، وحافتها ترجع لين طرف كل نص
      const keep = 1 - soft((m - 0.9) / 0.1);
      if (keep > 0) [[L, S.tornL, -1], [R, S.tornR, 1]].forEach(([H, torn, side]) => {
        const edge = S.crack.map((c, i) => [wx + (cracked ? mix(c, torn[i], m) : c - 0.7 * side), wy - 36 + i * 4]), end = edge.length - 1;
        ctx.save();
        ctx.setTransform(...mul(view, H.whole));
        ctx.beginPath();
        [[wx + side * 60, wy - 44], [edge[0][0], wy - 44], ...edge, [edge[end][0], wy + 44], [wx + side * 60, wy + 44]].forEach(p => ctx.lineTo(...p));
        ctx.clip();
        put('seam', H.whole, keep);
        ctx.restore();
      });
      bits(false);
    };
    // الجبن: صورتين من صور السحب تنشدّ كل وحدة بين النصين في مكانهم الحين، وتذوب الأولى في الثانية
    function pull(ctx, view, t, now) {
      const T = C.t, o = melt.getContext('2d'), [x, y, w, h] = C.box, calm = t - 1990;
      let i = 0;
      while (i < T.length - 2 && t >= T[i + 1]) i++;
      const next = one((t - T[i]) / (T[i + 1] - T[i]));
      const mx = Math.floor(view[4] + bx * view[0]), my = Math.floor(view[5] + by * view[3]), mw = Math.ceil(bw * view[0]) + 2, mh = Math.ceil(bh * view[3]) + 2;
      if (melt.width !== mw || melt.height !== mh) { melt.width = mw; melt.height = mh; }
      o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, melt.width, melt.height); o.imageSmoothingQuality = 'high';
      const bob = calm > 0 ? 1.1 * Math.exp(-calm / 110) * Math.sin(calm / 36) : 0;                   // هزّة خفيفة لما يوقف
      [[i, 1 - next], [i + 1, next]].forEach(([n, alpha]) => {
        if (alpha < 0.003) return;
        const was = pose(T[n]);
        o.setTransform(...all(move(-mx, -my), view, move(now.mid[0], now.mid[1] + bob), turn(now.lean), size(now.span / was.span, now.sn / was.sn), turn(-was.lean), move(-was.mid[0], -was.mid[1])));
        o.globalAlpha = alpha;
        o.drawImage(sheet, C.at[0] + (n % C.cols) * C.step[0], C.at[1] + Math.floor(n / C.cols) * C.step[1], w, h, x, y, w, h);
        o.globalCompositeOperation = 'lighter';
      });
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(melt, mx, my);
    }
  }
  function playPull(img, from, to, shape) {
    const prev = img._layer;
    if (prev) { prev.getAnimations({ subtree: true }).forEach(a => a.cancel()); prev.remove(); img._layer = null; }
    img._want = to;
    const f = frameOf(img);
    const make = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };
    const wrap = make('span', 'open-fx');
    wrap.setAttribute('aria-hidden', 'true');
    // اللوحة فوق الصورة بالضبط: نفس المقاس (بالكسور)، ودقتها على قد الشاشة وما تزيد عن دقة الصورة
    const cv = make('canvas', 'open-fx__pull'), css = getComputedStyle(img), w = parseFloat(css.width) || img.clientWidth, h = parseFloat(css.height) || img.clientHeight;
    const z = Math.max(w, h) / 800, q = Math.min((window.devicePixelRatio || 1) * PULL.zoom, 1.6 / z);
    cv.width = Math.round(w * q);
    cv.height = Math.round(h * q);
    const kx = cv.width / w, ky = cv.height / h, view = [z * kx, 0, 0, z * ky, (w - 800 * z) / 2 * kx, (h - 800 * z) / 2 * ky];
    const pic = (src, cls) => { const i = make('img', cls); i.alt = ''; i.src = src; return i; };
    const sheet = pic(shape.fx, ''), whole = pic(from, 'open-fx__whole'), settle = pic(to, 'open-fx__settle');
    const stage = make('span', 'open-fx__stage');               // الصورة والرسمة سوا، عشان الكاميرا تقرّب عليهم
    stage.style.transformOrigin = `${f.at(shape.steam).join('% ')}%`;
    const wisp = f.px([shape.steamW, 0])[0], [sx, sy] = f.at(shape.steam);
    const puffs = [-1, 0, 1].map(i => {
      const p = make('span', 'open-fx__steam');
      p.style.cssText = `left:${sx + i * wisp / f.w * 75}%;top:${sy}%;width:${wisp.toFixed(1)}px;filter:blur(${(wisp * 0.24).toFixed(1)}px)`;
      return p;
    });
    stage.append(whole, cv);
    wrap.append(stage, settle, ...puffs);                      // الصورة الأخيرة برا الكاميرا، عشان تطلع حادّة وثابتة
    img._layer = wrap;
    const live = () => img._layer === wrap;
    const end = () => { if (live()) { wrap.remove(); img._layer = null; } };
    Promise.all([decode(sheet), decode(whole), decode(settle)]).then(() => {
      if (!live()) return null;
      const all = [];
      const run = (el, frames, o) => { const a = el.animate(frames, { fill: 'both', ...o }); all.push(a); return a; };
      const draw = pullRig(shape, sheet), ctx = cv.getContext('2d');
      draw(ctx, view, 0);
      img.after(wrap);
      // الكاميرا تقرّب مع السحب وترجع قبل ما تطلع الصورة الأخيرة، وهي الساعة اللي تمشي عليها الرسمة
      const far = 'scale(1)', near = `scale(${PULL.zoom})`, glide = 'cubic-bezier(.45,0,.25,1)', clock = run(stage, [
        { transform: far, offset: 0 }, { transform: far, offset: 0.05, easing: glide }, { transform: near, offset: 0.48 },
        { transform: near, offset: 0.69, easing: glide }, { transform: far, offset: PULL.settle / PULL.all }, { transform: far, offset: 1 }
      ], { duration: PULL.all });
      const tick = () => { if (!live()) return; draw(ctx, view, clock.currentTime || 0); if (clock.playState !== 'finished') requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      puffs.forEach((p, i) => run(p, [
        { transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 },
        { transform: `translate(${i % 2 ? -42 : -58}%,-85%) scale(1)`, opacity: 0.5, offset: 0.35 },
        { transform: `translate(${i % 2 ? -60 : -40}%,-150%) scale(1.6)`, opacity: 0 }
      ], { duration: 1700, delay: 950 + i * 240, easing: 'cubic-bezier(.3,.55,.35,1)' }));
      const calm = run(settle, [{ opacity: 0 }, { opacity: 1 }], { duration: PULL.all - PULL.settle, delay: PULL.settle });
      const swapped = calm.finished.then(() => { if (live()) { img.src = to; return decode(img); } return null; }).catch(() => null);
      return Promise.all(all.map(a => a.finished)).then(() => swapped);
    }).then(end, () => { if (live()) img.src = to; end(); });       // ما وصلت القطع؟ تبان الصورة المفتوحة على طول
  }
  // ينتظر لين تهدى الصورة: القسم ظهر، ودخلتها خلصت، وما فيه حجم أو إضافة لسا تتحرك
  function whenCalm(t, wait, then) {
    const sec = t.scope.closest ? t.scope.closest('.sec') : null;
    const go = () => {
      if (t.dead) { then(false); return; }
      if (sec && !sec.classList.contains('is-on')) { setTimeout(go, 200); return; }
      const busy = t.img.getAnimations().filter(a => a.playState === 'running' || a.playState === 'pending');
      if (busy.length) { Promise.all(busy.map(a => a.finished.catch(() => null))).then(() => setTimeout(go, 60)); return; }
      if (t.img._layer) { setTimeout(go, 250); return; }
      then(true);
    };
    setTimeout(go, wait || 0);
  }
  // يفتح الصنف بعد ما تهدى صورته
  function openUp(t, wait) {
    if (t.opened || t.opening || !t.it.open) return;
    t.opening = true;
    const early = t.it.photo && shapeOf(t.it.photo, '');
    if (early && early.fx) warm(early.fx);           // قطع أصابع الجبن توصل قبل ما يجي دورها
    whenCalm(t, wait, ok => {
      t.opening = false;
      if (!ok || t.opened) return;
      t.opened = true;
      const closed = t.img.getAttribute('src');
      const look = lookOf(t.it, t.c, sizeIn(t.scope, t.it), true, topsOf(t.scope));
      t.look = look;
      const shape = shapeOf(closed, look.src);
      if (look.src === closed) return;
      if (!shape || motionOff() || !t.img.animate || !t.img.naturalWidth || !onScreen(t.img)) { setLook(t.img, look.src, ''); return; }
      (shape.kind === 'pull' ? playPull : playOpen)(t.img, closed, look.src, shape, t.it.open);
    });
  }

  /* ------------------------------------------------------------------
     «يلفّ 360»: كوب الشاي الزجاج يدور قدام الزبون كأنه يلفّه بيده: الشعار يروح يسار، ويجي ظهر الورق
     (حسابات المحل)، وبعده طرف الورق، ويرجع الشعار ويوقف قدام.
     الزجاج والشاي من الصورة نفسها، واللي ينرسم هو الورق بس: مفرود كامل في صورة (fx) وينلفّ على
     الكوب، وفوقه ضوء الصورة وهو ثابت. قياساته في js/open-shapes.js (turn).
     في البطاقة: يلفّ أول ما يبان، ويعيدها كل شوي وهو قدام الزبون. في التفاصيل: يلفّ مرة، وبعدها
     الزبون يلفّه بإصبعه يمين ويسار، أو يضغط «360°»
     ------------------------------------------------------------------ */
  const TURN = { ms: 3600, rest: 5200, fade: 170, all: 2 * Math.PI, side: 88 / 180 * Math.PI };   // ms: وقت اللفّة، rest: كم يرتاح بين لفّتين في البطاقة
  const turnOf = it => (SHAPES && SHAPES.turn && SHAPES.turn[fileOf(it.photo || '')]) || null;
  const glide = u => { const x = Math.pow(u, 0.8); return x * x * (3 - 2 * x); };                    // يبدأ بهدوء ويوقف أهدى
  const coast = u => 1 - Math.pow(1 - u, 3);                                                         // يكمل من سرعة إصبع الزبون ويهدى
  const papers = new Map();
  const paperOf = src => {
    if (!papers.has(src)) {
      const im = new Image();
      im.decoding = 'async';
      im.src = src;
      const got = decode(im).then(() => im);
      got.catch(() => papers.delete(src));                        // ما وصلت؟ يجرّب مرة ثانية بعدين
      papers.set(src, got);
    }
    return papers.get(src);
  };
  // يرسم الورق ملفوف على الكوب بأي زاوية (0 = الشعار قدام، وهو نفس شكل الصورة)
  function wrapPaper(T, sheet, cv) {
    const ctx = cv.getContext('2d'), { top, foot, paper: [px, py, pw, ph], light: [sx, sy, sw, sh, ox, oy] } = T;
    const kx = cv.width / sw, ky = cv.height / sh, all = TURN.all;
    // كل شي يتجهز على قد الكوب مرة وحدة، واللفّ بعدها خفيف على أضعف جوال
    const sized = (from, x, y, w, h, W, H, spare) => {
      const c = document.createElement('canvas'), g = c.getContext('2d');
      c.width = W + spare;
      c.height = H;
      g.imageSmoothingQuality = 'high';
      for (const left of spare ? [0, W] : [0]) g.drawImage(from, x, y, w, h, left, 0, W, H);          // أول الورق ينعاد بعد آخره، عشان يلفّ بدون فاصل
      return c;
    };
    const fit = clamp(1.1 * kx, 0.2, 1), wide = Math.round(pw * fit), tall = Math.round(ph * fit);
    const half = fit < 0.5 ? sized(sheet, px, py, pw, ph, pw / 2, ph / 2, 0) : null;
    const full = half ? sized(half, 0, 0, half.width, half.height, wide, tall, 16) : sized(sheet, px, py, pw, ph, wide, tall, 16);
    // عند طرفين الكوب الورق ينضغط: هناك نسخة أضيق منه، عشان الكتابة وطرف الورق ما يتقطّعون
    const flats = [1, 2, 4].map(by => { const w = Math.round(wide / by); return { w, pic: by === 1 ? full : sized(full, 0, 0, wide, tall, w, tall, 16) }; });
    const lamp = sized(sheet, sx, sy, sw, sh, cv.width, cv.height, 0);                               // ضوء الكوب على الورق
    const shape = document.createElement('canvas'), g = shape.getContext('2d'), [tx, ty, tr, ts] = top, [bx, by, br, bs] = foot, inset = 1.2;   // حد الورق على الكوب
    shape.width = cv.width;
    shape.height = cv.height;
    g.setTransform(kx, 0, 0, ky, 0, 0);
    g.beginPath();
    g.ellipse(tx - ox, ty - oy + inset, tr - inset, tr * ts, 0, 0, Math.PI);
    g.ellipse(bx - ox, by - oy - inset, br - inset, br * bs, 0, Math.PI, 0, true);
    g.fill();
    // شرايح واقفة، كل وحدة في مكانها على استدارة الكوب، واللي يتغير مع اللفّ هو أي جزء من الورق يطلع فيها
    const at = ([x, y, r, tilt], q) => [(x + r * Math.sin(q) - ox) * kx, (y + r * tilt * Math.cos(q) - oy) * ky];
    const n = 72, step = 2 * TURN.side / n;
    const strips = Array.from({ length: n }, (_, i) => {
      const q = step * i - TURN.side, a = at(top, q), b = at(top, q + step), c = at(foot, q), d = at(foot, q + step);
      const front = Math.cos(q + step / 2), flat = flats[front > 0.6 ? 0 : front > 0.3 ? 1 : 2], du = step / all * flat.w;
      const across = j => (b[j] - a[j] + d[j] - c[j]) / 2 / du, down = j => (c[j] - a[j] + d[j] - b[j]) / 2 / tall;
      const from = j => (a[j] + b[j] + c[j] + d[j]) / 4 - across(j) * du / 2 - down(j) * tall / 2;
      return { q, flat, du: du + 1, m: [across(0), across(1), down(0), down(1), from(0), from(1)] };
    });
    return turn => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const { q, flat, du, m } of strips) {
        const u = ((q + turn) / all + 0.5) % 1;
        ctx.setTransform(...m);
        ctx.drawImage(flat.pic, (u < 0 ? u + 1 : u) * flat.w, 0, du, tall, 0, 0, du, tall);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'multiply';                  // ضوء الكوب يطيح على الورق، وما يتحرك معه
      ctx.drawImage(lamp, 0, 0);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(shape, 0, 0);
    };
  }
  // اللي يلفّ كوب واحد (بطاقته، أو صورته الكبيرة في التفاصيل)
  function spinner(img, T) {
    let sheet = null, box = null, draw = null, raf = 0, halt = null, dead = false;
    const me = { a: 0, get ready() { return !!sheet; } };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (halt) { const f = halt; halt = null; f(false); }
    };
    me.load = () => paperOf(T.fx).then(im => { sheet = im; return !dead; }, () => false);          // ما وصل الورق؟ تبقى الصورة مثل ما هي
    // الورق المرسوم ينحط فوق مكانه في الصورة بالضبط
    const put = () => {
      if (box) return;
      const [, , sw, sh, ox, oy] = T.light, f = frameOf(img), [l, t] = f.at([ox / 8, oy / 8]), [r, b] = f.at([(ox + sw) / 8, (oy + sh) / 8]);
      const k = Math.min((r - l) / 100 * f.w / sw * (window.devicePixelRatio || 1), 1.15), w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
      let kit = img._kit;                                         // لوحة وحدة لكل صورة، وتنعاد في كل لفّة
      if (!kit || kit.T !== T || kit.cv.width !== w || kit.cv.height !== h) {
        const cv = document.createElement('canvas');
        cv.className = 'turn-fx';
        cv.width = w;
        cv.height = h;
        kit = img._kit = { T, cv, draw: wrapPaper(T, sheet, cv) };
      }
      kit.cv.style.cssText = `left:${l}%;top:${t}%;width:${r - l}%;height:${b - t}%`;
      box = document.createElement('span');
      box.className = 'open-fx';
      box.setAttribute('aria-hidden', 'true');
      box.append(kit.cv);
      draw = kit.draw;
      draw(me.a);
      img.after(box);
    };
    // رجع الشعار قدام: المرسوم يروح، وتحته الصورة نفسها بنفس الشكل
    const rest = () => {
      const old = box;
      box = draw = null;
      me.a = 0;
      if (!old) return;
      const gone = () => old.remove();
      if (motionOff() || !old.animate) gone();
      else old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: TURN.fade, fill: 'forwards' }).finished.then(gone, gone);
    };
    const run = (to, ms, ease) => new Promise(done => {
      stop();
      halt = done;
      const from = me.a, t0 = performance.now();
      const tick = now => {
        const u = motionOff() ? 1 : clamp((now - t0) / ms, 0, 1);
        me.a = from + (to - from) * ease(u);
        draw(me.a);
        if (u < 1) { raf = requestAnimationFrame(tick); return; }
        raf = 0;
        halt = null;
        rest();
        done(true);
      };
      raf = requestAnimationFrame(tick);
    });
    // لفّة كاملة
    me.once = () => me.load().then(ok => {
      if (!ok || halt || me.held || motionOff() || !img.naturalWidth) return false;
      put();
      return run(me.a + TURN.all, TURN.ms, glide);
    });
    // بإصبع الزبون: hold يمسكه، by يلفّه معه، let يتركه: يكمل بنفس السرعة ويوقف والشعار قدام
    me.hold = () => { stop(); me.held = true; put(); };
    me.by = da => { me.a += da; if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (draw) draw(me.a); }); };
    me.let = v => {
      const at = me.a / TURN.all, far = Math.round((me.a + v * 320) / TURN.all);
      const n = Math.abs(v) < 0.0015 ? Math.round(at) : v > 0 ? Math.max(Math.ceil(at), far) : Math.min(Math.floor(at), far);
      const left = Math.abs(n * TURN.all - me.a);
      me.held = false;
      return run(n * TURN.all, Math.abs(v) < 0.0015 ? 420 + 380 * left : clamp(3 * left / Math.abs(v), 600, 2600), coast);
    };
    me.drop = () => { dead = true; stop(); if (box) box.remove(); box = draw = null; };
    return me;
  }
  // في البطاقة: يلفّ أول ما يبان، ويرتاح والشعار قدام، ويعيدها ما دامه على الشاشة
  function turnCard(t) {
    if (t.turning) return;
    t.turning = true;
    const next = wait => setTimeout(() => {
      if (!t.seen) { t.turning = false; return; }
      whenCalm(t, 0, () => {
        const free = t.seen && !motionOff() && !document.hidden && !(pdlg && pdlg.open);
        (free ? t.spin.once() : Promise.resolve()).then(() => { if (free && !t.spin.ready) t.turning = false; else next(TURN.rest); });   // الورق ما وصل؟ يجرّب لما يرجع له الزبون
      });
    }, wait);
    next(300);
  }

  // تحميل مسبق: صور الأحجام لما يقرب القسم، وصور الإضافة أول ما يقرب الزبون من زرها
  const warmed = new Set();
  const warm = src => {
    if (!src || warmed.has(src)) return;
    warmed.add(src);
    const im = new Image();
    im.decoding = 'async';
    im.src = src;
  };
  const warmSizes = c => {
    for (const it of c.items) {
      const srcs = it.sizes ? it.sizes.map(x => x.photo || it.photo) : [it.photo];
      if (it.sizes) srcs.forEach(warm);
      if (it.open) srcs.forEach(x => warm(openSrc(x, it.open)));
      if (turnOf(it) && !motionOff()) paperOf(turnOf(it).fx).catch(() => null);
    }
  };
  function warmTopping(it, c, name, scope) {
    const a = addonsOf(it, c), slug = a && a.looks && a.looks[name];
    if (!slug || !hasLooks(it, c)) return;
    if (a.mix) {                              // صورة وحدة بس: اللي بتطلع من هالضغطة على الحجم اللي قدامه
      if (!scope) return;
      const was = topsOf(scope), t = lookTargets.find(x => x.scope === scope) || sheetLook;
      const next = was.includes(name) ? was.filter(n => n !== name) : [...was, name];
      warm(lookOf(it, c, sizeIn(scope, it), !t || t.opened, next).src);
      return;
    }
    (it.sizes ? it.sizes.map(x => x.photo || it.photo) : [it.photo]).forEach(b => {
      warm(plus(b, slug));
      if (it.open) warm(openSrc(plus(b, slug), it.open));
    });
  }
  // وبعد ما تنصب: نفس الصلصات وهي مقفلة (لتفاصيل الصنف)، وعلى بقية الأحجام (عشان تبديل الحجم يطلع على طول)
  function warmSet(t) {
    setTimeout(() => {
      if (t.dead || !t.look.set) return;
      const tops = topsOf(t.scope);
      warm(lookOf(t.it, t.c, sizeIn(t.scope, t.it), false, tops).src);
      for (const z of t.it.sizes || []) warm(lookOf(t.it, t.c, z.label, true, tops).src);
    }, 1200);
  }
  const warmChip = e => {
    const a = e.target && e.target.closest ? e.target.closest('.addon') : null;
    const scope = a && a.closest('[data-item]');
    const rec = scope && items.get(scope.dataset.item);
    if (rec) warmTopping(rec.it, rec.c, a.dataset.top, scope);
  };
  document.addEventListener('pointerover', warmChip, { passive: true });
  document.addEventListener('touchstart', warmChip, { passive: true });
  document.addEventListener('focusin', warmChip);

  const totals = () => {
    let n = 0, sum = 0;
    for (const [k, q] of cart) { n += q; sum += q * catalogue.get(k).price; }
    return { n, sum };
  };

  const bar = $('#cartbar');
  const countEl = $('#cart-count');
  const totalEl = $('#cart-total');
  const live = $('#live');
  const dlg = $('#receipt');
  let hideTimer = 0;

  function setText(el, value, roll) {
    const v = String(value);
    if (el.textContent === v) return;
    el.textContent = v;
    if (roll && !motionOff()) {
      el.classList.remove('is-rolling');
      void el.offsetWidth;
      el.classList.add('is-rolling');
    }
  }

  function sync() {
    paintLooks();
    if (!CART) return;
    // العدّادات
    for (const q of $$('.qty:not(.qty--set)')) {
      const n = cart.get(q.dataset.key) || 0;
      if (q.dataset.n !== String(n)) {
        q.dataset.n = n;
        $('.qty__n', q).textContent = n;
      }
    }
    // شارات الأحجام (بنفس الإضافات المختارة في البطاقة، مثل العدّاد)
    for (const b of $$('.seg__btn[data-key]')) {
      const n = cart.get(variantKey(b.dataset.key, topsOf(b.closest('[data-item]')))) || 0;
      const badge = $('.seg__badge', b);
      badge.hidden = n === 0;
      badge.textContent = n;
    }
    // شريط الطلب
    const { n, sum } = totals();
    setText(countEl, n, false);
    setText(totalEl, sum, true);
    bar.setAttribute('aria-label', `طلبي: ${n} صنف، الإجمالي ${sum} ${CUR}. اعرض الطلب`);
    clearTimeout(hideTimer);
    if (n > 0) {
      if (bar.hidden) { bar.hidden = false; void bar.offsetWidth; }
      bar.classList.add('is-shown');
      document.body.classList.add('has-cart');
    } else {
      bar.classList.remove('is-shown');
      document.body.classList.remove('has-cart');
      hideTimer = setTimeout(() => { bar.hidden = true; }, motionOff() ? 0 : 700);
    }
    if (dlg.open) renderReceipt(true);
    followCart();
  }

  function bumpCount() {
    countEl.classList.remove('is-bump');
    void countEl.offsetWidth;
    countEl.classList.add('is-bump');
  }

  function fly(fromEl) {
    if (motionOff() || !fromEl || !fromEl.animate || fromEl.closest('dialog')) { bumpCount(); return; }
    const a = fromEl.getBoundingClientRect();
    const shown = bar.classList.contains('is-shown');
    const t = countEl.getBoundingClientRect();
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
    const x1 = shown ? t.left + t.width / 2 : window.innerWidth / 2;
    const y1 = shown ? t.top + t.height / 2 : window.innerHeight - 44;
    const dot = document.createElement('span');
    dot.className = 'fly';
    const inner = document.createElement('i');
    dot.appendChild(inner);
    document.body.appendChild(dot);
    const opts = { duration: 640, fill: 'forwards' };
    dot.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], { ...opts, easing: 'cubic-bezier(.3,0,.6,1)' });
    const fall = inner.animate(
      [{ transform: `translateY(${y0}px) scale(1)` }, { transform: `translateY(${y1}px) scale(.55)` }],
      { ...opts, easing: 'cubic-bezier(.5,-.45,.9,.55)' }
    );
    fall.onfinish = () => { dot.remove(); bumpCount(); };
  }

  function change(key, delta, originEl) {
    const e = catalogue.get(key);
    if (!e) return;
    const next = Math.max(0, (cart.get(key) || 0) + delta);
    if (next === 0) cart.delete(key); else cart.set(key, next);
    save();
    if (delta > 0) {
      fly(originEl);
      live.textContent = `انضاف للطلب: ${e.name}${e.note ? ` (${e.note})` : ''}`;
    } else {
      live.textContent = `انشال من الطلب: ${e.name}${e.note ? ` (${e.note})` : ''}`;
    }
    sync();
    const q = originEl && originEl.closest('.qty');
    if (q && delta > 0) {
      q.classList.remove('is-bump');
      void q.offsetWidth;
      q.classList.add('is-bump');
    }
  }

  /* ---------- الأحجام ونوع الخبز والإضافات ---------- */
  // سعر البطاقة (أو التفاصيل) وعدّادها أو زر الواتساب يتبعون المختار فيها: الحجم أو الخبز (data-base) + الإضافات
  function setVariant(scope, roll) {
    const tops = topsOf(scope);
    const e = catalogue.get(variantKey(scope.dataset.base, tops));
    const label = fullName(e), q = $('.qty', scope), wa = $('.pdlg__wa', scope);
    setText($('.price .num', scope), e.price, roll);
    scope.dataset.key = e.key;
    if (q) {
      q.dataset.key = e.key;
      q.dataset.label = label;
      $('.qty__minus', q).setAttribute('aria-label', `نقّص ${label}`);
      $('.qty__plus', q).setAttribute('aria-label', `أضف ${label} للطلب`);
      q.dataset.n = '-1'; // يجبر التحديث
    }
    if (wa) {
      wa.href = waLink([[e.key, 1]]);
      wa.setAttribute('aria-label', `اطلب ${label} واتساب`);
    }
    for (const a of $$('.addon', scope)) {
      const on = tops.includes(a.dataset.top);
      a.classList.toggle('is-in', on);
      a.setAttribute('aria-pressed', String(on));
    }
  }

  function selectSize(btn) {
    const seg = btn.parentElement;
    const card = btn.closest('[data-item]');
    seg.style.setProperty('--i', btn.dataset.i);
    for (const b of $$('.seg__btn', seg)) b.setAttribute('aria-pressed', String(b === btn));
    card.dataset.base = btn.dataset.key;
    setVariant(card, true);
    sync();
  }

  // زر الإضافة: يحطها على هالصنف بس، وضغطة ثانية تشيلها (الصورة والشارة والسعر يرجعون)
  function toggleTop(btn) {
    const scope = btn.closest('[data-item]');
    const rec = scope && items.get(scope.dataset.item);
    const a = rec && addonsOf(rec.it, rec.c);
    if (!a) return;
    const n = btn.dataset.top;
    const was = topsOf(scope);
    const on = !was.includes(n);
    scope._tops = on ? [...was, n] : was.filter(x => x !== n);
    if (on) warmTopping(rec.it, rec.c, n);
    setVariant(scope, true);
    const e = catalogue.get(scope.dataset.key);
    live.textContent = `${on ? `${n} ${a.word || 'على'} ${rec.it.name}` : `${rec.it.name} بدون ${n}`}، السعر ${e.price} ${CUR}`;
    sync();
  }

  function setBread(btn) {
    const seg = btn.parentElement;
    const panel = btn.closest('.sec');
    const burr = btn.dataset.bread === 'burr';
    seg.style.setProperty('--i', burr ? 1 : 0);
    for (const b of $$('.seg__btn', seg)) b.setAttribute('aria-pressed', String(b === btn));
    $$('.pcard', panel).forEach((bite, i) => {
      const id = bite.dataset.item;
      const e = catalogue.get(burr ? `${id}@burr` : id);
      if (!motionOff()) {
        // الصور نفسها للخبزين (مثل المنيو المطبوع)، فتهتز البطاقة مع تغيّر السعر
        const ph = $('.photo', bite);
        ph.style.animationDelay = `${i * 35}ms`;
        bite.classList.remove('is-wobble');
        void bite.offsetWidth;
        bite.classList.add('is-wobble');
      }
      bite.dataset.base = e.key;
      setVariant(bite, true);
    });
    live.textContent = burr ? 'الأسعار الآن لخبز البر' : 'الأسعار الآن للخبز الأبيض';
    sync();
  }

  /* ---------- الفاتورة ---------- */
  const linesEl = $('#receipt-lines');
  const emptyEl = $('#receipt-empty');
  const sendEl = $('#receipt-send');

  // رسالة الواتساب: كل صنف بسطره وعدده وسعره. total: وتحتها الإجمالي
  function waLink(lines, total) {
    const L = [`السلام عليكم، أبي أطلب من ${D.shop.name}:`];
    let sum = 0;
    for (const [k, q] of lines) {
      const e = catalogue.get(k);
      sum += e.price * q;
      L.push(`• ${q} × ${e.name}${e.note ? ` (${e.note})` : ''}${e.price ? ` — ${e.price * q} ${CUR}${q > 1 ? ` (${q} × ${e.price})` : ''}` : ''}`);
    }
    if (total) L.push(`الإجمالي: ${sum} ${CUR}`);
    return `https://wa.me/${D.shop.whatsapp}?text=${encodeURIComponent(L.join('\n'))}`;
  }

  function renderReceipt(isLive) {
    const { n, sum } = totals();
    dlg.classList.toggle('is-live', !!isLive);
    linesEl.innerHTML = [...cart].map(([k, q], i) => {
      const e = catalogue.get(k);
      return `
      <li class="line" style="--i:${i}">
        <span class="line__name">${esc(e.name)}${e.note ? `<span class="line__note">${esc(e.note)}</span>` : ''}</span>
        ${qty(k, `${e.name}${e.note ? ` ${e.note}` : ''}`)}
        <span class="line__sum">${e.price ? `<span class="times">${times(q, e.price)}</span>${price(e.price * q)}` : ''}</span>
      </li>`;
    }).join('');
    for (const q of $$('.qty', linesEl)) {
      const v = cart.get(q.dataset.key) || 0;
      q.dataset.n = v;
      $('.qty__n', q).textContent = v;
    }
    const empty = n === 0;
    emptyEl.hidden = !empty;
    $('#receipt-total-row').hidden = empty;
    $('#receipt-actions').hidden = empty;
    $('#receipt-hint').hidden = empty;
    setText($('#receipt-total'), sum, !!isLive);
    sendEl.href = empty ? `https://wa.me/${D.shop.whatsapp}` : waLink(cart, true);
  }

  function openReceipt() {
    renderReceipt(false);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.style.overflow = 'hidden';
  }

  function finishClose() {
    dlg.classList.remove('is-closing');
    if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
    document.documentElement.style.overflow = '';
    bar.focus({ preventScroll: true });
  }

  function closeReceipt() {
    if (!dlg.open || dlg.classList.contains('is-closing')) return;
    if (motionOff()) { finishClose(); return; }
    dlg.classList.add('is-closing');
    const done = e => {
      if (e && e.animationName !== 'sheet-out') return;
      dlg.removeEventListener('animationend', done);
      clearTimeout(safety);
      finishClose();
    };
    const safety = setTimeout(() => done(), 600);
    dlg.addEventListener('animationend', done);
  }

  bar.addEventListener('click', openReceipt);
  $('#receipt-close').addEventListener('click', closeReceipt);
  dlg.addEventListener('click', e => { if (e.target === dlg) closeReceipt(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); closeReceipt(); });
  $('#receipt-clear').addEventListener('click', () => {
    cart.clear();
    // والإضافات المختارة في البطاقات ترجع كلها
    for (const s of $$('[data-item]')) if (topsOf(s).length) { s._tops = []; setVariant(s, false); }
    save();
    live.textContent = 'انمسح الطلب';
    sync();
  });

  /* ---------- تفاصيل الصنف: تضغط صورته وتطلع كبيرة مع الأحجام وزر الإضافة ---------- */
  const pdlg = $('#pdlg');
  const pBody = $('#pdlg-body');
  const pMedia = $('#pdlg-media');
  const pTurn = $('#pdlg-turn');
  let pOpener = null;
  let pSpin = null;                                  // الكوب اللي يلفّ، لو الصنف المفتوح كوب زجاج

  function openProduct(id, opener) {
    const rec = items.get(id);
    if (!rec || !pdlg) return;
    const { it, c } = rec;
    const art = artOf(it, c);
    $('#pdlg-media').hidden = !art.src;
    const img = $('#pdlg-img');
    if (img._layer) { img._layer.remove(); img._layer = null; }
    img._want = undefined;
    img.alt = it.name;
    if (art.src && !hasState(it, c)) img.src = art.src;
    $('#pdlg-cat').textContent = c.title;
    $('#pdlg-name').textContent = it.name;
    const desc = $('#pdlg-desc');
    desc.textContent = it.desc || '';
    desc.hidden = !it.desc;
    const opts = choicesOf(it, c);
    // يفتح على نفس الحجم (أو نوع الخبز) المختار في بطاقته
    const from = opener && opener.closest('.pcard[data-item]');
    const card = from && from.dataset.item === it.id ? from : null;
    const sel = opts && card ? Math.max(0, opts.findIndex(o => o.key === card.dataset.base)) : 0;
    const first = opts ? opts[sel] : { price: it.price, key: it.id, label: '' };
    pBody.dataset.item = it.id;
    pBody.dataset.base = first.key;
    pBody._tops = card ? [...topsOf(card)] : [];   // ونفس الإضافات المختارة في البطاقة، وبعدها تتغير هنا لحالها
    $('#pdlg-price').innerHTML = ORDER ? '' : price(first.price, '', it.per);      // منيو العرض: السعر جنب الاسم، مثل البطاقة
    $('#pdlg-choose').innerHTML =
      (opts ? segFrom(opts, it.name, c.bread ? 'نوع الخبز' : `حجم ${it.name}`, sel) : '') +
      (addonsOf(it, c) ? addonsHTML(c, it, true) : '') +       // الإضافات قبل زر الطلب: يختار ويشوف السعر وبعدها يضيف
      (ORDER ? `<div class="pdlg__foot">${price(first.price, '', it.per)}${CART ? qty(first.key, opts ? `${it.name} ${first.label}` : it.name) : waBtn('pdlg__wa')}</div>` : '');
    setVariant(pBody, false);
    if (sheetLook) sheetLook.dead = true;
    sheetLook = art.src && hasState(it, c) ? { scope: pBody, img, host: $('#pdlg-media'), it, c, opened: !it.open || motionOff() } : null;
    if (sheetLook) paint(sheetLook, true);
    else tagLook($('#pdlg-media'), [], '');
    if (pSpin) pSpin.drop();
    const round = art.src && turnOf(it);
    pSpin = round ? spinner(img, round) : null;
    pMedia.classList.toggle('can-turn', !!round);
    if (pTurn) pTurn.hidden = !round;
    sync();
    pOpener = opener || null;
    if (typeof pdlg.showModal === 'function') pdlg.showModal(); else pdlg.setAttribute('open', '');
    root.style.overflow = 'hidden';
    if (sheetLook && !sheetLook.opened) openUp(sheetLook, 120);
    if (pSpin) {
      const mine = pSpin;
      mine.load();
      whenCalm(sheetLook || { scope: pBody, img }, 260, ok => { if (ok && mine === pSpin && !mine.touched) mine.once(); });
    }
  }
  function finishProduct() {
    if (sheetLook) sheetLook.dead = true;
    if (pSpin) { pSpin.drop(); pSpin = null; }
    pdlg.classList.remove('is-closing');
    if (typeof pdlg.close === 'function') pdlg.close(); else pdlg.removeAttribute('open');
    root.style.overflow = '';
    if (pOpener) pOpener.focus({ preventScroll: true });
  }
  function closeProduct() {
    if (!pdlg.open || pdlg.classList.contains('is-closing')) return;
    if (motionOff()) { finishProduct(); return; }
    pdlg.classList.add('is-closing');
    const done = e => {
      if (e && e.animationName !== 'sheet-out') return;
      pdlg.removeEventListener('animationend', done);
      clearTimeout(safety);
      finishProduct();
    };
    const safety = setTimeout(() => done(), 600);
    pdlg.addEventListener('animationend', done);
  }
  if (pdlg) {
    $('#pdlg-close').addEventListener('click', closeProduct);
    $('#pdlg-back').addEventListener('click', closeProduct);
    pdlg.addEventListener('click', e => { if (e.target === pdlg) closeProduct(); });
    pdlg.addEventListener('cancel', e => { e.preventDefault(); closeProduct(); });

    // الزبون يلفّ الكوب بإصبعه أو بالماوس (والنزول في الصفحة يبقى عادي)، وضغطة على الكوب أو على «360°» تلفّه لفّة كاملة
    let grab = null, dragged = false;
    const spinOnce = () => { if (pSpin) { pSpin.touched = true; pSpin.once(); } };
    if (pTurn) pTurn.addEventListener('click', spinOnce);
    pMedia.addEventListener('click', e => { if (!dragged && !e.target.closest('button')) spinOnce(); });
    pMedia.addEventListener('dragstart', e => e.preventDefault());
    pMedia.addEventListener('pointerdown', e => {
      dragged = false;
      if (!pSpin || !pSpin.ready || e.button || !e.isPrimary || e.target.closest('button')) return;
      grab = { id: e.pointerId, x: e.clientX, t: e.timeStamp, v: 0, k: 4.6 / (pMedia.clientWidth || 1) };   // سحبة بعرض الصورة = لفّة إلا شوي
    });
    pMedia.addEventListener('pointermove', e => {
      if (!grab || e.pointerId !== grab.id || !pSpin) return;
      const dx = e.clientX - grab.x, dt = Math.max(1, e.timeStamp - grab.t);
      if (!dragged) {
        if (Math.abs(dx) < 5) return;
        dragged = pSpin.touched = true;
        pMedia.setPointerCapture(e.pointerId);
        pMedia.classList.add('is-held');
        pSpin.hold();
      }
      pSpin.by(-dx * grab.k);
      grab.v += (-dx * grab.k / dt - grab.v) * 0.5;
      grab.x = e.clientX;
      grab.t = e.timeStamp;
    });
    const letGo = e => {
      if (!grab || e.pointerId !== grab.id) return;
      const v = e.timeStamp - grab.t > 90 ? 0 : clamp(grab.v, -0.014, 0.014);          // وقّف إصبعه قبل ما يتركه؟ يرجع بهدوء
      grab = null;
      pMedia.classList.remove('is-held');
      if (dragged && pSpin) pSpin.let(v);
    };
    pMedia.addEventListener('pointerup', letGo);
    pMedia.addEventListener('pointercancel', letGo);
  }

  /* ------------------------------------------------------------------
     النرد
     ------------------------------------------------------------------ */
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const FACE = { 1: [0, 0], 2: [90, 0], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 6: [0, 180] };

  function buildDice(el) {
    el.innerHTML = `<span class="dice__shadow"></span><span class="dice__tilt"><span class="dice__cube">${
      [1, 2, 3, 4, 5, 6].map(f => `<span class="dice__face dice__face--${f}">${
        Array.from({ length: 9 }, (_, i) => `<i${PIPS[f].includes(i) ? ' class="on"' : ''}></i>`).join('')
      }</span>`).join('')
    }</span></span>`;
    el._spin = { x: 0, y: 0 };
  }

  function rollDice(el, face) {
    const cube = $('.dice__cube', el);
    const s = el._spin;
    s.x += 720;
    s.y += 1080;
    const [fx, fy] = FACE[face];
    cube.style.setProperty('--rx', `${s.x + fx}deg`);
    cube.style.setProperty('--ry', `${s.y + fy}deg`);
    if (!motionOff() && el.animate) {
      el.animate(
        [
          { transform: 'translateY(0)' },
          { transform: 'translateY(-52%)', offset: 0.28 },
          { transform: 'translateY(0)', offset: 0.6 },
          { transform: 'translateY(-16%)', offset: 0.78 },
          { transform: 'translateY(0)' }
        ],
        { duration: 1150, easing: 'cubic-bezier(.3,.6,.4,1)' }
      );
    }
  }

  /* ------------------------------------------------------------------
     «محتار وش تطلب؟»
     بدون شي: النرد يختار صنف واحد. ومع المبلغ أو العدد أو الاثنين: يرتّب طلب كامل على قدهم.
     ذوق الطلبات كله مكتوب في menu-data.js ← taste
     ------------------------------------------------------------------ */
  const luckyDice = $('#lucky-dice');
  const luckyBtn = $('#lucky-btn');
  const luckyResult = $('#lucky-result');
  const peopleEl = $('#lucky-people');
  const moneyEl = $('#lucky-money');
  const noteEl = $('#lucky-note');
  buildDice(luckyDice);

  const TASTE = D.taste || { budgets: [], groups: {}, never: [], sets: {} };
  const LEAST = 0.8;                       // أقل شي ينصرف من المبلغ: 80%
  const luckyPool = [...catalogue.values()].filter(e => !e.alt && !e.noLucky && e.key !== 'water');
  const luckyLate = new Map();             // آخر الطلبات لكل مبلغ، عشان ما تتكرر
  let people = 0;                          // كم عددهم (0 = ما اختاروا)
  let budget = 0;                          // المبلغ المختار (0 = بدون)
  let wanted = 0;                          // المبلغ اللي ضغطوه بأنفسهم (ما كفى العدد؟ budget يرتفع عنه)
  let note = '';                           // سطر صغير جنب «كم معكم؟»
  let rolling = false;
  let lastPick = null;
  let luckyUp = null;                      // اللي بيطلع لما يوقف النرد
  let luckySet = null;                     // الطلب المعروض الحين

  const oneOf = list => list[Math.floor(Math.random() * list.length)];
  const idOf = key => key.split('@')[0];
  const fullName = e => `${e.name}${e.note ? ` ${e.note}` : ''}`;
  const luckyPhoto = e => photoEl(e.art.src, e.art.style === 'round' || e.art.style === 'none' ? e.art.style : 'plain', false);
  const dayPart = () => {
    const h = new Date().getHours();
    return h >= 5 && h < 12 ? 'صبح' : h >= 17 || h < 4 ? 'مسا' : '';
  };

  // صنف مكرر، أو ما يجتمع مع اللي قبله (never)
  const clash = (key, ids) => ids.has(idOf(key)) || TASTE.never.some(pair => pair.includes(idOf(key)) && pair.some(id => ids.has(id)));

  // سحبة وحدة: صنف من كل مجموعة
  function drawSet(kind) {
    const lines = [], ids = new Set();
    for (const slot of kind.take) {
      const [name, n] = Array.isArray(slot) ? slot : [slot, 1];
      const from = (TASTE.groups[name] || [name]).filter(k => catalogue.has(k) && !clash(k, ids));
      if (!from.length) return null;
      const key = oneOf(from);
      ids.add(idOf(key));
      lines.push({ key, n, sum: catalogue.get(key).price * n });
    }
    const main = lines.reduce((a, l) => (l.sum > a.sum ? l : a));
    return { kind, lines, main: idOf(main.key), sum: lines.reduce((t, l) => t + l.sum, 0), id: lines.map(l => `${l.key}×${l.n}`).sort().join('|') };
  }

  // طلب على قد المبلغ: ما يزيد عليه، وياخذ أغلبه، ومختلف عن اللي طلع قبله
  function makeSet(money) {
    const kinds = TASTE.sets[money] || [];
    const part = dayPart();
    const odds = kinds.map(k => (!k.time ? 1 : k.time === part ? 3 : 0.35));
    const all = odds.reduce((a, b) => a + b, 0);
    const late = luckyLate.get(money) || [];
    const last = late[late.length - 1];
    let best = null;
    for (let i = 0; i < 400 && kinds.length; i++) {
      let r = Math.random() * all;
      const s = drawSet(kinds.find((_, j) => (r -= odds[j]) < 0) || kinds[0]);
      if (!s || s.sum > money) continue;
      const fits = s.sum >= money * LEAST
        && !late.some(x => x.id === s.id)
        && !(last && (last.kind === s.kind || last.main === s.main))
        && Math.random() < (s.sum / money - 0.5) * 2;      // الأقرب للمبلغ فرصته أكبر
      if (fits || !best || s.sum > best.sum) best = s;
      if (fits) break;
    }
    if (!best) return null;
    luckyLate.set(money, [...late, best].slice(-8));
    best.money = money;
    best.say = oneOf((best.kind.time === part && best.kind.now) || best.kind.say);
    return best;
  }

  /* كم عددكم؟ الجلسات في taste.tables، والكمية تنحسب على العدد بالضبط:
     مدورة وكوب لكل واحد، والصحون والبراريد على قد كم تكفي (taste.feeds) */
  const FOR = ['', 'لك', 'لاثنين', 'لثلاثة', 'لأربعة', 'لخمسة', 'لستة', 'لسبعة', 'لثمانية', 'لتسعة', 'لعشرة'];
  const forN = n => FOR[n] || `ل${n}`;
  const feeds = key => {
    const [id, size] = key.split('@'), at = size ? `@${size}` : '', f = TASTE.feeds || {};
    return f[key] || f[id.split('-')[0] + at] || 0;
  };
  const priceOf = key => catalogue.get(key).price;
  // كل صنف في المجموعة بأحجامه: 'kunafa-cheese' = صغير ووسط وكبير
  const members = names => names.flatMap(g => TASTE.groups[g] || [g])
    .flatMap(m => luckyPool.map(e => e.key).filter(k => k === m || idOf(k) === m));
  const slots = (take, most) => take.map(s => {
    const list = Array.isArray(s) ? s : [s, 1];
    const groups = list.slice(0, -1).map(name => members([name]).filter(k => feeds(k) <= most + 2));   // صحن الجماعة مو لواحد
    return { q: list[list.length - 1], groups, keys: groups.flat(), memo: {} };
  });
  const tables = [
    ...(TASTE.tables || []),
    ...Object.values(TASTE.sets).flat().filter(k => k.people <= 2 && !k.snack).map(k => ({ ...k, for: [k.people, k.people] }))
  ].map(k => ({ ...k, slots: slots(k.take, k.for[1]) })).filter(k => k.slots.every(s => s.keys.length));

  // صحون تكفي need: أقل عدد صحون، وأقرب حجم، ومنوّعة إذا صارت أكثر من صحن
  function plates(slot, need) {
    if (slot.memo[need]) return slot.memo[need];
    const keys = slot.keys.filter(feeds);
    const count = Math.ceil(need / Math.max(1, ...keys.map(feeds)));
    let all = [];
    (function add(from, took) {
      if (took.length === count) {
        const fed = took.reduce((t, k) => t + feeds(k), 0);
        if (fed >= need) all.push({ took, fed, sum: took.reduce((t, k) => t + priceOf(k), 0), mix: new Set(took.map(idOf)).size });
        return;
      }
      for (let i = from; i < keys.length; i++) add(i, [...took, keys[i]]);
    })(0, []);
    const least = Math.min(...all.map(x => x.fed));
    all = all.filter(x => x.fed === least);
    const mix = Math.max(...all.map(x => x.mix));
    return (slot.memo[need] = all.filter(x => x.mix === mix));
  }

  // حبات بعددهم من صنفين أو ثلاثة: من كل مجموعة صنف، ونصها على الأقل من أول مجموعة
  function pieces({ groups, keys }, n, ids, room) {
    for (let i = 0; i < 40; i++) {
      const want = Math.min(n, Math.max(groups.length, n === 2 ? (Math.random() < 0.3 ? 1 : 2) : 2 + Math.floor(Math.random() * 2)));
      const used = new Set(ids), took = [];
      while (took.length < want) {
        const list = (groups[took.length] || keys).filter(k => !clash(k, used));
        if (!list.length) break;
        took.push(oneOf(list));
        used.add(idOf(took[took.length - 1]));
      }
      if (took.length < Math.min(n, groups.length)) return null;
      const q = took.map((_, j) => Math.floor(n / took.length) + (j < n % took.length ? 1 : 0));
      if (q[q.length - 1] > 1 && q.length > 1 && Math.random() < 0.5) { q[0]++; q[q.length - 1]--; }
      const main = took.reduce((t, k, j) => t + (groups[0].includes(k) ? q[j] : 0), 0);
      if (main * 2 >= n && took.reduce((t, k, j) => t + priceOf(k) * q[j], 0) <= room) return took.map((key, j) => ({ key, n: q[j] }));
    }
    return null;
  }

  const amount = (q, n, key) => (q === 'للنص' || q === 'حبة لكل اثنين' ? Math.ceil(n / 2)
    : q === 'يدور عليهم' ? Math.ceil(n / (feeds(key) || 5))
    : typeof q === 'number' ? q : n);
  const byPlate = q => q === 'للكل' || q === 'للنص';
  const cheapest = (slot, n) => Math.min(...(byPlate(slot.q)
    ? plates(slot, amount(slot.q, n)).map(x => x.sum)
    : slot.keys.map(k => priceOf(k) * amount(slot.q, n, k))));
  const cheapestOf = (table, n) => table.slots.reduce((t, s) => t + cheapest(s, n), 0);

  // جلسة وحدة لعدد n، ومجموعها ما يزيد على money
  function drawTable(table, n, money) {
    const lines = [], ids = new Set();
    let left = money - cheapestOf(table, n);        // اللي يزيد عن أرخص شكل لها
    for (const slot of table.slots) {
      const low = cheapest(slot, n), room = left + low;
      let got;
      if (byPlate(slot.q)) {
        const list = plates(slot, amount(slot.q, n)).filter(x => x.sum <= room && !x.took.some(k => clash(k, ids)));
        got = list.length && oneOf(list).took.map(key => ({ key, n: 1 }));
      } else if (/^حبة/.test(slot.q)) {
        got = pieces(slot, amount(slot.q, n), ids, room);
      } else {
        const list = slot.keys.filter(k => priceOf(k) * amount(slot.q, n, k) <= room && !clash(k, ids));
        const key = list.length && oneOf(list);
        got = key && [{ key, n: amount(slot.q, n, key) }];
      }
      if (!got) return null;
      for (const { key, n: q } of got) {
        const same = lines.find(l => l.key === key);
        if (same) same.n += q; else lines.push({ key, n: q });
        ids.add(idOf(key));
        left -= priceOf(key) * q;
      }
      left += low;
    }
    lines.forEach(l => { l.sum = priceOf(l.key) * l.n; });
    const main = lines.reduce((a, l) => (l.sum > a.sum ? l : a));
    return { kind: table, lines, main: idOf(main.key), sum: lines.reduce((t, l) => t + l.sum, 0), id: lines.map(l => `${l.key}×${l.n}`).sort().join('|') };
  }

  const tablesFor = (n, money) => tables.filter(t => n >= t.for[0] && n <= t.for[1] && (money ? cheapestOf(t, n) <= money : !t.small));
  // هل المبلغ يكفي العدد؟ (تنحسب مرة وحدة لكل عدد ومبلغ)
  const covers = new Map();
  function canFeed(n, money) {
    const key = `${n}:${money}`;
    if (!covers.has(key)) covers.set(key, tablesFor(n, money).some(t => [...Array(20)].some(() => drawTable(t, n, money))));
    return covers.get(key);
  }

  // طلب لعدد n بالضبط، ومع مبلغ أو بدونه
  function makeTable(n, money) {
    const part = dayPart();
    const list = tablesFor(n, money);
    // وقتها أول، وجلسة العدد نفسه (ثلاثة على براد، أربعة بلوت) تطلع أكثر
    const odds = t => (!t.time ? 1 : t.time === part ? 3 : 0.35) * (t.for[0] === t.for[1] && !t.people ? 2 : 1);
    const draw = from => {
      let r = Math.random() * from.reduce((a, t) => a + odds(t), 0);
      return from.find(t => (r -= odds(t)) < 0) || from[0];
    };
    const found = new Map();
    for (let i = 0; i < (money ? 240 : 60) && list.length; i++) {
      const s = drawTable(draw(list), n, money || Infinity);
      if (s) found.set(s.id, s);
    }
    let pool = [...found.values()];
    if (!pool.length) return null;
    if (money) {
      // ياخذ أغلب المبلغ. وإذا المبلغ أكثر من حاجتهم: اللي يشبعهم، والباقي لهم
      const near = pool.filter(s => s.sum >= money * LEAST);
      const top = Math.max(...pool.map(s => s.sum));
      pool = near.length >= 8 && new Set(near.map(s => s.kind)).size > 1 ? near : pool.filter(s => s.sum >= top * 0.7);
    }
    const key = `${n}:${money}`;
    const late = luckyLate.get(key) || [], last = late[late.length - 1];
    const better = [
      s => !late.some(x => x.id === s.id) && !(last && (last.kind === s.kind || last.main === s.main)),
      s => !late.some(x => x.id === s.id),
      s => !last || s.id !== last.id,
      () => true
    ].map(ok => pool.filter(ok)).find(p => p.length);
    const kind = draw([...new Set(better.map(s => s.kind))]);
    const best = oneOf(better.filter(s => s.kind === kind));
    luckyLate.set(key, [...late, best].slice(-8));
    best.people = n;
    best.money = money;
    best.say = oneOf((kind.time === part && kind.now) || kind.say);
    return best;
  }

  function pickOne(money) {
    const pool = money ? luckyPool.filter(e => e.price <= money) : luckyPool;
    let e;
    do { e = oneOf(pool); } while (pool.length > 1 && e === lastPick);
    return (lastPick = e);
  }

  // يتجهّز (وصوره تتحمّل) والنرد يلف
  function luckyNext() {
    const set = people ? makeTable(people, budget) : budget ? makeSet(budget) : null;
    const pick = set ? null : pickOne(budget);
    (set ? set.lines.map(l => catalogue.get(l.key)) : [pick]).forEach(e => warm(e.art.src));
    return { set, pick };
  }

  const pickHTML = e => `
    <div>
      <div class="pick">
        <span class="pick__img">${luckyPhoto(e)}</span>
        <div class="pick__text">
          <p class="pick__by">النرد اختار لك</p>
          <h3 class="pick__name">${esc(e.name)}${e.note ? ` <span>${esc(e.note)}</span>` : ''}</h3>
          ${ORDER ? price(e.price) : ''}
        </div>
        ${CART ? qty(e.key, fullName(e)) : WA ? waBtn('pick__wa', fullName(e)) : price(e.price)}
      </div>
    </div>`;

  const forWhom = n => (n === 1 ? 'لك' : n === 2 ? 'لاثنين' : n < 6 ? 'لعايلة صغيرة' : 'لجمعتكم');
  // تحت المجموع: كل واحد كم يدفع، وكم يبقى من مبلغهم. ولو المبلغ أكثر من حاجتهم نقول لهم هذا يكفيكم
  const shareOf = s => (s.people > 1 ? `كل واحد يدفع ${Math.ceil(s.sum / s.people)} ${CUR}${s.sum % s.people ? ' تقريباً' : ''}` : '');
  const restOf = s => {
    const left = s.money ? s.money - s.sum : 0, many = (s.people || s.kind.people) > 1;
    if (!left) return '';
    if (left < 0) return `زاد عن ${many ? 'مبلغكم' : 'مبلغك'} ${-left} ${CUR}`;
    return `${s.people && !s.mine && s.sum < s.money * LEAST ? `هذا ${many ? 'يكفيكم' : 'يكفيك'}، و` : ''}يبقى ${many ? 'معكم' : 'معك'} ${left} ${CUR}`;
  };
  const setHTML = s => `
    <div>
      <div class="tray${ORDER ? '' : ' tray--view'}" style="--c:${s.lines.length === 4 ? 2 : Math.min(3, s.lines.length)}">
        <p class="pick__by">النرد رتّبها ${s.people ? forN(s.people) : forWhom(s.kind.people)}</p>
        <h3 class="tray__say">${esc(s.say)}</h3>
        <ul class="tray__lines">${s.lines.map((l, i) => {
          const e = catalogue.get(l.key);
          const size = l.key.includes('@') && e.note ? `<span class="tray__size">${esc(e.note)}</span>` : '';      // «خبز أبيض» هو الأصل، فما ينكتب مع كل مدورة
          const cost = `<span class="tray__cost"><span class="times"></span>${price(l.sum)}</span>`;
          return `
          <li class="tray__line" style="--i:${i}">
            <span class="tray__img">${luckyPhoto(e)}</span>
            <span class="tray__text">
              <span class="tray__name">${esc(e.name)}</span>
              ${ORDER ? `<span class="tray__meta">${size}${cost}</span>` : size}
            </span>
            ${ORDER ? qty(l.key, fullName(e), true) : cost}
          </li>`;
        }).join('')}
        </ul>
        <div class="tray__foot">
          <div class="tray__sums">
            <p class="tray__sum">المجموع <b class="num">${s.sum}</b> ${CUR}</p>
            <div class="tray__mores"></div>
          </div>
          ${CART ? `<button class="btn-text tray__undo" type="button" hidden>تراجع</button>
          <button class="btn btn--walnut tray__add" type="button">أضف الطلب كله</button>` : WA ? waBtn('tray__wa') : ''}
        </div>
      </div>
    </div>`;

  // أرقام الطلب المقترح: عدد كل صنف × سعره، والمجموع ورسالة الواتساب يتبعونها
  function paintTray(roll) {
    const s = luckySet;
    s.sum = 0;
    $$('.tray__line', luckyResult).forEach((row, i) => {
      const l = s.lines[i], each = catalogue.get(l.key).price, q = $('.qty', row);
      s.sum += each * l.n;
      if (q) {
        q.dataset.n = l.n;
        $('.qty__n', q).textContent = l.n;
      }
      $('.times', row).textContent = times(l.n, each);
      setText($('.price .num', row), each * (l.n || 1), roll);
      row.classList.toggle('is-off', !l.n);
    });
    setText($('.tray__sum .num', luckyResult), s.sum, roll);
    const more = s.sum ? [shareOf(s), restOf(s)].filter(Boolean) : [], box = $('.tray__mores', luckyResult);
    if (box.dataset.say !== more.join('|')) {
      box.dataset.say = more.join('|');
      box.innerHTML = more.map(t => `<p class="tray__more${/^زاد/.test(t) ? ' is-over' : ''}">${t}</p>`).join('');
      box.hidden = !more.length;
    }
    const wa = $('.tray__wa', luckyResult);
    if (wa) {
      if (s.sum) wa.href = waLink(s.lines.filter(l => l.n).map(l => [l.key, l.n]), true); else wa.removeAttribute('href');
      wa.setAttribute('role', 'link');
      wa.setAttribute('aria-disabled', String(!s.sum));       // نقّص كل شي لين صفر؟ ما فيه شي ينرسل
    }
  }

  // − و + في الطلب المقترح: تغيّر عدد الصنف فيه. وإذا الطلب انضاف، يتغيّر في «طلبي» معه
  function stepLine(btn, d) {
    const s = luckySet, q = btn.closest('.qty'), l = s.lines.find(x => x.key === q.dataset.key);
    if (l.n + d < 0) return;
    l.n += d;
    s.mine = true;
    if (s.added) {
      const n = (cart.get(l.key) || 0) + d;
      if (n > 0) cart.set(l.key, n); else cart.delete(l.key);
      save();
      if (d > 0) fly(btn);
      if (!s.lines.some(x => x.n)) s.added = false;
      sync();
    }
    paintTray(true);
    paintSet();
    if (!l.n) $('.qty__plus', q).focus({ preventScroll: true });      // زر − يختفي عند الصفر
    if (d > 0) { q.classList.remove('is-bump'); void q.offsetWidth; q.classList.add('is-bump'); }
    live.textContent = `${fullName(catalogue.get(l.key))}، العدد ${l.n}. المجموع ${s.sum} ${CUR}`;
  }

  // انضاف الطلب، وبعدها نقّص منه في الفاتورة؟ ينقص هنا مثله. وإذا انشال كله يرجع مثل ما اقترحه النرد
  function followCart() {
    const s = luckySet;
    if (!s || !s.added || !s.lines.some(l => l.n > (cart.get(l.key) || 0))) return;
    for (const l of s.lines) l.n = Math.min(l.n, cart.get(l.key) || 0);
    s.mine = true;
    if (!s.lines.some(l => l.n)) {
      s.added = s.mine = false;
      for (const l of s.lines) l.n = l.first;
    }
    paintTray();
    paintSet();
  }

  function luckyRoll() {
    if (rolling) return;
    rolling = true;
    luckyDice.classList.add('is-rolled');
    if ((people || budget) && !motionOff()) showDice();
    rollDice(luckyDice, 1 + Math.floor(Math.random() * 6));
    // اللي قبله يبقى مكانه (خفيف) لين يوقف النرد، فما ينط الصندوق
    luckyResult.classList.toggle('is-held', luckyResult.classList.contains('is-shown'));
    luckyResult.classList.remove('is-shown');
    luckyResult.inert = true;
    luckyUp = luckyNext();
    setTimeout(luckyLand, motionOff() ? 0 : 1100);
  }

  function luckyLand() {
    const { set, pick } = luckyUp;
    const held = luckyResult.classList.contains('is-held');
    const from = luckyResult.offsetHeight;
    luckySet = set && { ...set, lines: set.lines.map(l => ({ ...l, first: l.n })) };      // نسخة، لأن الزبون يغيّر أعدادها
    luckyResult.innerHTML = set ? setHTML(set) : pickHTML(pick);
    if (set) paintTray();
    else if (WA) $('.pick__wa', luckyResult).href = waLink([[pick.key, 1]]);
    if (waIO) waIO.observe($('.tray,.pick', luckyResult));
    sync();
    void luckyResult.offsetWidth;
    luckyResult.classList.remove('is-held');
    luckyResult.classList.add('is-shown');
    luckyResult.inert = false;
    luckyBtn.textContent = 'ارمِ مرة ثانية';
    live.textContent = set
      ? [note, `${set.say} ${set.lines.map(l => `${fullName(catalogue.get(l.key))}${l.n > 1 ? ` عدد ${l.n}` : ''}`).join('، ')}`,
        `المجموع ${set.sum} ${CUR}`, shareOf(set), restOf(set)].filter(Boolean).join('. ')
      : `النرد اختار لك: ${fullName(pick)}، ${pick.price} ${CUR}`;
    rolling = false;
    const to = luckyResult.firstElementChild.scrollHeight;
    if (held && from !== to && !motionOff() && luckyResult.animate) {
      luckyResult.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    if (set) bringIn(to, diceRoom());     // والنرد يبقى ظاهر، عشان الرمية الجاية
  }

  // كم بين أول الصندوق والشريط اللي فوق (بالسالب = النرد متغطي)
  const diceRoom = () => $('#lucky').getBoundingClientRect().top - shelf.offsetHeight;
  // رمى والنرد فوق الشاشة؟ ترجع له الصفحة عشان يشوفه يلف
  function showDice() {
    const dy = diceRoom();
    if (dy < -4) window.scrollBy({ top: dy, behavior: 'smooth' });
  }
  // لو آخر الطلب نازل عن الشاشة (أو بيغطيه شريط الطلب) ينسحب لين يبان. room = أبعد حد ينسحب له
  function bringIn(h, room) {
    const below = luckyResult.getBoundingClientRect().top + h + 12 - (window.innerHeight - 88);
    const dy = Math.min(below, room);
    if (dy > 8) window.scrollBy({ top: dy, behavior: motionOff() ? 'auto' : 'smooth' });
  }

  // العدد والمبلغ: ضغطة تختار وترمي النرد، وضغطة ثانية على نفس الزر تشيله. كل واحد لحاله أو الاثنين مع بعض
  function choose(btn) {
    const byPeople = btn.classList.contains('people__btn');
    const n = +(btn.dataset.people || btn.dataset.money);
    const least = who => [...TASTE.budgets].sort((a, b) => a - b).find(m => canFeed(who, m)) || 0;
    const short = m => `${m} ما ${people > 1 ? 'تكفيكم' : 'تكفيك'}`;
    // زر باهت: نقول لهم كم أقل مبلغ يكفيهم
    if (btn.getAttribute('aria-disabled') === 'true') {
      const m = least(people);
      note = `${short(n)}${m ? `، أقل شي ${m}` : ''}`;
      live.textContent = noteEl.textContent = note;
      return;
    }
    if (byPeople) people = people === n ? 0 : n;
    else wanted = budget === n ? 0 : n;
    // مبلغهم ما يكفي عددهم؟ يرتفع لأصغر مبلغ يكفي، ونقول لهم
    budget = wanted && people && !canFeed(people, wanted) ? least(people) : wanted;
    note = budget === wanted ? '' : `${short(wanted)}${budget ? `، خليناها ${budget}` : ''}`;
    noteEl.textContent = note;
    for (const b of $$('.people__btn', peopleEl)) b.setAttribute('aria-pressed', String(+b.dataset.people === people));
    for (const b of $$('.money__btn', moneyEl)) {
      b.setAttribute('aria-pressed', String(+b.dataset.money === budget));
      b.setAttribute('aria-disabled', String(!!people && !canFeed(people, +b.dataset.money)));
    }
    if (rolling) { luckyUp = luckyNext(); return; }        // غيّر رأيه والنرد يلف
    if (people || budget) { luckyRoll(); return; }
    luckyResult.classList.remove('is-shown');
    luckyResult.inert = true;
    luckyBtn.textContent = 'ارمِ النرد';
    live.textContent = `انشال ${byPeople ? 'العدد' : 'المبلغ'}، والنرد يختار لك صنف واحد`;
  }

  // الطلب كله مرة وحدة: كل صنف بسطره وعدده في الطلب، و«تراجع» يشيله
  function orderSet(add) {
    const s = luckySet;
    if (!s || !!s.added === add || !s.sum) return;
    for (const { key, n } of s.lines) {
      const q = (cart.get(key) || 0) + (add ? n : -n);
      if (q > 0) cart.set(key, q); else cart.delete(key);
    }
    s.added = add;
    save();
    if (add) fly($('.tray__add', luckyResult));
    live.textContent = add ? `انضاف الطلب كله: ${s.sum} ${CUR}` : 'انشال الطلب كله';
    sync();
    paintSet();
    if (add) bringIn(luckyResult.offsetHeight, Infinity);
  }

  function paintSet() {
    const add = $('.tray__add', luckyResult), undo = $('.tray__undo', luckyResult);
    if (!add || !luckySet) return;
    const on = !!luckySet.added;
    add.closest('.tray').classList.toggle('is-in', on);
    add.classList.toggle('is-in', on);
    add.setAttribute('aria-disabled', String(on || !luckySet.sum));
    if (on !== !!$('svg', add)) add.innerHTML = on ? `${ICON.check}انضاف لطلبك` : 'أضف الطلب كله';
    if (!on && document.activeElement === undo) add.focus({ preventScroll: true });
    undo.hidden = !on;
  }

  const heads = n => (n === 1 ? 'شخص واحد' : n === 2 ? 'شخصين' : `${n} أشخاص`);
  peopleEl.innerHTML = (TASTE.people || []).filter(n => tablesFor(n, 0).length).map(n => `
    <button class="ask__btn people__btn" type="button" data-people="${n}" aria-pressed="false" aria-label="${heads(n)}"><b class="num">${n}</b></button>`).join('');
  peopleEl.parentElement.hidden = !peopleEl.childElementCount;
  moneyEl.innerHTML = TASTE.budgets.map(n => `
    <button class="ask__btn money__btn" type="button" data-money="${n}" aria-pressed="false"><b class="num">${n}</b><span class="cur">${CUR}</span></button>`).join('');
  for (const row of [peopleEl, moneyEl]) row.addEventListener('click', e => { const b = e.target.closest('.ask__btn'); if (b) choose(b); });
  luckyResult.addEventListener('click', e => {
    if (e.target.closest('.tray__add')) orderSet(true);
    else if (e.target.closest('.tray__undo')) orderSet(false);
  });

  luckyDice.addEventListener('click', luckyRoll);
  luckyBtn.addEventListener('click', luckyRoll);

  /* ------------------------------------------------------------------
     نقرات المنيو (تفويض)
     ------------------------------------------------------------------ */
  document.addEventListener('click', e => {
    const t = e.target;
    const open = t.closest('[data-open]');
    if (open) { openProduct(open.dataset.open, open); return; }
    const plus = t.closest('.qty__plus');
    if (plus) { if (plus.closest('.qty--set')) stepLine(plus, 1); else change(plus.parentElement.dataset.key, 1, plus); return; }
    const minus = t.closest('.qty__minus');
    if (minus) { if (minus.closest('.qty--set')) stepLine(minus, -1); else change(minus.parentElement.dataset.key, -1, minus); return; }
    const seg = t.closest('.seg__btn');
    if (seg) { if (seg.dataset.bread) setBread(seg); else selectSize(seg); return; }
    const addon = t.closest('.addon');
    if (addon) toggleTop(addon);
  });

  /* ------------------------------------------------------------------
     الإضاءة والتمرير
     ------------------------------------------------------------------ */
  const hero = $('#top');
  const shelf = $('#shelf');
  const shelfLed = $('#shelf-led');
  const menu = $('#menu');
  const panels = $$('.sec[data-cat]');
  const chips = new Map($$('.chip').map(c => [c.dataset.cat, c]));
  const foot = $('#foot');
  const follow = $('#tiktok');
  const allPanels = [...panels, $('#lucky'), follow, foot].filter(Boolean);

  // افتح المحل: بعد ما تجهز الخطوط تشتغل الإضاءة
  const light = () => requestAnimationFrame(() => hero.classList.add('is-lit'));
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]).then(light);
  } else {
    light();
  }

  // إضاءة كل قسم لما يوصله الزائر
  if ('IntersectionObserver' in window) {
    const lightIO = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (en.isIntersecting) { en.target.classList.add('is-on'); lightIO.unobserve(en.target); }
      }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
    allPanels.forEach(p => lightIO.observe(p));

    // صور الأحجام تتحمّل قبل ما يوصل الزبون للقسم، عشان يكبر الحجم على طول
    const warmIO = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const c = cats.get(en.target.dataset.cat);
        if (c) warmSizes(c);
        warmIO.unobserve(en.target);
      }
    }, { rootMargin: '600px 0px' });
    panels.forEach(p => warmIO.observe(p));

    // «افتحها»: الصنف ينفتح لما يبان أغلب صورته
    let openAt = 0;
    const openIO = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting || !en.target._openT) continue;
        openIO.unobserve(en.target);
        const now = performance.now();
        openAt = Math.max(openAt, now);
        openUp(en.target._openT, openAt - now);
        openAt += 450;
      }
    }, { threshold: 0.55 });
    for (const t of lookTargets) if (t.it.open && !t.opened) { t.host._openT = t; openIO.observe(t.host); }

    // «يلفّ 360»: لما يبان أغلب صورة الكوب
    const turnIO = new IntersectionObserver(entries => {
      for (const en of entries) {
        const t = en.target._turnT;
        t.seen = en.isIntersecting;
        if (t.seen) turnCard(t);
      }
    }, { threshold: 0.55 });
    for (const t of lookTargets) if (turnOf(t.it)) { t.spin = spinner(t.img, turnOf(t.it)); t.host._turnT = t; turnIO.observe(t.host); }

    // أوقف حركة السيارة وبخار الفوتر والسجادة لما يختفون عن الشاشة
    const sleepIO = new IntersectionObserver(entries => {
      for (const en of entries) en.target.classList.toggle('is-asleep', !en.isIntersecting);
    });
    [follow, foot].filter(Boolean).forEach(el => sleepIO.observe(el));
  } else {
    allPanels.forEach(p => p.classList.add('is-on'));
  }

  /* زر الواتساب العائم (بدون سلة): مع الزبون وين ما وصل في المنيو. ويختفي إذا بان الواتساب في مكان ثاني على الشاشة:
     الأيقونات تحت لوحة المحل، أو الفوتر. ويختفي قدّام نتيجة النرد بعد لو كان فوقها، عشان ما يغطي أسعارها ومجموعها.
     في الشاشات الواسعة مكانه في الطرف بعيد عنها، فيبقى ظاهر */
  const waFloat = CART ? null : $('#wa-float');
  const waNear = new Set();
  const waCovers = el => {
    if (WA || !el.matches('.tray,.pick')) return true;                    // فيه واتساب ثاني قدّامه
    const a = el.getBoundingClientRect(), b = waFloat.getBoundingClientRect();
    return a.left < b.right + 8 && b.left < a.right + 8;
  };
  const paintWa = () => {
    for (const el of waNear) if (!el.isConnected) waNear.delete(el);      // طلب النرد اللي راح
    waFloat.classList.toggle('is-shown', ![...waNear].some(waCovers));
  };
  const waIO = waFloat && 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const en of entries) waNear[en.isIntersecting ? 'add' : 'delete'](en.target);
    paintWa();
  }, { rootMargin: '-66px 0px -14px 0px' }) : null;                       // 66 = شريط الأقسام فوق، 14 = بُعد الزر عن تحت
  if (waFloat) {
    waFloat.hidden = false;
    if (waIO) [$('.hero-links'), $('.foot__legal')].forEach(el => waIO.observe(el));
    else paintWa();
    addEventListener('resize', paintWa);                                  // الجوال لما ينقلب، والنافذة لما تكبر
  }

  let tops = [];
  let heroH = 0, menuTop = 0, menuH = 0, navH = 88;
  function measure() {
    heroH = hero.offsetHeight;
    navH = shelf.offsetHeight;
    const y = window.scrollY;
    const mr = menu.getBoundingClientRect();
    menuTop = mr.top + y;
    menuH = mr.height;
    tops = panels.map(p => ({ id: p.dataset.cat, top: p.getBoundingClientRect().top + y }));
  }

  let current = null;
  function setCurrent(id) {
    if (id === current) return;
    current = id;
    for (const [cat, chip] of chips) {
      if (cat === id) chip.setAttribute('aria-current', 'true'); else chip.removeAttribute('aria-current');
    }
    centerChip();
  }
  // خلّ القسم الحالي في نص الشريط
  function centerChip() {
    const chip = current && chips.get(current);
    if (!chip) return;
    const c = chip.getBoundingClientRect();
    const s = scroller.getBoundingClientRect();
    const d = c.left + c.width / 2 - (s.left + s.width / 2);
    if (Math.abs(d) > 4) scroller.scrollBy({ left: d, behavior: motionOff() ? 'auto' : 'smooth' });
  }
  // لما يطلع زر الرجوع في طرف الشريط يتغير عرضه، فنعيد التوسيط بعد ما يخلص
  shelf.addEventListener('transitionend', e => { if (e.propertyName === 'width') centerChip(); });

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = window.scrollY;
      shelf.classList.toggle('is-stuck', y >= heroH - 2);
      const span = Math.max(1, menuH - window.innerHeight + navH);
      shelfLed.style.setProperty('--p', clamp((y - menuTop + navH) / span, 0, 1).toFixed(4));
      // القسم الحالي: آخر قسم عدّى خط الشريط (وأول واحد لو كانوا جنب بعض)
      const line = y + navH + 90;
      let active = null, activeTop = -1;
      for (const t of tops) {
        if (t.top <= line && t.top > activeTop + 6) { active = t.id; activeTop = t.top; }
      }
      setCurrent(active);
    });
  }

  measure();
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { measure(); onScroll(); });
  window.addEventListener('load', () => { measure(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); onScroll(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); onScroll(); }).observe(menu);

  sync();
})();
