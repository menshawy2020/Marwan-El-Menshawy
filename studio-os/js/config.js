// Studio OS settings. The anon key is a public key by design: the database's row rules
// (RLS) keep everything private to your Studio OS account.
export const CONFIG = {
  SUPABASE_URL: 'https://txgxqtjlathrapukxdrs.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR4Z3hxdGpsYXRocmFwdWt4ZHJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NjI2NTUsImV4cCI6MjExMzQzODY1NX0.TbJtdf-lTtAB-cfVeLTzclN9eR3tCFC4EIYAKG1EGac',
  STUDIO_NAME: 'Marwan El-Menshawy',
  STUDIO_SUB: 'Photography & Film',
  LOGIN_DOMAIN: 'studio-os.invalid',
  // Marwan's price list (EGP), the middle of each range he picked on 2026-12-30 (commercial packages added 2027-01-01).
  // Picking a package on a lead fills its service and price; you can still change the price per job.
  RATES: [
    { id: 'event_half', service: 'event', price: 11500, en: 'Event photography, half day', ar: 'تصوير مناسبة، نصف يوم' },
    { id: 'event_full', service: 'event', price: 20000, en: 'Event photography, full day', ar: 'تصوير مناسبة، يوم كامل' },
    { id: 'event_video', service: 'event', price: 32500, en: 'Event photo + video', ar: 'تصوير مناسبة صور + فيديو' },
    { id: 'corp_session', service: 'corporate', price: 9000, en: 'Corporate photos, per session', ar: 'تصوير شركات، جلسة' },
    { id: 'corp_full', service: 'corporate', price: 20000, en: 'Corporate photos, full day', ar: 'تصوير شركات، يوم كامل' },
    { id: 'brand', service: 'brand', price: 20000, en: 'Brand shoot, per project', ar: 'تصوير براند، للمشروع' },
    { id: 'product', service: 'product', price: 20000, en: 'Product shoot, per project', ar: 'تصوير منتجات، للمشروع' },
    { id: 'social_ad', service: 'brand', price: 22500, en: 'Social ad (9:16, up to 30 s)', ar: 'إعلان سوشيال ميديا (9:16، حتى 30 ثانية)' },
    { id: 'commercial_film', service: 'brand', price: 45000, en: 'Commercial or brand film (30 to 90 s)', ar: 'إعلان تجاري أو فيلم للعلامة (30 إلى 90 ثانية)' },
    { id: 'editing', service: 'editing', price: 1000, unit: 'hour', en: 'Photo or video editing, per hour', ar: 'تعديل صور أو فيديو، بالساعة' },
  ],
  // Demo mode keeps sample data in this browser only. Add ?demo=1 to the address to try it.
  FORCE_DEMO: false,
};
// Browser storage that never throws (some frames block it)
const mem = {};
export const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { mem[k] = String(v); } },
  del: (k) => { try { localStorage.removeItem(k); } catch { delete mem[k]; } },
};
export const isDemo = () => CONFIG.FORCE_DEMO || new URLSearchParams(location.search).has('demo') || store.get('studioos-demo-on') === '1';
