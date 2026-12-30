(function () {
  'use strict';
  const B = Bulk, U = BulkUI, { esc } = SA, H = KTable.h, me = U.me;
  const file = location.pathname.split('/').pop(), mod = file === 'terminals.html' ? 'term' : 'tpl';
  const ST = { Active: 'pos', Inactive: 'neu' };
  const chip = s => H.chip(ST[s] || 'neu', s), mode = m => m === 'Test' ? H.chip('warn', 'Test') : 'Live';
  const two = (a, b) => `<span class="kt-two"><span>${a}</span><span class="s">${b}</span></span>`;
  const opt = (k, d) => B.uniq(d.map(r => r[k])).filter(Boolean).sort();
  const { rateSecs } = U;

  const CFG = {
    tpl: {
      title: 'PCC Templates', noun: ['template', 'templates'], perm: 'view', permName: 'List & View', find: 'Find a template by name or ID…', desc: 'Ready settings and rates to use when you create a PCC.', data: () => B.db.tpl, hit: r => [r.id, r.name],
      fields: () => [{ key: 'fi', type: 'multi', icon: 'store', label: 'Financial institution', options: B.FIS }, { key: 'type', type: 'multi', icon: 'card', label: 'Type', options: B.TYPES }, { key: 'mode', type: 'multi', icon: 'check', label: 'Mode', options: ['Live', 'Test'] }],
      cols: [{ k: 'id', h: 'Template', min: 260, rowHeader: true, lock: true, sort: 'text', render: r => two(`<b>${esc(r.name)}</b>`, r.id) }, { k: 'fi', h: 'Financial institution', min: 190, sort: 'text', render: r => esc(r.fi) }, { k: 'type', h: 'Type', min: 150, sort: 'text', render: r => r.plans ? two(esc(r.type), Object.keys(r.plans).join(', ') + ' months') : esc(r.type) }, { k: 'cur', h: 'Currencies', min: 110, render: r => r.cur }, { k: 'mode', h: 'Mode', min: 80, sort: 'text', render: r => mode(r.mode) }, { k: 'used', h: 'Active PCCs', min: 110, end: true, sort: 'num', val: r => B.db.pcc.filter(p => p.tpl === r.id && p.status === 'Active').length, render: r => String(B.db.pcc.filter(p => p.tpl === r.id && p.status === 'Active').length) }],
      medium: ['id', 'fi', 'type', 'mode'], list: { title: r => esc(r.name), sub: r => `${r.id}, ${r.type}`, line3: r => esc(r.fi), status: r => mode(r.mode) },
      body: r => H.sec('Details', H.grid(H.df('Template ID', r.id), H.df('Mode', r.mode), H.df('Financial institution', r.fi), H.df('Type', r.type), H.df('Accepted currencies', r.cur), H.df('Apple Pay', r.apple))) + rateSecs(r) + H.sec('Events', U.events(r, 'template'))
    },
    term: {
      title: 'Terminals', noun: ['terminal', 'terminals'], perm: 'term', permName: 'Manage terminals', find: 'Find a TID, serial number or merchant…', desc: me.scope ? 'The terminals of the merchants assigned to you.' : 'Every POS terminal and the merchant it works for.', data: () => B.inScope(me, B.db.term), hit: r => [r.id, r.serial, r.mid, B.mName(r.mid)],
      fields: () => [{ key: 'status', type: 'multi', icon: 'check', label: 'Status', options: ['Active', 'Inactive'] }, { key: 'model', type: 'multi', icon: 'device', label: 'Model', options: B.MODELS }, { key: 'mode', type: 'multi', icon: 'tag', label: 'Mode', options: ['Live', 'Test'] }, { key: 'merchant', type: 'multi', icon: 'user', label: 'Merchant', options: B.MERCHANTS.filter(m => !me.scope || me.scope.includes(m.mid)).map(m => m.name) }],
      cols: [{ k: 'id', h: 'Kashier TID', min: 120, rowHeader: true, lock: true, sort: 'text', render: r => `<b>${esc(r.id)}</b>` }, { k: 'serial', h: 'Serial number', min: 170, sort: 'text', render: r => two(`<span class="num">${esc(r.serial)}</span>`, esc(r.model)) }, { k: 'mid', h: 'Merchant', min: 190, sort: 'text', val: r => B.mName(r.mid), render: r => two(esc(B.mName(r.mid)), esc(r.mid)) }, { k: 'branch', h: 'Branch', min: 150, sort: 'text', val: r => B.branchName(r.branch), render: r => two(esc(B.branchName(r.branch)), esc(r.acc)) }, { k: 'labels', h: 'Labels', min: 130, render: r => esc(r.labels) }, { k: 'mode', h: 'Mode', min: 80, sort: 'text', render: r => mode(r.mode) }, { k: 'status', h: 'Status', min: 100, sort: 'text', render: r => chip(r.status) }],
      medium: ['id', 'serial', 'mid', 'status'], list: { title: r => esc(B.mName(r.mid)), sub: r => `${r.id}, ${r.model}`, line3: r => esc(r.serial), status: r => chip(r.status) },
      body: r => H.sec('Details', H.grid(H.df('Status', chip(r.status)), H.df('Mode', r.mode), H.df('Serial number', r.serial), H.df('Model', r.model), H.df('Merchant', esc(B.mName(r.mid))), H.df('MID', r.mid), H.df('Account', r.acc), H.df('Branch', `${r.branch} ${esc(B.branchName(r.branch))}`), H.df('Labels', esc(r.labels)))) + H.sec('Audit log', U.events(r, 'terminal'))
    }
  };
  const C = CFG[mod], st = { q: '', f: {} };
  const getv = (r, k) => k === 'merchant' ? B.mName(r.mid) : r[k];
  const rows = v => C.data().filter(r => (!st.q || C.hit(r).join(' ').toLowerCase().includes(st.q.toLowerCase())) && KFilter.matches(v || st.f, r, C.fields(C.data()), getv));
  let tbl = null;
  U.setup({ module: mod, refresh: () => { if (tbl) { tbl.render(); tbl.refreshDrawer(); } } });

  SA.mount(Object.assign({}, U.V, {
    key: 'bulk-' + mod,
    render() {
      const el = document.getElementById('page');
      if (!B.can(me, C.perm)) { el.innerHTML = `<div class="wrap"><header class="hdr hdr-s">${U.crumb(C.title)}<h1>${C.title}</h1>${U.prof()}</header><div class="ap-state"><span class="ei">${U.icon('lock', 'ic-24')}</span><h2>You don't have access to ${C.title}</h2><p>Ask your admin for the ${C.permName} permission.</p></div></div>`; return; }
      const btn = U.menuBtn();
      el.innerHTML = `<div class="wrap"><header class="hdr hdr-s">${U.crumb(C.title)}<h1>${C.title}</h1><div class="tsearch" id="topSearch"></div>${U.prof()}<p class="desc">${C.desc}</p></header><div data-live="body">${btn ? `<div class="cta-row" style="margin:0"><a class="btn btn-outline" href="bulk-history.html">${U.icon('clock')}History</a>${btn}</div>` : ''}<div class="owned"><div id="fbHost"></div><div data-live="tbl"></div></div></div></div>`;
      KFilter.search(document.getElementById('topSearch'), { placeholder: C.find, value: st.q, onSearch: q => { st.q = q; if (tbl) tbl.reset(); } });
      KFilter.mount(document.getElementById('fbHost'), { fields: C.fields(C.data()), noun: C.noun, today: B.day(B.now()), initial: st.f, count: v => rows(v).length, onChange: v => { st.f = v; if (tbl) tbl.reset(); } });
      if (tbl) tbl.destroy();
      tbl = KTable.mount(document.querySelector('[data-live="tbl"]'), { key: 'agent.bulk.' + mod, type: 'T4', noun: C.noun, caption: C.title, today: new Date(), per: 10, sort: { k: 'id', dir: 'desc' }, cols: C.cols, medium: C.medium, rows: () => U.st.data === 'empty' ? [] : rows(), all: C.data, id: r => r.id, label: r => r.id, endHost: () => document.getElementById('fbHost'),
        filtered: () => !!(st.q || Object.keys(st.f).length), onClear: () => { st.q = ''; st.f = {}; SA.rerender(); }, empty: { icon: 'inbox', title: `No ${C.noun[1]} yet`, desc: mod === 'term' ? 'Terminals appear here when they are added to a merchant.' : 'Create one, or use Bulk actions to create many from a sheet.' }, list: C.list, drawer: { title: r => r.name || r.id, body: C.body, param: 'id' } });
      if (U.st.data === 'loading' || U.st.data === 'error') tbl.setState(U.st.data);
      U.wireMenu();
    }
  }));
  U.start();
})();
