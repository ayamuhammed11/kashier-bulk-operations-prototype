(function () {
  'use strict';
  const B = Bulk, U = BulkUI, { esc } = SA, H = KTable.h, me = U.me, act = e => B.action(e.action), mods = B.modulesOf(me);
  const data = () => B.db.hist.filter(e => mods.includes(e.module)), done = e => ['Completed', 'Failed'].includes(e.status);
  const st = { q: '', f: {} }, two = (a, b) => `<span class="kt-two"><span>${a}</span>${b ? `<span class="s">${b}</span>` : ''}</span>`;
  const getv = (e, k) => ({ action: act(e).label, module: B.MODULES[e.module], user: e.by.name, day: B.day(e.at), status: e.status })[k];
  const FIELDS = () => [{ key: 'action', type: 'multi', icon: 'tag', label: 'Action', options: B.uniq(data().map(e => act(e).label)).sort() }, { key: 'module', type: 'multi', icon: 'store', label: 'Module', options: mods.map(m => B.MODULES[m]) }, { key: 'user', type: 'multi', icon: 'user', label: 'User', options: B.uniq(data().map(e => e.by.name)).sort() }, { key: 'day', type: 'date', icon: 'calendar', label: 'Date' }, { key: 'status', type: 'multi', icon: 'clock', label: 'Status', options: ['Scheduled', 'Running', 'Completed', 'Failed', 'Canceled'] }];
  const rows = v => data().filter(e => (!st.q || [e.id, act(e).label, e.by.name, e.note, e.file].concat(e.rows.map(r => r.id + ' ' + r.mid)).join(' ').toLowerCase().includes(st.q.toLowerCase())) && KFilter.matches(v || st.f, e, FIELDS(), getv));
  const split = e => { const c = B.count(e); return e.status === 'Completed' ? `${c.ok} succeeded${c.fail ? `, ${c.fail} failed` : ''}` : e.status === 'Failed' ? 'Nothing changed' : e.status === 'Scheduled' ? 'Not changed yet' : e.status === 'Running' ? 'In progress' : 'Nothing changed'; };

  function body(e) {
    const a = act(e), c = B.count(e), bad = e.rows.filter(r => r.res === 'Failed'), rest = e.rows.filter(r => r.res !== 'Failed'), mine = B.allowed(a, me);
    const secret = e.rows.some(r => r.ch.some(x => B.hidden(x.s, me)));
    const top = e.status === 'Scheduled' ? U.banner('', 'clock', `Runs on ${B.fmt(e.runAt)}`, `<p>Cairo time. It is checked again before it runs.${mine ? '' : ` Only a user with the ${B.permText(a)} permission can change it.`}</p>`)
      : e.status === 'Failed' ? U.banner('bad', 'warn', 'Nothing was changed', `<p>${esc(e.reason)}</p>`) : e.status === 'Running' ? '<div role="status"><p style="margin:0 0 8px">Working on these records…</p><div class="bk-prog"><i></i></div></div>' : '';
    const st3 = done(e) ? U.stats([['Succeeded', c.ok, 'ok'], ['Failed', c.fail, c.fail ? 'bad' : ''], ...(c.same ? [['Not changed', c.same]] : [])]) : '';
    const files = [e.sheet ? `<button type="button" class="link-btn" data-f="up">${U.icon('download', 'ic-16')}Uploaded sheet (${esc(e.file)})</button>` : '', done(e) ? `<button type="button" class="link-btn" data-f="res">${U.icon('download', 'ic-16')}Result file (${e.id}-result.xlsx)</button>` : ''].join('');
    return `${top}${st3}${H.sec('Details', H.grid(H.df('Status', U.chip(e.status)), H.df('Action', a.label), H.df('Module', B.MODULES[e.module]), H.df('Records', String(c.all)), H.df('User', esc(e.by.name)), H.df('Confirmed', B.fmt(e.at)), ...(e.runAt ? [H.df(done(e) ? 'Ran' : 'Scheduled for', B.fmt(done(e) ? e.done : e.runAt))] : []), H.df('Note', e.note ? esc(e.note) : 'No note', true)))}
      ${bad.length ? H.sec(`Failed (${bad.length})`, U.recs(bad, me, { bare: true, show: 5 })) : ''}
      ${rest.length ? H.sec(e.status === 'Completed' ? `Other records (${rest.length})` : `Records (${rest.length})`, (secret ? `<p class="hint" style="margin:0 0 12px">Rates you do not have permission to view are hidden here and in the files.</p>` : '') + U.recs(rest, me, { show: 5, of: r => ({ chip: r.res === 'Succeeded' ? H.chip('pos', 'Succeeded') : r.res === 'Not changed' ? H.chip('neu', 'Not changed') : '' }) })) : ''}
      ${files || e.mailed ? H.sec('Files', `<div class="bk-files">${files}${e.mailed ? `<button type="button" class="link-btn" data-f="mail">${U.icon('book', 'ic-16')}Result email sent to ${esc(e.by.email)}</button>` : ''}</div>`) : ''}
      ${H.sec('Log', `<ul class="bk-ev">${e.log.map(l => `<li><time>${B.fmt(l.t)}</time>${esc(l.who)} ${esc(l.text)}</li>`).join('')}</ul>`)}
      ${e.status === 'Scheduled' ? `<div class="bk-proto"><label for="bkGo">Prototype. The scheduled time comes and</label><select id="bkGo"><option value="ok">everything is valid</option><option value="changed">a record has changed</option><option value="perm">the permission was removed</option></select><button type="button" data-go>Run it</button></div>` : ''}`;
  }
  function mail(e) {
    const c = B.count(e), a = act(e), ok = e.status === 'Completed';
    SA.modal({ title: 'Result email', sub: `Sent to ${esc(e.by.email)} on ${B.fmt(e.mailed)}`, foot: '<button type="button" class="btn btn-primary" data-y>Close</button>', bind: m => { m.el.querySelector('[data-y]').onclick = m.close; },
      body: `<div class="bk-mail"><img src="img/Kashier-logo.svg" alt="Kashier"><h3>${ok ? `${a.label}: ${c.ok} of ${c.ok + c.fail} succeeded` : `${a.label} did not run`}</h3><p>Hi ${esc(e.by.name.split(' ')[0])},</p><p>${ok ? `Your scheduled action ${e.id} finished on ${B.fmt(e.done)}.${c.fail ? ` ${c.fail} ${c.fail === 1 ? 'row' : 'rows'} failed. The reasons are in the result file.` : ''}` : `Your scheduled action ${e.id} was stopped on ${B.fmt(e.done)}, and nothing was changed. ${esc(e.reason)}`}</p><a class="btn btn-primary" href="bulk-history.html?op=${e.id}">Open in the portal</a></div>` });
  }
  function reschedule(e) {
    SA.modal({ title: 'Reschedule', sub: `${act(e).label}, ${B.count(e).all} records. Now set for ${B.fmt(e.runAt)}.`, body: U.whenHTML({ date: B.day(e.runAt), time: B.hhmm(e.runAt) }), foot: '<button type="button" class="btn btn-outline" data-n>Back</button><button type="button" class="btn btn-primary" data-y>Reschedule</button>',
      bind: m => { m.el.querySelector('[data-n]').onclick = m.close; m.el.querySelector('[data-y]').onclick = () => { const t = U.readWhen(m.el); if (!t) return; const ok = B.reschedule(e, t, me); m.close(); fresh(); SA.toast(ok ? `Rescheduled for ${B.fmt(t)}` : 'This action already started, so it cannot be rescheduled.'); }; } });
  }
  function cancel(e) { SA.confirmBox({ title: 'Cancel this scheduled action?', body: `${act(e).label} on ${B.count(e).all} records will not run. To do it later, import the sheet again.`, ok: 'Cancel action', danger: true }).then(y => { if (!y) return; const ok = B.cancel(e, me); fresh(); SA.toast(ok ? `${e.id} canceled` : 'This action already started, so it cannot be canceled.'); }); }

  let tbl = null; const fresh = () => { if (tbl) { tbl.render(); tbl.refreshDrawer(); } };
  U.setup({ module: '', rows: () => rows(), all: data, refresh: fresh });
  SA.mount(Object.assign({}, U.V, {
    key: 'bulk-history',
    render() {
      const el = document.getElementById('page'), T = 'Bulk Operations';
      if (!mods.length) { el.innerHTML = `<div class="wrap"><header class="hdr hdr-s">${U.crumb(T)}<h1>${T}</h1>${U.prof()}</header><div class="ap-state"><span class="ei">${U.icon('lock', 'ic-24')}</span><h2>You don't have access to Bulk Operations</h2><p>You see this page when you can run a bulk action on PCCs, PCC templates or terminals. Ask your admin for the permission you need.</p></div></div>`; return; }
      el.innerHTML = `<div class="wrap"><header class="hdr hdr-s">${U.crumb(T)}<h1>${T}</h1><div class="tsearch" id="topSearch"></div>${U.prof()}<p class="desc">Every bulk action that was confirmed: who ran it, what changed and the result. Start a new one from the ${mods.map(m => `<a href="${{ pcc: 'merchants', tpl: 'pcc-templates', term: 'terminals' }[m]}.html">${B.MODULES[m]}</a>`).join(mods.length === 2 ? ' or ' : ', ')} page.</p></header><div data-live="body"><div class="owned"><div id="fbHost"></div><div data-live="tbl"></div></div></div></div>`;
      KFilter.search(document.getElementById('topSearch'), { placeholder: 'Find an operation, PCC, TID or MID…', value: st.q, onSearch: q => { st.q = q; if (tbl) tbl.reset(); } });
      KFilter.mount(document.getElementById('fbHost'), { fields: FIELDS(), noun: ['operation', 'operations'], today: B.day(B.now()), initial: st.f, count: v => rows(v).length, onChange: v => { st.f = v; if (tbl) tbl.reset(); } });
      if (tbl) tbl.destroy();
      tbl = KTable.mount(document.querySelector('[data-live="tbl"]'), { key: 'agent.bulk.history', type: 'T4', noun: ['operation', 'operations'], caption: 'Bulk operations history', today: new Date(), per: 10, sort: { k: 'at', dir: 'desc' },
        cols: [{ k: 'action', h: 'Action', min: 180, rowHeader: true, lock: true, sort: 'text', val: e => act(e).label, render: e => two(`<b>${act(e).label}</b>`, e.id) }, { k: 'module', h: 'Module', min: 120, sort: 'text', render: e => B.MODULES[e.module] }, { k: 'user', h: 'User', min: 130, sort: 'text', val: e => e.by.name, render: e => esc(e.by.name) }, { k: 'at', h: 'Date', min: 190, sort: 'date', val: e => new Date(e.at), render: e => two(B.fmt(e.at), e.status === 'Scheduled' ? `Runs ${B.fmt(e.runAt)}` : '') }, { k: 'n', h: 'Records', min: 150, sort: 'num', val: e => e.rows.length, render: e => two(String(e.rows.length), split(e)) }, { k: 'note', h: 'Note', min: 170, render: e => e.note ? H.ellipsis(e.note, 200) : '<span class="muted">No note</span>' }, { k: 'status', h: 'Status', min: 120, sort: 'text', render: e => U.chip(e.status) }],
        medium: ['action', 'at', 'n', 'status'], rows: () => U.st.data === 'empty' ? [] : rows(), all: data, id: e => e.id, label: e => `${act(e).label} ${e.id}`, endHost: () => document.getElementById('fbHost'), filtered: () => !!(st.q || Object.keys(st.f).length), onClear: () => { st.q = ''; st.f = {}; SA.rerender(); },
        empty: { icon: 'inbox', title: 'No bulk operations yet', desc: 'An operation appears here after someone confirms it.' }, list: { title: e => act(e).label, sub: e => `${e.id}, ${esc(e.by.name)}`, line3: e => `${B.fmt(e.at)}. ${split(e)}`, status: e => U.chip(e.status) },
        drawer: { title: e => `${act(e).label} ${e.id}`, body, param: 'op', actions: e => e.status === 'Scheduled' && B.allowed(act(e), me) ? [{ label: 'Cancel action', kind: 'd', run: cancel }, { label: 'Reschedule', kind: 'p', run: reschedule }] : [],
          wire: (dw, e) => {
            dw.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => b.dataset.f === 'mail' ? mail(e) : b.dataset.f === 'up' ? U.download(B.uploaded(e, me), e.file) : U.download(B.resultRows(e, me), `${e.id}-result.xlsx`); });
            const g = dw.querySelector('[data-go]'); if (g) g.onclick = () => { const k = dw.querySelector('#bkGo').value; e.runAt = B.now(); B.run(e, B.USERS[e.by.key], k === 'ok' ? '' : k); fresh(); };
          } } });
      if (U.st.data === 'loading' || U.st.data === 'error') tbl.setState(U.st.data);
    }
  }));
  U.start();
})();
