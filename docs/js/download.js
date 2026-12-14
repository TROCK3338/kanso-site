import { openModal } from './site.js';
import { qrSvg } from './qr.js';

const SHORT_DOWNLOAD_URL = 'https://kanso.amansinghal.life/download/';

export function initDownload() {
  const metaEl = document.querySelector('meta[name="kanso-github-repo"]');
  const repo = (metaEl && metaEl.getAttribute('content')) ? metaEl.getAttribute('content').trim() : 'TROCK3338/kanso-site';
  const defaultApkUrl = `https://github.com/${repo}/releases/latest/download/kanso-direct-universal-release.apk`;

  const isAndroid = /Android/i.test(navigator.userAgent);
  const apkBtn = document.getElementById('modal-apk-btn');
  const apkFallback = document.getElementById('modal-apk-fallback');
  const obtBtn = document.getElementById('modal-obt-btn');
  const androidBlock = document.getElementById('dl-android-view');
  const desktopBlock = document.getElementById('dl-desktop-view');
  const qrBox = document.getElementById('modal-qr-box');
  const verEl = document.getElementById('dl-ver');

  if (apkBtn) apkBtn.href = defaultApkUrl;
  if (apkFallback) apkFallback.href = defaultApkUrl;
  if (obtBtn) obtBtn.href = `obtainium://add/${encodeURIComponent(`https://github.com/${repo}`)}`;
  if (qrBox) qrBox.innerHTML = qrSvg(SHORT_DOWNLOAD_URL);

  if (androidBlock) androidBlock.hidden = !isAndroid;
  if (obtBtn) obtBtn.hidden = !isAndroid;
  if (desktopBlock) desktopBlock.hidden = isAndroid;

  document.querySelectorAll('[data-open-download]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openModal('download-modal');
    });
  });

  if (window.fetch) {
    fetch(`https://api.github.com/repos/${repo}/releases/latest`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !d.tag_name) return;
        const a = (d.assets || []).find((x) => x.name === 'kanso-direct-universal-release.apk') ||
          (d.assets || []).find((x) => /\.apk$/i.test(x.name || ''));
        if (verEl && a && a.size) {
          verEl.textContent = `${d.tag_name} (${(a.size / (1024 * 1024)).toFixed(1)} MB)`;
        }
        if (a && a.browser_download_url) {
          if (apkBtn) apkBtn.href = a.browser_download_url;
          if (apkFallback) apkFallback.href = a.browser_download_url;
        }
      })
      .catch(() => {});
  }
}
