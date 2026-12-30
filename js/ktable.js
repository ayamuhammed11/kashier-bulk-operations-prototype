(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const AR = () => document.documentElement.lang === 'ar';
  const L = (x) => x == null ? '' : Array.isArray(x) ? (AR() ? (x[1] != null ? x[1] : x[0]) : x[0]) : typeof x === 'object' && 'en' in x ? (AR() ? x.ar || x.en : x.en) : String(x);
  const touch = () => matchMedia('(hover: none)').matches;
  const phone = () => document.documentElement.clientWidth < 768;

  const P = (d) => `<path stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const I = {
    chevron: P('m19.5 8.25-7.5 7.5-7.5-7.5'), up: P('m4.5 15.75 7.5-7.5 7.5 7.5'), updown: P('M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9'),
    right: P('m8.25 4.5 7.5 7.5-7.5 7.5'), left: P('M15.75 19.5 8.25 12l7.5-7.5'), x: P('M6 18 18 6M6 6l12 12'),
    search: P('m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z'),
    cols: P('M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125Z'),
    upload: P('M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5'),
    grip: P('M3.75 9h16.5m-16.5 6.75h16.5'),
    dots: P('M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z'),
    info: P('m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z'),
    warn: P('M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z'),
    tag: P('M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z') + P('M6 6h.008v.008H6V6Z'),
    ext: P('M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25'),
    arrows: P('M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5M21 16.5 16.5 21m0 0L12 16.5m4.5 4.5V7.5'),
    uturn: P('M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3'),
    mail: P('M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75'),
    phone: P('M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z'),
    copy: P('M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75'),
    inbox: P('M2.25 13.5h3.86a2.25 2.25 0 0 1 2.012 1.244l.256.512a2.25 2.25 0 0 0 2.013 1.244h3.218a2.25 2.25 0 0 0 2.013-1.244l.256-.512a2.25 2.25 0 0 1 2.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 0 0-2.15-1.588H6.911a2.25 2.25 0 0 0-2.15 1.588L2.35 13.177a2.25 2.25 0 0 0-.1.661Z'),
    retry: P('M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99'),
    check: P('M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z'),
    trash: P('m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0'),
    pencil: P('m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10'),
    send: P('M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5'),
    eye: P('M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z') + P('M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'),
    lock: P('M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z'),
    unlock: P('M13.5 10.5V6.75a4.5 4.5 0 1 1 9 0v3.75M3.75 21.75h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H3.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z'),
    user: P('M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z'),
    link: P('M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244'),
    chat: P('M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z'),
    device: P('M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3'),
    users: P('M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z'),
    sms: P('M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z'),
    whatsapp: P('M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 0 1-.825-.242m9.345-8.334a2.126 2.126 0 0 0-.476-.095 48.64 48.64 0 0 0-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0 0 11.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155')
  };
  const SW = { 16: 1.5, 18: 1.333, 24: 1 };
  const ic = (n, extra = '', sz = 16) => `<svg class="kt-ic kt-i${sz}${extra ? ' ' + extra : ''}" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${SW[sz] || 1}" aria-hidden="true">${I[n] || ''}</svg>`;

  const T = {
    columns: ['Columns', 'الأعمدة'], exportB: ['Export', 'تصدير'], select: ['Select', 'تحديد'], selectAll: ['Select all', 'تحديد الكل'],
    sort: ['Sort', 'الترتيب'], sortBy: ['Sort by', 'ترتيب حسب'], colsHelper: ['Choose and order the columns you see. Saved for this screen size.', 'اختر الأعمدة وترتيبها. يُحفظ لهذا الحجم من الشاشة.'],
    alwaysShown: ['Always shown', 'تظهر دائمًا'], hiddenCol: ['Hidden', 'مخفي'], reset: ['Reset to default', 'استعادة الافتراضي'],
    willScroll: ['Some columns will scroll sideways', 'سيتم تمرير بعض الأعمدة أفقيًا'], moveCol: ['Move', 'نقل'],
    mvUp: ['Move up', 'نقل خطوة لأعلى'], mvDown: ['Move down', 'نقل خطوة لأسفل'], mvTop: ['Move to top', 'نقل إلى البداية'], mvBottom: ['Move to bottom', 'نقل إلى النهاية'],
    dragHow: ['Drag the handle, use the arrow keys, or open its menu to move this column.', 'اسحب المقبض أو استخدم مفاتيح الأسهم أو افتح قائمته لنقل هذا العمود.'],
    rpp: ['Rows per page', 'صفوف في الصفحة'], prevPage: ['Previous page', 'الصفحة السابقة'], nextPage: ['Next page', 'الصفحة التالية'], pagination: ['Pagination', 'التنقل بين الصفحات'],
    loading: ['Loading…', 'جارٍ التحميل…'], er: ['Couldn’t load this list', 'تعذّر تحميل هذه القائمة'], erd: ['Check your connection and try again.', 'تحقّق من اتصالك ثم أعد المحاولة.'], retry: ['Try again', 'إعادة المحاولة'],
    emF: ['No results match these filters', 'لا توجد نتائج تطابق عوامل التصفية'], emFd: ['Try removing a filter or searching for something else.', 'جرّب إزالة أحد عوامل التصفية أو البحث عن شيء آخر.'], clearFilters: ['Clear filters', 'مسح عوامل التصفية'],
    clear: ['Clear', 'مسح'], cancel: ['Cancel', 'إلغاء'], more: ['More', 'المزيد'], close: ['Close', 'إغلاق'], actions: ['Actions', 'الإجراءات'],
    actionsFor: ['Actions for', 'إجراءات'], open: ['Open', 'فتح'], openFull: ['Open full page', 'فتح الصفحة الكاملة'], prev: ['Previous', 'السابق'], next: ['Next', 'التالي'],
    selCleared: ['Selection cleared', 'تم مسح التحديد'], selAllPage: ['Select all on this page', 'تحديد كل ما في هذه الصفحة'],
    today: ['Today', 'اليوم'], yesterday: ['Yesterday', 'أمس'], copied: ['Copied', 'تم النسخ'], copy: ['Copy', 'نسخ'],
    sNewest: ['Newest first', 'الأحدث أولًا'], sOldest: ['Oldest first', 'الأقدم أولًا'], sHigh: ['Highest first', 'الأعلى أولًا'], sLow: ['Lowest first', 'الأقل أولًا'], sAZ: ['A to Z', 'من أ إلى ي'], sZA: ['Z to A', 'من ي إلى أ'],
    exportStarted: ['Export started. We’ll email you the file.', 'بدأ التصدير. سنرسل لك الملف بالبريد الإلكتروني.'], showMore: ['Show 20 more', 'عرض 20 أخرى']
  };
  const t = (k) => L(T[k]);
  const fmtI = (n) => Number(n).toLocaleString('en-US');
  const fmtA = (n) => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const loc = () => (AR() ? 'ar-EG-u-nu-latn' : 'en-GB');
  const CUR = () => (AR() ? 'ج.م.' : 'EGP');
  const money = (n, opt = {}) => {
    const num = typeof n === 'number' ? `${n < 0 ? '−' : ''}${fmtA(Math.abs(n))}` : n;
    return `<span class="kt-amt"${opt.label ? ` aria-label="${esc(opt.label)}"` : ''}><bdi dir="ltr">${num}</bdi> <span class="cur">${CUR()}</span></span>`;
  };
  const moneyTxt = (n) => `${typeof n === 'number' ? `${n < 0 ? '−' : ''}${fmtA(Math.abs(n))}` : n} ${CUR()}`;
  const fDate = (d) => d.toLocaleDateString(loc(), { day: 'numeric', month: AR() ? 'long' : 'short', year: 'numeric' });
  const fTime = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const isoD = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const chip = (tone, text) => `<span class="kt-chip kt-chip-${tone}">${esc(text)}</span>`;
  const two = (a, b) => `<div class="kt-two"><span>${a}</span>${b ? `<span class="s">${b}</span>` : ''}</div>`;
  const ltr = (v) => `<bdi dir="ltr">${esc(v)}</bdi>`;
  const df = (label, val, full) => `<div class="kt-df${full ? ' kt-df-full' : ''}"><span class="kt-df-l">${esc(label)}</span><span class="kt-df-v">${val == null || val === '' ? '—' : val}</span></div>`;
  const sec = (title, inner) => `<section class="kt-dsec"><h3>${esc(title)}</h3>${inner}</section>`;
  const grid = (...cells) => `<div class="kt-dgrid">${cells.join('')}</div>`;
  const labels = (list, id) => {
    if (!list || !list.length) return `<span class="kt-none" role="img" aria-label="${AR() ? 'بلا تصنيفات' : 'No labels'}">—</span>`;
    const all = list.join(', '); const n = list.length > 99 ? '99+' : list.length;
    const name = AR() ? `${list.length} تصنيف: ${all}` : `${list.length} ${list.length === 1 ? 'label' : 'labels'}: ${all}`;
    return `<button type="button" class="kt-lc" data-kt-lc="${esc(id)}" aria-haspopup="dialog" aria-label="${esc(name)}" data-tip="${esc(all)}">${ic('tag')}<bdi dir="ltr">${n}</bdi></button>`;
  };
  const lchips = (list) => list && list.length ? `<div class="kt-lchips">${list.map((l) => `<span class="kt-lchip">${esc(l)}</span>`).join('')}</div>` : '';
  const ind = (icon, name, text) => `<span class="kt-ind" role="img" aria-label="${esc(name)}" data-tip="${esc(name)}">${ic(icon)}${text ? `<span aria-hidden="true">${text}</span>` : ''}</span>`;

  let layerReady = false;
  function ensureLayer() {
    if (layerReady) return; layerReady = true;
    const tip = document.createElement('div'); tip.className = 'kt-tip'; tip.id = 'ktTip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true;
    const live = document.createElement('div'); live.className = 'kt-sr'; live.id = 'ktLive'; live.setAttribute('aria-live', 'polite');
    document.body.append(tip, live);
    let tm = null;
    const show = (el) => {
      tip.textContent = el.dataset.tip; tip.hidden = false;
      const r = el.getBoundingClientRect(); const vw = document.documentElement.clientWidth; const rtl = document.dir === 'rtl' || document.documentElement.dir === 'rtl';
      const w = tip.offsetWidth, h = tip.offsetHeight; const cx = rtl ? vw - (r.left + r.width / 2) : r.left + r.width / 2;
      tip.style.insetInlineStart = Math.max(8, Math.min(cx - w / 2, vw - w - 8)) + 'px';
      tip.style.top = (r.top - h - 6 < 4 ? r.bottom + 6 : r.top - h - 6) + 'px';
    };
    const hide = () => { clearTimeout(tm); tip.hidden = true; };
    const scoped = (el) => el && el.closest('.kt-card, .kt-layer, .kt-end');
    document.addEventListener('mouseover', (e) => { const el = e.target.closest && e.target.closest('[data-tip]'); if (!el || !scoped(el)) return; clearTimeout(tm); tm = setTimeout(() => show(el), 300); });
    document.addEventListener('mouseout', (e) => { if (e.target.closest && e.target.closest('[data-tip]')) hide(); });
    document.addEventListener('focusin', (e) => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el && scoped(el) && el.matches(':focus-visible')) show(el); });
    document.addEventListener('focusout', hide);
    window.addEventListener('scroll', hide, { passive: true });
  }
  function announce(msg) { ensureLayer(); const l = $('#ktLive'); l.textContent = ''; setTimeout(() => { l.textContent = msg; }, 30); }
  let toastT = null;
  function toast(msg) {
    let el = $('.kt-toast'); if (!el) { el = document.createElement('div'); el.className = 'kt-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 3200);
  }

  const UI = { pop: null, popTrigger: null, sheet: null, sheetTrigger: null, cf: null, cfTrigger: null };
  function closePop() { if (UI.pop) { UI.pop.remove(); UI.pop = null; } const tr = UI.popTrigger; UI.popTrigger = null; if (tr) tr.setAttribute('aria-expanded', 'false'); return tr; }
  function place(el, anchor, align) {
    const r = anchor.getBoundingClientRect(); const vw = document.documentElement.clientWidth; const rtl = getComputedStyle(document.documentElement).direction === 'rtl';
    const w = el.offsetWidth, h = el.offsetHeight;
    let start = align === 'end' ? (rtl ? vw - r.left : r.right) - w : (rtl ? vw - r.right : r.left);
    start = Math.max(8, Math.min(start, vw - w - 8)); el.style.insetInlineStart = start + 'px';
    let top = r.bottom + 4; if (top + h > innerHeight - 8 && r.top - h - 4 > 8) top = r.top - h - 4;
    top = Math.max(8, top); el.style.top = top + 'px'; el.style.maxHeight = Math.max(120, innerHeight - top - 8) + 'px';
  }
  function closeSheet() { if (!UI.sheet) return; UI.sheet.forEach((x) => x.remove()); UI.sheet = null; const tr = UI.sheetTrigger; UI.sheetTrigger = null; if (tr && document.contains(tr)) tr.focus(); }
  function openSheet(title, items, trigger, radio) {
    closeSheet(); closePop(); UI.sheetTrigger = trigger;
    const sc = document.createElement('div'); sc.className = 'kt-sheet-scrim kt-layer'; sc.onclick = closeSheet;
    const sh = document.createElement('div'); sh.className = 'kt-sheet kt-layer'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', title);
    sh.innerHTML = `<div class="kt-sheet-hd"><span>${esc(title)}</span><button type="button" class="kt-ibtn" data-x aria-label="${t('close')}">${ic('x', '', 18)}</button></div><div class="kt-sheet-l">${items.map((it, i) => it.href
      ? `<a class="kt-sheet-o" href="${esc(it.href)}">${it.icon ? ic(it.icon) : ''}<span>${esc(it.label)}</span></a>`
      : `<button type="button" class="kt-sheet-o${it.danger ? ' danger' : ''}" data-i="${i}" ${radio ? `role="radio" aria-checked="${!!it.on}"` : ''}>${radio ? `<input type="radio" tabindex="-1" ${it.on ? 'checked' : ''} aria-hidden="true">` : it.icon ? ic(it.icon) : ''}<span>${esc(it.label)}</span></button>`).join('')}</div>`;
    document.body.append(sc, sh); UI.sheet = [sc, sh];
    sh.querySelector('[data-x]').onclick = closeSheet;
    $$('[data-i]', sh).forEach((b) => b.onclick = () => { const it = items[+b.dataset.i]; closeSheet(); it.run(); });
    sh.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSheet(); } });
    setTimeout(() => { const f = sh.querySelector('[aria-checked="true"]') || sh.querySelector('.kt-sheet-o'); if (f) f.focus(); }, 0);
  }
  function openMenu(btn, items, title) {
    if (UI.popTrigger === btn) { closePop(); return; }
    if (phone()) { openSheet(title || btn.getAttribute('aria-label') || t('actions'), items.filter((x) => !x.sep), btn); return; }
    closePop();
    const m = document.createElement('div'); m.className = 'kt-menu kt-layer'; m.setAttribute('role', 'menu');
    if (btn.getAttribute('aria-label')) m.setAttribute('aria-label', btn.getAttribute('aria-label'));
    m.innerHTML = items.map((it, i) => it.sep ? '<div class="sep" role="separator"></div>'
      : it.href ? `<a role="menuitem" tabindex="-1" href="${esc(it.href)}">${it.icon ? ic(it.icon) : ''}${esc(it.label)}</a>`
      : `<button type="button" role="menuitem" tabindex="-1" data-i="${i}" class="${it.danger ? 'danger' : ''}">${it.icon ? ic(it.icon) : ''}${esc(it.label)}</button>`).join('');
    document.body.appendChild(m); place(m, btn, 'end'); UI.pop = m; UI.popTrigger = btn; btn.setAttribute('aria-expanded', 'true');
    $$('[data-i]', m).forEach((b) => b.onclick = () => { const it = items[+b.dataset.i]; closePop(); it.run(); });
    const list = () => $$('[role="menuitem"]', m);
    m.addEventListener('keydown', (e) => {
      const l = list(); const i = l.indexOf(document.activeElement); let j = null;
      if (e.key === 'ArrowDown') j = (i + 1) % l.length; else if (e.key === 'ArrowUp') j = (i - 1 + l.length) % l.length;
      else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = l.length - 1;
      else if (e.key === 'Tab' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const tr = closePop(); if (tr) tr.focus(); return; }
      if (j !== null) { e.preventDefault(); l[j].focus(); }
    });
    setTimeout(() => { const f = list()[0]; if (f) f.focus(); }, 0);
  }
  function closeConfirm() { if (!UI.cf) return; UI.cf.forEach((x) => x.remove()); UI.cf = null; const tr = UI.cfTrigger; UI.cfTrigger = null; if (tr && document.contains(tr)) tr.focus(); }
  function confirmAct(c, trigger, run) {
    closeConfirm(); UI.cfTrigger = trigger;
    const sc = document.createElement('div'); sc.className = 'kt-cf-scrim kt-layer'; sc.onclick = closeConfirm;
    const d = document.createElement('div'); d.className = 'kt-cf kt-layer'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'ktCfT'); d.setAttribute('aria-describedby', 'ktCfD');
    d.innerHTML = `<h2 id="ktCfT">${esc(L(c.title))}</h2><p id="ktCfD">${esc(L(c.body))}</p><div class="kt-cf-a"><button type="button" class="kt-btn kt-btn-o" data-no>${t('cancel')}</button><button type="button" class="kt-btn ${c.danger === false ? 'kt-btn-p' : 'kt-btn-d'}" data-yes>${esc(L(c.yes))}</button></div>`;
    document.body.append(sc, d); UI.cf = [sc, d];
    d.querySelector('[data-no]').onclick = closeConfirm;
    d.querySelector('[data-yes]').onclick = () => { closeConfirm(); run(); };
    d.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeConfirm(); return; }
      if (e.key === 'Tab') { const l = $$('button', d); const f = l[0], la = l[l.length - 1];
        if (e.shiftKey && document.activeElement === f) { e.preventDefault(); la.focus(); } else if (!e.shiftKey && document.activeElement === la) { e.preventDefault(); f.focus(); } e.stopPropagation(); }
    });
    setTimeout(() => d.querySelector('[data-no]').focus(), 0);
  }
  const runAct = (a, trigger, fn) => a.confirm ? confirmAct(a.confirm, trigger, fn) : fn();
  document.addEventListener('click', (e) => {
    if (UI.pop && e.target.isConnected && !UI.pop.contains(e.target) && !(UI.popTrigger && UI.popTrigger.contains(e.target))) closePop();
  });

  const instances = [];
  function mount(card, cfg) {
    ensureLayer();
    const type = cfg.type || 'T1';
    const uid = String(cfg.key).replace(/[^a-zA-Z0-9_-]/g, '-');
    const COLS = cfg.cols.map((c, i) => ({ p: i + 1, ...c }));
    const COLMAP = Object.fromEntries(COLS.map((c) => [c.k, c]));
    const idOf = cfg.id || ((r) => r.id);
    const hasDrawer = !!cfg.drawer;
    const hasKebab = !!cfg.actions;
    const hasLink = !hasDrawer && !hasKebab && !!cfg.href && cfg.chevron !== false;
    const hasBulk = !!(cfg.bulk && cfg.bulk.length);
    const picker = cfg.picker !== false && type !== 'T3';
    const pagerOn = cfg.pager !== false && type !== 'T3';
    const DEF = {
      wide: COLS.filter((c) => c.def !== false).map((c) => c.k),
      medium: cfg.medium || COLS.filter((c) => c.def !== false && c.p <= 5).map((c) => c.k)
    };
    const util = hasDrawer || hasKebab || hasLink ? 40 : 0;
    const sumMin = (keys) => COLS.filter((c) => keys.includes(c.k)).reduce((s, c) => s + c.min, 0) + util + (hasBulk ? 40 : 0);
    const BUDGET = { wide: sumMin(DEF.wide), medium: sumMin(DEF.medium) };
    const S = { band: null, page: 1, per: cfg.per || 10, sort: cfg.sort ? { ...cfg.sort } : null, sel: new Set(), selAll: false, selMode: false, lastIdx: null,
      state: 'loaded', cols: {}, active: null, mode: null, shown: 20 };
    card.classList.add('kt-card'); if (type === 'T3') card.classList.add('kt-t3');
    if (cfg.bare) card.classList.add('kt-bare');
    const noun = (n) => { const x = cfg.noun ? (Array.isArray(cfg.noun) ? { en: cfg.noun } : cfg.noun) : { en: ['row', 'rows'] }; const w = AR() && x.ar ? x.ar : x.en; return `${fmtI(n)} ${n === 1 ? w[0] : w[1]}`; };
    const endHost = () => typeof cfg.endHost === 'function' ? cfg.endHost() : cfg.endHost;

    const colKey = (b) => `kashier.cols.${cfg.key}.${b}`;
    function colPrefs(b) {
      if (S.cols[b] === undefined) { let v = null; try { v = JSON.parse(localStorage.getItem(colKey(b))); } catch (e) {} S.cols[b] = v && Array.isArray(v.order) && Array.isArray(v.show) ? v : null; }
      const p = S.cols[b];
      const order = p ? p.order.filter((k) => COLMAP[k]).concat(COLS.map((c) => c.k).filter((k) => !p.order.includes(k))) : COLS.map((c) => c.k);
      return { order, show: p ? p.show : DEF[b] };
    }
    function saveCols(b, order, show) { S.cols[b] = { order, show }; try { localStorage.setItem(colKey(b), JSON.stringify(S.cols[b])); } catch (e) {} }
    const colsFor = (b) => { const { order, show } = colPrefs(b === 'narrow' ? 'medium' : b); return order.map((k) => COLMAP[k]).filter((c) => c.lock || show.includes(c.k)); };
    const showChk = () => hasBulk && S.band !== 'narrow' && (!touch() || S.selMode);
    const canSel = (r) => !cfg.selectable || cfg.selectable(r);

    const valOf = (c, r) => c.val ? c.val(r) : r[c.k];
    function rows() {
      const list = (cfg.rows() || []).slice();
      if (!S.sort) return list;
      const c = COLMAP[S.sort.k]; if (!c) return list;
      const dir = S.sort.dir === 'asc' ? 1 : -1;
      return list.sort((a, b) => {
        let x = valOf(c, a), y = valOf(c, b);
        if (x instanceof Date) { x = +x; y = +y; }
        if (typeof x === 'string' && typeof y === 'string') return x.localeCompare(y) * dir;
        return ((x > y) - (x < y)) * dir;
      });
    }
    const pageSlice = (all) => {
      if (!pagerOn) return { pages: 1, start: 0, items: all };
      const pages = Math.max(1, Math.ceil(all.length / S.per)); if (S.page > pages) S.page = pages;
      const s = (S.page - 1) * S.per; return { pages, start: s, items: all.slice(s, s + S.per) };
    };
    const grouped = () => cfg.group && S.sort && S.sort.k === cfg.group.k;
    function dayLabel(d) {
      const now = cfg.today || new Date();
      const diff = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
      if (diff === 0) return t('today'); if (diff === 1) return t('yesterday');
      if (d.getFullYear() !== now.getFullYear()) return d.toLocaleDateString(loc(), { day: 'numeric', month: 'long', year: 'numeric' });
      return d.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' });
    }

    function render() {
      renderEnd();
      card.dataset.band = S.band || 'wide';
      card.setAttribute('aria-busy', S.state === 'loading' ? 'true' : 'false');
      const head = type === 'T3' && cfg.bound ? `<div class="kt-bound">${cfg.bound(S.state === 'loaded' ? (cfg.rows() || []).length : null)}</div>` : '';
      if (S.state === 'loading') { card.innerHTML = head + skeleton(); renderBB(); return; }
      if (S.state === 'error') { card.innerHTML = head + stateBlock('warn', t('er'), t('erd'), `<button type="button" class="kt-btn kt-btn-o" data-kt-retry>${ic('retry')}${t('retry')}</button>`); wireStatic(); renderBB(); return; }
      const all = S.state === 'empty' ? [] : rows();
      if (!all.length) {
        const filtered = S.state !== 'empty' && (cfg.filtered ? cfg.filtered() : true);
        const e = cfg.empty || {};
        card.innerHTML = head + (filtered
          ? stateBlock('search', t('emF'), t('emFd'), cfg.onClear ? `<button type="button" class="kt-btn kt-btn-o" data-kt-clear>${t('clearFilters')}</button>` : '')
          : stateBlock(e.icon || 'inbox', L(e.title) || t('emF'), L(e.desc) || '', e.action || ''));
        wireStatic(); renderBB(); return;
      }
      const pg = pageSlice(all);
      const body = S.band === 'narrow' ? (cfg.card ? cards(pg.items, all) : ledger(pg.items, all)) : table(pg.items, all.length);
      card.innerHTML = head + body + (pagerOn ? pager(all.length, pg) : '');
      wire(all, pg);
      if (S.band !== 'narrow') syncScroll();
      renderBB(); markActive();
      if (cfg.onRender) cfg.onRender(api);
    }
    const stateBlock = (icn, title, desc, action) => `<div class="kt-st" role="status"><span class="kt-st-i">${ic(icn, '', 24)}</span><p class="kt-st-t">${esc(title)}</p>${desc ? `<p class="kt-st-d">${esc(desc)}</p>` : ''}${action || ''}</div>`;
    function wireStatic() {
      const r = $('[data-kt-retry]', card); if (r) r.onclick = () => { api.setState('loading'); setTimeout(() => api.setState('loaded'), 900); };
      const c = $('[data-kt-clear]', card); if (c) c.onclick = () => cfg.onClear();
    }
    const sortIcon = (on) => on === 'asc' ? ic('up') : on === 'desc' ? ic('chevron') : ic('updown');
    function caption(n) {
      const c = S.sort && COLMAP[S.sort.k];
      const base = L(cfg.caption) || noun(n);
      if (!c) return AR() ? `${base}، النتائج: ${fmtI(n)}` : `${base}, ${fmtI(n)} ${n === 1 ? 'result' : 'results'}`;
      return AR() ? `${base}، النتائج: ${fmtI(n)}، الترتيب: ${L(c.h)}، ${sortName(c, S.sort.dir)}` : `${base}, ${fmtI(n)} ${n === 1 ? 'result' : 'results'}, sorted by ${L(c.h).toLowerCase()}, ${sortName(c, S.sort.dir).toLowerCase()}`;
    }
    const sortName = (c, dir) => { const k = c.sort === 'date' ? ['sNewest', 'sOldest'] : c.sort === 'num' ? ['sHigh', 'sLow'] : ['sAZ', 'sZA']; return t(c.sort === 'text' ? (dir === 'asc' ? k[0] : k[1]) : (dir === 'desc' ? k[0] : k[1])); };

    function table(items, total) {
      const cols = colsFor(S.band);
      const chk = showChk();
      const budget = cols.reduce((s, c) => s + c.min, 0) + util + (chk ? 40 : 0);
      const scroll = budget > card.clientWidth + 1;
      const selItems = items.filter(canSel); const ids = selItems.map(idOf);
      const nSel = ids.filter((id) => S.sel.has(id) || S.selAll).length;
      const bar = chk && !S.selMode && (S.sel.size > 0 || S.selAll);
      let head;
      if (bar) {
        const cnt = S.selAll ? total : S.sel.size;
        head = `<tr><th class="c-sel"><input type="checkbox" class="kt-chk" data-kt-all aria-label="${t('selAllPage')}" ${nSel && nSel === selItems.length ? 'checked' : ''}></th><th class="kt-selbar" colspan="${cols.length + (util ? 1 : 0)}"><div class="kt-selbar-in" aria-live="polite">
          <span class="n">${S.selAll ? (AR() ? `تم تحديد الكل (${fmtI(total)})` : `All ${fmtI(total)} selected`) : (AR() ? `تم تحديد ${fmtI(cnt)}` : `${fmtI(cnt)} selected`)}${cfg.selSummary ? ` · ${cfg.selSummary(S.selAll ? null : [...S.sel])}` : ''}</span>
          ${!S.selAll && nSel === selItems.length && total > items.length ? `<button type="button" class="lk" data-kt-scope>${AR() ? `تحديد كل النتائج (${fmtI(total)})` : `Select all ${noun(total)}`}</button>` : ''}
          <span class="sp"></span>${cfg.bulk.slice(0, 3).map((b, i) => `<button type="button" class="kt-btn kt-btn-g kt-btn-sm" data-kt-bulk="${i}">${b.icon ? ic(b.icon) : ''}${esc(L(b.label))}</button>`).join('')}
          ${cfg.bulk.length > 3 ? `<button type="button" class="kt-btn kt-btn-g kt-btn-sm" data-kt-bulkmore aria-haspopup="menu" aria-expanded="false">${t('more')}</button>` : ''}
          <button type="button" class="kt-btn kt-btn-g kt-btn-sm" data-kt-clearsel>${t('clear')}</button></div></th></tr>`;
      } else {
        head = `<tr>${chk ? `<th class="c-sel"><input type="checkbox" class="kt-chk" data-kt-all aria-label="${t('selAllPage')}" ${nSel && nSel === selItems.length ? 'checked' : ''} ${selItems.length ? '' : 'disabled'}></th>` : ''}${cols.map((c, ci) => {
          const cls = `${ci === 0 ? 'c-first' : ''} ${c.end ? 'end' : ''}`;
          if (!c.sort) return `<th class="${cls}" style="min-width:${c.min}px" scope="col">${esc(L(c.h))}</th>`;
          const on = S.sort && S.sort.k === c.k ? S.sort.dir : null;
          return `<th class="${cls}" style="min-width:${c.min}px" scope="col" aria-sort="${on === 'asc' ? 'ascending' : on === 'desc' ? 'descending' : 'none'}"><button type="button" class="kt-th-s" data-kt-sort="${c.k}" aria-label="${AR() ? 'ترتيب حسب ' : 'Sort by '}${esc(L(c.h))}">${esc(L(c.h))}${sortIcon(on)}</button></th>`;
        }).join('')}${util ? `<th class="c-ut" scope="col"><span class="kt-sr">${t('actions')}</span></th>` : ''}</tr>`;
      }
      const body = items.map((r) => {
        const id = idOf(r); const ok = canSel(r); const sel = ok && (S.sel.has(id) || S.selAll);
        return `<tr data-kt-id="${esc(id)}" class="${sel ? 'is-sel' : ''}">${chk ? `<td class="c-sel"><input type="checkbox" class="kt-chk" data-kt-row="${esc(id)}" aria-label="${t('select')} ${esc(cfg.label ? cfg.label(r) : id)}" ${sel ? 'checked' : ''} ${ok ? '' : 'disabled'}></td>` : ''}${cols.map((c, ci) => {
          const tag = c.rowHeader ? 'th' : 'td';
          return `<${tag} ${c.rowHeader ? 'scope="row" ' : ''}class="${ci === 0 ? 'c-first' : ''} ${c.end ? 'end' : ''}">${c.render ? c.render(r) : esc(r[c.k])}</${tag}>`;
        }).join('')}${utilCell(r)}</tr>`;
      }).join('');
      const rowlink = hasDrawer || cfg.href ? ' kt-rowlink' : '';
      return `${scroll ? scrollNote() : ''}<div class="kt-scroll ${scroll ? 'is-scroll' : ''}" style="--kt-first-start:${chk ? '40px' : '0px'}"><table class="kt-t${rowlink}" style="min-width:${budget}px"><caption>${esc(caption(total))}</caption><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
    }
    function utilCell(r) {
      const id = idOf(r);
      if (hasDrawer) return `<td class="c-ut"><button type="button" class="kt-kb" data-kt-open="${esc(id)}" aria-label="${t('open')} ${esc(cfg.drawer.title ? cfg.drawer.title(r) : id)}">${ic('right', 'mir')}</button></td>`;
      if (hasLink) return `<td class="c-ut"><a class="kt-kb" href="${esc(cfg.href(r))}" aria-label="${t('open')} ${esc(cfg.label ? cfg.label(r) : id)}">${ic('right', 'mir')}</a></td>`;
      if (hasKebab) return `<td class="c-ut"><button type="button" class="kt-kb" data-kt-kebab="${esc(id)}" aria-haspopup="menu" aria-expanded="false" aria-label="${t('actionsFor')} ${esc(cfg.label ? cfg.label(r) : id)}">${ic('dots', '', 18)}</button></td>`;
      return '';
    }
    const scrollNote = () => `<div class="kt-note">${ic('info')}${t('willScroll')}</div>`;
    function syncScroll() {
      const sc = $('.kt-scroll', card); const tbl = sc && $('table', sc);
      if (!tbl || S.state === 'loading') return;
      const need = tbl.getBoundingClientRect().width > sc.clientWidth + 0.5;
      if (need === sc.classList.contains('is-scroll')) return;
      sc.classList.toggle('is-scroll', need);
      const note = sc.previousElementSibling && sc.previousElementSibling.classList.contains('kt-note') ? sc.previousElementSibling : null;
      if (need && !note) sc.insertAdjacentHTML('beforebegin', scrollNote());
      if (!need && note) note.remove();
    }
    function groupHead(r, all, tag) {
      const d = cfg.group.date(r); const key = isoD(d);
      const n = all.filter((x) => isoD(cfg.group.date(x)) === key).length;
      const extra = cfg.group.total ? cfg.group.total(all.filter((x) => isoD(cfg.group.date(x)) === key)) : '';
      const lbl = dayLabel(d);
      return { key, html: `<${tag} class="${tag === 'h3' ? 'kt-dh' : 'kt-cards-g'}" aria-label="${esc(`${lbl}, ${noun(n)}`)}"><span aria-hidden="true">${esc(lbl)}</span>${tag === 'h3' ? `<span class="kt-dh-n" aria-hidden="true"><bdi dir="ltr">${fmtI(n)}</bdi>${extra ? ` · ${extra}` : ''}</span>` : ''}</${tag}>` };
    }
    function ledger(items, all) {
      const li = cfg.list; const g = grouped();
      let html = `<div class="kt-lh"><h2 class="kt-lh-t">${esc(noun(all.length))}</h2></div>`; let cur = null, open = false;
      items.forEach((r) => {
        if (g) { const hd = groupHead(r, all, 'h3'); if (hd.key !== cur) { if (open) html += '</ul>'; cur = hd.key; html += hd.html + '<ul class="kt-ll">'; open = true; } }
        else if (!open) { html += '<ul class="kt-ll">'; open = true; }
        const id = idOf(r);
        const inner = `<span class="kt-lr-m"><span class="kt-lr-t">${li.title(r)}</span>${li.sub ? `<span class="kt-lr-s">${li.sub(r, g)}</span>` : ''}${li.line3 && li.line3(r) ? `<span class="kt-lr-3">${li.line3(r)}</span>` : ''}</span>
          <span class="kt-lr-e">${li.value ? li.value(r) : ''}${li.status ? li.status(r) : ''}</span>`;
        const trigger = hasDrawer ? `<button type="button" class="kt-lr-a" data-kt-open="${esc(id)}">${inner}</button>`
          : cfg.href ? `<a class="kt-lr-a" href="${esc(cfg.href(r))}">${inner}</a>` : `<div class="kt-lr-a">${inner}</div>`;
        html += `<li class="kt-lr" data-kt-id="${esc(id)}">${trigger}${li.contact ? `<span class="kt-lr-ca">${li.contact(r)}</span>` : ''}</li>`;
      });
      if (open) html += '</ul>';
      return html;
    }
    function cards(items, all) {
      const cd = cfg.card; const g = grouped();
      let html = `<div class="kt-lh"><h2 class="kt-lh-t">${esc(noun(all.length))}</h2></div><div class="kt-cards">`; let cur = null;
      items.forEach((r) => {
        if (g) { const hd = groupHead(r, all, 'h3'); if (hd.key !== cur) { cur = hd.key; html += hd.html; } }
        const id = idOf(r);
        const meta = cd.meta ? cd.meta(r).filter((m) => m && m[1] != null && m[1] !== '') : [];
        const lb = cd.labels ? cd.labels(r) : [];
        const link = cfg.href ? `<a class="kt-rc-a" href="${esc(cfg.href(r))}" aria-label="${esc(cfg.label ? cfg.label(r) : id)}"></a>` : '';
        html += `<article class="kt-rc${cfg.href ? ' is-open' : ''}" data-kt-id="${esc(id)}">${link}
          <div class="kt-rc-h"><div class="kt-rc-m"><span class="kt-rc-tr"><span class="kt-rc-t">${cd.title(r)}</span>${!cd.value && cd.status ? cd.status(r) : ''}</span>${cd.sub ? `<span class="kt-rc-s">${cd.sub(r)}</span>` : ''}</div>
          ${cd.value ? `<div class="kt-rc-e">${cd.value(r)}${cd.status ? cd.status(r) : ''}</div>` : ''}
          ${hasKebab ? `<button type="button" class="kt-kb" data-kt-kebab="${esc(id)}" aria-haspopup="menu" aria-expanded="false" aria-label="${t('actionsFor')} ${esc(cfg.label ? cfg.label(r) : id)}">${ic('dots', '', 18)}</button>` : ''}</div>
          ${meta.length ? `<div class="kt-rc-meta">${meta.map(([l, v]) => `<span>${l ? `${esc(l)}: ` : ''}<b>${v}</b></span>`).join('')}</div>` : ''}
          ${lb.length ? lchips(lb) : ''}</article>`;
      });
      return html + '</div>';
    }
    function pager(total, pg) {
      const from = total ? pg.start + 1 : 0, to = Math.min(pg.start + S.per, total);
      const count = AR() ? `<bdi dir="ltr">${from}–${to}</bdi> من <bdi dir="ltr">${fmtI(total)}</bdi>` : `${from}–${to} of ${S.band === 'narrow' ? fmtI(total) : noun(total)}`;
      return `<nav class="kt-pg" aria-label="${t('pagination')}"><span class="kt-pg-c">${count}</span>
        <label class="kt-pg-r">${t('rpp')} <span class="kt-pg-rw"><select data-kt-per>${[10, 20, 50].map((n) => `<option ${n === S.per ? 'selected' : ''}>${n}</option>`).join('')}</select>${ic('chevron')}</span></label>
        <div class="kt-pg-n"><button type="button" class="kt-pg-b" data-kt-pg="-1" aria-label="${t('prevPage')}" ${S.page <= 1 ? 'disabled' : ''}>${ic('left', 'mir', 18)}</button>
        <span class="kt-pg-f" aria-label="${AR() ? `الصفحة ${S.page} من ${pg.pages}` : `Page ${S.page} of ${pg.pages}`}"><bdi dir="ltr"><b>${S.page}</b>/${pg.pages}</bdi></span>
        <button type="button" class="kt-pg-b" data-kt-pg="1" aria-label="${t('nextPage')}" ${S.page >= pg.pages ? 'disabled' : ''}>${ic('right', 'mir', 18)}</button></div></nav>`;
    }
    function skeleton() {
      const pgSk = pagerOn ? `<div class="kt-pg"><span class="kt-pg-c">${t('loading')}</span><div class="kt-pg-n"><button class="kt-pg-b" disabled aria-label="${t('prevPage')}">${ic('left', 'mir', 18)}</button><button class="kt-pg-b" disabled aria-label="${t('nextPage')}">${ic('right', 'mir', 18)}</button></div></div>` : '';
      if (S.band === 'narrow') {
        if (cfg.card) return `<div class="kt-lh"><span class="kt-sk" style="width:90px"></span></div><div class="kt-cards">${Array.from({ length: 4 }, () => `<div class="kt-rc"><div class="kt-rc-h"><div class="kt-rc-m"><span class="kt-sk" style="width:60%"></span><span class="kt-sk" style="width:40%;margin-block-start:6px"></span></div><div class="kt-rc-e"><span class="kt-sk" style="width:70px"></span><span class="kt-sk" style="width:56px;height:18px"></span></div></div><span class="kt-sk" style="width:80%"></span></div>`).join('')}</div>${pgSk}`;
        return `<div class="kt-lh"><span class="kt-sk" style="width:90px"></span></div><ul class="kt-ll">${Array.from({ length: 7 }, () => `<li class="kt-lr"><div class="kt-lr-a"><span class="kt-lr-m"><span class="kt-sk" style="width:120px"></span><span class="kt-sk" style="width:150px;margin-block-start:6px"></span></span><span class="kt-lr-e"><span class="kt-sk" style="width:84px"></span><span class="kt-sk" style="width:64px;height:18px"></span></span></div></li>`).join('')}</ul>${pgSk}`;
      }
      const cols = colsFor(S.band || 'wide'); const chk = showChk();
      return `<div class="kt-scroll"><table class="kt-t"><thead><tr>${chk ? '<th class="c-sel"></th>' : ''}${cols.map((c) => `<th class="${c.end ? 'end' : ''}" style="min-width:${c.min}px">${esc(L(c.h))}</th>`).join('')}${util ? '<th class="c-ut"></th>' : ''}</tr></thead><tbody>${Array.from({ length: type === 'T3' ? 3 : 8 }, () => `<tr>${chk ? '<td class="c-sel"><span class="kt-sk" style="width:16px;height:16px"></span></td>' : ''}${cols.map((c) => `<td class="${c.end ? 'end' : ''}"><span class="kt-sk" style="width:${c.end ? 90 : Math.min(c.min - 24, 120)}px;${c.end ? 'margin-inline-start:auto' : ''}"></span></td>`).join('')}${util ? '<td class="c-ut"></td>' : ''}</tr>`).join('')}</tbody></table></div>${pgSk}`;
    }
    function scrollToCard() { const top = card.getBoundingClientRect().top; if (top < 0) window.scrollBy({ top: top - 72 }); }
    function wire(all, pg) {
      const per = $('[data-kt-per]', card); if (per) per.onchange = () => { S.per = +per.value; S.page = 1; render(); };
      $$('[data-kt-pg]', card).forEach((b) => b.onclick = () => { S.page += +b.dataset.ktPg; render(); scrollToCard(); const nb = $(`[data-kt-pg="${b.dataset.ktPg}"]`, card); if (nb && !nb.disabled) nb.focus(); });
      $$('[data-kt-sort]', card).forEach((b) => b.onclick = (e) => {
        e.stopPropagation(); const k = b.dataset.ktSort; const c = COLMAP[k];
        if (S.sort && S.sort.k === k) S.sort.dir = S.sort.dir === 'asc' ? 'desc' : 'asc';
        else S.sort = { k, dir: c.sort === 'text' ? 'asc' : 'desc' };
        S.page = 1; clearSel(true); render(); const nb = $(`[data-kt-sort="${k}"]`, card); if (nb) nb.focus();
      });
      const a1 = $('[data-kt-all]', card);
      const selPage = pg.items.filter(canSel);
      if (a1) { const n = selPage.filter((r) => S.sel.has(idOf(r)) || S.selAll).length; a1.indeterminate = n > 0 && n < selPage.length;
        a1.onchange = () => { if (a1.checked) selPage.forEach((r) => S.sel.add(idOf(r))); else { selPage.forEach((r) => S.sel.delete(idOf(r))); S.selAll = false; } render(); }; }
      const sc = $('[data-kt-scope]', card); if (sc) sc.onclick = () => { S.selAll = true; render(); };
      const cs = $('[data-kt-clearsel]', card); if (cs) cs.onclick = () => clearSel();
      $$('[data-kt-bulk]', card).forEach((b) => b.onclick = () => doBulk(cfg.bulk[+b.dataset.ktBulk], b, all));
      const bm = $('[data-kt-bulkmore]', card); if (bm) bm.onclick = () => openMenu(bm, cfg.bulk.slice(3).map((b) => ({ label: L(b.label), icon: b.icon, danger: b.danger, run: () => doBulk(b, bm, all) })));
      card.onclick = (e) => {
        const lc = e.target.closest('[data-kt-lc]'); if (lc) { e.preventDefault(); e.stopPropagation(); openLabels(lc); return; }
        const kb = e.target.closest('[data-kt-kebab]'); if (kb) { e.preventDefault(); e.stopPropagation(); openKebab(kb); return; }
        const cb = e.target.closest('[data-kt-row]'); if (cb) { e.stopPropagation(); toggleSel(cb.dataset.ktRow, e.shiftKey, all); return; }
        const op = e.target.closest('[data-kt-open]');
        const rowEl = e.target.closest('tr[data-kt-id]');
        if (!op && !rowEl) return;
        if (!op && e.target.closest('a[href], button, select, input')) return;
        if (e.metaKey || e.ctrlKey) return;
        const id = (op || rowEl).dataset.ktOpen || rowEl.dataset.ktId;
        if (S.selMode && rowEl) { e.preventDefault(); toggleSel(id, false, all); return; }
        if (hasDrawer) { e.preventDefault(); openDrawer(id, op || $('[data-kt-open]', rowEl)); return; }
        if (cfg.href && rowEl) { const r = all.find((x) => idOf(x) === id); if (r) location.href = cfg.href(r); }
      };
      if (cfg.wire) cfg.wire(card, api);
    }
    function find(id) { return (cfg.all ? cfg.all() : cfg.rows()).find((r) => String(idOf(r)) === String(id)); }
    function openKebab(btn) {
      const r = find(btn.dataset.ktKebab); if (!r) return;
      const items = cfg.actions(r).map((a) => a.sep ? a : ({ label: L(a.label), icon: a.icon, danger: a.danger, href: a.href, run: () => runAct(a, btn, () => a.run(r, api)) }));
      openMenu(btn, items, cfg.label ? cfg.label(r) : String(idOf(r)));
    }
    function openLabels(btn) {
      closePop(); const r = find(btn.dataset.ktLc); if (!r) return;
      const list = cfg.labelsOf ? cfg.labelsOf(r) : r.labels || [];
      const p = document.createElement('div'); p.className = 'kt-pop kt-layer'; p.style.width = '240px'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', btn.getAttribute('aria-label'));
      p.innerHTML = `<div class="kt-pop-h" style="padding-block-end:8px">${AR() ? 'التصنيفات' : 'Labels'}</div><div class="kt-pop-chips" tabindex="-1">${list.map((l) => `<span class="kt-lchip">${esc(l)}</span>`).join('')}</div>`;
      document.body.appendChild(p); place(p, btn, 'start'); UI.pop = p; UI.popTrigger = btn; btn.setAttribute('aria-expanded', 'true');
      setTimeout(() => { const f = $('.kt-pop-chips', p); if (f) f.focus(); }, 0);
    }

    function renderEnd() {
      const host = endHost(); if (!host) return;
      let fe = $(`.kt-end[data-kt-for="${uid}"]`, host);
      if (!fe) { fe = document.createElement('div'); fe.className = 'kt-end'; fe.dataset.ktFor = uid; host.appendChild(fe); }
      const narrow = S.band === 'narrow';
      const sortable = COLS.filter((c) => c.sort);
      const vis = colsFor(S.band || 'wide').length;
      const sel = hasBulk && !narrow && touch();
      const cl = vis < COLS.length ? (AR() ? `الأعمدة، ${vis} من ${COLS.length} معروضة` : `Columns, ${vis} of ${COLS.length} shown`) : t('columns');
      const cur = S.sort && COLMAP[S.sort.k];
      fe.innerHTML =
        (sel ? `<button type="button" class="kt-fe" data-kt-select>${S.selMode ? t('selectAll') : t('select')}</button>` : '') +
        (narrow && sortable.length ? `<button type="button" class="kt-sort" data-kt-sortchip aria-haspopup="dialog">${ic('arrows')}<span class="k">${t('sort')}:</span> <span>${cur ? esc(sortName(cur, S.sort.dir)) : '—'}</span>${ic('chevron')}</button>` : '') +
        (picker && !narrow ? `<button type="button" class="kt-fe" data-kt-cols aria-haspopup="dialog" aria-expanded="false" aria-label="${cl}">${ic('cols')}<span>${t('columns')}</span>${vis < COLS.length ? `<span class="n"><bdi dir="ltr">${vis}/${COLS.length}</bdi></span>` : ''}</button>` : '') +
        (cfg.onExport && !narrow ? `<button type="button" class="kt-fe" data-kt-export aria-label="${esc(L(cfg.exportLabel) || t('exportB'))}">${ic('upload')}<span>${t('exportB')}</span></button>` : '');
      fe.hidden = !fe.innerHTML;
      const c = $('[data-kt-cols]', fe); if (c) c.onclick = () => openColumns(c);
      const x = $('[data-kt-export]', fe); if (x) x.onclick = () => cfg.onExport();
      const s = $('[data-kt-sortchip]', fe); if (s) s.onclick = () => openSortSheet(s);
      const se = $('[data-kt-select]', fe); if (se) se.onclick = () => { if (!S.selMode) enterSelMode(); else { pageSlice(rows()).items.forEach((r) => S.sel.add(idOf(r))); render(); } };
    }
    function openSortSheet(btn) {
      const opts = [];
      COLS.filter((c) => c.sort).forEach((c) => {
        const first = c.sort === 'text' ? 'asc' : 'desc';
        [first, first === 'asc' ? 'desc' : 'asc'].forEach((dir) => opts.push({ label: `${L(c.h)} · ${sortName(c, dir)}`, on: S.sort && S.sort.k === c.k && S.sort.dir === dir, run: () => { S.sort = { k: c.k, dir }; S.page = 1; clearSel(true); render(); } }));
      });
      openSheet(t('sortBy'), opts, btn, true);
    }
    function openColumns(btn, opts = {}) {
      if (UI.popTrigger === btn && !opts.restore) { closePop(); return; }
      const keep = UI.pop && $('.kt-pop-l', UI.pop) ? $('.kt-pop-l', UI.pop).scrollTop : 0;
      closePop();
      const band = S.band === 'narrow' ? 'medium' : S.band;
      const keys = colsFor(band).map((c) => c.k);
      const { order, show } = colPrefs(band);
      const over = !!$('.kt-scroll.is-scroll', card);
      const isDef = order.join() === COLS.map((c) => c.k).join() && [...show].sort().join() === [...DEF[band]].sort().join();
      const n = order.length;
      const p = document.createElement('div'); p.className = 'kt-pop kt-layer'; p.style.width = '300px'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', t('columns'));
      p.innerHTML = `<div class="kt-pop-h">${t('columns')}</div><p class="kt-pop-sub">${t('colsHelper')}</p><ul class="kt-pop-l">${order.map((k, i) => { const c = COLMAP[k]; const lab = esc(L(c.h)); return `<li class="kt-col-r" data-k="${k}"><button type="button" class="kt-col-g" data-grip="${k}" aria-haspopup="menu" aria-expanded="false" aria-label="${t('moveCol')} ${lab}" aria-describedby="ktPos-${k} ktHow">${ic('grip', '', 18)}</button><span class="kt-sr" id="ktPos-${k}">${AR() ? `الموضع ${i + 1} من ${n}` : `Position ${i + 1} of ${n}`}</span><label class="kt-pop-o ${c.lock ? 'dis' : ''}"><input type="checkbox" class="kt-chk" data-col="${k}" ${keys.includes(k) ? 'checked' : ''} ${c.lock ? 'disabled' : ''}><span>${lab}</span>${c.lock ? `<span class="hint">${t('alwaysShown')}</span>` : keys.includes(k) ? '' : `<span class="hint" aria-hidden="true">${t('hiddenCol')}</span>`}</label></li>`; }).join('')}</ul><p class="kt-sr" id="ktHow">${t('dragHow')}</p><div class="kt-pop-f">${over ? `<p class="kt-pop-fn">${t('willScroll')}</p>` : ''}<button type="button" class="kt-btn kt-btn-g kt-btn-sm" data-reset ${isDef ? 'disabled' : ''}>${t('reset')}</button></div>`;
      document.body.appendChild(p); place(p, btn, 'end'); UI.pop = p; UI.popTrigger = btn; btn.setAttribute('aria-expanded', 'true');
      const list = $('.kt-pop-l', p); if (keep) list.scrollTop = keep;
      const curOrder = () => $$('.kt-col-r', list).map((li) => li.dataset.k);
      const curShow = () => $$('[data-col]', list).filter((x) => x.checked).map((x) => x.dataset.col);
      const rebuild = (focusSel, msg) => { render(); const nb = $(`.kt-end[data-kt-for="${uid}"] [data-kt-cols]`, endHost()); if (nb) openColumns(nb, { restore: focusSel }); if (msg) announce(msg); };
      const commit = (focusSel, msg) => { saveCols(band, curOrder(), curShow()); rebuild(focusSel, msg); };
      $$('[data-col]', list).forEach((cb) => cb.onchange = () => { const k = cb.dataset.col; const lab = L(COLMAP[k].h); commit(`[data-col="${k}"]`, cb.checked ? (AR() ? `تم إظهار ${lab}` : `${lab} shown`) : (AR() ? `تم إخفاء ${lab}` : `${lab} hidden`)); });
      const moved = (k) => { const i = curOrder().indexOf(k); const lab = L(COLMAP[k].h); return AR() ? `نُقل ${lab} إلى الموضع ${i + 1} من ${n}` : `${lab} moved to position ${i + 1} of ${n}`; };
      const MOVES = {
        up: (li) => li.previousElementSibling && (() => list.insertBefore(li, li.previousElementSibling)),
        down: (li) => li.nextElementSibling && (() => list.insertBefore(li.nextElementSibling, li)),
        top: (li) => li.previousElementSibling && (() => list.insertBefore(li, list.firstElementChild)),
        bottom: (li) => li.nextElementSibling && (() => list.appendChild(li))
      };
      const doMove = (k, how) => { const li = $(`.kt-col-r[data-k="${k}"]`, list); const fn = li && MOVES[how](li); if (!fn) return false; fn(); commit(`[data-grip="${k}"]`, moved(k)); return true; };
      let mv = null;
      const closeMv = (refocus) => { if (!mv) return; const k = mv.dataset.for; mv.remove(); mv = null; const g = $(`[data-grip="${k}"]`, list); if (g) { g.setAttribute('aria-expanded', 'false'); if (refocus) g.focus(); } };
      const openMv = (g) => {
        closeMv(false); const k = g.dataset.grip; const li = g.closest('.kt-col-r');
        const items = [['up', 'mvUp', !li.previousElementSibling], ['down', 'mvDown', !li.nextElementSibling], ['top', 'mvTop', !li.previousElementSibling], ['bottom', 'mvBottom', !li.nextElementSibling]];
        mv = document.createElement('div'); mv.className = 'kt-menu'; mv.dataset.for = k; mv.setAttribute('role', 'menu'); mv.setAttribute('aria-label', g.getAttribute('aria-label')); mv.style.minWidth = '168px';
        mv.innerHTML = items.map(([how, key, off]) => `<button type="button" role="menuitem" tabindex="-1" data-mv="${how}" ${off ? 'aria-disabled="true"' : ''}>${t(key)}</button>`).join('');
        p.appendChild(mv); place(mv, g, 'start'); g.setAttribute('aria-expanded', 'true');
        const its = () => $$('[role="menuitem"]', mv);
        mv.onclick = (e) => { e.stopPropagation(); const b = e.target.closest('[data-mv]'); if (!b || b.getAttribute('aria-disabled') === 'true') return; const how = b.dataset.mv; mv.remove(); mv = null; if (!doMove(k, how)) { const gg = $(`[data-grip="${k}"]`, list); if (gg) { gg.setAttribute('aria-expanded', 'false'); gg.focus(); } } };
        mv.onkeydown = (e) => {
          const l = its(); const i = l.indexOf(document.activeElement); let j = null;
          if (e.key === 'ArrowDown') j = (i + 1) % l.length; else if (e.key === 'ArrowUp') j = (i - 1 + l.length) % l.length;
          else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = l.length - 1;
          else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); closeMv(true); return; }
          if (j !== null) { e.preventDefault(); e.stopPropagation(); l[j].focus(); }
        };
        const first = its().find((b) => b.getAttribute('aria-disabled') !== 'true') || its()[0]; first.focus();
      };
      let eat = false;
      p.addEventListener('pointerdown', (e) => { eat = false; if (mv && !mv.contains(e.target) && !e.target.closest(`[data-grip="${mv.dataset.for}"]`)) { closeMv(false); eat = !e.target.closest('[data-grip]'); } });
      p.addEventListener('click', (e) => { if (!eat) return; eat = false; e.preventDefault(); e.stopPropagation(); }, true);
      list.addEventListener('scroll', () => { if (!mv) return; const had = mv.contains(document.activeElement), k = mv.dataset.for; closeMv(false); if (had) { const g = $(`[data-grip="${k}"]`, list); if (g) g.focus({ preventScroll: true }); } }, { passive: true });
      $$('[data-grip]', list).forEach((g) => {
        let dragged = false;
        g.onclick = (e) => { e.stopPropagation(); if (dragged) { dragged = false; return; } if (mv && mv.dataset.for === g.dataset.grip) closeMv(true); else openMv(g); };
        g.onkeydown = (e) => { const how = { ArrowUp: 'up', ArrowDown: 'down', Home: 'top', End: 'bottom' }[e.key]; if (!how) return; e.preventDefault(); closeMv(false); doMove(g.dataset.grip, how); };
        g.onpointerdown = (e) => {
          if (e.button !== 0) return; e.preventDefault(); g.focus({ preventScroll: true });
          const li = g.closest('.kt-col-r'); const start = curOrder().join(); const y0 = e.clientY; let live = false;
          const move = (ev) => {
            if (!live) { if (Math.abs(ev.clientY - y0) < 4) return; live = true; closeMv(false); li.classList.add('is-drag'); list.classList.add('is-sorting'); }
            const sibs = $$('.kt-col-r', list).filter((x) => x !== li); let before = null;
            for (const s of sibs) { const r = s.getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { before = s; break; } }
            if (before !== li.nextElementSibling) { if (before) list.insertBefore(li, before); else list.appendChild(li); }
          };
          const ac = new AbortController();
          const end = () => { ac.abort(); li.classList.remove('is-drag'); list.classList.remove('is-sorting'); if (live) dragged = true; if (curOrder().join() !== start) commit(`[data-grip="${g.dataset.grip}"]`, moved(g.dataset.grip)); };
          document.addEventListener('pointermove', move, { signal: ac.signal }); document.addEventListener('pointerup', end, { signal: ac.signal }); document.addEventListener('pointercancel', end, { signal: ac.signal });
        };
      });
      $('[data-reset]', p).onclick = (e) => { e.stopPropagation(); S.cols[band] = null; try { localStorage.removeItem(colKey(band)); } catch (err) {} rebuild('input:not(:disabled)', AR() ? 'تمت استعادة الأعمدة الافتراضية' : 'Columns reset to default'); };
      if (opts.restore) { const again = p.querySelector(opts.restore); if (again) again.focus(); }
      else setTimeout(() => { const f = p.querySelector('input:not(:disabled)'); if (f) f.focus(); }, 0);
    }

    function toggleSel(id, range, all) {
      const ids = all.map((r) => String(idOf(r))); const i = ids.indexOf(String(id));
      if (range && S.lastIdx != null) { const [a, b] = [Math.min(S.lastIdx, i), Math.max(S.lastIdx, i)]; all.slice(a, b + 1).filter(canSel).forEach((r) => S.sel.add(String(idOf(r)))); }
      else if (S.sel.has(id)) { S.sel.delete(id); S.selAll = false; } else S.sel.add(id);
      S.lastIdx = i; render(); announce(AR() ? `تم تحديد ${S.sel.size}` : `${S.sel.size} selected`);
      const again = $(`[data-kt-row="${id}"]`, card); if (again) again.focus();
    }
    function enterSelMode() { S.selMode = true; render(); announce(AR() ? 'وضع التحديد مفعّل. اضغط على العناصر لتحديدها.' : 'Select mode on. Tap items to select them.'); const f = $('[data-kt-row]', card); if (f) f.focus(); }
    function clearSel(silent) {
      const had = S.sel.size || S.selAll || S.selMode;
      S.sel.clear(); S.selAll = false; S.selMode = false; S.lastIdx = null;
      if (!silent) { render(); if (had) announce(t('selCleared')); }
    }
    function doBulk(b, trigger, all) {
      const ids = S.selAll ? all.filter(canSel).map(idOf) : [...S.sel]; const n = ids.length;
      runAct(b, trigger, () => { b.run(ids, n, api); clearSel(); });
    }
    let bb = null;
    function renderBB() {
      const on = hasBulk && S.selMode && S.band !== 'narrow' && S.state === 'loaded';
      if (!on) { if (bb) { bb.remove(); bb = null; } document.body.classList.toggle('kt-has-bb', instances.some((x) => x !== api && x._bb())); return; }
      if (!bb) { bb = document.createElement('div'); bb.className = 'kt-bb kt-layer'; bb.setAttribute('role', 'region'); document.body.appendChild(bb); }
      document.body.classList.add('kt-has-bb');
      const all = rows(); const total = all.length; const pg = pageSlice(all);
      const n = S.selAll ? all.filter(canSel).length : S.sel.size; const pageAll = pg.items.filter(canSel).every((r) => S.sel.has(idOf(r)));
      bb.setAttribute('aria-label', AR() ? 'التحديد' : 'Selection');
      bb.innerHTML = `<div class="kt-bb-c"><span class="n" aria-live="polite">${S.selAll ? (AR() ? `تم تحديد الكل (${fmtI(total)})` : `All ${fmtI(total)} selected`) : (AR() ? `تم تحديد ${fmtI(n)}` : `${fmtI(n)} selected`)}</span>${!S.selAll && pageAll && total > pg.items.length ? `<button type="button" class="lk" data-bb-all>${AR() ? `تحديد كل النتائج (${fmtI(total)})` : `Select all ${noun(total)}`}</button>` : ''}</div>
        <button type="button" class="kt-btn kt-btn-p kt-btn-sm" data-bb-0 ${n ? '' : 'disabled'}>${esc(L(cfg.bulk[0].label))}</button>
        ${cfg.bulk.length > 1 ? `<button type="button" class="kt-btn kt-btn-g kt-btn-sm" data-bb-more ${n ? '' : 'disabled'} aria-haspopup="dialog">${t('more')}</button>` : ''}
        <button type="button" class="kt-btn kt-btn-g kt-btn-sm" data-bb-x>${t('cancel')}</button>`;
      const a = $('[data-bb-all]', bb); if (a) a.onclick = () => { S.selAll = true; render(); };
      $('[data-bb-0]', bb).onclick = (e) => doBulk(cfg.bulk[0], e.currentTarget, all);
      const m = $('[data-bb-more]', bb); if (m) m.onclick = () => openSheet(AR() ? `تم تحديد ${fmtI(n)}` : `${fmtI(n)} selected`, cfg.bulk.slice(1).map((b) => ({ label: L(b.label), icon: b.icon, danger: b.danger, run: () => doBulk(b, m, all) })), m);
      $('[data-bb-x]', bb).onclick = () => { clearSel(); announce(AR() ? 'تم إيقاف وضع التحديد' : 'Select mode off'); };
    }

    let dw = null, scrim = null, lastTrigger = null;
    const dockTarget = () => cfg.dockTarget || card.closest('main') || card.parentElement;
    function drawerMode() {
      const vw = document.documentElement.clientWidth;
      if (vw < 768) return 'sheet';
      const tg = dockTarget(); const cs = getComputedStyle(tg);
      const docked = S.mode === 'dock' ? 480 : 0;
      const inner = tg.getBoundingClientRect().width - parseFloat(cs.paddingInlineStart) - parseFloat(cs.paddingInlineEnd) + docked;
      return inner - 480 >= BUDGET.medium && cfg.dock !== false ? 'dock' : 'overlay';
    }
    function openDrawer(id, trigger) {
      lastTrigger = trigger || lastTrigger; S.active = String(id);
      if (!dw) {
        scrim = document.createElement('div'); scrim.className = 'kt-dw-scrim kt-layer'; scrim.hidden = true; scrim.onclick = closeDrawer;
        dw = document.createElement('aside'); dw.className = 'kt-dw kt-layer'; dw.tabIndex = -1; dw.setAttribute('aria-labelledby', `ktDwT-${uid}`);
        document.body.append(scrim, dw);
      }
      applyMode(drawerMode()); renderDrawer();
      if (cfg.drawer.param) { const u = new URL(location.href); u.searchParams.set(cfg.drawer.param, id); history.replaceState(null, '', u); }
      setTimeout(() => { const h = $(`#ktDwT-${uid}`); if (h) h.focus(); }, 0);
    }
    function applyMode(m) {
      S.mode = m; dw.hidden = false; dw.className = 'kt-dw kt-layer m-' + m;
      const modal = m !== 'dock';
      dw.setAttribute('role', modal ? 'dialog' : 'region');
      if (modal) dw.setAttribute('aria-modal', 'true'); else dw.removeAttribute('aria-modal');
      scrim.hidden = m !== 'overlay';
      const tg = dockTarget();
      if (m === 'dock') { tg.classList.add('kt-dock-target'); tg.style.setProperty('--kt-dock-pad', getComputedStyle(tg).paddingInlineEnd); document.documentElement.classList.add('kt-docked'); }
      else { document.documentElement.classList.remove('kt-docked'); }
      document.documentElement.style.overflow = modal ? 'hidden' : '';
      setTimeout(() => { checkBand(); markActive(); }, 0);
    }
    function closeDrawer() {
      if (!S.active) return;
      closeConfirm(); S.active = null; S.mode = null;
      dw.hidden = true; scrim.hidden = true; document.documentElement.style.overflow = ''; document.documentElement.classList.remove('kt-docked');
      if (cfg.drawer.param) { const u = new URL(location.href); u.searchParams.delete(cfg.drawer.param); history.replaceState(null, '', u); }
      markActive(); setTimeout(checkBand, 0);
      setTimeout(() => { const back = lastTrigger && document.contains(lastTrigger) ? lastTrigger : $('[data-kt-open]', card); if (back) back.focus(); }, 0);
    }
    function walk(dir) {
      const all = rows(); const i = all.findIndex((r) => String(idOf(r)) === S.active);
      const j = i + dir; if (i < 0 || j < 0 || j >= all.length || dir === 0) return;
      const r = all[j]; S.active = String(idOf(r));
      const pageOf = Math.floor(j / S.per) + 1; if (pagerOn && pageOf !== S.page) { S.page = pageOf; render(); }
      renderDrawer(); markActive(true);
      if (cfg.drawer.param) { const u = new URL(location.href); u.searchParams.set(cfg.drawer.param, S.active); history.replaceState(null, '', u); }
      announce(`${j + 1} / ${all.length}, ${cfg.drawer.announce ? cfg.drawer.announce(r) : S.active}`);
    }
    function markActive(scroll) {
      $$('[data-kt-id].is-act', card).forEach((x) => x.classList.remove('is-act'));
      $$('[aria-current]', card).forEach((x) => x.removeAttribute('aria-current'));
      if (!S.active) return;
      const el = $(`[data-kt-id="${CSS.escape(S.active)}"]`, card); if (!el) return;
      el.classList.add('is-act');
      const a = $('[data-kt-open]', el); if (a) { a.setAttribute('aria-current', 'true'); lastTrigger = a; }
      if (scroll && S.mode !== 'sheet') el.scrollIntoView({ block: 'nearest' });
    }
    function renderDrawer() {
      const all = rows(); const i = all.findIndex((r) => String(idOf(r)) === S.active);
      const r = find(S.active); if (!r) { closeDrawer(); return; }
      const d = cfg.drawer;
      const pos = i >= 0 ? (AR() ? `<bdi dir="ltr">${i + 1}</bdi> من <bdi dir="ltr">${fmtI(all.length)}</bdi>` : `${i + 1} of ${fmtI(all.length)}`) : '';
      const acts = d.actions ? d.actions(r).filter(Boolean) : [];
      const full = d.full ? d.full(r) : null;
      dw.innerHTML = `<div class="kt-dw-h"><div class="kt-dw-tt"><h2 id="ktDwT-${uid}" tabindex="-1">${esc(d.title(r))}</h2><span class="kt-dw-pos">${pos}</span></div>
        <div class="kt-dw-nav" style="display:flex">
        <button type="button" class="kt-ibtn" data-dw="-1" aria-label="${t('prev')}" data-tip="${t('prev')} (↑)" ${i <= 0 ? 'disabled' : ''}>${ic('up', i <= 0 ? 'q' : '', 18)}</button>
        <button type="button" class="kt-ibtn" data-dw="1" aria-label="${t('next')}" data-tip="${t('next')} (↓)" ${i < 0 || i >= all.length - 1 ? 'disabled' : ''}>${ic('chevron', i < 0 || i >= all.length - 1 ? 'q' : '', 18)}</button></div>
        ${full ? `<a class="kt-ibtn" href="${esc(full)}" aria-label="${t('openFull')}" data-tip="${t('openFull')}">${ic('ext', '', 18)}</a>` : ''}
        <span class="kt-dw-sep"></span><button type="button" class="kt-ibtn kt-dw-x" data-dw-x aria-label="${t('close')}">${ic('x', '', 18)}</button></div>
        <div class="kt-dw-b">${d.body(r, api)}</div>
        ${acts.length ? `<div class="kt-dw-f">${acts.map((a, k) => `<button type="button" class="kt-btn ${a.kind === 'p' ? 'kt-btn-p' : a.kind === 'd' ? 'kt-btn-do' : 'kt-btn-o'}" data-dw-act="${k}">${esc(L(a.label))}</button>`).join('')}</div>` : ''}`;
      $$('[data-dw]', dw).forEach((b) => b.onclick = () => walk(+b.dataset.dw));
      $('[data-dw-x]', dw).onclick = closeDrawer;
      $$('[data-dw-act]', dw).forEach((b) => b.onclick = () => { const a = acts[+b.dataset.dwAct]; runAct(a, b, () => a.run(r, api)); });
      dw.onclick = (e) => { const c = e.target.closest('[data-copy]'); if (c) { if (navigator.clipboard) navigator.clipboard.writeText(c.dataset.copy).catch(() => {}); toast(t('copied')); } };
      if (d.wire) d.wire(dw, r, api);
    }

    function checkBand() {
      const w = card.clientWidth; if (!w) return;
      const band = w >= BUDGET.wide ? 'wide' : w >= BUDGET.medium ? 'medium' : 'narrow';
      if (band !== S.band) {
        const prev = S.band; S.band = band;
        if (band === 'narrow' && prev && (S.sel.size || S.selMode)) { clearSel(true); announce(t('selCleared')); }
        closePop(); render(); if (cfg.onBand) cfg.onBand(band);
      } else if (S.state === 'loaded' && band !== 'narrow') syncScroll();
    }
    const ro = new ResizeObserver(() => checkBand()); ro.observe(card);
    const onResize = () => { checkBand(); if (!S.active || !dw) return; const m = drawerMode(); if (m !== S.mode) { applyMode(m); renderDrawer(); } };
    window.addEventListener('resize', onResize);
    const onKey = (e) => {
      const tg = e.target && e.target.nodeType === 1 ? e.target : document.body;
      const typing = tg.matches('input[type=text], input[type=search], input:not([type]), textarea, select, [contenteditable]');
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') {
        if (UI.sheet) { e.preventDefault(); closeSheet(); return; }
        if (UI.pop) { e.preventDefault(); const tr = closePop(); if (tr) tr.focus(); return; }
        if (UI.cf) { e.preventDefault(); closeConfirm(); return; }
        if (S.active) { e.preventDefault(); closeDrawer(); return; }
        if ((S.sel.size || S.selMode) && card.contains(tg)) { e.preventDefault(); clearSel(); return; }
      }
      const scoped = (dw && dw.contains(tg)) || card.contains(tg);
      if (S.active && scoped && !typing && !UI.pop && !UI.sheet && !UI.cf && !e.altKey && !e.ctrlKey && !e.metaKey) {
        if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); walk(1); return; }
        if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); walk(-1); return; }
      }
      if (e.key === 'Tab' && S.active && S.mode !== 'dock' && !UI.pop && !UI.sheet && !UI.cf && dw) {
        const l = $$('a[href], button:not(:disabled), input:not(:disabled), select', dw).filter((x) => x.offsetParent !== null);
        if (!l.length) return; const f = l[0], la = l[l.length - 1];
        if (!dw.contains(document.activeElement)) { e.preventDefault(); f.focus(); return; }
        if (e.shiftKey && (document.activeElement === f || document.activeElement.tagName === 'H2')) { e.preventDefault(); la.focus(); }
        else if (!e.shiftKey && document.activeElement === la) { e.preventDefault(); f.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);

    const api = {
      render: () => { if (S.band) render(); else checkBand(); },
      reset: () => { S.page = 1; clearSel(true); if (S.band) render(); else checkBand(); },
      setState: (v) => { S.state = v; if (v !== 'loaded') clearSel(true); if (S.band) render(); },
      open: (id) => { const r = find(id); if (r && hasDrawer) openDrawer(String(idOf(r))); },
      close: closeDrawer, refreshDrawer: () => { if (S.active) renderDrawer(); },
      band: () => S.band, budgets: () => ({ ...BUDGET }), state: () => S.state,
      _bb: () => !!bb,
      destroy: () => {
        ro.disconnect(); window.removeEventListener('resize', onResize); document.removeEventListener('keydown', onKey);
        if (S.active) closeDrawer(); if (dw) { dw.remove(); scrim.remove(); } if (bb) { bb.remove(); bb = null; }
        const host = endHost(); const fe = host && $(`.kt-end[data-kt-for="${uid}"]`, host); if (fe) fe.remove();
        card.onclick = null; card.innerHTML = ''; const i = instances.indexOf(api); if (i > -1) instances.splice(i, 1);
      }
    };
    instances.push(api);
    checkBand();
    if (cfg.drawer && cfg.drawer.param) { const q = new URLSearchParams(location.search).get(cfg.drawer.param); if (q) setTimeout(() => api.open(q), 0); }
    return api;
  }

  window.KTable = { mount, toast, announce, h: { esc, ic, L, money, moneyTxt, fmtI, fmtA, fDate, fTime, isoD, chip, two, ltr, df, sec, grid, labels, lchips, ind, ellipsis: (v, w) => `<span class="kt-ell" style="--kt-ell:${w || 200}px" title="${esc(v)}">${esc(v)}</span>` } };
})();
