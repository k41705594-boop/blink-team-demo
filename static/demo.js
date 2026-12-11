// Версия для просмотра: действия запоминаются только в этом браузере.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const B = '/blink-team-demo', D = window.DEMO, here = location.pathname, K = 'blink-demo';
  let s = {}; try { s = JSON.parse(localStorage.getItem(K)) || {} } catch {}
  const today = new Date().toDateString();
  s = { done: {}, mine: [], tasks: [], target: 0, log: [], flash: '', ...s };
  const save = () => { try { localStorage.setItem(K, JSON.stringify(s)) } catch {} };
  const go = (p, flash) => { s.flash = flash || ''; save(); location.href = B + p };
  const rub = n => n.toLocaleString('ru-RU') + ' ₽';
  const tell = t => { $('.msg.live')?.remove(); const p = document.createElement('p'); p.className = 'msg live'; p.setAttribute('role', 'status'); p.textContent = t; $('main').prepend(p); p.scrollIntoView({ block: 'center' }) };
  if (s.flash) { tell(s.flash); s.flash = ''; save() }

  const free = () => D.free.filter(x => !s.mine.some(m => m.id === x.id));
  const list = () => [...s.mine.map(x => ({ ...x, url: '/calls/new/?i=' + x.id })).reverse(), ...D.own].filter(x => !s.done[x.id]);
  const cur = here.includes('/calls/new/') ? +new URLSearchParams(location.search).get('i') : +(here.match(/\/calls\/(\d+)\//) || [])[1];
  const called = s.log.filter(d => d === today).length;

  // карточка заказанной компании
  if (here.includes('/calls/new/')) {
    const x = s.mine.find(m => m.id === cur);
    if (!x) return go('/calls/');
    const swap = t => t.split(D.tpl.name).join(x.name).split(D.tpl.phone).join(x.phone).split(D.tpl.tel).join(x.tel);
    const w = document.createTreeWalker(document.body, 4); let n; while (n = w.nextNode()) n.data = swap(n.data);
    $$('a[href]').forEach(a => { const h = a.getAttribute('href'); a.setAttribute('href', h.split(D.tpl.tel).join(x.tel).split(D.tpl.tel.slice(1)).join(x.tel.slice(1)).split(encodeURIComponent(D.tpl.name)).join(encodeURIComponent(x.name))) });
    const p = $('.hero.call p'); if (p) p.textContent = x.niche + ', ' + x.city;
    document.title = x.name + ' · BLINK';
  }

  // список компаний и счётчики
  const tn = $$('.today-n b');
  if (tn.length) {
    tn[0].textContent = +tn[0].textContent + called;
    tn[1].textContent = list().length;
    const on = $('.seg a.on'), isNew = on && on.textContent.includes('Новые') && !location.pathname.includes('q-n');
    if (isNew) {
      const ul = $('.rows'); ul.textContent = '';
      for (const x of list()) {
        const li = document.createElement('li'), a = document.createElement('a'), m = document.createElement('span'), b = document.createElement('b'), sm = document.createElement('small'), t = document.createElement('span'), p = document.createElement('span');
        a.href = B + x.url; b.textContent = x.name; sm.textContent = x.niche + ', ' + x.city; m.append(b, sm);
        t.className = 'r-tel'; t.textContent = x.phone; p.className = 'pill new'; p.textContent = 'Позвонить'; a.append(m, t, p); li.append(a); ul.append(li);
      }
      if (!ul.children.length) ul.innerHTML = '<li class="none">Новых компаний нет. Закажи себе список на сегодня.</li>';
      const em = $('em', on); if (em) em.textContent = list().length;
      const ch = $('.chips');
      if (ch) {
        const kinds = ['Все ниши', ...new Set(list().map(x => x.niche))]; ch.textContent = '';
        kinds.forEach((k, i) => { const a = document.createElement('a'); a.href = '#'; a.textContent = k; if (!i) a.className = 'on';
          a.onclick = e => { e.preventDefault(); $$('a', ch).forEach(z => z.classList.toggle('on', z === a)); $$('li', ul).forEach(l => l.hidden = i && !$('small', l).textContent.startsWith(k + ',')) }; ch.append(a) });
      }
      const q = $('#q'); if (q) q.oninput = () => $$('li', ul).forEach(l => l.hidden = !l.textContent.toLowerCase().includes(q.value.toLowerCase()));
    }
    const st = $('.today .btn'), nx = list()[0]; if (st) { st.href = B + (nx ? nx.url : '/calls/order/'); st.textContent = nx ? 'Начать звонить' : 'Заказать компании' }
  }

  // главная
  if ($('#plan')) {
    const li = $('#t-calls'), sp = $('span', li), [n, goal] = sp.textContent.match(/\d+/g).map(Number), v = n + called;
    sp.textContent = v + ' из ' + goal; $('.bar i', li).style.width = Math.min(100, v * 100 / goal) + '%';
    $('.eye-n b').textContent = v; $('.eye-cap').textContent = v < goal ? 'До плана осталось ' + (goal - v) : 'План на день выполнен';
    const st = $('.hero .btn'), nx = list()[0]; st.href = B + (nx ? nx.url : '/calls/order/');
    const draw = () => {
      const ul = $('.todo'); ul.textContent = '';
      s.tasks.forEach((t, i) => {
        const l = document.createElement('li'), f = document.createElement('form'), b = document.createElement('button'), c = document.createElement('i'), x = document.createElement('span'), d = document.createElement('button');
        b.type = d.type = 'button'; b.className = 'tick' + (t.ok ? ' on' : ''); x.textContent = t.text; b.append(c, x); d.className = 'x'; d.textContent = '×'; d.setAttribute('aria-label', 'Удалить');
        b.onclick = () => { t.ok = !t.ok; save(); draw() }; d.onclick = () => { s.tasks.splice(i, 1); save(); draw() };
        f.append(b, d); l.append(f); ul.append(l);
      });
    };
    const aim = () => {
      $('#aim')?.remove(); if (!s.target) return;
      const e = D.earned, d = document.createElement('div'); d.id = 'aim'; d.style.cssText = 'display:grid;gap:8px';
      d.innerHTML = '<div class="goal-l"><b>Моя цель</b><span></span></div><div class="bar"><i></i></div><p></p>';
      $('span', d).textContent = rub(e) + ' из ' + rub(s.target); $('.bar i', d).style.width = Math.min(100, e * 100 / s.target) + '%';
      const k = $('#calc').dataset, need = Math.ceil(Math.max(0, s.target - e) / k.fee);
      $('p', d).textContent = need ? 'Осталось сделок: ' + need + '. Это примерно ' + need * k.cps + ' звонков.' : 'Цель выполнена.';
      $('#settarget').before(d); $('#tg').value = s.target;
    };
    draw(); aim();
    $('#addtask').addEventListener('demo', () => { const i = $('#tt'); if (i.value.trim()) { s.tasks.push({ text: i.value.trim(), ok: false }); i.value = ''; save(); draw() } });
    $('#settarget').addEventListener('demo', () => { s.target = +$('#tg').value.replace(/\D/g, '') || 0; save(); aim() });
  }

  const mine = () => { if ($('#mytext') && s.script) { const t = $('#mytext'); t.textContent = s.script; t.style.whiteSpace = 'pre-line'; $('#mys').value = s.script; $('#myscript').closest('details').open = false } };
  mine();

  // заказ: город и остатки
  const ord = $('#order'), city = $('#city');
  if (ord) {
    const cards = $$('.niche', ord);
    const fill = () => cards.forEach(c => {
      const k = $('[name=niche]', c).value, n = free().filter(x => x.niche === k && (!city.value || x.city === city.value)).length, i = $('[data-max]', c);
      i.dataset.max = n; i.value = 0; c.hidden = !n; c.style.display = n ? '' : 'none'; c.classList.remove('on'); $('small', c).textContent = 'свободно компаний: ' + n; $('#sum').textContent = 0;
    });
    city.onchange = fill; fill();
  }

  document.addEventListener('submit', e => {
    const f = e.target;
    if (f.method === 'dialog') return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (f.id === 'addtask' || f.id === 'settarget') return f.dispatchEvent(new Event('demo'));
    if (f.id === 'cityf') return;
    if (f.id === 'report') {
      const r = new FormData(f), res = r.get('result');
      if (res === 'hot' && (r.get('comment') || '').trim().length < 10) return tell('Напиши, какой сайт хочет клиент, хотя бы пару слов.');
      s.done[cur] = res; s.log = [...s.log.filter(d => d === today), today];
      const nx = list()[0];
      return go(nx ? nx.url : '/calls/', res === 'hot' ? 'Отлично! Клиент уже у руководителя, сделаем пример сайта.' : 'Записал. Следующая компания.');
    }
    if (f.id === 'order') {
      const got = [];
      $$('.niche', f).forEach(c => { const n = +$('[data-max]', c).value, k = $('[name=niche]', c).value; got.push(...free().filter(x => x.niche === k && (!city.value || x.city === city.value)).slice(0, n)) });
      if (!got.length) return tell('Выбери хотя бы одну компанию: нажми «+» у нужной ниши.');
      const fresh = !list().length, max = fresh ? 150 : Math.max(0, 150 - (s.batch || 0));
      if (!max) return tell('Пачка уже взята. Прозвони новые компании, и сможешь заказать следующие.');
      got.length = Math.min(got.length, max); s.batch = fresh ? got.length : (s.batch || 0) + got.length;
      s.mine.push(...got); return go('/calls/', 'В твоей CRM новых компаний: ' + got.length + '. Удачных звонков!');
    }
    if (f.id === 'myscript') { s.script = $('#mys').value.trim(); save(); mine(); return tell('Твой скрипт сохранён') }
    if ($('#q', f)) return;
    tell('Здесь это не сохранится: нужен сайт на хостинге.');
  }, true);
  document.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.getAttribute('href') === '#demo') e.preventDefault() }, true);
})();
