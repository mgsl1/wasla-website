/**
 * wasla-data.js — تحميل البيانات من Supabase لجميع صفحات وصلة
 * يجلب: السياسات، روابط التواصل الاجتماعي، روابط متاجر التطبيقات
 */

const SUPABASE_URL = 'https://pauitwotgzlfmgullloq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_qtukluSZVPm5q860xUtzqw_xwss44xq';

// ══ جلب إعدادات التطبيق من Supabase ══
async function loadAppSettings() {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/app_settings?select=key,value`,
      {
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
        }
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    // تحويل المصفوفة إلى كائن { key: value }
    const settings = {};
    rows.forEach(r => { settings[r.key] = r.value; });
    return settings;
  } catch (e) {
    console.warn('wasla-data: فشل تحميل الإعدادات', e);
    return null;
  }
}

// ══ تحديث روابط التواصل الاجتماعي ══
function applySocialLinks(s) {
  const map = {
    facebook:  s.facebook_url,
    instagram: s.instagram_url,
    tiktok:    s.tiktok_url,
    twitter:   s.twitter_url,
    whatsapp:  s.whatsapp_support,
  };
  Object.entries(map).forEach(([cls, url]) => {
    if (!url || url === 'EMPTY') return;
    document.querySelectorAll(`.social-icon.${cls}`).forEach(el => {
      el.href = url;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    });
  });
}

// ══ تحديث روابط متاجر التطبيقات (قسم الهيرو والفوتر) ══
function applyStoreLinks(s) {
  // زر Play في قسم الـ hero (index + driver)
  const heroPlayBtns  = document.querySelectorAll('.store-btn[title*="Play"], .store-btn[data-store="play"]');
  const heroAppBtns   = document.querySelectorAll('.store-btn[title*="App Store"], .store-btn[data-store="app"]');

  // الفوتر
  const footerPlayBtns = document.querySelectorAll('.footer-store-btn[data-store="play"]');
  const footerAppBtns  = document.querySelectorAll('.footer-store-btn[data-store="app"]');

  // تطبيق الزبون
  if (s.customer_playstore_url && s.customer_playstore_url !== 'EMPTY') {
    heroPlayBtns.forEach(el => { el.href = s.customer_playstore_url; el.target = '_blank'; });
    footerPlayBtns.forEach(el => { el.href = s.customer_playstore_url; el.target = '_blank'; });
  }
  if (s.customer_appstore_url && s.customer_appstore_url !== 'EMPTY') {
    heroAppBtns.forEach(el => { el.href = s.customer_appstore_url; el.target = '_blank'; });
    footerAppBtns.forEach(el => { el.href = s.customer_appstore_url; el.target = '_blank'; });
  }

  // تطبيق السائق (صفحة driver.html)
  const driverPlayBtns = document.querySelectorAll('.store-btn[data-store="driver-play"], .hero-store-btn[data-store="driver-play"]');
  const driverAppBtns  = document.querySelectorAll('.store-btn[data-store="driver-app"], .hero-store-btn[data-store="driver-app"]');
  if (s.driver_playstore_url && s.driver_playstore_url !== 'EMPTY') {
    driverPlayBtns.forEach(el => { el.href = s.driver_playstore_url; el.target = '_blank'; });
  }
  if (s.driver_appstore_url && s.driver_appstore_url !== 'EMPTY') {
    driverAppBtns.forEach(el => { el.href = s.driver_appstore_url; el.target = '_blank'; });
  }
}

// ══ تحديث واتساب الدعم ══
function applyWhatsapp(s) {
  if (!s.admin_whatsapp || s.admin_whatsapp === 'EMPTY') return;
  const waUrl = `https://wa.me/${s.admin_whatsapp.replace(/\D/g, '')}`;
  document.querySelectorAll('[data-wasla="whatsapp"]').forEach(el => {
    el.href = waUrl;
    el.target = '_blank';
  });
  // تحديث رقم الواتساب في صناديق المعلومات
  document.querySelectorAll('[data-wasla="whatsapp-num"]').forEach(el => {
    el.textContent = '+' + s.admin_whatsapp;
  });
}

// ══ عرض نص السياسة أو الشروط في الصفحة المحددة ══
function renderPolicyContent(contentKey, containerId) {
  // هذه الدالة تُستدعى من privacy.html و terms.html
  window._policyKey = contentKey;
  window._policyContainer = containerId;
}

// ══ تحديث صفحة السياسة/الشروط ══
function applyPolicyPage(s, contentKey, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const raw = s[contentKey];
  if (!raw || raw.trim() === '') return; // لا يوجد محتوى، نترك HTML الافتراضي

  // تحويل النص البسيط إلى HTML (نفس renderPreview في Dashboard)
  const html = raw
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2><span class="legal-num">●</span> $1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*?<\/li>\n?)+/g, m => `<ul>${m}</ul>`)
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>');

  container.innerHTML = `<div class="legal-block"><p>${html}</p></div>`;
}

// ══ تحديث معلومات التواصل المباشر ══
function applyContactInfo(s) {
  // رقم الدعم
  const phoneEl = document.getElementById('contact-phone');
  if (phoneEl && s.support_phone && s.support_phone !== 'EMPTY' && s.support_phone !== '') {
    const num = s.support_phone.replace(/\D/g, '');
    phoneEl.innerHTML = `<a href="tel:+${num}" style="color:inherit;text-decoration:none;">+${num}</a>`;
  }

  // البريد الإلكتروني
  const emailEl = document.getElementById('contact-email');
  if (emailEl && s.support_email && s.support_email !== 'EMPTY' && s.support_email !== '') {
    emailEl.innerHTML = `<a href="mailto:${s.support_email}" style="color:inherit;text-decoration:none;">${s.support_email}</a>`;
  }

  // واتساب الدعم الفوري
  const waEl = document.getElementById('contact-whatsapp');
  if (waEl && s.whatsapp_direct && s.whatsapp_direct !== 'EMPTY' && s.whatsapp_direct !== '') {
    const num = s.whatsapp_direct.replace(/\D/g, '');
    waEl.innerHTML = `<a href="https://wa.me/${num}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:none;">+${num}</a>`;
  }
}


document.addEventListener('DOMContentLoaded', async () => {
  const s = await loadAppSettings();
  if (!s) return;

  // روابط مشتركة في كل الصفحات
  applySocialLinks(s);
  applyStoreLinks(s);
  applyWhatsapp(s);
  applyContactInfo(s);

  // صفحة سياسة الخصوصية
  if (window._policyKey && window._policyContainer) {
    applyPolicyPage(s, window._policyKey, window._policyContainer);
  }
});