import { store } from './config.js';
// Studio OS — English / Arabic strings
export const STR = {
  en: {
    app: 'Studio OS', tagline: 'Photo & video studio system',
    dashboard: 'Dashboard', leads: 'Leads', onboarding: 'Onboarding', production: 'Production', revisions: 'Revisions', finances: 'Finances', settings: 'Settings',
    home: 'Home', money: 'Money',
    signin: 'Sign in', signout: 'Sign out', username: 'Username', password: 'Password', create_account: 'Create my account', setup_title: 'Create your Studio OS account', setup_hint: 'Account setup is open for a short time. Pick a username and a password of 10+ characters.', setup_closed: 'Sign in with your Studio OS username and password.',
    bad_login: 'Username or password is not right.',
    add_lead: 'Add lead', new_lead: 'New lead', save: 'Save', cancel: 'Cancel', delete: 'Delete', close: 'Close', edit: 'Edit', add: 'Add',
    title: 'Project title', client_name: 'Client name', company: 'Company', email: 'Email', phone: 'Phone / WhatsApp', service: 'Service', source: 'Source', notes: 'Notes',
    shoot_date: 'Shoot date', deadline: 'Delivery deadline', location: 'Location', price: 'Price', currency: 'Currency', deposit_pct: 'Deposit %', revision_limit: 'Included revision rounds', extra_round_fee: 'Extra round fee', delivery_days: 'Delivery (days)',
    stage_new: 'New', stage_contacted: 'Contacted', stage_quoted: 'Quoted', stage_booked: 'Booked', stage_lost: 'Lost',
    status_brief: 'Brief', status_planning: 'Planning', status_shoot: 'Shoot', status_editing: 'Editing', status_review: 'Client review', status_delivered: 'Delivered', status_done: 'Done',
    svc_event: 'Event', svc_corporate: 'Corporate', svc_brand: 'Brand', svc_wedding: 'Wedding', svc_product: 'Product', svc_editing: 'Photo/video editing', svc_other: 'Other',
    src_website: 'Website', src_instagram: 'Instagram', src_whatsapp: 'WhatsApp', src_referral: 'Referral', src_repeat: 'Repeat client', src_other: 'Other',
    ob_brief: 'Brief received', ob_quote_sent: 'Quote sent', ob_quote_ok: 'Quote accepted', ob_terms: 'Terms agreed (revisions, delivery, deposit)', ob_deposit: 'Deposit paid', ob_plan: 'Shot list / plan ready', ob_date: 'Shoot date confirmed', ob_portal: 'Client page link sent',
    details: 'Details', deliverables: 'Deliverables', feedback: 'Feedback', client_page: 'Client page',
    open_leads: 'Open leads', booked_month: 'Booked this month', in_production: 'In production', waiting_client: 'Waiting on client', income_month: 'Income this month', outstanding: 'Still to collect',
    upcoming: 'Upcoming shoots & deadlines', attention: 'Needs your attention', nothing: 'Nothing here yet.',
    att_new_lead: 'New lead, not contacted yet', att_changes: 'Client asked for changes', att_overdue: 'Deadline passed', att_brief: 'Client sent the brief',
    deliverable_title: 'Deliverable', kind: 'Type', link: 'Link (Drive, YouTube, Vimeo, WeTransfer…)', version: 'Version',
    k_photos: 'Photos', k_video: 'Video', k_reel: 'Reel', k_album: 'Album', k_other: 'Other',
    d_in_progress: 'In progress', d_ready: 'Waiting for client', d_changes: 'Changes requested', d_approved: 'Approved',
    send_review: 'Send for review', new_version: 'Upload new version', rounds: 'Rounds', rounds_of: '{a} of {b}',
    reply: 'Reply to client', send: 'Send', client: 'Client', studio: 'Studio',
    portal_off: 'The client page is off. Turn it on to share it.', portal_on: 'Client page is on', turn_on: 'Turn on', turn_off: 'Turn off', copy_link: 'Copy link', copy_wa: 'Copy WhatsApp message', open_page: 'Open page', new_link: 'Make a new link',
    copied: 'Copied', saved: 'Saved', deleted: 'Deleted',
    wa_msg: 'Hi {name}, this is your project page for "{title}". You can send your brief, watch the drafts and approve or ask for changes here: {link}',
    income: 'Income', expense: 'Expense', profit: 'Profit', add_txn: 'Add entry', category: 'Category', amount: 'Amount', date: 'Date', status: 'Status', paid: 'Paid', due: 'Due', project: 'Project', none: '—',
    month: 'Month', per_project: 'Per project', collected: 'Collected', remaining: 'Remaining',
    rev_queue: 'Change requests to work on', rev_all: 'All deliverables and rounds', limit_reached: 'All included rounds used',
    language: 'Language', package: 'Package from your price list', no_package: 'Custom price', price_list: 'Price list (EGP)', per_hour: 'per hour', hours: 'Hours', export: 'Download backup (JSON)', demo_banner: 'Demo mode: sample data, saved only in this browser.', reset_demo: 'Reset demo data',
    confirm_delete: 'Delete this? This cannot be undone.', move: 'Move', lost_reason: 'Why lost?',
    brief: 'Brief', brief_none: 'The client has not sent the brief yet.',
    b_goal: 'What is the shoot for?', b_when: 'Date and time', b_where: 'Location', b_must: 'Must-have shots or moments', b_refs: 'Style references (links)', b_deliver: 'What do you need delivered?', b_contact: 'Contact person on the day',
    p_welcome: 'Your project page', p_progress: 'Progress', p_brief_t: 'Tell me about your shoot', p_brief_send: 'Send brief', p_brief_thanks: 'Thank you, your brief is with Marwan.', p_items: 'Your photos and videos', p_none_yet: 'Nothing to review yet. You will see your drafts here.',
    p_approve: 'Approve', p_changes: 'Ask for changes', p_changes_ph: 'What would you like changed? Please list everything in one message.', p_send_changes: 'Send change request', p_round: 'Revision round {a} of {b} used',
    p_rounds_used: 'All {b} included revision rounds are used. An extra round is {fee}. Please message Marwan to arrange it.', p_approved: 'Approved, thank you!', p_waiting: 'Marwan is working on it', p_review_now: 'Ready for your review',
    p_history: 'Messages', p_comment_ph: 'Write a message to Marwan…', p_terms: 'Included: {n} revision rounds · delivery within {d} days', p_invalid: 'This link is not active. Please ask Marwan for a new one.', p_open: 'Open',
  },
  ar: {
    app: 'ستوديو OS', tagline: 'نظام ستوديو التصوير والفيديو',
    dashboard: 'لوحة التحكم', leads: 'العملاء المحتملون', onboarding: 'بدء المشروع', production: 'الإنتاج', revisions: 'التعديلات', finances: 'الحسابات', settings: 'الإعدادات',
    home: 'الرئيسية', money: 'الحسابات',
    signin: 'تسجيل الدخول', signout: 'تسجيل الخروج', username: 'اسم المستخدم', password: 'كلمة المرور', create_account: 'إنشاء حسابي', setup_title: 'أنشئ حساب ستوديو OS', setup_hint: 'إنشاء الحساب متاح لفترة قصيرة. اختر اسم مستخدم وكلمة مرور من 10 أحرف أو أكثر.', setup_closed: 'سجّل الدخول باسم المستخدم وكلمة المرور.',
    bad_login: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
    add_lead: 'إضافة عميل', new_lead: 'عميل جديد', save: 'حفظ', cancel: 'إلغاء', delete: 'حذف', close: 'إغلاق', edit: 'تعديل', add: 'إضافة',
    title: 'اسم المشروع', client_name: 'اسم العميل', company: 'الشركة', email: 'البريد الإلكتروني', phone: 'الهاتف / واتساب', service: 'الخدمة', source: 'المصدر', notes: 'ملاحظات',
    shoot_date: 'تاريخ التصوير', deadline: 'موعد التسليم', location: 'المكان', price: 'السعر', currency: 'العملة', deposit_pct: 'نسبة العربون %', revision_limit: 'عدد جولات التعديل المتضمنة', extra_round_fee: 'سعر الجولة الإضافية', delivery_days: 'مدة التسليم (أيام)',
    stage_new: 'جديد', stage_contacted: 'تم التواصل', stage_quoted: 'تم إرسال العرض', stage_booked: 'تم الحجز', stage_lost: 'لم يتم',
    status_brief: 'التفاصيل', status_planning: 'التخطيط', status_shoot: 'التصوير', status_editing: 'المونتاج', status_review: 'مراجعة العميل', status_delivered: 'تم التسليم', status_done: 'منتهي',
    svc_event: 'مناسبات', svc_corporate: 'شركات', svc_brand: 'براندات', svc_wedding: 'أفراح', svc_product: 'منتجات', svc_editing: 'تعديل صور وفيديو', svc_other: 'أخرى',
    src_website: 'الموقع', src_instagram: 'إنستجرام', src_whatsapp: 'واتساب', src_referral: 'ترشيح', src_repeat: 'عميل سابق', src_other: 'أخرى',
    ob_brief: 'استلام تفاصيل المشروع', ob_quote_sent: 'إرسال عرض السعر', ob_quote_ok: 'الموافقة على العرض', ob_terms: 'الاتفاق على الشروط (التعديلات، التسليم، العربون)', ob_deposit: 'دفع العربون', ob_plan: 'قائمة اللقطات / الخطة جاهزة', ob_date: 'تأكيد موعد التصوير', ob_portal: 'إرسال رابط صفحة العميل',
    details: 'التفاصيل', deliverables: 'المخرجات', feedback: 'الملاحظات', client_page: 'صفحة العميل',
    open_leads: 'عملاء محتملون', booked_month: 'حجوزات هذا الشهر', in_production: 'قيد الإنتاج', waiting_client: 'بانتظار العميل', income_month: 'دخل هذا الشهر', outstanding: 'مبالغ لم تُحصّل',
    upcoming: 'التصويرات والمواعيد القادمة', attention: 'يحتاج انتباهك', nothing: 'لا يوجد شيء بعد.',
    att_new_lead: 'عميل جديد لم يتم التواصل معه', att_changes: 'العميل طلب تعديلات', att_overdue: 'فات موعد التسليم', att_brief: 'العميل أرسل التفاصيل',
    deliverable_title: 'المخرَج', kind: 'النوع', link: 'الرابط (درايف، يوتيوب، فيميو، وي ترانسفر…)', version: 'النسخة',
    k_photos: 'صور', k_video: 'فيديو', k_reel: 'ريل', k_album: 'ألبوم', k_other: 'أخرى',
    d_in_progress: 'جاري العمل', d_ready: 'بانتظار العميل', d_changes: 'مطلوب تعديلات', d_approved: 'تمت الموافقة',
    send_review: 'إرسال للمراجعة', new_version: 'رفع نسخة جديدة', rounds: 'الجولات', rounds_of: '{a} من {b}',
    reply: 'الرد على العميل', send: 'إرسال', client: 'العميل', studio: 'الستوديو',
    portal_off: 'صفحة العميل مغلقة. فعّلها لمشاركتها.', portal_on: 'صفحة العميل مفعّلة', turn_on: 'تفعيل', turn_off: 'إيقاف', copy_link: 'نسخ الرابط', copy_wa: 'نسخ رسالة واتساب', open_page: 'فتح الصفحة', new_link: 'إنشاء رابط جديد',
    copied: 'تم النسخ', saved: 'تم الحفظ', deleted: 'تم الحذف',
    wa_msg: 'أهلاً {name}، دي صفحة مشروعك "{title}". تقدر تبعت التفاصيل وتشوف النسخ وتوافق أو تطلب تعديلات من هنا: {link}',
    income: 'دخل', expense: 'مصروف', profit: 'الربح', add_txn: 'إضافة قيد', category: 'البند', amount: 'المبلغ', date: 'التاريخ', status: 'الحالة', paid: 'مدفوع', due: 'مستحق', project: 'المشروع', none: '—',
    month: 'الشهر', per_project: 'لكل مشروع', collected: 'المحصّل', remaining: 'المتبقي',
    rev_queue: 'طلبات تعديل للعمل عليها', rev_all: 'كل المخرجات والجولات', limit_reached: 'تم استخدام كل الجولات المتضمنة',
    language: 'اللغة', package: 'باقة من قائمة أسعارك', no_package: 'سعر مخصص', price_list: 'قائمة الأسعار (جنيه)', per_hour: 'بالساعة', hours: 'عدد الساعات', export: 'تحميل نسخة احتياطية (JSON)', demo_banner: 'وضع تجريبي: بيانات نموذجية محفوظة في هذا المتصفح فقط.', reset_demo: 'إعادة البيانات التجريبية',
    confirm_delete: 'حذف هذا العنصر؟ لا يمكن التراجع.', move: 'نقل', lost_reason: 'سبب عدم الإتمام؟',
    brief: 'تفاصيل المشروع', brief_none: 'العميل لم يرسل التفاصيل بعد.',
    b_goal: 'التصوير لأي غرض؟', b_when: 'التاريخ والوقت', b_where: 'المكان', b_must: 'لقطات أو لحظات أساسية', b_refs: 'أمثلة للستايل (روابط)', b_deliver: 'ما المطلوب تسليمه؟', b_contact: 'الشخص المسؤول يوم التصوير',
    p_welcome: 'صفحة مشروعك', p_progress: 'مراحل المشروع', p_brief_t: 'احكِ لي عن التصوير', p_brief_send: 'إرسال التفاصيل', p_brief_thanks: 'شكراً، التفاصيل وصلت لمروان.', p_items: 'صورك وفيديوهاتك', p_none_yet: 'لا يوجد شيء للمراجعة بعد. ستظهر النسخ هنا.',
    p_approve: 'موافقة', p_changes: 'طلب تعديلات', p_changes_ph: 'ما التعديلات المطلوبة؟ اكتبها كلها في رسالة واحدة.', p_send_changes: 'إرسال طلب التعديل', p_round: 'تم استخدام جولة {a} من {b}',
    p_rounds_used: 'تم استخدام كل جولات التعديل المتضمنة ({b}). الجولة الإضافية بـ {fee}. تواصل مع مروان لترتيبها.', p_approved: 'تمت الموافقة، شكراً!', p_waiting: 'مروان يعمل عليها', p_review_now: 'جاهزة لمراجعتك',
    p_history: 'الرسائل', p_comment_ph: 'اكتب رسالة لمروان…', p_terms: 'يشمل: {n} جولات تعديل · التسليم خلال {d} يوم', p_invalid: 'هذا الرابط غير مفعّل. اطلب رابطاً جديداً من مروان.', p_open: 'فتح',
  }
};

