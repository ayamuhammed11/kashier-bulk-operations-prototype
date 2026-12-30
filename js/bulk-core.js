(function () {
  'use strict';
  const HOUR = 36e5, DAY = 24 * HOUR, KEY = 'kashierBulkOps3';
  const LIMIT = { rows: 2000, mb: 5 };
  const CUR = ['EGP', 'USD', 'EUR', 'GBP'], CUR_SETS = ['EGP', 'USD', 'EUR', 'GBP', 'EGP, USD', 'EGP, USD, EUR', 'EGP, USD, EUR, GBP'];
  const RFS = ['T+1', 'T+2', 'T+3', 'T+7', 'T+14'];
  const TYPES = ['Card', 'Wallet', 'Bank Installments'], FIS = ['Bank Misr', 'National Bank of Egypt', 'CIB'], MODELS = ['PAX 920', 'PAX 920 Pro', 'F20'];
  const MODES = ['Live', 'Test'], YN = ['Yes', 'No'], INST = 'Bank Installments';
  const CARD_RATES = [['onus', 'on-us'], ['offus', 'off-us'], ['intl', 'international'], ['monus', 'Meeza on-us'], ['moffus', 'Meeza off-us']], ONE_RATE = [['rate', 'rate']];
  const VERSION = { Card: 'mpgs_v100', Wallet: 'wallet_v1', 'Bank Installments': 'installments_v1' };
  const ratesOf = type => type === 'Card' ? CARD_RATES : ONE_RATE;
  const clone = o => JSON.parse(JSON.stringify(o)), uniq = a => [...new Set(a)];
  const num = v => String(+(+v).toFixed(4));

  let clock = null;
  const now = () => clock || Date.now();
  const TZ = 'Africa/Cairo';
  const fmt = t => new Date(t).toLocaleString('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }).replace(/\b(am|pm)\b/, m => m.toUpperCase());
  const day = t => new Date(t).toLocaleDateString('en-CA', { timeZone: TZ });
  const hhmm = t => new Date(t).toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  const wall = t => Date.parse(`${day(t)}T${hhmm(t)}:00Z`);
  const offset = t => wall(t) - Math.floor(t / 6e4) * 6e4;
  const fromCairo = (d, h) => { const w = Date.parse(`${d}T${h}:00Z`); if (isNaN(w)) return NaN; const g = w - offset(w); return w - offset(g); };

  const PERM = { view: 'List & View', vCost: 'View Cost', eCost: 'Edit Cost', vSell: 'View Selling', eSell: 'Edit Selling', vCred: 'View Credentials', eCred: 'Edit Credentials', create: 'Create PCCs/Templates', edit: 'Edit PCCs and Templates', del: 'Delete PCCs and Templates', assign: 'Assign PCC on Merchant', deact: 'Deactivate PCC on Merchant', term: 'Manage terminals' };
  const USERS = {
    ops: { name: 'Hany Fathy', init: 'HF', email: 'hany@example.com', label: 'All bulk permissions', p: Object.keys(PERM) },
    pricing: { name: 'Mariam Nabil', init: 'MN', email: 'mariam@example.com', label: 'Edit Selling, can view cost', p: ['view', 'vSell', 'eSell', 'vCost'] },
    selling: { name: 'Youssef Adel', init: 'YA', email: 'youssef@example.com', label: 'Edit Selling, cannot view cost', p: ['view', 'vSell', 'eSell'] },
    field: { name: 'Omar Hassan', init: 'OH', email: 'omar@example.com', label: 'Terminals, assigned merchants only', p: ['term'], scope: ['MID-3479-117', 'MID-5093-118', 'MID-7715-233'] },
    none: { name: 'Salma Nabil', init: 'SN', email: 'salma@example.com', label: 'No bulk permission', p: ['view'] }
  };
  Object.keys(USERS).forEach(k => { USERS[k].key = k; });
  const can = (u, k) => u.p.includes(k);

  const MERCHANTS = [
    ['MID-3479-117', 'Eureka Pharmacies', 'Heliopolis', 'Maadi'], ['MID-4821-302', 'Delta Pharma Group', 'Mansoura', 'Tanta'], ['MID-2210-845', 'Luxor Heritage Tours', 'Luxor Corniche', 'Aswan'], ['MID-5093-118', 'Cairo Coffee House', 'Zamalek', 'Downtown'],
    ['MID-1764-560', 'Nile Kids Academy', '5th Settlement', '6th October'], ['MID-6382-904', 'Zamalek Home Living', 'Zamalek', 'Sheikh Zayed'], ['MID-7715-233', 'Alexandria Auto Parts', 'Smouha', 'Sidi Gaber'], ['MID-8840-671', 'Pyramids Sports Club', 'Haram', 'Dokki']
  ].map(([mid, name, b1, b2]) => { const n = mid.split('-')[1]; return { mid, name, accs: [`${mid.replace('MID', 'ACC')}-01`, `${mid.replace('MID', 'ACC')}-02`], branches: [{ id: `BR-${n}1`, name: b1 }, { id: `BR-${n}2`, name: b2 }] }; });
  const mer = mid => MERCHANTS.find(m => m.mid === mid);
  const mName = mid => (mer(mid) || {}).name || '';
  const branchName = id => { for (const m of MERCHANTS) { const b = m.branches.find(x => x.id === id); if (b) return b.name; } return ''; };
  const CARD_SELL = { onus: ['1.6', '2.5'], offus: ['1.75', '2.5'], intl: ['2.75', '2.5'], monus: ['1.6', '2.5'], moffus: ['1.6', '2.5'] };
  const CARD_COST = { onus: ['1.05', '2'], offus: ['1.2', '2'], intl: ['2.5', '2'], monus: ['1.05', '2'], moffus: ['1.05', '2'] };
  const planRates = ps => Object.fromEntries(ps.map(p => [p, { sell: [num(4 + p * .75), '2.5'], cost: [num(3.5 + p * .7), '2'] }]));
  const freshRates = (type, plans) => type === 'Card' ? { rates: { sell: clone(CARD_SELL), cost: clone(CARD_COST) } } : type === 'Wallet' ? { rates: { sell: { rate: ['1.5', '1'] }, cost: { rate: ['1', '1'] } } } : { plans: planRates(plans) };

  let DB = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* storage unavailable */ } };
  function build() {
    const t0 = Date.now() - 60 * DAY;
    const T = (id, name, fi, type, plans, apple) => Object.assign({ id, name, fi, type, mode: 'Live', apple: apple || (type === 'Card' ? 'Yes' : 'No'), cur: 'EGP', ver: 1, upd: t0, ev: [{ at: t0, who: 'Tarek Mansour', kind: 'create' }] }, freshRates(type, plans));
    DB = { pcc: [], tpl: [
      T('TPL-1001', 'BM Card Retail', 'Bank Misr', 'Card'), T('TPL-1002', 'BM Card Pharmacies', 'Bank Misr', 'Card'), T('TPL-1003', 'NBE Card Tourism', 'National Bank of Egypt', 'Card'), T('TPL-1004', 'CIB Card Education', 'CIB', 'Card'), T('TPL-1010', 'BM Wallet Standard', 'Bank Misr', 'Wallet'),
      T('TPL-1020', 'NBE Installments General', 'National Bank of Egypt', INST, [6, 12]), T('TPL-1021', 'NBE Installments Education', 'National Bank of Egypt', INST, [6, 12, 18]), T('TPL-1022', 'NBE Installments Merchant finance', 'National Bank of Egypt', INST, [6, 12]), T('TPL-1023', 'BM Installments Retail', 'Bank Misr', INST, [6, 12, 24])
    ], term: [], hist: [], seq: { pcc: 59400, tpl: 1030, op: 1001 } };
    let n = 59301;
    const P = (m, a, tpl, status, x) => { const t = DB.tpl.find(y => y.id === tpl), at = t0 + (n - 59301) * 5 * HOUR; DB.pcc.push(Object.assign({ id: 'PCC-' + n, version: VERSION[t.type], ch: 'Online', mid: m.mid, acc: m.accs[a], type: t.type, fi: t.fi, tpl, mode: 'Live', status, apple: t.apple, cur: 'EGP', scur: 'EGP', rfs: 'T+2', recur: 'No', auth: 'No', ver: 1, upd: at, ev: [{ at, who: 'Tarek Mansour', kind: 'create' }] }, clone(t.rates ? { rates: t.rates } : { plans: t.plans }), x)); n += 7; };
    const card = ['TPL-1002', 'TPL-1002', 'TPL-1003', 'TPL-1001', 'TPL-1004', 'TPL-1001', 'TPL-1001', 'TPL-1001'];
    MERCHANTS.forEach((m, i) => {
      P(m, 0, card[i], 'Active', i === 2 ? { cur: 'EGP, USD, EUR' } : {});
      P(m, 0, 'TPL-1010', 'Active');
      if (i !== 6) P(m, 0, i === 5 ? 'TPL-1023' : 'TPL-1020', 'Active');
      if (i % 2 === 0) P(m, 1, 'TPL-1001', 'Disabled', { mode: i === 4 ? 'Test' : 'Live' });
      else P(m, 1, card[i] === 'TPL-1001' ? 'TPL-1002' : 'TPL-1001', 'Active', { rfs: 'T+3' });
    });
    let s = 0;
    const X = (m, b, model, status, labels, serial) => { const k = s++; DB.term.push({ id: 'KTID-' + (100241 + k), serial: serial || '01234567890' + (1234 + k), model, mid: m.mid, acc: m.accs[b], branch: m.branches[b].id, mode: 'Live', labels, status, ver: 1, upd: t0, ev: [{ at: t0, who: 'Tarek Mansour', kind: 'create' }] }); };
    MERCHANTS.forEach((m, i) => { X(m, 0, MODELS[i % 3], 'Active', 'Front desk'); X(m, 1, MODELS[(i + 1) % 3], i % 2 ? 'Inactive' : 'Active', 'Counter 2'); if (i % 3 === 0) X(m, 0, 'F20', 'Inactive', 'Kiosk', i === 0 ? '012345678901234' : ''); });
    seedHistory();
    save();
  }
  const get = (kind, id) => DB[kind].find(r => r.id === id);

  const SIDE = { sell: 'Selling', cost: 'Cost' };
  const rateCols = (side, list, x) => list.flatMap(([k, l]) => [0, 1].map(i => Object.assign({ key: `${side}.${k}.${i}`, h: `${SIDE[side]} ${l} ${i ? 'fee (EGP)' : '%'}`, sens: side, num: true, rk: k, i }, x)));
  const curCol = (key, h, x) => Object.assign({ key, h, cur: true, list: CUR_SETS }, x);
  const slot = (rec, side, k, plan) => rec.plans ? (k === 'rate' ? (rec.plans[plan] || {})[side] : null) : (rec.rates[side] || {})[k];
  const getRate = (rec, c, plan) => { const s = slot(rec, c.sens, c.rk, plan); return s ? s[c.i] : ''; };
  const ID = (h, d, ex) => ({ key: 'id', h, req: true, d, ex }), PCC_ID = ID('PCC ID', 'The ID of the PCC. The rest of its data is read from the portal.', 'PCC-59301'), TID = ID('Kashier TID', 'The Kashier ID of the terminal.', 'KTID-100241');
  const NOTE = { key: 'note', h: 'Note', max: 250, d: 'Up to 250 characters. Leave it empty to use the note you write in the portal.', ex: 'Sector Disablement' };
  const PLAN = d => ({ key: 'plan', h: 'Plan (months)', num: true, whole: true, d, ex: '6' });
  const rateHelp = (c, extra) => Object.assign({}, c, { d: `${c.rk === 'rate' ? 'For wallet and installment PCCs.' : 'For card PCCs.'} ${extra}`, ex: c.i ? '2.5' : '1.6' });
  const ALL_RATES = CARD_RATES.concat(ONE_RATE);
  const FIELDS = [
    { key: 'rfs', h: 'RFS', list: RFS }, curCol('cur', 'Accepted currencies', { d: 'One or more, separated by commas. Wallet and installment PCCs accept EGP only.' }), { key: 'scur', h: 'Settlement currency', list: CUR },
    { key: 'apple', h: 'Apple Pay', list: YN, only: 'Card' }, { key: 'recur', h: 'Recurring', list: YN, only: 'Card' }, { key: 'auth', h: 'Auth & Capture', list: YN, only: 'Card' }
  ];

  const change = (f, from, to, x) => Object.assign({ f, from, to }, x);
  const lists = v => String(v).split(',').map(s => s.trim()).filter(Boolean).join(', ');
  function touch(rec, op, ch, x) {
    rec.ver++; rec.upd = now();
    rec.ev.unshift(Object.assign({ at: now(), who: op.by.name, kind: 'edit', ch, note: op.rowNote || op.note || '', op: op.id }, x));
  }
  const item = (rec, row, x) => Object.assign({ id: rec.id, mid: rec.mid, merchant: mName(rec.mid), row: row.n, res: 'change', ch: [] }, x);

  const rateSample = type => Object.fromEntries(['cost', 'sell'].flatMap(s => rateCols(s, ratesOf(type)).map(c => [c.key, s === 'sell' ? (c.i ? '2.5' : '1.6') : (c.i ? '2' : '1.05')])));

  const ACTIONS = {
    disable: {
      module: 'pcc', label: 'Disable PCCs', desc: 'Set active PCCs to Disabled, with a note', icon: 'xcircle', perm: ['deact'], noun: ['PCC', 'PCCs'], verb: 'disable', past: 'disabled', note: 'required',
      hint: 'Add one row for each PCC ID. Write a note on each row, or one note for all PCCs in the next step.',
      cols: () => [PCC_ID, NOTE],
      check(rows, cx) {
        rows.forEach(w => {
          const r = cx.rec('pcc', w); if (!r) return;
          if (r.status === 'Disabled') { cx.add(item(r, w, { res: 'same', why: 'Already disabled' })); return; }
          cx.add(item(r, w, { note: w.c.note, ch: [change('Status', 'Active', 'Disabled')], run: op => { r.status = 'Disabled'; touch(r, op, [change('Status', 'Active', 'Disabled')]); } }));
        });
      }
    },
    rates: {
      module: 'pcc', label: 'Update PCC rates', desc: 'Change cost and selling percentages and flat fees', icon: 'percent', any: ['eCost', 'eSell'], noun: ['PCC', 'PCCs'], verb: 'update', past: 'updated',
      hint: 'Add one row for each PCC ID, or one row for each plan of an installment PCC. Fill in only the rates that change. Type 0 only if the rate is really 0.',
      warn: 'The new rates apply to new transactions only. Past transactions keep their rates.',
      cols: u => [PCC_ID, PLAN('Only for installment PCCs. One row for each plan.')].concat(...['sell', 'cost'].filter(s => can(u, s === 'sell' ? 'vSell' : 'vCost')).map(s => rateCols(s, ALL_RATES).map(c => rateHelp(c, 'Leave it empty to keep the current rate.')))),
      check(rows, cx) {
        const by = new Map();
        rows.forEach(w => {
          const r = cx.rec('pcc', w, w.c.plan); if (!r) return;
          if (!r.plans && w.c.plan) { cx.err(w, 'plan', `Leave this empty. ${r.id} is a ${r.type} PCC and has no plans.`); return; }
          if (r.plans && !r.plans[w.c.plan]) { cx.err(w, 'plan', w.c.plan ? `${r.id} has no ${w.c.plan}-month plan. Its plans are ${Object.keys(r.plans).join(', ')}.` : 'Enter the plan. This is an installment PCC.'); return; }
          const it = by.get(r.id) || item(r, w, { set: [] }); by.set(r.id, it);
          cx.cols.filter(c => c.rk).forEach(c => {
            const v = w.c[c.key]; if (v === '' || v == null || w.bad[c.key]) return;
            const cur = getRate(r, c, w.c.plan);
            if (cur === '') { cx.err(w, c.key, `This rate does not apply to a ${r.type} PCC. Leave the cell empty.`); return; }
            if (num(v) === num(cur)) return;
            const p = c.sens === 'sell' ? 'eSell' : 'eCost';
            if (!can(cx.u, p)) { cx.err(w, c.key, `You need the ${PERM[p]} permission to change this rate.`); return; }
            it.ch.push(change((r.plans ? `${w.c.plan} months: ` : '') + c.h, num(cur), num(v), { s: c.sens, zero: +v === 0 }));
            it.set.push(() => { slot(r, c.sens, c.rk, w.c.plan)[c.i] = num(v); });
          });
        });
        by.forEach(it => { const r = get('pcc', it.id); if (!it.ch.length) Object.assign(it, { res: 'same', why: 'No rate changed in the sheet' }); else it.run = op => { it.set.forEach(f => f()); touch(r, op, it.ch); }; cx.add(it); });
      }
    },
    fields: {
      module: 'pcc', label: 'Update PCC fields', desc: 'Change settings such as RFS or accepted currencies', icon: 'pencil', perm: ['edit'], noun: ['PCC', 'PCCs'], verb: 'update', past: 'updated',
      hint: 'Add one row for each PCC ID. Fill in only the values that change. An empty cell keeps the current value.',
      cols: () => [PCC_ID].concat(FIELDS.map(f => Object.assign({}, f, { d: `${f.only ? `For ${f.only.toLowerCase()} PCCs only. ` : ''}${f.d ? f.d + ' ' : ''}Leave it empty to keep the current value.` }))),
      check(rows, cx) {
        rows.forEach(w => {
          const r = cx.rec('pcc', w); if (!r) return;
          const ch = [], set = {};
          cx.cols.filter(c => FIELDS.some(f => f.key === c.key)).forEach(c => {
            const v = w.c[c.key]; if (!v || w.bad[c.key]) return;
            if (c.only && c.only !== r.type) { cx.err(w, c.key, `${c.h} does not apply to a ${r.type} PCC. Leave the cell empty.`); return; }
            const val = c.cur ? lists(v) : v;
            if (c.key === 'cur' && r.type !== 'Card' && val !== 'EGP') { cx.err(w, c.key, `A ${r.type} PCC accepts EGP only.`); return; }
            if (val !== r[c.key]) { ch.push(change(c.h, r[c.key], val)); set[c.key] = val; }
          });
          cx.add(item(r, w, ch.length ? { ch, run: op => { Object.assign(r, set); touch(r, op, ch); } } : { res: 'same', why: 'No value changed in the sheet' }));
        });
      }
    },
    replace: {
      module: 'pcc', label: 'Replace PCC template', desc: 'Move PCCs from their current template to a new one', icon: 'arrows', perm: ['assign', 'vSell', 'eSell', 'vCred', 'eCred'], noun: ['PCC', 'PCCs'], verb: 'move', past: 'moved',
      hint: 'Add one row for each PCC ID, with its new template ID, RFS and selling rates. If the new template is for installments, add one row for each of its plans.',
      cols: () => [PCC_ID, { key: 'to', h: 'New template ID', req: true, d: 'The ID of the template the PCC moves to.', ex: 'TPL-1002' }, PLAN('Only if the new template is for installments. One row for each of its plans.'), { key: 'rfs', h: 'RFS', req: true, list: RFS }].concat(rateCols('sell', ALL_RATES).map(c => rateHelp(c, 'Required if it applies to the new template.'))),
      check(rows, cx) {
        const by = new Map();
        rows.forEach(w => {
          const c = w.c, r = cx.rec('pcc', w, c.plan); if (!r) return;
          if (r.status !== 'Active') { cx.err(w, 'id', `${r.id} is disabled. Only active PCCs can be moved.`); return; }
          if (!r.tpl) { cx.err(w, 'id', `${r.id} does not use a template.`); return; }
          if (!c.to) return;
          const t = get('tpl', c.to);
          if (!t) { cx.err(w, 'to', `Template ${c.to} does not exist.`); return; }
          if (t.id === r.tpl) { cx.err(w, 'to', 'The new template is the same as the current one.'); return; }
          const g = by.get(r.id) || { r, t, w, list: [] }; by.set(r.id, g);
          if (g.t !== t) { cx.err(w, 'to', `Row ${g.w.n} moves this PCC to ${g.t.id}. Use one new template for the PCC.`); return; }
          if (g.w.c.rfs !== c.rfs) { cx.err(w, 'rfs', `Row ${g.w.n} has a different RFS for this PCC.`); return; }
          g.list.push(w);
        });
        by.forEach(({ r, t, w, list }) => {
          const rates = cx.collect(list, t, ['sell'], `template ${t.id}`);
          const ch = [change('Template', `${r.tpl} ${(get('tpl', r.tpl) || {}).name || ''}`, `${t.id} ${t.name}`)];
          ch.push(change('RFS', r.rfs, w.c.rfs));
          rates.lines.forEach(l => ch.push(change(l.f, getRate(r, l.c, l.plan) || 'None', l.v, { s: 'sell', zero: +l.v === 0 })));
          cx.add(item(r, w, { ch, run: op => { const old = { t: r.tpl }; Object.assign(r, { tpl: t.id, type: t.type, fi: t.fi, apple: t.apple, rfs: w.c.rfs }); delete r.rates; delete r.plans; Object.assign(r, clone(t.rates ? { rates: t.rates } : { plans: t.plans })); rates.apply(r); touch(r, op, ch, old); } }));
        });
      }
    },
    remove: {
      module: 'pcc', label: 'Delete PCCs', desc: 'Permanently delete disabled PCCs', icon: 'trash', perm: ['del'], noun: ['PCC', 'PCCs'], verb: 'delete', past: 'deleted', danger: true,
      hint: 'Add one row for each PCC ID. Only disabled PCCs can be deleted, so disable active PCCs first.',
      cols: () => [PCC_ID, NOTE],
      check(rows, cx) {
        rows.forEach(w => {
          const r = cx.rec('pcc', w); if (!r) return;
          if (r.status !== 'Disabled') { cx.err(w, 'id', `${r.id} is active. Disable it before you delete it.`); return; }
          cx.add(item(r, w, { note: w.c.note, ch: [change('PCC', `${r.type}, ${r.fi}, ${r.acc}`, 'Deleted')], run: () => { DB.pcc.splice(DB.pcc.indexOf(r), 1); } }));
        });
      }
    },
    createPcc: {
      module: 'pcc', label: 'Create PCCs', desc: 'Add PCCs to many merchant accounts', icon: 'plus', create: true, perm: ['create'], noun: ['PCC', 'PCCs'], verb: 'create', past: 'created',
      hint: 'Add one row for each new PCC, or one row for each plan of an installment PCC. One sheet can have card, wallet and installment PCCs. With a template ID, leave the columns marked ** empty: they come from the template.',
      warn: 'Creating these PCCs does not change the accepted currencies of the merchants.',
      cols: () => [{ key: 'mid', h: 'MID', req: true, d: 'The merchant that gets the PCC.', ex: 'MID-3479-117' }, { key: 'acc', h: 'Account ID', req: true, d: 'The account of this merchant that gets the PCC.', ex: 'ACC-3479-117-01' }, { key: 'tpl', h: 'Template ID', d: 'Optional. With a template ID, leave the columns marked ** empty.', ex: 'TPL-1001' }, { key: 'type', h: 'PCC type', list: TYPES, cond: true }, PLAN('Only for installments. One row for each plan.'), { key: 'fi', h: 'Financial institution', list: FIS, cond: true }, { key: 'mode', h: 'Mode', list: MODES, cond: true }, { key: 'apple', h: 'Apple Pay', list: YN, cond: true, d: 'For card PCCs only.' }, curCol('cur', 'Accepted currencies', { cond: true, d: 'One or more, separated by commas. Wallet and installment PCCs accept EGP only.' }), { key: 'rfs', h: 'RFS', req: true, list: RFS }].concat(rateCols('cost', ALL_RATES, { cond: true }).map(c => rateHelp(c, '')), rateCols('sell', ALL_RATES).map(c => rateHelp(c, 'Required for this type, also with a template ID.'))),
      sample(o = {}) { const type = o.type || 'Card', s = { mid: 'Example', acc: 'ACC-3479-117-01', tpl: '', type, plan: type === INST ? '6' : '', fi: 'Bank Misr', mode: 'Live', apple: type === 'Card' ? 'Yes' : '', cur: 'EGP', rfs: 'T+2' }; return Object.assign(s, rateSample(type)); },
      check(rows, cx) {
        const by = new Map();
        rows.forEach(w => {
          const c = w.c; if (!c.mid) return;
          const m = mer(c.mid); if (!m) { cx.err(w, 'mid', `${c.mid} does not exist.`); return; }
          if (!c.acc) return;
          if (!m.accs.includes(c.acc)) { cx.err(w, 'acc', `${c.acc} does not belong to ${c.mid}.`); return; }
          let t = null;
          if (c.tpl) {
            t = get('tpl', c.tpl);
            if (!t) { cx.err(w, 'tpl', `Template ${c.tpl} does not exist.`); return; }
          }
          const type = t ? t.type : c.type;
          if (!t && !TYPES.includes(type)) { cx.err(w, 'type', 'Enter a value, or enter a template ID.'); return; }
          cx.cols.filter(x => x.cond).forEach(x => {
            const v = c[x.key], fits = x.rk ? ratesOf(type).some(y => y[0] === x.rk) : x.key !== 'apple' || type === 'Card';
            if (t && v) cx.err(w, x.key, `Leave this empty. It comes from template ${t.id}.`);
            if (!t && fits && !v && !w.bad[x.key]) cx.err(w, x.key, 'Enter a value, or enter a template ID.');
            if (!t && x.key === 'apple' && !fits && v === 'Yes') cx.err(w, 'apple', `Apple Pay does not apply to a ${type} PCC.`);
          });
          if (type !== 'Card' && c.cur && !w.bad.cur && lists(c.cur) !== 'EGP') cx.err(w, 'cur', `A ${type} PCC accepts EGP only.`);
          const mode = t ? t.mode : c.mode, k = [c.mid, c.acc, type, mode].join('|'), g = by.get(k);
          if (type !== INST) cx.once(w, 'acc', k, `A ${type} PCC for ${c.acc}`); else cx.once(w, 'plan', k + '|' + c.plan, `The ${c.plan}-month plan for ${c.acc}`);
          const dup = DB.pcc.find(p => p.acc === c.acc && p.type === type && p.mode === mode && p.status === 'Active');
          if (dup) { cx.err(w, 'acc', `${c.acc} already has an active ${type} PCC (${dup.id}).`); return; }
          if (g) { g.list.push(w); ['tpl', 'rfs', 'fi', 'cur'].forEach(x => { if (g.w.c[x] !== c[x]) cx.err(w, x, `Row ${g.w.n} has a different value for the same PCC.`); }); } else by.set(k, { w, t, type, mode, list: [w] });
        });
        by.forEach(({ w, t, type, mode, list }) => {
          const c = w.c, base = t || { type, fi: c.fi, apple: c.apple || 'No', cur: lists(c.cur), mode, rates: type === INST ? null : { sell: {}, cost: {} }, plans: type === INST ? Object.fromEntries(list.map(x => [x.c.plan, {}])) : null };
          const rates = cx.collect(list, base, t ? ['sell'] : ['cost', 'sell'], t ? `template ${t.id}` : 'this PCC');
          const ch = [change('Account', '', c.acc), change('Type', '', type), change('Settings', '', t ? `From template ${t.id} ${t.name}` : 'From the sheet'), change('Institution', '', base.fi), change('Mode', '', mode)].concat(type === 'Card' ? [change('Apple Pay', '', base.apple)] : [], [change('Accepted currencies', '', base.cur), change('RFS', '', c.rfs)], rates.lines.map(l => change(l.f, '', l.v, { s: l.c.sens, zero: +l.v === 0 })));
          cx.add({ id: 'New PCC', mid: c.mid, merchant: mName(c.mid), row: w.n, res: 'change', ch, run: op => {
            const r = Object.assign({ id: 'PCC-' + DB.seq.pcc++, version: VERSION[type], ch: 'Online', mid: c.mid, acc: c.acc, type, fi: base.fi, tpl: t ? t.id : '', mode, status: 'Active', apple: base.apple, cur: base.cur, scur: 'EGP', rfs: c.rfs, recur: 'No', auth: 'No', ver: 1, upd: now(), ev: [{ at: now(), who: op.by.name, kind: 'create', note: op.note, op: op.id }] }, clone(base.plans ? { plans: base.plans } : { rates: base.rates }));
            rates.apply(r); DB.pcc.unshift(r); return r.id;
          } });
        });
      }
    },
    createTpl: {
      module: 'tpl', label: 'Create templates', desc: 'Add many PCC templates under one financial institution', icon: 'plus', create: true, perm: ['create'], noun: ['template', 'templates'], verb: 'create', past: 'created',
      hint: 'Add one row for each new template, or one row for each plan of an installment template. One sheet can have different institutions and types.',
      cols: () => [{ key: 'name', h: 'Template name', req: true, d: 'Must be unique under the financial institution.', ex: 'BM Card Retail' }, { key: 'fi', h: 'Financial institution', req: true, list: FIS }, { key: 'type', h: 'Template type', req: true, list: TYPES }, PLAN('Only for installments. One row for each plan.'), { key: 'mode', h: 'Mode', req: true, list: MODES }, { key: 'apple', h: 'Apple Pay', req: true, list: YN, d: 'Choose No for wallet and installments.' }, curCol('cur', 'Accepted currencies', { req: true, d: 'One or more, separated by commas. Wallet and installments accept EGP only.' })].concat(rateCols('cost', ALL_RATES).map(c => rateHelp(c, 'Required for this type.')), rateCols('sell', ALL_RATES).map(c => rateHelp(c, 'Required for this type.'))),
      sample(o = {}) { const type = o.type || 'Card'; return Object.assign({ name: 'Example: BM Card Retail', fi: o.fi || 'Bank Misr', type, plan: type === INST ? '6' : '', mode: 'Live', apple: type === 'Card' ? 'Yes' : 'No', cur: 'EGP' }, rateSample(type)); },
      check(rows, cx) {
        const by = new Map();
        rows.forEach(w => {
          const c = w.c, { fi, type } = c; if (!c.name || !FIS.includes(fi) || !TYPES.includes(type)) return;
          const k = c.name.toLowerCase() + '|' + fi;
          cx.once(w, 'name', k + '|' + (c.plan || ''), `"${c.name}"${c.plan ? ` with the ${c.plan}-month plan` : ''}`);
          if (DB.tpl.some(t => t.fi === fi && t.name.toLowerCase() === c.name.toLowerCase())) cx.err(w, 'name', `A template with this name already exists under ${fi}.`);
          if (type !== 'Card' && c.apple === 'Yes') cx.err(w, 'apple', `Apple Pay does not apply to a ${type} template. Choose No.`);
          if (type !== 'Card' && c.cur && !w.bad.cur && lists(c.cur) !== 'EGP') cx.err(w, 'cur', `A ${type} template accepts EGP only.`);
          const g = by.get(k); if (g) g.list.push(w); else by.set(k, { w, list: [w] });
          if (g) ['type', 'mode', 'apple', 'cur'].forEach(x => { if (g.w.c[x] !== c[x]) cx.err(w, x, `Row ${g.w.n} has a different value for the same template.`); });
        });
        by.forEach(({ w, list }) => {
          const c = w.c, { fi, type } = c, base = { type, rates: type === INST ? null : { sell: {}, cost: {} }, plans: type === INST ? Object.fromEntries(list.map(x => [x.c.plan, {}])) : null };
          const rates = cx.collect(list, base, ['cost', 'sell'], 'this template');
          const ch = [change('Institution', '', fi), change('Type', '', type), change('Mode', '', c.mode), change('Apple Pay', '', c.apple), change('Accepted currencies', '', lists(c.cur))].concat(rates.lines.map(l => change(l.f, '', l.v, { s: l.c.sens, zero: +l.v === 0 })));
          cx.add({ id: c.name, mid: '', merchant: fi, row: w.n, res: 'change', ch, run: op => {
            const t = Object.assign({ id: 'TPL-' + DB.seq.tpl++, name: c.name, fi, type, mode: c.mode, apple: c.apple, cur: lists(c.cur), ver: 1, upd: now(), ev: [{ at: now(), who: op.by.name, kind: 'create', note: op.note, op: op.id }] }, clone(base.plans ? { plans: base.plans } : { rates: base.rates }));
            rates.apply(t); DB.tpl.unshift(t); return t.id;
          } });
        });
      }
    },
    termStatus: {
      module: 'term', label: 'Change status', desc: 'Activate or deactivate terminals', icon: 'bolt', perm: ['term'], noun: ['terminal', 'terminals'], verb: 'update', past: 'updated',
      hint: 'Add one row for each Kashier TID, and choose Active or Inactive.',
      cols: () => [TID, { key: 'to', h: 'New status', list: ['Active', 'Inactive'], d: 'Leave it empty to keep the current status.' }],
      check(rows, cx) {
        const on = new Map(), off = new Set(rows.filter(w => w.c.to === 'Inactive').map(w => w.c.id));
        rows.forEach(w => {
          const r = cx.rec('term', w); if (!r) return;
          const to = w.c.to; if (w.bad.to) return;
          if (!to || to === r.status) { cx.add(item(r, w, { res: 'same', why: to ? `Already ${to.toLowerCase()}` : 'No new status in the sheet' })); return; }
          if (to === 'Active') {
            const o = DB.term.find(x => x !== r && x.serial === r.serial && x.status === 'Active' && !off.has(x.id));
            if (o) { cx.err(w, 'to', `Serial number ${r.serial} is active on ${o.id}. Deactivate that terminal first.`); return; }
            if (on.has(r.serial)) { cx.err(w, 'to', `Row ${on.get(r.serial)} also activates serial number ${r.serial}. Only one can be active.`); return; }
            on.set(r.serial, w.n);
          }
          const ch = [change('Status', r.status, to)];
          cx.add(item(r, w, { ch, to, run: op => { r.status = to; touch(r, op, ch); } }));
        });
      },
      stats: l => [['To activate', l.filter(x => x.to === 'Active').length], ['To deactivate', l.filter(x => x.to === 'Inactive').length]]
    },
    termData: {
      module: 'term', label: 'Update terminal data', desc: 'Change serial number, model, branch, mode, account or labels', icon: 'pencil', perm: ['term'], noun: ['terminal', 'terminals'], verb: 'update', past: 'updated',
      hint: 'Add one row for each Kashier TID. Fill in only the values that change. An empty cell keeps the current value.',
      warn: 'Old serial numbers stay in the audit log, and past transactions stay linked to their terminal.',
      cols: () => [TID].concat([{ key: 'serial', h: 'Serial number', ex: '012345678901234' }, { key: 'model', h: 'Model', list: MODELS }, { key: 'branch', h: 'Branch ID', d: 'A branch of the same merchant.', ex: 'BR-34791' }, { key: 'mode', h: 'Mode', list: MODES }, { key: 'acc', h: 'Account ID', d: 'An account of the same merchant. The terminal must be inactive.', ex: 'ACC-3479-117-02' }, { key: 'labels', h: 'Labels', d: 'One or more, separated by commas.', ex: 'Front desk, VIP' }].map(c => Object.assign(c, { d: `${c.d ? c.d + ' ' : ''}Leave it empty to keep the current value.` }))),
      check(rows, cx) {
        const given = new Map();
        rows.forEach(w => {
          const r = cx.rec('term', w); if (!r) return;
          const m = mer(r.mid), c = w.c, ch = [], set = {};
          cx.cols.filter(x => x.key !== 'id').forEach(x => { const v = x.key === 'labels' ? lists(c.labels) : c[x.key]; if (!v || w.bad[x.key] || v === r[x.key]) return; set[x.key] = v; });
          if (set.serial) {
            const o = DB.term.find(x => x !== r && x.serial === set.serial && x.status === 'Active');
            if (o) cx.err(w, 'serial', `Serial number ${set.serial} is active on ${o.id}.`);
            else if (r.status === 'Active' && given.has(set.serial)) cx.err(w, 'serial', `Row ${given.get(set.serial)} gives the same serial number to another active terminal.`);
            if (r.status === 'Active' && !given.has(set.serial)) given.set(set.serial, w.n);
          }
          if (set.branch && !m.branches.some(b => b.id === set.branch)) cx.err(w, 'branch', branchName(set.branch) ? `${set.branch} belongs to another merchant.` : `Branch ${set.branch} does not exist.`);
          if (set.acc) { if (!m.accs.includes(set.acc)) cx.err(w, 'acc', `${set.acc} does not belong to ${r.mid}.`); else if (r.status === 'Active') cx.err(w, 'acc', 'This terminal is active. Deactivate it before you move it to another account.'); }
          const L = { serial: 'Serial number', model: 'Model', branch: 'Branch', mode: 'Mode', acc: 'Account', labels: 'Labels' }, show = (k, v) => k === 'branch' ? `${v} ${branchName(v)}` : v;
          Object.keys(set).forEach(k => ch.push(change(L[k], show(k, r[k]), show(k, set[k]), { hot: k === 'serial' || k === 'mode' })));
          cx.add(item(r, w, ch.length ? { ch, run: op => { Object.assign(r, set); touch(r, op, ch); } } : { res: 'same', why: 'No value changed in the sheet' }));
        });
      }
    }
  };
  const EXISTING = {
    importTerm: { module: 'term', label: 'Import terminals', desc: 'Add many terminals from a sheet', icon: 'upload', perm: ['term'], noun: ['terminal', 'terminals'], past: 'created', existing: true },
    assignAcc: { module: 'term', label: 'Assign account', desc: 'Assign an account to many terminals', icon: 'link', perm: ['term'], noun: ['terminal', 'terminals'], past: 'updated', existing: true }
  };
  Object.entries(ACTIONS).concat(Object.entries(EXISTING)).forEach(([k, a]) => { a.id = k; });
  const action = id => ACTIONS[id] || EXISTING[id];
  const allowed = (a, u) => a.any ? a.any.some(p => can(u, p)) : a.perm.every(p => can(u, p));
  const permText = a => a.any ? a.any.map(p => PERM[p]).join(' or ') : PERM[a.perm[0]];
  const MODULES = { pcc: 'Merchants', tpl: 'PCC Templates', term: 'Terminals' };
  const forModule = (m, u) => Object.values(ACTIONS).filter(a => a.module === m && allowed(a, u));
  const modulesOf = u => Object.keys(MODULES).filter(m => forModule(m, u).length);
  const inScope = (u, rows) => u.scope ? rows.filter(r => u.scope.includes(r.mid)) : rows;

  const head = c => c.h + (c.req ? ' *' : c.cond ? ' **' : '');
  const bare = h => String(h == null ? '' : h).replace(/\s*\*+\s*$/, '').trim();
  function makeSheet(a, u) {
    const cols = a.cols(u), objs = a.create ? [a.sample()] : [];
    return { name: `${a.label.toLowerCase().replace(/ /g, '-')}-template.xlsx`, meta: { a: a.id, k: Math.random().toString(36).slice(2, 9) }, headers: cols.map(head), rows: objs.map(o => cols.map(c => o[c.key] == null ? '' : String(o[c.key]))) };
  }
  const guide = cols => ({ headers: ['Column', 'Required', 'What to enter', 'Options', 'Example'], rows: cols.map(c => [c.h, c.req ? 'Yes' : c.cond ? 'Yes, unless you enter a template ID' : 'No', c.d || (c.list ? 'Choose one of the options.' : ''), c.cur ? CUR.join(', ') : (c.list || []).join(', '), c.ex || (c.list || [''])[0]]) });
  const print = s => s.meta.a + ':' + s.meta.k + ':' + s.rows.filter(r => r.some(Boolean)).map(r => r.join('\u0001')).join('\u0002');
  const fatal = (title, text, x) => ({ fatal: Object.assign({ title, text }, x), errors: [], items: [] });

  function check(a, sheet, u, again, mid) {
    if (!allowed(a, u)) return fatal(`You no longer have permission for ${a.label}`, `This action needs the ${permText(a)} permission. Nothing was changed.`, { perm: true });
    if (!sheet.meta || sheet.meta.a !== a.id) return fatal('This is not the template for this action', `Each action has its own template. Download the ${a.label} template, fill it in and import it here.`, { redo: true });
    const cols = a.cols(u), want = cols.map(c => c.h), got = sheet.headers.map(bare);
    const miss = want.filter(h => !got.includes(h)), extra = got.filter(h => !want.includes(h)), twice = got.some((h, i) => got.indexOf(h) !== i);
    if (miss.length || extra.length || twice) return fatal('The columns do not match the template', 'Download the template again and copy your values into it. Do not add, rename or remove columns.', { redo: true, miss, extra: extra.map(h => h || '(empty header)') });
    const rows = sheet.rows.map((r, i) => ({ n: i + 2, c: Object.fromEntries(cols.map(c => [c.key, String(r[got.indexOf(c.h)] == null ? '' : r[got.indexOf(c.h)]).trim()])), bad: {} }))
      .filter(w => Object.values(w.c).some(Boolean) && !(a.create && /^example/i.test(w.c[cols[0].key])));
    if (!rows.length) return fatal('The sheet is empty', a.create ? 'Add at least one row under the example row, then import the sheet again.' : 'Add at least one row, then import the sheet again.');
    if (rows.length > LIMIT.rows) return fatal('The sheet has too many rows', `It has ${rows.length.toLocaleString('en')} rows. The limit is ${LIMIT.rows.toLocaleString('en')}. Split it into smaller sheets.`);
    const fp = print(sheet);
    if (!again) { const e = DB.hist.find(h => h.fp === fp && h.action === a.id && ['Completed', 'Scheduled', 'Running'].includes(h.status)); if (e) return fatal(e.status === 'Scheduled' ? 'This sheet is already scheduled' : 'This sheet was already imported', `${e.by.name} imported it on ${fmt(e.at)} (${e.id}). Nothing was changed again. For new changes, download the template again.`, { op: e.id }); }

    const errors = [], items = [], seen = new Map(), colH = k => (cols.find(c => c.key === k) || { h: '' }).h;
    const err = (w, k, reason) => { w.bad[k] = true; if (!errors.some(e => e.row === w.n && e.col === colH(k))) errors.push({ row: w.n, col: colH(k), reason, val: w.c[k] || '' }); };
    rows.forEach(w => cols.forEach(c => {
      const v = w.c[c.key];
      if (!v) { if (c.req) err(w, c.key, 'This value is required.'); return; }
      if (c.whole) { if (!/^\d+$/.test(v) || !+v) err(w, c.key, 'Enter the number of months, for example 6.'); }
      else if (c.num) { if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(v)) err(w, c.key, 'Enter a number.'); else if (+v < 0) err(w, c.key, 'A rate cannot be negative.'); }
      else if (c.cur) { const x = v.split(',').map(s => s.trim()).find(s => !CUR.includes(s)); if (x != null) err(w, c.key, `"${x}" is not an accepted currency. Use ${CUR.join(', ')}.`); }
      else if (c.list && !c.list.includes(v)) err(w, c.key, `"${v}" is not an option. Use ${c.list.join(', ')}.`);
      if (c.max && v.length > c.max) err(w, c.key, `The note has ${v.length} characters. The maximum is ${c.max}.`);
    }));
    const cx = { u, cols, err, add: it => items.push(it),
      once(w, k, key, what) { if (seen.has(key)) { err(w, k, `${what} is already on row ${seen.get(key)}.`); return false; } seen.set(key, w.n); return true; },
      stale(w, k, r) { const v = (sheet.meta.v || {})[r.id]; if (v != null && v !== r.ver) { err(w, k, `${r.id} changed on ${fmt(r.upd)}, after this sheet was imported. Import it again to review the change against the current values.`); return true; } return false; },
      rec(kind, w, plan) {
        const id = w.c.id; if (!id) return null;
        const r = get(kind, id);
        if (!r) { err(w, 'id', `${id} does not exist.`); return null; }
        if (!cx.once(w, 'id', id + '|' + (plan || ''), plan ? `${id} with the ${plan}-month plan` : id)) return null;
        if (u.scope && !u.scope.includes(r.mid)) { err(w, 'id', 'You can change only the terminals of merchants assigned to you.'); return null; }
        if (mid && r.mid !== mid) { err(w, 'id', `${id} belongs to ${mName(r.mid)}. This page changes ${mName(mid)} only. For other merchants, start from the Merchants page.`); return null; }
        return cx.stale(w, 'id', r) ? null : r;
      },
      collect(list, base, sides, what) {
        const lines = [], per = base.plans ? Object.keys(base.plans) : [''];
        if (base.plans) per.filter(p => !list.some(w => w.c.plan === p)).forEach(p => err(list[0], 'plan', `Add a row for the ${p}-month plan. ${what[0].toUpperCase() + what.slice(1)} has plans ${per.join(', ')}.`));
        list.forEach(w => {
          if (base.plans && !per.includes(w.c.plan)) { err(w, 'plan', w.c.plan ? `${what[0].toUpperCase() + what.slice(1)} has no ${w.c.plan}-month plan. Its plans are ${per.join(', ')}.` : `Enter the plan. ${what[0].toUpperCase() + what.slice(1)} is for installments.`); return; }
          if (base.plans && !/^\d+$/.test(w.c.plan)) { err(w, 'plan', 'Enter the number of months.'); return; }
          if (!base.plans && w.c.plan) { err(w, 'plan', 'Leave this empty. Only installments have plans.'); return; }
          const need = ratesOf(base.type).map(x => x[0]);
          cols.filter(c => c.rk && sides.includes(c.sens)).forEach(c => {
            const v = w.c[c.key];
            if (!need.includes(c.rk)) { if (v) err(w, c.key, `This rate does not apply to ${what}. Leave the cell empty.`); return; }
            if (!v) { err(w, c.key, 'This rate is required. Type 0 if there is no fee.'); return; }
            if (!w.bad[c.key]) lines.push({ f: (base.plans ? `${w.c.plan} months: ` : '') + c.h, v: num(v), c, plan: w.c.plan });
          });
        });
        return { lines, apply: r => lines.forEach(l => { const at = r.plans ? r.plans[l.plan] : r.rates[l.c.sens], k = r.plans ? l.c.sens : l.c.rk; at[k] = at[k] || []; at[k][l.c.i] = l.v; }) };
      } };
    a.check(rows, cx);
    errors.sort((x, y) => x.row - y.row);
    return { errors, items, rows: rows.length, fp };
  }

  function stamp(sheet, items) { sheet.meta.v = Object.fromEntries(items.map(it => [it.id, get('pcc', it.id) || get('term', it.id)]).filter(y => y[1]).map(([k, r]) => [k, r.ver])); return sheet; }

  const FAIL_ONE = 'Another user was saving this record at the same moment. Import this row again.';
  const line = (it, res, reason, id) => ({ id: id || it.id, mid: it.mid, merchant: it.merchant, row: it.row, res, reason: reason || '', ch: it.ch || [], note: it.note || '' });
  function start(a, sheet, u, o) {
    const c = check(a, sheet, u, true); if (!sheet.meta.v) stamp(sheet, c.items);
    const e = { id: 'BLK-' + DB.seq.op++, action: a.id, module: a.module, by: { key: u.key, name: u.name, email: u.email }, at: now(), note: (o.note || '').trim(), status: o.runAt ? 'Scheduled' : 'Running', runAt: o.runAt || null, file: o.file || sheet.name, sheet, fp: print(sheet), rows: c.items.map(it => line(it, it.res === 'same' ? 'Not changed' : 'Waiting', it.why)), log: [{ t: now(), who: u.name, text: o.runAt ? `scheduled this action for ${fmt(o.runAt)}` : 'confirmed this action' }] };
    DB.hist.unshift(e);
    if (!o.runAt) run(e, u, o.sim); else save();
    return e;
  }
  function disturb(ids) {
    const r = [].concat(DB.pcc, DB.term).find(x => ids.includes(x.id)); if (!r) return;
    const [k, h, v] = r.serial ? ['labels', 'Labels', 'Front desk, Mall kiosk'] : ['rfs', 'RFS', r.rfs === 'T+7' ? 'T+14' : 'T+7'], ch = [change(h, r[k], v)];
    r.ver++; r.upd = now(); r.ev.unshift({ at: now(), who: 'Mona Mohamed', kind: 'edit', ch }); r[k] = v; save();
  }
  function run(e, u, sim) {
    const a = action(e.action); e.status = 'Running';
    if (sim === 'perm') u = Object.assign({}, u, { p: ['view'] });
    if (sim === 'changed') disturb(e.rows.filter(y => y.res === 'Waiting').map(y => y.id));
    const c = check(a, e.sheet, u, true); e.done = now();
    if (c.fatal || c.errors.length) {
      e.status = 'Failed';
      e.reason = c.fatal ? (c.fatal.perm ? `${e.by.name} no longer has the ${permText(a)} permission, so the action did not run.` : c.fatal.title + '.') : `${c.errors.length} ${c.errors.length === 1 ? 'row is' : 'rows are'} no longer valid, so nothing was changed.`;
      e.rows = e.rows.map(r => { const x = c.errors.find(y => y.row === r.row); return Object.assign(r, { res: 'Failed', reason: x ? x.reason : c.fatal ? e.reason : 'Not changed, because another row is not valid.' }); });
    } else {
      let hit = false;
      e.status = 'Completed';
      e.rows = c.items.map(it => {
        if (it.res === 'same') return line(it, 'Not changed', it.why);
        if (sim === 'one' && !hit) { hit = true; return line(it, 'Failed', FAIL_ONE); }
        const id = it.run({ id: e.id, by: e.by, note: e.note, rowNote: it.note });
        return line(it, 'Succeeded', '', id);
      });
    }
    e.log.unshift({ t: now(), who: 'System', text: e.status === 'Failed' ? 'stopped this action. Nothing was changed' : 'completed this action' });
    if (e.runAt) { e.mailed = now(); e.log.unshift({ t: now(), who: 'System', text: `emailed the result to ${e.by.email}` }); }
    save(); return e;
  }
  const count = e => ({ ok: e.rows.filter(r => r.res === 'Succeeded').length, fail: e.rows.filter(r => r.res === 'Failed').length, same: e.rows.filter(r => r.res === 'Not changed').length, wait: e.rows.filter(r => r.res === 'Waiting').length, all: e.rows.length });
  function reschedule(e, t, u) { if (e.status !== 'Scheduled') return false; e.log.unshift({ t: now(), who: u.name, text: `rescheduled this action from ${fmt(e.runAt)} to ${fmt(t)}` }); e.runAt = t; save(); return true; }
  function cancel(e, u) { if (e.status !== 'Scheduled') return false; e.status = 'Canceled'; e.rows.forEach(r => { r.res = 'Not changed'; r.reason = 'Canceled before it ran'; }); e.log.unshift({ t: now(), who: u.name, text: 'canceled this action' }); save(); return true; }

  let only = '';
  const pccs = () => only ? DB.pcc.filter(p => p.mid === only) : DB.pcc, active = f => pccs().filter(p => p.status === 'Active' && (!f || f(p))), spread = (l, n) => { const out = []; const mids = uniq(l.map(p => p.mid)); for (let i = 0; out.length < Math.min(n, l.length); i++) { const x = l.filter(p => p.mid === mids[i % mids.length] && !out.includes(p))[0]; if (x) out.push(x); if (i > 200) break; } return out; };
  const fill = (a, u, list, name) => { const s = makeSheet(a, u), cols = a.cols(u); s.name = name || `${a.label.toLowerCase().replace(/ /g, '-')}.xlsx`; list.forEach(o => s.rows.push(cols.map(c => o[c.key] == null ? '' : String(o[c.key])))); return s; };
  const ids = l => l.map(r => ({ id: r.id })), off = () => pccs().filter(p => p.status === 'Disabled');
  const planOf = r => r.plans ? Object.keys(r.plans) : [''];
  const alt = (r, k, a, b, plan) => { const c = rateCols(k.split('.')[0], ALL_RATES).find(x => x.key === k), v = r ? getRate(r, c, plan) : ''; return v ? { [k]: v === a ? b : a } : {}; };
  const sells = (r, plan) => Object.fromEntries(rateCols('sell', ratesOf(r.type)).map(c => [c.key, getRate(r, c, plan)]));
  const newRow = (a, type, o) => Object.assign(a.sample({ type }), o);
  const free = type => MERCHANTS.flatMap(m => m.accs.map(acc => ({ mid: m.mid, acc }))).filter(y => !DB.pcc.some(p => p.acc === y.acc && p.type === type && p.status === 'Active'));
  const NO_SET = { type: '', fi: '', mode: '', apple: '', cur: '' }, noCost = Object.fromEntries(rateCols('cost', ALL_RATES).map(c => [c.key, '']));
  const VALID = {
    disable: (a, u) => fill(a, u, ids(spread(active(), 5).concat(off().slice(0, 1))).map((o, i) => i === 1 ? Object.assign(o, { note: 'Merchant asked to stop wallet payments' }) : o)),
    remove: (a, u) => fill(a, u, ids(off().slice(0, 3)).map(o => Object.assign(o, { note: 'Account closed' }))),
    rates: (a, u) => {
      const [c0, c1, c2] = spread(active(p => p.type === 'Card'), 3), n = active(p => p.plans)[0], S = can(u, 'eSell'), C = can(u, 'eCost'), out = [];
      if (c0) out.push(Object.assign({ id: c0.id }, S ? Object.assign(alt(c0, 'sell.onus.0', '1.45', '1.5'), alt(c0, 'sell.monus.1', '1', '0')) : {}));
      if (c1) out.push(Object.assign({ id: c1.id }, S ? alt(c1, 'sell.offus.0', '1.65', '1.7') : {}, C ? alt(c1, 'cost.monus.0', '0.95', '1') : {}));
      if (c2) out.push({ id: c2.id });
      if (n && S) out.push(Object.assign({ id: n.id, plan: planOf(n)[0] }, alt(n, 'sell.rate.0', '8.25', '8.4', planOf(n)[0])));
      return fill(a, u, out);
    },
    fields: (a, u) => fill(a, u, spread(active(p => p.type === 'Card'), 4).map((r, i) => Object.assign({ id: r.id }, [{ rfs: 'T+1', cur: 'EGP, USD' }, { rfs: 'T+1' }, { cur: 'EGP, USD', recur: 'Yes' }, { rfs: r.rfs }][i]))),
    replace: (a, u) => {
      const [x0, x1] = active(p => p.tpl === 'TPL-1020'), c = active(p => p.tpl === 'TPL-1001')[0], out = [];
      if (x0) ['6', '12', '18'].forEach(plan => out.push(Object.assign({ id: x0.id, to: 'TPL-1021', plan, rfs: x0.rfs }, x0.plans[plan] ? sells(x0, plan) : { 'sell.rate.0': '17.5', 'sell.rate.1': '2.5' })));
      if (x1) ['6', '12'].forEach(plan => out.push({ id: x1.id, to: 'TPL-1022', plan, rfs: x1.rfs, 'sell.rate.0': '0', 'sell.rate.1': '0' }));
      if (c) out.push(Object.assign({ id: c.id, to: 'TPL-1002', rfs: 'T+1' }, sells(c)));
      return fill(a, u, out);
    },
    createPcc: (a, u) => { const [c0, c1] = free('Card'), w = free('Wallet')[0], n = free(INST)[0], tpl = Object.assign({}, NO_SET, noCost);
      return fill(a, u, [newRow(a, 'Card', c0), newRow(a, 'Card', Object.assign({}, c1, tpl, { tpl: 'TPL-1001' })), newRow(a, 'Wallet', w)].concat(['6', '12'].map(plan => newRow(a, INST, Object.assign({}, n, tpl, { tpl: 'TPL-1020', plan }))))); },
    createTpl: (a, u) => { const k = DB.seq.tpl, zero = Object.fromEntries(rateCols('sell', ONE_RATE).map(c => [c.key, '0']));
      return fill(a, u, [newRow(a, 'Card', { name: `BM Card Restaurants ${k}` }), newRow(a, 'Wallet', { name: `CIB Wallet Travel ${k}`, fi: 'CIB' })].concat(['6', '12'].map(plan => newRow(a, INST, Object.assign({ name: `NBE Installments Merchant finance ${k}`, fi: 'National Bank of Egypt', plan }, zero))))); },
    termStatus: (a, u) => { const l = inScope(u, DB.term), on = l.filter(t => t.status === 'Active').slice(0, 3), idle = l.filter(t => t.status === 'Inactive' && !DB.term.some(x => x !== t && x.serial === t.serial && x.status === 'Active')).slice(0, 1); return fill(a, u, on.map((t, i) => ({ id: t.id, to: i < 2 ? 'Inactive' : 'Active' })).concat(idle.map(t => ({ id: t.id, to: 'Active' })))); },
    termData: (a, u) => { const l = inScope(u, DB.term), on = l.filter(t => t.status === 'Active').slice(0, 2), idle = l.find(t => t.status === 'Inactive'), out = [{ id: on[0].id, serial: '0998877665' + (10000 + DB.seq.op), model: on[0].model === 'F20' ? 'PAX 920' : 'F20' }];
      if (on[1]) out.push({ id: on[1].id, mode: on[1].mode === 'Live' ? 'Test' : 'Live', labels: 'Front desk, VIP' });
      if (idle) { const m = mer(idle.mid), k = idle.acc === m.accs[0] ? 1 : 0; out.push({ id: idle.id, acc: m.accs[k], branch: m.branches[k].id }); }
      return fill(a, u, out); }
  };
  const long = 'Sector Disablement. '.repeat(14).trim();
  const NO_PCC = { id: 'PCC-00000' }, first = (f, n = 1) => active(f).slice(0, n);
  const ERRORS = {
    disable: (a, u) => { const l = ids(spread(active(), 2)); return fill(a, u, [NO_PCC].concat(l, [{ id: l[0].id }, { note: 'Sector Disablement' }]).map((o, i) => i === 2 ? Object.assign({}, o, { note: long }) : o)); },
    remove: (a, u) => fill(a, u, ids(first(null, 2)).concat(NO_PCC)),
    rates: (a, u) => fill(a, u, [].concat(first(p => p.type === 'Card', 2).map((r, i) => i ? { id: r.id, 'cost.onus.0': can(u, 'eCost') ? '-2' : '0.9' } : { id: r.id, 'sell.onus.0': '-1.5', 'sell.offus.0': 'one' }), first(p => p.type === 'Wallet').map(r => ({ id: r.id, 'sell.intl.0': '2.5' })), first(p => p.plans).map(r => ({ id: r.id, plan: '9', 'sell.rate.0': '8' })))),
    fields: (a, u) => fill(a, u, [].concat(first(p => p.type === 'Card', 2).map((r, i) => i ? { id: r.id, cur: 'EGP, SAR' } : { id: r.id, rfs: 'T+99' }), first(p => p.type === 'Wallet').map(r => ({ id: r.id, apple: 'Yes', cur: 'EGP, USD' })), NO_PCC)),
    replace: (a, u) => { const n = first(p => p.tpl === 'TPL-1020', 2), c = first(p => p.tpl === 'TPL-1001', 2); return fill(a, u, [].concat(n.slice(0, 1).flatMap(r => ['6', '12'].map(plan => Object.assign({ id: r.id, to: 'TPL-1021', plan, rfs: 'T+2' }, sells(r, plan)))), n.slice(1).map(r => ({ id: r.id, to: 'TPL-1020', plan: '6', rfs: 'T+2' })), c.map((r, i) => Object.assign({ id: r.id, to: i ? 'TPL-1002' : 'TPL-9999', rfs: i ? '' : 'T+2' }, sells(r))), off().slice(0, 1).map(r => ({ id: r.id, to: 'TPL-1002', rfs: 'T+2' })))); },
    createPcc: (a, u) => { const taken = first(p => p.type === 'Card')[0], [f0, f1] = free('Card'), w = free('Wallet')[0]; return fill(a, u, [newRow(a, 'Card', { mid: 'MID-0000-000' }), newRow(a, 'Card', { mid: 'MID-3479-117', acc: 'ACC-4821-302-01' }), newRow(a, 'Card', { mid: taken.mid, acc: taken.acc }), newRow(a, 'Card', Object.assign({}, f0, { mode: '' })), newRow(a, 'Card', Object.assign({}, f1, NO_SET, noCost, { tpl: 'TPL-1001', fi: 'CIB' })), newRow(a, 'Wallet', Object.assign({}, w, { 'sell.onus.0': '1.6' }))]); },
    createTpl: (a, u) => fill(a, u, [newRow(a, 'Card', { name: 'BM Card Retail' }), newRow(a, 'Card', { name: 'New sector A', mode: '' }), newRow(a, 'Card', { name: 'New sector B', apple: '' }), newRow(a, 'Card', { name: 'New sector B' }), newRow(a, 'Wallet', { name: 'New sector C', fi: '' }), newRow(a, 'Card', { name: 'New sector D', 'sell.onus.0': '', cur: 'EGP, SAR' })]),
    termStatus: (a, u) => { const l = inScope(u, DB.term), dup = l.find(t => t.status === 'Inactive' && DB.term.some(x => x !== t && x.serial === t.serial && x.status === 'Active')), o = u.scope && DB.term.find(t => !u.scope.includes(t.mid)); return fill(a, u, [{ id: l.find(t => t.status === 'Active').id, to: 'Closed' }, { id: 'KTID-000000', to: 'Inactive' }].concat(dup ? { id: dup.id, to: 'Active' } : [], o ? { id: o.id, to: 'Inactive' } : [])); },
    termData: (a, u) => { const l = inScope(u, DB.term).filter(t => t.status === 'Active').slice(0, 5), v = [{ serial: DB.term.filter(t => t.status === 'Active').slice(-1)[0].serial }, { model: 'PAX 910' }, { branch: 'BR-88401' }, { acc: l[3] && mer(l[3].mid).accs.find(y => y !== l[3].acc) }, { mode: 'Demo' }]; return fill(a, u, l.map((t, i) => Object.assign({ id: t.id }, v[i]))); }
  };
  function samples(a, u, mid) {
    if (mid) return samples(a, u).filter((_, i, l) => { only = mid; try { return l[0][2]().rows.length > 0; } finally { only = ''; } }).map(([k, l, f]) => [k, l, () => { only = mid; try { return f(); } finally { only = ''; } }]);
    const used = st => DB.hist.find(h => h.action === a.id && h.fp && h.sheet && h.status === st), last = used('Completed') || used('Scheduled');
    return [['ok', 'Valid sheet', () => VALID[a.id](a, u)], ['errors', 'Sheet with errors', () => ERRORS[a.id](a, u)]]
      .concat([['cols', 'Renamed and extra columns', () => { const s = VALID[a.id](a, u); s.headers[1] = 'Merchant'; s.headers.push('Comment'); return s; }], ['empty', 'Empty sheet', () => { const s = VALID[a.id](a, u); s.rows = a.create ? s.rows.slice(0, 1) : []; return s; }], ['type', 'Wrong file type (.csv)', () => ({ file: { name: 'pccs.csv', size: 900 } })], ['size', 'File over the size limit', () => ({ file: { name: 'pccs.xlsx', size: 7.4 * 1048576 } })], ['rows', 'Too many rows', () => { const s = VALID[a.id](a, u), r = s.rows[s.rows.length - 1]; s.rows = Array.from({ length: LIMIT.rows + 340 }, () => r.slice()); return s; }]])
      .concat(last ? [['again', 'Same sheet again, renamed', () => Object.assign(clone(last.sheet), { name: 'copy-of-sheet.xlsx' })]] : []);
  }
  const fileError = f => !/\.xlsx$/i.test(f.name) ? fatal('This file type is not supported', `${f.name} is not an Excel file. Import the .xlsx template you downloaded here.`) : f.size > LIMIT.mb * 1048576 ? fatal('The file is too large', `${f.name} is ${(f.size / 1048576).toFixed(1)} MB. The limit is ${LIMIT.mb} MB. Split it into smaller sheets.`) : null;

  function seedHistory() {
    const u = USERS.ops, real = Date.now(), at = d => { clock = real - d * DAY; };
    const go = (id, d, o, user) => { at(d); const s = VALID[id](ACTIONS[id], user || u); const e = start(ACTIONS[id], s, user || u, Object.assign({ note: '' }, o)); return e; };
    go('createTpl', 26, { note: 'New BM sector templates' });
    const ex = (id, d, l, who, bad) => { at(d); DB.hist.unshift({ id: 'BLK-' + DB.seq.op++, action: id, module: 'term', by: { key: who.key, name: who.name, email: who.email }, at: now(), done: now(), note: '', status: 'Completed', runAt: null, file: id === 'importTerm' ? 'new-terminals.xlsx' : '', rows: l.map((t, i) => ({ id: t.id, mid: t.mid, merchant: mName(t.mid), row: i + 2, res: i === bad ? 'Failed' : 'Succeeded', reason: i === bad ? 'This TID is currently Active on another account, and cannot be reassigned.' : '', ch: id === 'importTerm' ? [change('Serial number', '', t.serial), change('Branch', '', branchName(t.branch))] : [change('Account', mer(t.mid).accs[1], t.acc)], note: '' })), log: [{ t: now(), who: 'System', text: 'completed this action' }, { t: now(), who: who.name, text: 'confirmed this action' }] }); };
    ex('importTerm', 20, DB.term.slice(0, 7), u, -1); ex('assignAcc', 16, DB.term.slice(3, 8), USERS.field, 2);
    at(13); DB.pcc.filter(p => p.status === 'Disabled').slice(0, 2).forEach(p => { p.upd = now(); });
    at(12); const rm = DB.pcc.filter(p => p.status === 'Disabled').slice(0, 2); start(ACTIONS.remove, fill(ACTIONS.remove, u, ids(rm), 'closed-accounts.xlsx'), u, { note: 'Accounts closed by the merchants' });
    go('replace', 9, { note: 'NBE sector installments', sim: 'one', file: 'nbe-installment-sectors.xlsx' });
    let e = go('termStatus', 6, { runAt: real - 5 * DAY, note: 'Returned devices' }); clock = real - 5.4 * DAY; cancel(e, u);
    e = go('fields', 4, { runAt: real - 3.6 * DAY, note: 'Move to T+1' }); clock = real - 3.6 * DAY; run(e, u, 'changed');
    go('rates', 2, { note: 'New selling rates for Q1' }, USERS.pricing);
    at(1); start(ACTIONS.disable, fill(ACTIONS.disable, u, ids(active(p => p.type === 'Wallet').slice(-2)), 'sector-disablement.xlsx'), u, { note: 'Sector Disablement' });
    clock = real - 2 * 6e4; const c = VALID.createPcc(ACTIONS.createPcc, u); c.name = 'go-live-batch.xlsx'; e = start(ACTIONS.createPcc, c, u, { runAt: real, note: 'January go-live batch' }); e.runAt = null; e.status = 'Running'; e.log = [{ t: now(), who: u.name, text: 'confirmed this action' }];
    clock = real - 6e4; const s = fill(ACTIONS.disable, u, ids(active(p => p.type === 'Wallet').slice(0, 3)), 'wallet-sector.xlsx'); start(ACTIONS.disable, s, u, { runAt: fromCairo(day(real + DAY), '22:00'), note: 'Sector Disablement' });
    clock = null;
  }

  const x = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const L = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
  const cell = (ref, v, st) => v === '' || v == null ? (st ? `<c r="${ref}" s="${st}"/>` : '') : typeof v === 'number' ? `<c r="${ref}" s="${st || 0}"><v>${v}</v></c>` : `<c r="${ref}" s="${st || 0}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
  const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
  async function toXlsx({ headers, rows, cols, meta }) {
    const help = cols ? guide(cols) : null;
    if (!window.JSZip) throw new Error('Excel files need an internet connection in this prototype. Use a sample sheet instead.');
    const z = new JSZip(), ls = (cols || []).map((c, i) => ({ c, i })).filter(y => y.c.list), end = LIMIT.rows + 1;
    const main = `<worksheet ${NS}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${headers.map((h, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.min(34, Math.max(14, h.length + 3))}" customWidth="1" style="${cols && !cols[i].num ? 5 : 0}"/>`).join('')}</cols><sheetData><row r="1">${headers.map((h, i) => cell(L(i) + 1, h, cols && (cols[i].req || cols[i].cond) ? 2 : 1)).join('')}</row>${rows.map((r, j) => `<row r="${j + 2}">${r.map((v, i) => cell(L(i) + (j + 2), cols && cols[i].num && v !== '' && !isNaN(v) ? +v : v, cols && !cols[i].num ? 5 : 4)).join('')}</row>`).join('')}</sheetData>${ls.length ? `<dataValidations count="${ls.length}">${ls.map((y, k) => `<dataValidation type="list" allowBlank="1" showErrorMessage="${y.c.cur ? 0 : 1}" sqref="${L(y.i)}2:${L(y.i)}${end}"><formula1>Lists!$${L(k)}$1:$${L(k)}$${y.c.list.length}</formula1></dataValidation>`).join('')}</dataValidations>` : ''}</worksheet>`;
    const deep = Math.max(0, ...ls.map(y => y.c.list.length));
    const lists = `<worksheet ${NS}><sheetData>${Array.from({ length: deep }, (_, r) => `<row r="${r + 1}">${ls.map((y, k) => cell(L(k) + (r + 1), y.c.list[r] || '')).join('')}</row>`).join('')}</sheetData></worksheet>`;
    const how = help ? `<worksheet ${NS}><cols>${[26, 34, 74, 44, 22].map((n, i) => `<col min="${i + 1}" max="${i + 1}" width="${n}" customWidth="1"/>`).join('')}</cols><sheetData>${[help.headers].concat(help.rows).map((r, j) => `<row r="${j + 1}">${r.map((v, i) => cell(L(i) + (j + 1), v, j ? 5 : 1)).join('')}</row>`).join('')}</sheetData></worksheet>` : '';
    const tabs = [['Data', main]].concat(how ? [['How to fill', how]] : [], [['Lists', lists, 1], ['Info', '', 1]]);
    const info = `<worksheet ${NS}><sheetData><row r="1">${cell('A1', JSON.stringify(meta || {}))}</row></sheetData></worksheet>`;
    z.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${tabs.map((_, i) => i + 1).map(i => `<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
    z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    z.file('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${tabs.map((_, i) => i + 1).map(i => `<Relationship Id="rId${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`).join('')}<Relationship Id="rId${tabs.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    z.file('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8"?><workbook ${NS} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${tabs.map(([n, , hide], i) => `<sheet name="${n}" sheetId="${i + 1}"${hide ? ' state="hidden"' : ''} r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`);
    z.file('xl/styles.xml', `<?xml version="1.0" encoding="UTF-8"?><styleSheet ${NS}><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><sz val="11"/><color rgb="FF637373"/><name val="Calibri"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE6E8E8"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFE6B6"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF5F6F6"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="6"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" fontId="1" fillId="3" applyFont="1" applyFill="1"/><xf xfId="0" fontId="2" fillId="4" applyFont="1" applyFill="1"/><xf xfId="0"/><xf xfId="0" numFmtId="49" applyNumberFormat="1"/></cellXfs></styleSheet>`);
    tabs.forEach(([n, body], i) => z.file(`xl/worksheets/sheet${i + 1}.xml`, '<?xml version="1.0" encoding="UTF-8"?>' + (n === 'Info' ? info : body)));
    return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  async function fromXlsx(file) {
    if (!window.JSZip) throw new Error('offline');
    const z = await JSZip.loadAsync(file), doc = async p => { const f = z.file(p); return f ? new DOMParser().parseFromString(await f.async('string'), 'application/xml') : null; };
    const els = (n, t) => n ? [...n.getElementsByTagNameNS('*', t)] : [];
    const wb = await doc('xl/workbook.xml'), rel = await doc('xl/_rels/workbook.xml.rels'), ss = els(await doc('xl/sharedStrings.xml'), 'si').map(si => els(si, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join(''));
    const path = name => { const s = els(wb, 'sheet').find(e => e.getAttribute('name') === name); if (!s) return null; const id = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), r = els(rel, 'Relationship').find(e => e.getAttribute('Id') === id); const t = r.getAttribute('Target'); return t[0] === '/' ? t.slice(1) : 'xl/' + t; };
    const grid = async name => { const p = path(name || els(wb, 'sheet')[0].getAttribute('name')); if (!p) return []; const out = [];
      els(await doc(p), 'row').forEach((r, k) => { const at = (+r.getAttribute('r') || k + 1) - 1, line = out[at] = []; els(r, 'c').forEach((c, i) => { const ref = (c.getAttribute('r') || L(i)).replace(/\d/g, ''), col = [...ref].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1, t = c.getAttribute('t'), v = els(c, 'v')[0]; line[col] = t === 'inlineStr' ? els(c, 't').map(y => y.textContent).join('') : t === 's' ? ss[+v.textContent] : v ? (t || isNaN(v.textContent) ? v.textContent : String(+(+v.textContent).toFixed(6))) : ''; }); });
      return Array.from(out, r => Array.from(r || [], v => v == null ? '' : v)); };
    const data = await grid(path('Data') ? 'Data' : ''), info = await grid('Info'); let meta = null; try { meta = JSON.parse(info[0][0]); } catch (e) { /* not a template from here */ }
    const headers = data[0] || []; while (headers.length && !headers[headers.length - 1]) headers.pop();
    return { name: file.name, meta: meta && meta.a ? { a: meta.a, k: meta.k } : null, headers, rows: data.slice(1).map(r => headers.map((_, i) => r[i] || '')) };
  }
  const colSide = h => /^Cost /.test(h) ? 'cost' : /^Selling /.test(h) ? 'sell' : '';
  const hidden = (s, u) => (s === 'cost' && !can(u, 'vCost')) || (s === 'sell' && !can(u, 'vSell'));
  function resultRows(e, u) {
    const a = action(e.action);
    return { headers: ['Row', a.module === 'pcc' ? 'PCC ID' : a.module === 'tpl' ? 'Template ID' : 'Kashier TID', 'MID', 'Merchant name', 'Result', 'Reason', 'Changes', 'Note'], rows: e.rows.map(r => [String(r.row), r.id, r.mid, r.mid ? r.merchant : '', r.res, r.reason, r.ch.map(c => `${c.f}: ${hidden(c.s, u) ? 'Hidden' : (c.from ? c.from + ' to ' : '') + c.to}`).join('; '), r.note || e.note]) };
  }
  function uploaded(e, u) { const keep = e.sheet.headers.map((h, i) => ({ h, i })).filter(y => !hidden(colSide(y.h), u)); return { headers: keep.map(y => y.h), rows: e.sheet.rows.map(r => keep.map(y => r[y.i])) }; }

  function load() { try { DB = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { DB = null; } if (!DB || !DB.hist) build(); DB.hist.filter(h => h.status === 'Running').forEach(h => { h.at = Date.now() - 12e4; h.log.forEach(l => { l.t = h.at; }); }); }
  load();
  window.Bulk = { get db() { return DB; }, get, save, reset: () => { build(); }, stamp, USERS, PERM, can, hidden, ACTIONS, EXISTING, action, allowed, permText, MODULES, forModule, modulesOf, inScope, FIELDS, TYPES, FIS, MODELS, RFS, LIMIT, CARD_RATES, MERCHANTS, mName, branchName, fmt, day, hhmm, fromCairo, now: Date.now, makeSheet, check, start, run, disturb, count, reschedule, cancel, samples, fileError, toXlsx, fromXlsx, resultRows, uploaded, uniq, num };
})();
