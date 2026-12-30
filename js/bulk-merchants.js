(function () {
  'use strict';
  const B = Bulk, U = BulkUI, { esc } = SA, H = KTable.h, me = U.me, qs = new URLSearchParams(location.search);
  const file = location.pathname.split('/').pop();
  const two = (a, b) => `<span class="kt-two"><span>${a}</span><span class="s">${b}</span></span>`;
  const chip = s => H.chip(s === 'Active' ? 'pos' : 'neu', s), mode = m => H.chip(m === 'Live' ? 'pos' : 'warn', m);
  const tplName = id => (B.get('tpl', id) || {}).name || '', soon = () => SA.toast('This is not part of the prototype.');
  const uniq = (d, f) => B.uniq(d.map(f)).sort();
  const X = [['Mina Adel', 'eureka', 'Rania Eid', 0, 700], ['Heba Sami', 'deltapharma', 'Amr Shehab', 1, 610], ['Karim Fouad', 'luxorheritage', 'Rania Eid', 3, 540], ['Nour Hassan', 'cairocoffee', '', 0, 420], ['Laila Mostafa', 'nilekids', 'Amr Shehab', 6, 380], ['Tarek Zaki', 'zamalekhome', 'Sandra Saweris', 2, 300], ['Yasmin Helmy', 'alexauto', 'Sandra Saweris', 9, 210], ['Omar Lotfy', 'pyramidsclub', '', 1, 150]];
  const row = (mid, name, [owner, mail, am, d, age], i, status, mstatus) => ({ mid, name, owner, email: `info@${mail}.example`, phone: '10000000' + String(11 + i), am, status, mstatus, made: Date.now() - age * 864e5, sub: mstatus === 'Pending' ? null : Date.now() - (age - 4) * 864e5, last: Date.now() - d * 864e5 });
  const NEW = [['MID-9012-118', 'Giza Garden Center', ['Salma Refaat', 'gizagarden', '', 0, 1], 'Pending'], ['MID-9011-642', 'Red Sea Divers', ['Hossam Taha', 'redseadivers', '', 0, 2], 'Pending'], ['MID-9010-377', 'Maadi Books', ['Dina Kamal', 'maadibooks', 'Rania Eid', 0, 6], 'Submitted'], ['MID-9009-205', 'Tanta Home Textiles', ['Sherif Nagy', 'tantatextiles', 'Amr Shehab', 1, 8], 'Submitted']];
  const ROWS = NEW.map(([mid, n, x, s], i) => row(mid, n, x, i, 'Inactive', s)).concat(B.MERCHANTS.map((m, i) => row(m.mid, m.name, X[i], i + 4, 'Active', 'Approved')));
  const longDay = t => new Date(t).toLocaleDateString('en-GB', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'long', year: 'numeric' });
  const st = { q: '' };
  const link = (m, tab) => `merchant.html?mid=${m}${tab ? '&tab=' + tab : ''}`;
  const noAccess = (t, up) => `<div class="wrap"><header class="hdr hdr-s">${U.crumb(t, up)}<h1>${t}</h1>${U.prof()}</header>${lock('PCCs', 'List & View')}</div>`;
  const lock = (w, p) => `<div class="ap-state"><span class="ei">${U.icon('lock', 'ic-24')}</span><h2>You don't have access to ${w}</h2><p>Ask your admin for the ${p} permission.</p></div>`;
  const notFound = (t, d) => `<div class="wrap"><header class="hdr hdr-s">${U.crumb(t, [['Merchants', 'merchants.html']])}<h1>${t}</h1>${U.prof()}</header><div class="ap-state"><span class="ei">${U.icon('search', 'ic-24')}</span><h2>${t}</h2><p>${d}</p><a class="btn btn-outline" href="merchants.html">Go to Merchants</a></div></div>`;
  AGENT_ICONS['no-symbol'] = '<path stroke-linecap="round" stroke-linejoin="round" d="M18.364 18.364A9 9 0 0 0 5.636 5.636m12.728 12.728A9 9 0 0 1 5.636 5.636m12.728 12.728L5.636 5.636"/>';
  const page = () => document.getElementById('page');
  const history_ = () => `<a class="btn btn-outline" href="bulk-history.html">${U.icon('clock')}Bulk history</a>`;
  let tbl = null; const fresh = () => { if (tbl) tbl.draw(); };

  function liveTable(host, o) {
    const s = { page: 1, per: o.per };
    const api = { reset() { s.page = 1; draw(); }, draw };
    function draw(focus) {
      const all = U.st.data === 'empty' ? [] : o.rows();
      const pages = Math.max(1, Math.ceil(all.length / s.per)); s.page = Math.min(s.page, pages);
      const from = (s.page - 1) * s.per, l = all.slice(from, from + s.per);
      if (U.st.data === 'error') { host.innerHTML = `<div class="ap-state" role="alert"><span class="ei">${U.icon('warn', 'ic-24')}</span><h2>Couldn't load ${o.noun[1]}</h2><p>Check your connection and try again.</p><button type="button" class="btn btn-outline" data-retry>Try again</button></div>`; host.querySelector('[data-retry]').onclick = () => { U.st.data = 'loaded'; SA.rerender(); }; return; }
      if (!all.length && U.st.data !== 'loading') { host.innerHTML = `<div class="ap-state"><span class="ei">${U.icon('inbox', 'ic-24')}</span><h2>No ${o.noun[1]} found</h2></div>`; return; }
      const busy = U.st.data === 'loading';
      host.innerHTML = `<div class="lv-scroll ${busy ? 'busy' : ''}" tabindex="0" role="region" aria-label="${o.caption}" ${busy ? 'aria-busy="true"' : ''}><table class="lv"><caption class="sr-only">${o.caption}</caption><thead><tr><th class="no"><span class="sr-only">Number</span></th>${o.cols.map(c => `<th scope="col">${c[0]}</th>`).join('')}<th><span class="sr-only">Actions</span></th></tr></thead>
        <tbody>${l.map((r, i) => { return `<tr data-go="${o.href(r)}"><td class="no">${from + i + 1}</td>${o.cols.map((c, k) => `<td>${k === o.main ? `<a href="${o.href(r)}">${c[1](r)}</a>` : c[1](r)}</td>`).join('')}<td class="kb"><button type="button" data-kb="${o.href(r)}" aria-haspopup="menu" aria-label="Actions for ${esc(o.label(r))}">${KEBAB}</button></td></tr>`; }).join('')}</tbody></table></div>
        ${busy ? '<div class="lv-busy" role="status"><i></i><span class="sr-only">Loading</span></div>' : ''}
        <div class="lv-foot"><span>${from + 1} - ${from + l.length} of ${all.length}</span><span class="sp"></span><label>Rows per page: <select data-per>${[10, 20, 50].map(x => `<option ${x === s.per ? 'selected' : ''}>${x}</option>`).join('')}</select></label><button type="button" data-pg="-1" aria-label="Previous page" ${s.page === 1 ? 'disabled' : ''}>${U.icon('chevron-right', 'ic-16 flip')}</button><span>${s.page} / ${pages}</span><button type="button" data-pg="1" aria-label="Next page" ${s.page === pages ? 'disabled' : ''}>${U.icon('chevron-right', 'ic-16')}</button></div>`;
      host.querySelectorAll('tr[data-go]').forEach(t => { t.onclick = e => { if (!e.target.closest('a, button, label, input')) location.href = t.dataset.go; }; });
      host.querySelectorAll('[data-kb]').forEach(b => { b.onclick = () => SA.popover(b, `<div class="bk-menu"><button type="button" data-open>${o.open}</button></div>`, el => { const x = el.querySelector('[data-open]'); x.onclick = () => { location.href = b.dataset.kb; }; x.focus(); }, { width: 200 }); });
      host.querySelector('[data-per]').onchange = e => { s.per = +e.target.value; s.page = 1; draw('[data-per]'); };
      host.querySelectorAll('[data-pg]').forEach(b => { b.onclick = () => { s.page += +b.dataset.pg; draw(`[data-pg="${b.dataset.pg}"]`); }; });
      if (focus) { const x = host.querySelector(focus); if (x) x.focus({ preventScroll: true }); }
    }
    draw(); return api;
  }
  const KEBAB = '<svg class="ic-20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"/></svg>';
  const CAL = '<svg class="ic-20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"/></svg>';
  const FUNNEL = '<svg class="ic-20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M3.792 2.938A49.069 49.069 0 0 1 12 2.25c2.797 0 5.54.236 8.209.688a1.857 1.857 0 0 1 1.541 1.836v1.044a3 3 0 0 1-.879 2.121l-6.182 6.182a1.5 1.5 0 0 0-.439 1.061v2.927a3 3 0 0 1-1.658 2.684l-1.757.878A.75.75 0 0 1 9.75 21v-5.818a1.5 1.5 0 0 0-.44-1.06L3.13 7.938a3 3 0 0 1-.879-2.121V4.774c0-.897.64-1.683 1.542-1.836Z" clip-rule="evenodd"/></svg>';

  function merchants() {
    const EMPTY = { status: '', am: '', c1: '', c2: '', s1: '', s2: '' };
    let draft = Object.assign({}, EMPTY), used = Object.assign({}, EMPTY), open = false;
    const inside = (t, a, b) => (!a && !b) || (!!t && (!a || B.day(t) >= a) && (!b || B.day(t) <= b));
    const rows = () => ROWS.filter(r => (!st.q || [r.mid, r.name, r.owner, r.email, r.phone].join(' ').toLowerCase().includes(st.q.trim().toLowerCase())) && (!used.status || r.status === used.status) && (!used.am || (r.am || 'Unassigned') === used.am) && inside(r.made, used.c1, used.c2) && inside(r.sub, used.s1, used.s2));
    const M = ['merchant', 'merchants'];
    U.setup({ module: 'pcc', refresh: fresh });
    const shortDay = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    return () => {
      const btn = U.menuBtn();
      page().innerHTML = `<div class="wrap"><header class="hdr hdr-s">${U.crumb('Merchants')}<h1>Merchants</h1>${U.prof()}<p class="desc">Manage merchant profiles and business activation.</p></header><div data-live="body">
        <div class="cta-row lv-cta"><button type="button" class="btn btn-outline" data-soon>${U.icon('upload')}Export</button>${btn ? history_() + btn : ''}</div>
        <section class="lv-card"><div class="lv-head"><h2>All Merchants</h2><label class="lv-search">${U.icon('search', 'ic-20')}<input type="search" id="lvQ" placeholder="Search merchants..." aria-label="Search merchants" value="${esc(st.q)}"></label><button type="button" class="lv-filter" id="lvF" aria-expanded="${open}" aria-controls="lvP">${FUNNEL}Filter</button></div>
        <form class="lv-panel" id="lvP" ${open ? '' : 'hidden'}></form><div id="lvT" class="lv-host"></div></section></div></div>`;
      const q = x => document.querySelector(x), P = q('#lvP');
      function panel() {
        const range = draft.c1 || draft.c2 ? `${draft.c1 ? shortDay(draft.c1) : 'Any date'} - ${draft.c2 ? shortDay(draft.c2) : 'today'}` : 'Select a date range';
        const date = (k, l) => `<input type="${draft[k] ? 'date' : 'text'}" data-d="${k}" placeholder="${l}" aria-label="Submission date, ${l.toLowerCase()}" value="${draft[k]}">`;
        P.innerHTML = `<div class="lv-fs"><span class="lv-f solid">${U.icon('tag', 'ic-16')}<select data-s="status" aria-label="Status"><option value="">Select Status</option>${['Active', 'Inactive'].map(v => `<option ${draft.status === v ? 'selected' : ''}>${v}</option>`).join('')}</select></span>
          <span class="lv-f"><select data-s="am" aria-label="Account manager"><option value="">Select Account Manager</option>${uniq(ROWS, r => r.am || 'Unassigned').map(v => `<option ${draft.am === v ? 'selected' : ''}>${v}</option>`).join('')}</select></span>
          <span class="lv-g"><b id="lvC">Account Creation Date</b><button type="button" class="lv-f" data-range aria-haspopup="dialog" aria-describedby="lvC">${CAL}<span>${range}</span></button></span>
          <span class="lv-g"><b>Submission Date</b>${date('s1', 'From')}<span aria-hidden="true">-</span>${date('s2', 'To')}</span></div>
          <div class="lv-fa"><button type="button" class="link-btn" data-clear>Clear All</button><button type="submit" class="btn btn-primary">Submit Filters</button></div>`;
        P.querySelectorAll('[data-s]').forEach(x => { x.onchange = () => { draft[x.dataset.s] = x.value; }; });
        P.querySelectorAll('[data-d]').forEach(x => { x.onfocus = () => { x.type = 'date'; }; x.onblur = () => { if (!x.value) x.type = 'text'; }; x.onchange = () => { draft[x.dataset.d] = x.value; }; });
        const g = P.querySelector('[data-range]'); g.onclick = () => SA.popover(g, `<div class="lv-range"><div class="fld"><label for="r1">From</label><input class="inp" type="date" id="r1" value="${draft.c1}"></div><div class="fld"><label for="r2">To</label><input class="inp" type="date" id="r2" value="${draft.c2}"></div><button type="button" class="btn btn-primary" data-ap>Apply</button></div>`, el => { el.querySelector('[data-ap]').onclick = () => { draft.c1 = el.querySelector('#r1').value; draft.c2 = el.querySelector('#r2').value; SA.closePop(); panel(); P.querySelector('[data-range]').focus(); }; el.querySelector('#r1').focus(); }, { width: 260 });
        P.querySelector('[data-clear]').onclick = () => { draft = Object.assign({}, EMPTY); used = Object.assign({}, EMPTY); panel(); tbl.reset(); P.querySelector('[data-clear]').focus(); };
      }
      panel(); P.onsubmit = e => { e.preventDefault(); used = Object.assign({}, draft); tbl.reset(); };
      q('#lvF').onclick = () => { open = !open; P.hidden = !open; q('#lvF').setAttribute('aria-expanded', open); };
      let wait; q('#lvQ').oninput = e => { clearTimeout(wait); wait = setTimeout(() => { st.q = e.target.value; tbl.reset(); }, 250); };
      tbl = liveTable(q('#lvT'), { rows, label: r => r.name, href: r => link(r.mid), noun: M, caption: 'All merchants', per: 20, main: 1, open: 'View merchant',
        cols: [['Merchant full name', r => esc(r.owner)], ['Business name', r => esc(r.name)], ['Merchant ID', r => r.mid], ['Email', r => `<span class="lv-ell" title="${r.email}">${r.email}</span>`], ['Mobile number', r => r.phone], ['Account manager', r => r.am ? `<span class="lv-am"><i aria-hidden="true">${r.am.split(' ').map(x => x[0]).join('')}</i>${esc(r.am)}</span>` : '<span class="muted">Unassigned</span>'], ['Status', r => H.chip(r.status === 'Active' ? 'pos' : 'neg', r.status)], ['Merchant status', r => r.mstatus], ['Submission date', r => r.sub ? longDay(r.sub) : '-'], ['Last login', r => longDay(r.last)]] });
      document.querySelector('[data-soon]').onclick = soon;
      U.wireMenu();
    };
  }

  const TABS = [['info', 'Business Info'], ['requests', 'Change Requests'], ['docs', 'Documents'], ['pcc', 'Payment Configurations'], ['payout', 'Payout Method'], ['flags', 'Feature Flags'], ['connected', 'Connected Accounts'], ['shipping', 'Shipping'], ['terminals', 'Terminals'], ['discounts', 'Discounts'], ['bundle', 'Bundle'], ['integration', 'Integration'], ['logs', 'Logs']];
  function merchant() {
    const m = ROWS.find(r => r.mid === (qs.get('mid') || ROWS[0].mid));
    if (!m) return () => { page().innerHTML = notFound('Merchant not found', 'Check the merchant ID.'); };
    let tab = TABS.some(t => t[0] === qs.get('tab')) ? qs.get('tab') : 'pcc';
    const data = () => B.db.pcc.filter(p => p.mid === m.mid);
    U.setup({ module: 'pcc', mid: m.mid, refresh: fresh });
    function body() {
      const host = document.getElementById('tabBody'); tbl = null;
      if (tab !== 'pcc') { host.innerHTML = `<div class="ap-state"><span class="ei">${U.icon('inbox', 'ic-24')}</span><h2>${TABS.find(t => t[0] === tab)[1]}</h2><p>This tab does not change in this prototype.</p></div>`; return; }
      if (!B.can(me, 'view')) { host.innerHTML = lock('payment configurations', 'List & View'); return; }
      const btn = data().length ? U.menuBtn('btn-outline') : '';
      host.innerHTML = `<section class="lv-card"><div class="lv-head"><h2>Payment Configurations</h2>${btn ? `<div class="bk-row">${history_()}${btn}</div>` : ''}</div><div id="lvT" class="lv-host"></div></section>`;
      tbl = liveTable(host.querySelector('#lvT'), { rows: () => data().slice().sort((a, b) => b.id.localeCompare(a.id)), label: r => r.id, href: r => `pcc.html?id=${r.id}`, noun: ['payment configuration', 'payment configurations'], caption: 'Payment configurations', per: 20, main: 2, open: 'View container',
        cols: [['Method', r => esc(r.type)], ['Version', r => r.version], ['Container ID', r => r.id], ['Linked account', r => r.acc], ['Status', r => H.chip(r.status === 'Active' ? 'pos' : 'warn', r.status)], ['Channel', r => r.ch], ['Currency', r => r.cur], ['Mode', r => mode(r.mode)]] });
      U.wireMenu();
    }
    return () => {
      document.title = `${m.name} | Kashier`;
      page().innerHTML = `<div class="wrap"><header class="hdr hdr-s">${U.crumb(esc(m.name), [['Merchants', 'merchants.html']])}<h1 class="lv-h1">${esc(m.name)} <bdi>(${m.mid})</bdi></h1>${U.prof()}<p class="desc lv-acct">Account status <b class="${m.status === 'Active' ? '' : 'off'}">${m.status === 'Active' ? 'Live' : 'Not live'}</b></p></header>
        <div data-live="body"><div class="cta-row" style="margin:0">${B.can(me, 'create') ? `<button type="button" class="btn btn-primary" data-soon>${U.icon('plus')}Add Container</button>` : ''}<button type="button" class="btn btn-danger" data-soon>${U.icon('no-symbol')}Terminate</button></div>
        <div class="bk-tabs" role="tablist" aria-label="Merchant profile">${TABS.map(([k, l]) => `<button type="button" role="tab" id="t-${k}" aria-controls="tabBody" data-tab="${k}">${l}</button>`).join('')}</div>
        <div id="tabBody" class="bk-tabb" role="tabpanel"></div></div></div>`;
      const tabs = [...document.querySelectorAll('[data-tab]')];
      const pick = (k, focus) => { tab = k; tabs.forEach(b => { const s = b.dataset.tab === k; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; if (s) { const l = b.parentElement, r = b.getBoundingClientRect(), p = l.getBoundingClientRect(); l.scrollLeft += r.left + r.width / 2 - p.left - p.width / 2; if (focus) b.focus({ preventScroll: true }); } }); document.getElementById('tabBody').setAttribute('aria-labelledby', 't-' + k); body(); };
      tabs.forEach((b, i) => { b.onclick = () => { const u = new URL(location.href); u.searchParams.set('tab', b.dataset.tab); history.replaceState(null, '', u); pick(b.dataset.tab); };
        b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = tabs[(i + (document.dir === 'rtl' ? -d : d) + tabs.length) % tabs.length]; n.click(); n.focus({ preventScroll: true }); }; });
      document.querySelectorAll('[data-soon]').forEach(b => { b.onclick = soon; });
      pick(tab);
    };
  }

  function pcc() {
    U.setup({ module: '', all: () => [], rows: () => [], refresh: () => SA.rerender() });
    return () => {
      const r = B.get('pcc', qs.get('id')) || (qs.get('id') ? null : B.db.pcc[0]);
      if (!B.can(me, 'view')) { page().innerHTML = noAccess('PCC', [['Merchants', 'merchants.html']]); return; }
      if (!r) { page().innerHTML = notFound('PCC not found', 'It may have been deleted. Deleted PCCs stay in the bulk operations history.'); return; }
      const card = (t, h) => `<section class="card bk-card"><h2>${t}</h2>${h}</section>`, df = l => H.grid(l.map(([k, v]) => H.df(k, v)).join(''));
      const settings = [['Mode', r.mode], ['Status', r.status], ['Method', r.type], ['Version', r.version], ['Financial institution', esc(r.fi)], ['Template', r.tpl ? `${r.tpl} ${esc(tplName(r.tpl))}` : 'No template'], ['Channel', r.ch], ['RFS', r.rfs], ['Accepted currencies', r.cur], ['Settlement currency', r.scur], ...(r.type === 'Card' ? [['Recurring', r.recur], ['Auth & Capture', r.auth], ['Apple Pay', r.apple]] : [])];
      document.title = `${r.id} | Kashier`;
      page().innerHTML = `<div class="wrap" style="max-width:1305px"><header class="hdr hdr-s">${U.crumb(r.id, [['Merchants', 'merchants.html'], [B.mName(r.mid), link(r.mid, 'pcc')]])}<h1>${r.id}</h1>${U.prof()}<p class="desc">${esc(r.type)}, ${r.version}</p></header>
        <div data-live="body"><div class="cta-row" style="margin:0">${B.can(me, 'del') ? '<button type="button" class="btn btn-outline" data-soon>Delete Container</button>' : ''}${B.can(me, 'edit') ? `<button type="button" class="btn btn-primary" data-soon>${U.icon('pencil')}Edit Container</button>` : ''}</div>
        <div class="bk-two"><div>${card('Info', df([['Merchant', `<a href="${link(r.mid, 'pcc')}">${esc(B.mName(r.mid))}</a>`], ['MID', r.mid], ['Linked account', r.acc], ['Status', chip(r.status)]]))}${card('Container settings', df(settings))}${card('Credentials', B.can(me, 'vCred') ? '<p class="muted" style="margin:0">Credentials are not shown in this prototype.</p>' : `<p class="muted bk-lock">${U.icon('lock', 'ic-16')}You need the View Credentials permission to see these values.</p>`)}</div>
        <div>${card('Events', U.events(r, 'container'))}<section class="card bk-card bk-rates">${U.rateSecs(r)}</section></div></div></div></div>`;
      document.querySelectorAll('[data-soon]').forEach(b => { b.onclick = soon; });
    };
  }

  const render = (file === 'merchants.html' ? merchants : file === 'pcc.html' ? pcc : merchant)();
  SA.mount(Object.assign({}, U.V, { key: 'bulk-' + file.replace('.html', ''), render }));
  U.start();
})();