let lang = store.get('studioos-lang') || ((navigator.language || '').startsWith('ar') ? 'ar' : 'en');
export const getLang = () => lang;
export function setLang(l) { lang = l; store.set('studioos-lang', l); applyDir(); }
export function applyDir() { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; }
export function t(key, vars) {
  let s = (STR[lang] && STR[lang][key]) ?? STR.en[key] ?? key;
  if (vars) for (const k in vars) s = s.replaceAll('{' + k + '}', vars[k]);
  return s;
}
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function money(n, cur) {
  const v = Number(n || 0);
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { maximumFractionDigits: 0 }).format(v) + ' ' + (cur || '');
}
export function fmtDate(d) {
  if (!d) return '';
  const dt = new Date(String(d).length <= 10 ? d + 'T00:00:00' : d);
  return dt.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
export function fmtDateTime(d) {
  if (!d) return '';
  return new Date(d).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
// Turn a share link into an embeddable player when we can (YouTube, Vimeo, Google Drive file)
export function embedUrl(link) {
  if (!link) return null;
  try {
    const u = new URL(link);
    if (u.protocol !== 'https:') return null;
    const h = u.hostname.replace(/^www\./, '');
    if (h === 'youtu.be') return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(u.pathname.slice(1));
    if (h === 'youtube.com' || h === 'm.youtube.com') {
      const id = u.searchParams.get('v') || (u.pathname.startsWith('/shorts/') ? u.pathname.split('/')[2] : null);
      return id ? 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) : null;
    }
    if (h === 'vimeo.com') { const id = u.pathname.split('/').filter(Boolean)[0]; return /^\d+$/.test(id || '') ? 'https://player.vimeo.com/video/' + id : null; }
    if (h === 'drive.google.com') { const m = u.pathname.match(/\/file\/d\/([^/]+)/); return m ? 'https://drive.google.com/file/d/' + encodeURIComponent(m[1]) + '/preview' : null; }
  } catch { }
  return null;
}
export function safeLink(link) {
  try { const u = new URL(link); return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : null; } catch { return null; }
}
