(function () {
  'use strict';
  const B = Bulk, { esc } = SA, H = KTable.h, KEY = 'kashierBulkUser', NOTE_MAX = 250;
  const icon = (n, c = 'ic') => (window.AGENT_ICONS || {})[n] ? `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${AGENT_ICONS[n]}</svg>` : SA.icon(n, c);
  const qs = new URLSearchParams(location.search);
  let who = 'ops'; try { who = localStorage.getItem(KEY) || 'ops'; } catch (e) { /* storage unavailable */ }
  if (B.USERS[qs.get('as')]) { who = qs.get('as'); try { localStorage.setItem(KEY, who); } catch (e) { /* storage unavailable */ } }
  if (!B.USERS[who]) who = 'ops';
  const me = B.USERS[who];
  let page = { module: '', refresh() {} };
  const plural = (n, a) => `${n.toLocaleString('en')} ${a.noun[n === 1 ? 0 : 1]}`;
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const TONE = { Scheduled: 'info', Running: 'warn', Completed: 'pos', Failed: 'neg', Canceled: 'neu' };
  const chip = s => H.chip(TONE[s] || 'neu', s);

  function saveBlob(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  const download = (o, name) => B.toXlsx(o).then(b => { saveBlob(b, name); SA.toast(`${name} downloaded`); }, e => SA.toast(esc(e.message)));

  function lines(ch, u) {
    const arrow = icon('arrowR', 'ic-14');
    return `<dl class="bk-ch">${ch.map(c => { const hid = B.hidden(c.s, u); return `<dt>${esc(c.f)}</dt><dd class="${c.zero ? 'z' : ''}">${hid ? `<span class="muted">Hidden. You need the ${c.s === 'cost' ? 'View Cost' : 'View Selling'} permission.</span>` : c.from === c.to ? `<span>${esc(c.to)}</span><span class="hint">No change</span>` : `${c.from ? `<span class="o"><span class="sr-only">Old value: </span>${esc(c.from)}</span>` : ''}<span class="to">${c.from ? arrow : ''}<span class="n"><span class="sr-only">New value: </span>${esc(c.to)}</span></span>${c.zero ? '<span class="tag req">Rate is 0</span>' : ''}${c.hot ? '<span class="tag info">Check this</span>' : ''}`}</dd>`; }).join('')}</dl>`;
  }
  function record(r, u, o = {}) {
    const ch = (r.ch || []).slice().sort((a, b) => (b.zero || b.hot ? 1 : 0) - (a.zero || a.hot ? 1 : 0)), top = ch.length > 6 ? ch.slice(0, 4 + ch.filter(c => c.zero).length) : ch, rest = ch.slice(top.length);
    return `<div class="bk-rec"><div class="top"><b>${esc(r.id)}</b><span class="m">${esc(r.merchant)}${r.mid ? `, <bdi>${esc(r.mid)}</bdi>` : ''}</span>${o.chip ? `<span class="e">${o.chip}</span>` : ''}</div>${r.why || r.reason ? `<p class="bk-why ${r.res === 'Failed' ? 'bad' : ''}">${esc(r.why || r.reason)}</p>` : ''}${ch.length && !o.bare ? lines(top, u) + (rest.length ? `<details><summary>Show ${rest.length} more values</summary>${lines(rest, u)}</details>` : '') : ''}${r.note ? `<p class="bk-why">Note: ${esc(r.note)}</p>` : ''}</div>`;
  }
  function recs(list, u, o = {}) { const n = o.show || 8, id = 'r' + Math.random().toString(36).slice(2, 8); store[id] = { list, u, o, n }; return `<div class="bk-recs" id="${id}">${list.slice(0, n).map(r => record(r, u, o.of ? o.of(r) : o)).join('')}</div>${list.length > n ? `<button type="button" class="link-btn bk-more" data-more="${id}">Show ${Math.min(50, list.length - n)} more of ${list.length - n}</button>` : ''}`; }
  const store = {};
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-more]'); if (!b) return;
    const s = store[b.dataset.more], box = document.getElementById(b.dataset.more), next = s.list.slice(s.n, s.n + 50);
    box.insertAdjacentHTML('beforeend', next.map(r => s.row ? s.row(r) : record(r, s.u, s.o.of ? s.o.of(r) : s.o)).join('')); s.n += 50;
    if (s.n >= s.list.length) b.remove(); else b.textContent = `Show ${Math.min(50, s.list.length - s.n)} more of ${s.list.length - s.n}`;
  });
  function errorTable(errors) {
    const row = e => `<tr><td class="n">${e.row}</td><td class="c">${esc(e.col)}</td><td class="v" title="${esc(e.val)}">${esc(e.val) || '<span class="muted">Empty</span>'}</td><td class="r">${esc(e.reason)}</td></tr>`, id = 'e' + Math.random().toString(36).slice(2, 8);
    store[id] = { list: errors, row, n: 20 };
    return `<div class="bk-t"><table><caption class="sr-only">Errors in the sheet</caption><thead><tr><th scope="col">Row</th><th scope="col">Column</th><th scope="col">Value</th><th scope="col">What to fix</th></tr></thead><tbody id="${id}">${errors.slice(0, 20).map(row).join('')}</tbody></table></div>${errors.length > 20 ? `<button type="button" class="link-btn bk-more" data-more="${id}">Show ${Math.min(50, errors.length - 20)} more of ${errors.length - 20}</button>` : ''}`;
  }
  const stats = l => `<dl class="bk-stats">${l.map(([k, v, c]) => `<div class="${c || ''}"><dt>${k}</dt><dd>${v.toLocaleString('en')}</dd></div>`).join('')}</dl>`;
  const banner = (tone, ic, title, html) => `<div class="banner ${{ bad: 'rj-banner', warn: 'bk-warn', ok: 'ok' }[tone] || ''}" ${tone === 'bad' ? 'role="alert"' : ''}>${icon(ic, 'ic-20')}<div>${title ? `<b>${title}</b>` : ''}${html || ''}</div></div>`;

  const whenHTML = s => `<div class="bk-when"><div class="fld"><label for="bkD">Date</label><input class="inp" type="date" id="bkD" min="${B.day(B.now())}" value="${s.date}"></div><div class="fld"><label for="bkT">Time</label><input class="inp" type="time" id="bkT" value="${s.time}"></div><span class="hint">Cairo time</span><span class="ferr" id="bkW" role="alert"></span></div>`;
  function readWhen(root) {
    const d = root.querySelector('#bkD'), h = root.querySelector('#bkT'), t = d.value && h.value ? B.fromCairo(d.value, h.value) : NaN;
    const msg = isNaN(t) ? 'Choose a date and a time.' : t <= B.now() ? 'Choose a time in the future.' : '';
    root.querySelector('#bkW').textContent = msg; [d, h].forEach(x => x.classList.toggle('err', !!msg)); if (msg) d.focus();
    return msg ? null : t;
  }

  function openTask(id, o = {}) {
    const a = B.ACTIONS[id]; if (!a) return;
    if (!B.allowed(a, me)) { SA.toast(`You need the ${B.permText(a)} permission for this action.`); return; }
    const s = { step: 1, sheet: null, res: null, note: '', when: 'now', date: B.day(B.now() + 864e5), time: '22:00', typed: '', busy: '', entry: null, sim: '', u: me };
    let api;
    const check = (sheet, u) => B.check(a, sheet, u, false, page.mid);
    const dirty = () => s.step === 2 && s.res && !s.res.fatal && !s.res.errors.length;

    function sheetStep() {
      const c = a.cols(me), key = c[0].h;
      return `<div class="bk-p"><h3>Download the template</h3><p>${a.hint}${page.mid ? ` Use only the PCC IDs of ${esc(B.mName(page.mid))}.` : ''}</p>
          <div class="bk-row"><button type="button" class="btn btn-outline" data-dl>${icon('download')}Download template</button><span class="hint">The "How to fill" tab in the file explains every column.</span></div>
        <details class="bk-cols"><summary>Columns in this sheet (${c.length})</summary><ul>${c.map(x => `<li class="${x.req ? 'req' : ''}">${esc(x.h)}${x.req ? ' *' : x.cond ? ' **' : ''}</li>`).join('')}</ul><p class="hint">* is required.${c.some(x => x.cond) ? ' ** is required unless you enter a template ID.' : ''}${a.create ? ' The example row is ignored when you import.' : ` You only need the ${key}: the portal finds the rest of the record.`}${id === 'rates' && !B.can(me, 'vCost') ? ' Cost columns are not included, because you do not have the View Cost permission.' : ''}</p></details></div>
        <div class="bk-p"><h3>Import the filled sheet</h3>${dropHTML()}</div>`;
    }
    const dropHTML = () => `<div class="bk-drop" data-drop>${icon('upload', 'ic-24')}<button type="button" class="btn btn-primary" data-pick>Import sheet</button><p>Or drop the file here. Excel (.xlsx), up to ${B.LIMIT.rows.toLocaleString('en')} rows and ${B.LIMIT.mb} MB.</p></div>`;

    const zeros = l => l.reduce((n, it) => n + it.ch.filter(c => c.zero).length, 0);
    function reviewStep() {
      const r = s.res, f = r.fatal;
      if (f) return `${banner('bad', 'warn', esc(f.title), `<p>${esc(f.text)}</p>${(f.miss || []).length ? `<p>Not found: <b>${f.miss.map(esc).join(', ')}</b></p>` : ''}${(f.extra || []).length ? `<p>Not expected: <b>${f.extra.map(esc).join(', ')}</b></p>` : ''}${f.op ? `<p><a href="bulk-history.html?op=${f.op}">Open ${f.op} in the history</a></p>` : ''}`)}${f.redo ? `<div class="bk-row"><button type="button" class="btn btn-outline" data-back>${icon('download')}Get the template again</button></div>` : ''}`;
      if (r.errors.length) {
        const n = r.errors.length, w = B.uniq(r.errors.map(e => e.row)).length;
        return `<h3 class="bk-h" tabindex="-1">${n} ${n === 1 ? 'error' : 'errors'} in ${w} of ${plural(r.rows, { noun: ['row', 'rows'] })}</h3>${banner('bad', 'warn', 'Nothing was changed', '<p>Fix these cells in your sheet, then import it again. You can keep the same file name.</p>')}<div class="bk-p">${errorTable(r.errors)}<button type="button" class="link-btn bk-more" data-errs>${icon('download', 'ic-16')}Download the list of errors</button></div>`;
      }
      const go = r.items.filter(i => i.res === 'change'), same = r.items.filter(i => i.res === 'same'), mids = B.uniq(go.map(i => i.mid).filter(Boolean)).length, z = zeros(go);
      if (!go.length) return `<h3 class="bk-h" tabindex="-1">Nothing to change</h3>${banner('', 'info', '', '<p>No row in the sheet changes a value in the portal. Change the values in the sheet and import it again.</p>')}${recs(same, me)}`;
      const own = go.filter(i => i.note).length;
      return `<h3 class="bk-h" tabindex="-1">Check what will change</h3>
        ${stats([[`${cap(a.noun[1])} to ${a.verb}`, go.length], ...(mids && !page.mid ? [['Merchants affected', mids]] : []), ...(a.stats ? a.stats(go) : []), ...(same.length ? [['Not changed', same.length]] : [])])}
        ${a.danger ? banner('bad', 'warn', 'This cannot be undone', `<p>These PCCs are permanently deleted. The history keeps their PCC ID, MID and your note.</p>`) : a.warn ? banner('', 'info', '', `<p>${a.warn}</p>`) : ''}
        ${z ? banner('warn', 'warn', `${z} ${z === 1 ? 'rate is' : 'rates are'} set to 0`, `<p>${z === 1 ? 'It is' : 'They are'} marked below. Check that the merchant should not pay ${z === 1 ? 'this fee' : 'these fees'}.</p>`) : ''}
        <div class="bk-p"><h3>${cap(a.noun[1])} in the sheet</h3>${recs(go, me, a.danger ? { show: go.length } : {})}</div>
        ${same.length ? `<div class="bk-p"><h3>Not changed (${same.length})</h3>${recs(same, me, { show: 5 })}</div>` : ''}
        <div class="bk-p"><div class="fld"><label for="bkN">Note${a.note && own < go.length ? '<span class="req-star" aria-hidden="true"> *</span>' : ' <span class="opt">(optional)</span>'}</label><textarea class="inp" id="bkN" rows="3" maxlength="${NOTE_MAX}" ${a.note && own < go.length ? 'aria-required="true"' : ''} aria-describedby="bkNc bkNe" placeholder="Add context for this action, e.g. the reason or a ticket number" style="height:auto;padding-block:8px">${esc(s.note)}</textarea><div class="bk-cnt"><span class="ferr" id="bkNe" role="alert"></span><span class="hint" id="bkNc" style="margin-inline-start:auto">${s.note.length}/${NOTE_MAX}</span></div><span class="hint">${a.danger ? 'It is saved in the bulk operations history.' : 'It is saved in the history and in the log of each record.'}${own ? ` ${own === 1 ? '1 row has its' : own + ' rows have their'} own note, which is used instead.` : ''}</span></div></div>
        <div class="bk-p"><h3 id="bkWh">When to run it</h3><div class="choice" role="radiogroup" aria-labelledby="bkWh"><button type="button" role="radio" aria-checked="${s.when === 'now'}" data-when="now">Run now</button><button type="button" role="radio" aria-checked="${s.when === 'later'}" data-when="later">Schedule</button></div>${s.when === 'later' ? whenHTML(s) + '<p class="hint">The sheet and your permission are checked again at that time. If anything is no longer valid, nothing is changed.</p>' : ''}</div>
        ${a.danger ? `<div class="fld"><label for="bkType">Type ${go.length} to confirm that you want to delete ${plural(go.length, a)}</label><input class="inp" id="bkType" inputmode="numeric" autocomplete="off" style="max-width:160px" value="${esc(s.typed)}"></div>` : ''}`;
    }

    function resultStep() {
      const e = s.entry, c = B.count(e), n = c.all - c.same;
      if (e.status === 'Scheduled') return `<div class="bk-done info">${icon('clock', 'ic-24')}<div><h3 class="bk-h" tabindex="-1">Scheduled for ${B.fmt(e.runAt)}</h3><p>Cairo time. ${plural(n, a)} will be ${a.past}. The sheet is checked again before it runs, and the result is emailed to ${esc(e.by.email)}.</p></div></div>${banner('', 'info', '', `<p>To change the time or cancel it, open <a href="bulk-history.html?op=${e.id}">${e.id} in the bulk operations history</a>.</p>`)}`;
      const failed = e.rows.filter(r => r.res === 'Failed'), made = a.create ? e.rows.filter(r => r.res === 'Succeeded') : [];
      return `<div class="bk-done ${failed.length ? 'bad' : 'ok'}">${icon(failed.length ? 'warn' : 'check', 'ic-24')}<div><h3 class="bk-h" tabindex="-1">${failed.length ? `${c.ok} of ${plural(n, a)} ${a.past}` : `${plural(c.ok, a)} ${a.past}`}</h3><p>${failed.length ? 'The rows below failed. The other rows are saved.' : a.danger ? 'The history keeps the full list.' : 'Each change is in the log of its record.'} Saved as <a href="bulk-history.html?op=${e.id}">${e.id}</a> in the history.</p></div></div>
        ${stats([['Succeeded', c.ok, 'ok'], ['Failed', c.fail, c.fail ? 'bad' : ''], ...(c.same ? [['Not changed', c.same]] : [])])}
        ${failed.length ? `<div class="bk-p"><h3>Failed</h3>${recs(failed, me, { bare: true })}</div>` : ''}
        ${made.length ? `<div class="bk-p"><h3>New ${a.noun[1]}</h3>${recs(made, me, { bare: true })}</div>` : ''}
        <div class="bk-row"><button type="button" class="btn btn-outline" data-result>${icon('download')}Download result file</button></div>`;
    }

    function foot() {
      const cancel = '<button type="button" class="btn btn-outline" data-cancel>Cancel</button>';
      if (s.busy) return '<button type="button" class="btn btn-outline" disabled>Cancel</button>';
      if (s.step === 3) return `<span class="sp"></span><button type="button" class="btn btn-primary" data-done>Done</button>`;
      if (s.step === 1 || (s.res.fatal && s.res.fatal.perm)) return cancel;
      const again = t => `${cancel}<span class="sp"></span><button type="button" class="btn btn-primary" data-pick>${t}</button>`;
      if (s.res.fatal || s.res.errors.length) return again(s.res.fatal ? 'Import another sheet' : 'Import corrected sheet');
      const n = s.res.items.filter(i => i.res === 'change').length; if (!n) return again('Import another sheet');
      return `${cancel}<button type="button" class="btn btn-outline" data-back>Import another sheet</button><span class="sp"></span><button type="button" class="btn ${a.danger ? 'btn-danger' : 'btn-primary'}" data-ok ${a.danger && s.typed.trim() !== String(n) ? 'disabled' : ''}>${s.when === 'later' ? 'Schedule' : `${cap(a.verb)} ${plural(n, a)}`}</button>`;
    }
    function proto() {
      if (s.busy || s.step === 3) return '';
      if (s.step === 2 && !s.res.fatal && !s.res.errors.length) return `<label for="bkSim">Prototype. When you confirm</label><select id="bkSim">${[['', 'everything works'], ['one', 'one row fails while saving'], ...(a.create ? [] : [['changed', 'a record changed meanwhile']]), ['perm', 'your permission was removed']].map(([v, l]) => `<option value="${v}" ${s.sim === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
      return `<label for="bkSample">Prototype. Import a sample sheet</label><select id="bkSample"><option value="">Choose…</option>${B.samples(a, me, page.mid).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>`;
    }
    function draw(focus) {
      const st = ['Sheet', 'Review', 'Result'];
      api.body.innerHTML = `<ol class="wz bk-steps" aria-label="Steps">${st.map((t, i) => `<li class="${i + 1 < s.step ? 'done' : i + 1 === s.step ? 'now' : ''}" ${i + 1 === s.step ? 'aria-current="step"' : ''}><span class="wzb"><span class="d">${i + 1 < s.step ? icon('tick', 'ic-14') : i + 1}</span><span>${t}</span></span></li>`).join('')}</ol>
        <div class="bk-b" aria-live="polite">${s.busy ? `<div class="bk-p" role="status"><h3>${s.busy}</h3><div class="bk-prog"><i></i></div></div>` : s.step === 1 ? sheetStep() : s.step === 2 ? reviewStep() : resultStep()}</div>`;
      api.foot.innerHTML = foot();
      let p = api.el.querySelector('.bk-proto'); if (!p) { p = document.createElement('div'); p.className = 'bk-proto'; api.foot.before(p); } p.innerHTML = proto(); p.hidden = !p.innerHTML;
      if (focus) { api.body.scrollTop = 0; const h = api.body.querySelector('.bk-h') || api.el.querySelector('[data-x]'); if (h) h.focus({ preventScroll: true }); }
      wire();
    }
    function show(sheet, res) { s.busy = 'Checking the sheet…'; s.step = 2; s.res = { fatal: {}, errors: [], items: [] }; draw(true); setTimeout(() => { if (!api.el.isConnected) return; s.busy = ''; s.sheet = sheet; s.res = res || check(sheet, me); if (!s.res.fatal && !s.res.errors.length) B.stamp(sheet, s.res.items); s.typed = ''; draw(true); }, 500); }
    async function take(file) {
      const bad = B.fileError(file); if (bad) { show(null, bad); return; }
      try { show(await B.fromXlsx(file)); } catch (e) { show(null, { fatal: { title: 'This file could not be read', text: 'Open it in Excel, save it as .xlsx and import it again.' }, errors: [], items: [] }); }
    }
    function sample(k) { const x = B.samples(a, me, page.mid).find(y => y[0] === k); if (!x) return; const v = x[2](); if (v.file) show(null, B.fileError(v.file)); else show(v); }
    function submit() {
      const go = s.res.items.filter(i => i.res === 'change'), bn = api.body.querySelector('#bkN');
      s.note = bn.value.trim();
      if (a.note && !s.note && go.some(i => !i.note)) { api.body.querySelector('#bkNe').textContent = 'Write a note, or fill in the Note column for every row.'; bn.classList.add('err'); bn.focus(); return; }
      let at = null; if (s.when === 'later') { at = readWhen(api.body); if (!at) return; }
      s.busy = at ? 'Scheduling…' : `Working on ${plural(go.length, a)}…`; draw(true);
      setTimeout(() => {
        const u = s.sim === 'perm' ? Object.assign({}, me, { p: ['view'] }) : me;
        if (s.sim === 'changed') B.disturb(go.map(i => i.id));
        const r = check(s.sheet, u); s.busy = '';
        if (r.fatal || r.errors.length) { s.res = r; s.sim = ''; page.refresh(); draw(true); return; }
        s.entry = B.start(a, s.sheet, me, { note: s.note, runAt: at, sim: s.sim, file: s.sheet.name }); s.step = 3; page.refresh(); draw(true);
      }, 900);
    }
    function wire() {
      const q = x => api.el.querySelector(x), all = x => [...api.el.querySelectorAll(x)];
      const on = (x, ev, f) => all(x).forEach(n => { n['on' + ev] = f; });
      on('[data-cancel]', 'click', () => api.close()); on('[data-done]', 'click', () => api.close(true)); on('[data-ok]', 'click', submit);
      on('[data-back]', 'click', () => { s.step = 1; s.res = null; s.sheet = null; draw(true); });
      on('[data-dl]', 'click', () => { const sh = B.makeSheet(a, me); download({ headers: sh.headers, rows: sh.rows, cols: a.cols(me), meta: sh.meta }, sh.name); });
      on('[data-pick]', 'click', () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.xlsx'; i.onchange = () => i.files[0] && take(i.files[0]); i.click(); });
      const d = q('[data-drop]') || (s.step === 2 && !s.busy ? q('.bk-b') : null); if (d) { d.ondragover = e => { e.preventDefault(); d.classList.add('over'); }; d.ondragleave = () => d.classList.remove('over'); d.ondrop = e => { e.preventDefault(); d.classList.remove('over'); if (e.dataTransfer.files[0]) take(e.dataTransfer.files[0]); }; }
      on('[data-errs]', 'click', () => download({ headers: ['Row', 'Column', 'Value', 'What to fix'], rows: s.res.errors.map(e => [String(e.row), e.col, e.val, e.reason]) }, 'errors.xlsx'));
      on('[data-result]', 'click', () => download(B.resultRows(s.entry, me), `${s.entry.id}-result.xlsx`));
      on('[data-when]', 'click', e => { s.when = e.currentTarget.dataset.when; s.note = q('#bkN').value; const top = api.body.scrollTop; draw(); api.body.scrollTop = top; q('[data-when][aria-checked="true"]').focus({ preventScroll: true }); });
      on('#bkD', 'change', e => { s.date = e.target.value; }); on('#bkT', 'change', e => { s.time = e.target.value; });
      on('#bkN', 'input', e => { s.note = e.target.value; q('#bkNc').textContent = `${s.note.length}/${NOTE_MAX}`; q('#bkNe').textContent = ''; e.target.classList.remove('err'); });
      on('#bkType', 'input', e => { s.typed = e.target.value; q('[data-ok]').disabled = s.typed.trim() !== String(s.res.items.filter(i => i.res === 'change').length); });
      on('#bkSample', 'change', e => sample(e.target.value)); on('#bkSim', 'change', e => { s.sim = e.target.value; });
    }
    let sure = false;
    SA.drawer({ size: 'xl', title: a.label, sub: a.desc, render: x => { api = x; draw(); },
      beforeClose: () => { if (s.busy) return false; if (sure || !dirty()) return true; SA.confirmBox({ title: 'Leave without saving?', body: 'Your sheet was checked, but nothing was changed yet.', ok: 'Leave' }).then(y => { if (y) { sure = true; api.close(); } }); return false; },
      onClose: () => page.refresh() });
    if (o.sample) sample(o.sample);
  }

  const list = () => B.forModule(page.module, me).filter(a => !(page.mid && a.create));
  function menuBtn(kind = 'btn-primary') { return list().length ? `<button type="button" class="btn ${kind}" id="bkMenu" aria-haspopup="dialog" aria-expanded="false">Bulk actions${icon('chevron', 'ic-16')}</button>` : ''; }
  function wireMenu() {
    const b = document.getElementById('bkMenu'); if (!b) return;
    b.onclick = () => { const l = list();
      const one = a => `<button type="button" class="${a.danger ? 'danger' : ''}" data-a="${a.id}">${icon(a.icon === 'percent' ? 'receipt-percent' : a.icon, 'ic-20')}<span style="color:inherit;font-size:14px"><b>${a.label}</b><span>${a.desc}</span></span></button>`;
      SA.popover(b, `<div class="bk-menu">${l.filter(a => !a.danger).map(one).join('')}${l.some(a => a.danger) ? '<hr>' + l.filter(a => a.danger).map(one).join('') : ''}</div>`, el => { if (innerWidth >= 768) { const r = b.getBoundingClientRect(); el.style.left = (document.dir === 'rtl' ? r.left : Math.max(8, r.right - 400)) + 'px'; } el.querySelectorAll('[data-a]').forEach(x => { x.onclick = () => { SA.closePop(); b.focus(); openTask(x.dataset.a); }; }); el.querySelector('[data-a]').focus(); }, { width: 400 }); };
  }

  const link = t => esc(t).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
  function events(r, what) {
    const val = (c, v) => B.hidden(c.s, me) ? 'hidden' : `<b>${esc(v || 'none')}</b>`;
    return `<ul class="bk-ev">${r.ev.map(e => `<li><time>${B.fmt(e.at)}</time>${e.kind === 'create' ? `${esc(e.who)} created this ${what}` : e.ch.length === 1 ? `${esc(e.who)} updated ${esc(e.ch[0].f)} from ${val(e.ch[0], e.ch[0].from)} to ${val(e.ch[0], e.ch[0].to)}` : `${esc(e.who)} updated ${e.ch.length} fields:<ul>${e.ch.map(c => `<li style="padding:0;border:0">${esc(c.f)} from ${val(c, c.from)} to ${val(c, c.to)}</li>`).join('')}</ul>`}${e.op ? ` <a href="bulk-history.html?op=${e.op}">Bulk operation ${e.op}</a>` : ''}${e.note ? `<div class="bk-note"><b>Note</b>${link(e.note)}</div>` : ''}</li>`).join('')}</ul>`;
  }

  const lock = p => `<p class="muted" style="margin:0;display:flex;gap:8px;align-items:center">${icon('lock', 'ic-16')}You need the ${p} permission to see these rates.</p>`;

  function rates(r, side, perm, need) {
    if (!B.can(me, perm)) return lock(need);
    const l = r.plans ? Object.keys(r.plans).map(p => [`${p} months`, r.plans[p][side]]) : r.type === 'Card' ? B.CARD_RATES.map(([k, n]) => [n[0].toUpperCase() + n.slice(1), r.rates[side][k]]) : [['Rate', r.rates[side].rate]];
    return `<dl class="dl">${l.map(([k, v]) => `<dt>${k}</dt><dd class="num">${v ? `${v[0]}% + EGP ${v[1]}` : 'None'}</dd>`).join('')}</dl>`;
  }
  const rateSecs = r => H.sec('Selling rates', rates(r, 'sell', 'vSell', 'View Selling')) + H.sec('Cost rates', rates(r, 'cost', 'vCost', 'View Cost'));

  const crumb = (t, up = []) => `<nav class="crumb" aria-label="Breadcrumb"><a href="#">Home</a>${icon('chevron-right', '')}${up.map(([l, h]) => `<a href="${h}">${esc(l)}</a>${icon('chevron-right', '')}`).join('')}<span aria-current="page">${t}</span></nav>`;
  const prof = () => `<button type="button" class="profile" aria-label="Account: ${esc(me.name)}"><span class="pav">${me.init}</span><span class="pdata"><span class="pname">${esc(me.name)}</span><span class="pmail">${me.key === 'field' ? 'Field operations' : 'Operations'}</span></span>${icon('chevron', 'ic-16')}</button>`;
  const st = { data: 'loaded' };
  const V = {
    pages: [['merchants.html', 'Merchants', 'Merchants, their profile and their PCCs'], ['pcc-templates.html', 'PCC Templates', 'PCC templates list'], ['terminals.html', 'Terminals', 'Terminals list'], ['bulk-history.html', 'History', 'Bulk operations history']],
    protoControls: () => `<button type="button" id="bkReset">Reset demo data</button><label class="lbl" for="bkWho">View as</label><select id="bkWho">${Object.values(B.USERS).map(u => `<option value="${u.key}" ${u.key === who ? 'selected' : ''}>${u.name}: ${u.label}</option>`).join('')}</select><label class="lbl" for="bkData">Data</label><select id="bkData">${['loaded', 'loading', 'empty', 'error'].map(d => `<option ${st.data === d ? 'selected' : ''}>${d}</option>`).join('')}</select>`,
    bindProto() {
      const clean = () => { const u = new URL(location.href); [...u.searchParams.keys()].filter(k => !['mid', 'id', 'tab'].includes(k)).forEach(k => u.searchParams.delete(k)); if (u.href === location.href) location.reload(); else location.href = u; };
      document.getElementById('bkReset').onclick = () => { B.reset(); clean(); };
      document.getElementById('bkWho').onchange = e => { try { localStorage.setItem(KEY, e.target.value); } catch (x) { /* storage unavailable */ } clean(); };
      document.getElementById('bkData').onchange = e => { st.data = e.target.value; SA.rerender(); };
      const mb = document.querySelector('.mbar .pav'); if (mb) mb.textContent = me.init;
    }
  };
  function tick() { const due = B.db.hist.filter(e => e.status === 'Scheduled' && e.runAt <= B.now()); due.forEach(e => B.run(e, B.USERS[e.by.key])); if (due.length && !document.querySelector('.drawer')) page.refresh(); }
  function setup(p) { page = p; }
  function start() {
    tick(); setInterval(tick, 15000);
    if (qs.get('do')) { const u = new URL(location.href), d = qs.get('do'); ['as', 'do', 'sample'].forEach(k => u.searchParams.delete(k)); history.replaceState(null, '', u); if (d === 'menu') { const b = document.getElementById('bkMenu'); if (b) b.click(); } else openTask(d, { sample: qs.get('sample') }); }
  }
  window.BulkUI = { me, rateSecs, icon, chip, stats, recs, banner, events, whenHTML, readWhen, download, menuBtn, wireMenu, openTask, setup, start, crumb, prof, V, st, plural };
})();
