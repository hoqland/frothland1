/* The approved island is served on the same origin; the original homepage stays available. */
(() => {
  'use strict';
  if (document.documentElement.hasAttribute('data-frothland-home-entry')) return;
  document.documentElement.setAttribute('data-frothland-home-entry', 'ready');

  const translations = {
    en: { home:'Home', close:'Return to the homepage', open:'Enter the island', retry:'Try the island again', loading:'Arriving at the island…', title:'Frothland island', failed:'The island could not open just now. You can explore the homepage or try again.' },
    zh: { home:'主页', close:'返回主页', open:'进入小岛', retry:'重新进入小岛', loading:'正在靠岸…', title:'Frothland 小岛', failed:'小岛暂时没能打开。可以先逛主页，或再试一次。' },
    ja: { home:'ホーム', close:'ホームページに戻る', open:'島へ入る', retry:'もう一度、島へ', loading:'島に向かっています…', title:'Frothland の島', failed:'島を開けませんでした。ホームページを見るか、もう一度お試しください。' },
    fr: { home:'Accueil', close:'Revenir à la page d’accueil', open:'Entrer sur l’île', retry:'Réessayer l’île', loading:'Arrivée sur l’île…', title:'L’île Frothland', failed:'L’île n’a pas pu s’ouvrir. Vous pouvez parcourir l’accueil ou réessayer.' },
    es: { home:'Inicio', close:'Volver a la página de inicio', open:'Entrar en la isla', retry:'Volver a intentar', loading:'Llegando a la isla…', title:'Isla Frothland', failed:'La isla no se ha podido abrir. Puedes explorar la página de inicio o intentarlo de nuevo.' },
    ar: { home:'الرئيسية', close:'العودة إلى الصفحة الرئيسية', open:'دخول الجزيرة', retry:'المحاولة مرة أخرى', loading:'نقترب من الجزيرة…', title:'جزيرة Frothland', failed:'تعذّر فتح الجزيرة الآن. يمكنك تصفّح الصفحة الرئيسية أو المحاولة مرة أخرى.' },
    ko: { home:'홈', close:'홈페이지로 돌아가기', open:'섬에 들어가기', retry:'섬에 다시 들어가기', loading:'섬에 도착하는 중…', title:'Frothland 섬', failed:'지금은 섬을 열 수 없습니다. 홈페이지를 둘러보거나 다시 시도해 주세요.' }
  };

  function initialize() {
    const panel = document.getElementById('pasture');
    if (!panel) return;
    const picker = document.getElementById('langBtn');
    const play = document.getElementById('story-play');
    const song = document.getElementById('story-song');
    const reopen = document.createElement('button');
    reopen.type = 'button';
    reopen.className = 'home-island-open';
    panel.appendChild(reopen);
    const notice = document.createElement('p');
    notice.className = 'home-island-notice';
    notice.setAttribute('role', 'status');
    notice.hidden = true;
    panel.insertAdjacentElement('afterend', notice);

    let overlay = null, frame = null, closeButton = null, loading = null;
    let timer = 0, previousFocus = null, scrollPosition = null, previousOverflow = null;
    let pausedByBridge = false, failed = false;

    function language() {
      const selected = picker?.value || new URL(location.href).searchParams.get('lang');
      if (translations[selected]) return selected;
      const remembered = (() => { try { return localStorage.getItem('frothland.language'); } catch { return null; } })();
      if (translations[remembered]) return remembered;
      const browser = (navigator.language || 'en').split('-')[0];
      return translations[browser] ? browser : 'en';
    }
    function labels() {
      const lang = language(), words = translations[lang];
      reopen.textContent = failed ? words.retry : words.open;
      reopen.setAttribute('aria-label', words.open);
      notice.textContent = failed ? words.failed : '';
      if (overlay) {
        overlay.lang = lang;
        overlay.dir = lang === 'ar' ? 'rtl' : 'ltr';
        overlay.setAttribute('aria-label', words.title);
        frame.title = words.title;
        closeButton.textContent = words.home;
        closeButton.setAttribute('aria-label', words.close);
        loading.textContent = words.loading;
      }
    }
    function updateHomeQuery(home) {
      const url = new URL(location.href);
      if (home) url.searchParams.set('home', '1'); else url.searchParams.delete('home');
      try { history.replaceState(history.state, '', url.pathname + url.search + url.hash); } catch { /* Navigation is not needed to close the island. */ }
    }
    function pauseOriginal() {
      pausedByBridge = false;
      if (play && !panel.hasAttribute('data-paused')) {
        play.click();
        pausedByBridge = panel.hasAttribute('data-paused');
      }
      if (song && !song.paused) song.pause();
    }
    function restoreOriginal() {
      if (pausedByBridge && play && panel.hasAttribute('data-paused')) play.click();
      pausedByBridge = false;
    }
    function closeIsland(reason = 'user') {
      if (!overlay) return;
      clearTimeout(timer); timer = 0;
      const closing = overlay;
      overlay = null; frame = null; closeButton = null; loading = null;
      if (closing.open && typeof closing.close === 'function') closing.close();
      closing.remove();
      document.body.classList.remove('home-island-covered');
      if (previousOverflow) {
        document.documentElement.style.overflow = previousOverflow.html;
        document.body.style.overflow = previousOverflow.body;
        document.body.style.overscrollBehavior = previousOverflow.overscroll;
      }
      if (scrollPosition) window.scrollTo(scrollPosition.x, scrollPosition.y);
      restoreOriginal();
      failed = reason === 'failure';
      notice.hidden = !failed;
      updateHomeQuery(true);
      labels();
      const focusTarget = previousFocus && previousFocus !== document.body && previousFocus.isConnected ? previousFocus : reopen;
      focusTarget.focus?.({ preventScroll: true });
    }
    function markReady(arrived = false) {
      if (!overlay) return;
      clearTimeout(timer); timer = 0;
      overlay.dataset.state = arrived ? 'visiting' : 'ready';
      overlay.classList.add('home-island-ready');
      loading.hidden = true;
      frame.removeAttribute('aria-busy');
    }
    function onMessage(event) {
      if (!frame || event.source !== frame.contentWindow || event.origin !== location.origin) return;
      if (!event.data || typeof event.data !== 'object') return;
      if (event.data.type === 'frothland:island-ready') markReady();
      else if (event.data.type === 'frothland:island-arrived') markReady(true);
      else if (event.data.type === 'frothland:island-error' || event.data.type === 'frothland:island-failed') closeIsland('failure');
    }
    function openIsland() {
      if (overlay) return;
      failed = false; notice.hidden = true;
      previousFocus = document.activeElement;
      scrollPosition = { x:window.scrollX, y:window.scrollY };
      previousOverflow = { html:document.documentElement.style.overflow, body:document.body.style.overflow, overscroll:document.body.style.overscrollBehavior };
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      document.body.style.overscrollBehavior = 'none';
      document.body.classList.add('home-island-covered');
      pauseOriginal();
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});

      overlay = document.createElement('dialog');
      overlay.className = 'home-island-overlay';
      overlay.dataset.state = 'loading';
      loading = document.createElement('p');
      loading.className = 'home-island-loading';
      loading.setAttribute('role', 'status');
      closeButton = document.createElement('button');
      closeButton.type = 'button';
      closeButton.className = 'home-island-return';
      closeButton.addEventListener('click', () => closeIsland());
      frame = document.createElement('iframe');
      frame.className = 'home-island-frame';
      frame.setAttribute('aria-busy', 'true');
      frame.setAttribute('loading', 'eager');
      frame.setAttribute('referrerpolicy', 'same-origin');
      const url = new URL('/island/', location.origin);
      url.searchParams.set('arrival', '1');
      url.searchParams.set('lang', language());
      frame.src = url.href;
      const openingFrame = frame;
      frame.addEventListener('error', () => { if (frame === openingFrame) closeIsland('failure'); }, { once:true });
      overlay.addEventListener('cancel', event => { event.preventDefault(); closeIsland(); });
      overlay.append(loading, frame, closeButton);
      document.body.appendChild(overlay);
      labels();
      if (typeof overlay.showModal === 'function') overlay.showModal();
      else { overlay.setAttribute('open', ''); overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true'); }
      updateHomeQuery(false);
      timer = window.setTimeout(() => closeIsland('failure'), 20000);
    }

    window.addEventListener('message', onMessage);
    reopen.addEventListener('click', event => { event.stopPropagation(); openIsland(); });
    picker?.addEventListener('change', labels);
    window.addEventListener('pagehide', () => { clearTimeout(timer); timer = 0; });
    window.addEventListener('pageshow', event => {
      if (event.persisted && overlay && overlay.dataset.state === 'loading') timer = window.setTimeout(() => closeIsland('failure'), 20000);
    });
    labels();
    if (new URL(location.href).searchParams.get('home') !== '1') openIsland();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once:true });
  else initialize();
})();
