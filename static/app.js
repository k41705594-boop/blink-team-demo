{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const get = k => { try { return localStorage.getItem(k) } catch { return null } };
  const set = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} };

  // Сообщения при входе: личные всегда, напоминание о звонках один раз в день
  const pop = $('dialog[data-open]');
  if (pop) {
    const daily = 'daily' in pop.dataset, key = 'seen-' + pop.dataset.open + new Date().toDateString();
    if (!daily || !get(key)) { pop.showModal(); if (daily) set(key, 1) }
  }
  $$('[data-show]').forEach(b => b.onclick = () => document.getElementById(b.dataset.show).showModal());
  $$('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());

  // «Точно?» перед важными действиями
  const ask = $('#ask');
  $$('form[data-ask]').forEach(f => f.addEventListener('submit', e => {
    if (f.dataset.ok) return;
    e.preventDefault();
    $('#ask-t').textContent = f.dataset.ask;
    ask.returnValue = '';
    ask.showModal();
    ask.onclose = () => { if (ask.returnValue === 'yes') { f.dataset.ok = 1; f.requestSubmit() } };
  }));
  // Защита от двойного нажатия
  document.addEventListener('submit', e => { if (!e.defaultPrevented && e.target.method === 'post') setTimeout(() => $$('button', e.target).forEach(b => b.disabled = true)) });

  // Звонок: запоминаем, когда нажали «Позвонить», чтобы в отчёте было время
  const call = $('#call'), rep = $('#report');
  if (call && rep) {
    const key = 'call-' + call.dataset.lead;
    call.addEventListener('click', () => { set(key, Date.now()); setTimeout(() => rep.scrollIntoView({ block: 'start' }), 800) });
    rep.addEventListener('submit', () => {
      const t = +get(key);
      if (t && Date.now() - t < 7200e3) { rep.elements.pressed.value = 1; rep.elements.seconds.value = Math.round((Date.now() - t) / 1000) }
      set(key, null);
    });
  }
  $$('[data-copy]').forEach(b => b.onclick = async () => {
    const el = document.getElementById(b.dataset.copy);
    try { await navigator.clipboard.writeText(el.textContent); b.textContent = 'Скопировано' } catch { getSelection().selectAllChildren(el) }
  });

  // Заказ компаний: плюс, минус и общий счёт
  const ord = $('#order');
  if (ord) {
    const ins = $$('[data-max]', ord), room = +ord.dataset.room, sum = () => ins.reduce((a, i) => a + (+i.value || 0), 0);
    const fix = i => {
      i.value = Math.max(0, Math.min(Math.floor(+i.value) || 0, +i.dataset.max));
      i.value = Math.max(0, +i.value - Math.max(0, sum() - room));
      $('#sum').textContent = sum();
      i.closest('.niche').classList.toggle('on', +i.value > 0);
    };
    ins.forEach(i => { i.onchange = () => fix(i); i.onfocus = () => i.select() });
    $$('[data-d]', ord).forEach(b => b.onclick = () => { const i = $('[data-max]', b.parentNode); i.value = +i.value + +b.dataset.d; fix(i) });
  }
  $$('[data-auto]').forEach(s => s.onchange = () => s.form.submit());

  // Новый сотрудник: логин из имени
  const mail = $('[data-mail]');
  if (mail) {
    const abc = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
    let own = false;
    mail.oninput = () => own = true;
    $('#an').oninput = e => {
      if (own) return;
      const t = [...e.target.value.trim().toLowerCase()].map(c => abc[c] ?? c).join('').replace(/\s+/g, '.').replace(/[^a-z0-9.]/g, '');
      mail.value = t ? t + '@' + mail.dataset.mail : '';
    };
  }

  // Отчёт: «хочет пример» требует описания сайта
  if (rep) $$('[name=result]', rep).forEach(r => r.onchange = () => rep.elements.comment.required = r.value === 'hot');

  // Основатель: новые клиенты появляются сами, без обновления страницы
  const app = $('[data-pulse]');
  if (app) {
    let had = +app.dataset.pulse;
    setInterval(async () => {
      if (document.hidden) return;
      try {
        const { hot, people } = await (await fetch('/pulse/')).json();
        if (hot > had) {
          const a = document.createElement('a');
          a.href = '/hot/'; a.className = 'msg'; a.textContent = 'Новый клиент ждёт пример сайта';
          $('main').prepend(a);
          document.title = '(' + hot + ') ' + document.title.replace(/^\(\d+\) /, '');
        }
        had = hot;
        const box = $('#online');
        if (box && people) {
          $('#n-on').textContent = people.filter(m => m.on).length;
          people.forEach(m => {
            const li = $('[data-id="' + m.id + '"]', box);
            if (!li) return;
            li.classList.toggle('on', m.on); $('small', li).textContent = m.text;
            const cnt = $('.cnt', li); cnt.textContent = cnt.textContent.replace(/^\d+/, m.today);
          });
        }
      } catch {}
    }, 20000);
  }

  // Сообщение клиенту копируется, чтобы вставить в мессенджер
  $$('[data-msg]').forEach(b => b.addEventListener('click', () => {
    navigator.clipboard?.writeText($('.chat-t', b.closest('.chat')).textContent).then(() => { if (b.tagName === 'BUTTON') b.textContent = 'Скопировано' }, () => {});
  }));

  // Калькулятор дохода
  const c = $('#calc');
  if (c) {
    const d = c.dataset, r = $('#c-r'), rub = n => n.toLocaleString('ru-RU') + ' ₽', steps = d.month.split(',').map(s => s.split(':').map(Number));
    const run = () => {
      const deals = Math.floor(r.value * d.days / d.cps), extra = steps.reduce((a, [n, b]) => deals >= n ? b : a, 0);
      $('#c-n').textContent = r.value;
      $('#c-q').hidden = r.value <= 150;
      $('#c-sum').textContent = rub(Math.round((deals * d.fee + extra) / 100) * 100);
      $('#c-why').textContent = 'в месяц, если закрыть ' + deals + ' ' + (deals % 10 === 1 && deals % 100 !== 11 ? 'сделку' : deals % 10 > 1 && deals % 10 < 5 && (deals % 100 < 10 || deals % 100 > 20) ? 'сделки' : 'сделок') + (extra ? ', с бонусом месяца ' + rub(extra) : '');
    };
    r.oninput = run; run();
  }

  // Скрипт компании или свой: выбор запоминается
  const sc = $$('[data-sc]');
  if (sc.length) {
    const pick = k => { sc.forEach(b => b.classList.toggle('on', b.dataset.sc === k)); $$('[data-scp]').forEach(d => d.hidden = d.dataset.scp !== k) };
    sc.forEach(b => b.onclick = () => { pick(b.dataset.sc); set('script', b.dataset.sc) });
    if (get('script') === 'my') pick('my');
  }

  // Пока вкладка открыта, человек в сети
  if ($('[data-ping]')) setInterval(() => { if (!document.hidden) fetch('/ping/').catch(() => {}) }, 60000);
  $$('[data-pw]').forEach(b => b.onchange = () => document.getElementById(b.dataset.pw).type = b.checked ? 'text' : 'password');

  // Текущий пароль спрашиваем, только если меняют почту или пароль
  const box = $('#oldbox');
  if (box) {
    const mailIn = $('#e'), was = mailIn.value, pass = $('#new');
    const upd = () => { const need = pass.value !== '' || mailIn.value !== was; box.hidden = !need; $('#old').required = need };
    mailIn.oninput = pass.oninput = upd; upd();
  }
}
