/* Local UI only. No imports, fetch, telemetry, dynamic code, or remote navigation. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'ambient-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d', {alpha: true});
  if (!ctx) { canvas.remove(); return; }
  const selector = 'h1,h2,h3,h4,p,li,button,a.btn,.dl-download-button,input,textarea,img:not(.hero-bg-image),video:not(.dl-hero-video),pre,table,.nav,.nav-drawer,.cookie-banner,.cookie-modal,.ls-panel,.docs-image-lightbox';
  let width = 0, height = 0, particles = [], exclusions = [];
  let frame = 0, previous = 0, measure = true;
  function resize() {
    width = innerWidth; height = innerHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(38, Math.max(10, Math.round(width * height / 52000)));
    particles = Array.from({length: count}, () => {
      const depth = Math.random();
      return {
        x: Math.random() * width, y: Math.random() * height,
        size: 1.6 + depth * 2,
        speed: 9 + depth * 14, alpha: 0.16 + depth * 0.16,
        phase: Math.random() * Math.PI * 2
      };
    });
    measure = true;
  }
  function measureContent() {
    exclusions = [...document.querySelectorAll(selector)]
      .filter(el => el.checkVisibility({checkOpacity: true, checkVisibilityCSS: true}))
      .map(el => el.getBoundingClientRect())
      .filter(r => r.width && r.height && r.bottom > 0 && r.top < height && r.right > 0 && r.left < width)
      .map(r => ({left:r.left-7,right:r.right+7,top:r.top-6,bottom:r.bottom+6}));
    measure = false;
  }
  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (now - previous < 1000 / 30) return;
    const elapsed = previous ? Math.min((now - previous) / 1000, 0.08) : 0;
    previous = now;
    if (measure) measureContent();
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      p.y += p.speed * elapsed;
      p.phase += elapsed * 0.25;
      p.x += (Math.sin(p.phase) * 3 + 1) * elapsed;
      if (p.y > height + 20) { p.y = -20; p.x = Math.random() * width; }
      if (p.x > width + 20) p.x = -20;
      if (p.x < -20) p.x = width + 20;
    });
    particles.forEach(p => {
      const half = p.size / 2;
      let fade = 1;
      for (const r of exclusions) {
        const gap = Math.max(r.left - p.x - half, p.x - half - r.right, r.top - p.y - half, p.y - half - r.bottom);
        if (gap <= 0) return;
        fade = Math.min(fade, gap / 12);
      }
      ctx.globalAlpha = p.alpha * fade;
      ctx.fillStyle = '#e8edf2';
      ctx.beginPath();
      ctx.arc(p.x, p.y, half, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  function update() {
    cancelAnimationFrame(frame); frame = 0; previous = 0;
    ctx.clearRect(0, 0, width, height);
    if (!reduced.matches && document.visibilityState === 'visible') frame = requestAnimationFrame(draw);
  }
  addEventListener('resize', () => { resize(); update(); }, {passive: true});
  addEventListener('scroll', () => { measure = true; }, {passive: true, capture: true});
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', update);
  // Content can expand without a scroll (FAQ, cookies, language selector).
  new ResizeObserver(() => { measure = true; }).observe(document.body);
  document.addEventListener('click', () => { measure = true; });
  document.fonts?.ready.then(() => { measure = true; });
  resize(); update();
})();

(() => {
  'use strict';
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const localeNames = [
    ['en', 'English', 'United States'], ['de', 'Deutsch', 'Deutschland'],
    ['es', 'Español', 'España'], ['fr', 'Français', 'France'],
    ['pt-BR', 'Português', 'Brasil'], ['ru', 'Русский', 'Россия'],
    ['tr', 'Türkçe', 'Türkiye'], ['zh-CN', '简体中文', '中国'],
    ['ja', '日本語', '日本'], ['ko', '한국어', '대한민국'],
    ['th', 'ไทย', 'ประเทศไทย'], ['pl', 'Polski', 'Polska'],
    ['ar', 'العربية', 'العالم العربي'], ['vi', 'Tiếng Việt', 'Việt Nam'],
    ['id', 'Bahasa Indonesia', 'Indonesia']
  ];
  const isRussian = document.documentElement.lang === 'ru';
  const t = (en, ru) => isRussian ? ru : en;
  const button = (label, handler) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.addEventListener('click', handler);
    return b;
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('submit', e => e.preventDefault());
  document.getElementById('start-btn')?.addEventListener('click', event => {
    const storageKey = 'zaliv.personalDownloadUrl.v1';
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      const download = saved ? new URL(saved, window.location.origin) : null;
      if (
        download && download.origin === window.location.origin &&
        (download.pathname === '/pump_each_api.php' || download.pathname === '/download.php')
      ) {
        event.preventDefault();
        window.location.assign(download.pathname + download.search);
        return;
      }
    } catch (_error) { /* private browsing can disable session storage */ }
    const messages = {
      en: 'The download file has not been added yet.',
      de: 'Die Download-Datei wurde noch nicht hinzugefügt.',
      es: 'El archivo de descarga aún no se ha añadido.',
      fr: 'Le fichier à télécharger n’a pas encore été ajouté.',
      'pt-BR': 'O arquivo para download ainda não foi adicionado.',
      ru: 'Файл для скачивания пока не добавлен.',
      tr: 'İndirilecek dosya henüz eklenmedi.',
      'zh-CN': '尚未添加下载文件。',
      ja: 'ダウンロードファイルはまだ追加されていません。',
      ko: '다운로드 파일이 아직 추가되지 않았습니다.',
      th: 'ยังไม่ได้เพิ่มไฟล์สำหรับดาวน์โหลด',
      pl: 'Plik do pobrania nie został jeszcze dodany.',
      ar: 'لم تتم إضافة ملف التنزيل بعد.',
      vi: 'Tệp tải xuống chưa được thêm.',
      id: 'Berkas unduhan belum ditambahkan.'
    };
    let status = document.getElementById('download-status');
    if (!status) {
      status = document.createElement('p');
      status.id = 'download-status';
      status.className = 'offline-download-status';
      status.setAttribute('role', 'status');
      event.currentTarget.closest('.dl-actions').insertAdjacentElement('afterend', status);
    }
    status.textContent = messages[document.documentElement.lang] || messages.en;
  });
  const nav = document.querySelector('.nav');
  const drawer = document.querySelector('.nav-drawer');
  const menu = document.querySelector('.nav-mobile-btn');
  function closeMenu() {
    drawer?.classList.remove('open'); nav?.classList.remove('menu-open');
    menu?.setAttribute('aria-expanded', 'false'); document.body.style.overflow = '';
  }
  menu?.addEventListener('click', () => {
    const open = drawer?.classList.toggle('open'); nav?.classList.toggle('menu-open', !!open);
    menu.setAttribute('aria-expanded', String(!!open)); document.body.style.overflow = open ? 'hidden' : '';
  });
  all('a', drawer || document.createElement('div')).forEach(a => a.addEventListener('click', closeMenu));
  window.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  function navScroll() { nav?.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', navScroll, {passive: true}); navScroll();
  all('.nav-item-has-menu').forEach(item => {
    function close() {
      if (item.contains(document.activeElement)) document.activeElement.blur();
      item.classList.add('nav-item-closing');
      window.setTimeout(() => item.classList.remove('nav-item-closing'), 180);
    }
    item.addEventListener('mouseleave', close);
    all('.nav-mega a', item).forEach(link => link.addEventListener('click', close));
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
    });
  }, {threshold: 0.12});
  all('[data-reveal], [data-stagger], [data-float]').forEach(el => observer.observe(el));
  all('.scroll-progress').forEach(el => el.classList.remove('active'));

  all('.acc').forEach(accordion => {
    all('.acc-head', accordion).forEach(head => head.addEventListener('click', () => {
      const item = head.closest('.acc-item'); const open = !item.classList.contains('open');
      all('.acc-item', accordion).forEach(el => el.classList.remove('open'));
      item.classList.toggle('open', open); head.setAttribute('aria-expanded', String(open));
    }));
    const split = accordion.closest('.acc-split');
    const items = all('.acc-item', accordion);
    function measure() {
      if (!split || items.length < 2) return;
      const open = items.map(item => item.classList.contains('open'));
      accordion.classList.add('acc-measuring');
      split.style.minHeight = '0px';
      let height = 0;
      items.forEach(item => {
        items.forEach(other => other.classList.remove('open'));
        item.classList.add('open');
        height = Math.max(height, accordion.offsetHeight);
      });
      items.forEach((item, index) => item.classList.toggle('open', open[index]));
      void accordion.offsetHeight;
      accordion.classList.remove('acc-measuring');
      split.style.minHeight = height + 'px';
    }
    measure();
    document.fonts?.ready.then(measure);
    let resize;
    window.addEventListener('resize', () => { clearTimeout(resize); resize = setTimeout(measure, 150); });
  });
  // Match the source FAQ's 320 ms height animation, including interrupted clicks.
  all('.home-faq-item').forEach(details => {
    const summary = details.querySelector('summary');
    if (!summary || reducedMotion.matches) return;
    let animation;
    let closing = false;
    summary.addEventListener('click', event => {
      if (reducedMotion.matches) return;
      event.preventDefault();
      const opening = closing || !details.open;
      const from = details.offsetHeight;
      animation?.cancel();
      details.style.overflow = 'hidden';
      details.style.height = from + 'px';
      closing = !opening;
      if (opening) details.open = true;
      requestAnimationFrame(() => {
        const to = opening ? details.scrollHeight : summary.offsetHeight;
        animation = details.animate({height: [from + 'px', to + 'px']}, {
          duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        });
        animation.onfinish = () => {
          details.open = opening;
          details.style.height = '';
          details.style.overflow = '';
          closing = false;
          animation = null;
        };
      });
    });
  });
  all('.docs-side-category').forEach(head => head.addEventListener('click', () => {
    const open = head.classList.toggle('expanded');
    head.setAttribute('aria-expanded', String(open));
    head.nextElementSibling?.classList.toggle('open', open);
  }));
  all('.docs-guide-step-images button').forEach(trigger => trigger.addEventListener('click', () => {
    const original = trigger.querySelector('img');
    if (!original) return;
    const overlay = document.createElement('div'); overlay.className = 'docs-image-lightbox';
    overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', original.alt || t('Image preview', 'Просмотр изображения'));
    const backdrop = button('', close); backdrop.className = 'docs-image-lightbox-backdrop';
    backdrop.setAttribute('aria-label', t('Close', 'Закрыть'));
    const panel = document.createElement('div'); panel.className = 'docs-image-lightbox-panel';
    const dismiss = button('×', close); dismiss.className = 'docs-image-lightbox-close';
    dismiss.setAttribute('aria-label', t('Close', 'Закрыть'));
    const image = document.createElement('img'); image.src = original.currentSrc || original.src; image.alt = original.alt;
    panel.append(dismiss, image); overlay.append(backdrop, panel);
    const overflow = document.documentElement.style.overflow;
    function close() {
      overlay.remove(); document.documentElement.style.overflow = overflow;
      document.removeEventListener('keydown', escape); trigger.focus();
    }
    function escape(event) { if (event.key === 'Escape') close(); }
    document.addEventListener('keydown', escape);
    document.documentElement.style.overflow = 'hidden'; document.body.append(overlay); dismiss.focus();
  }));
  const docs = document.querySelector('.docs-content');
  if (docs) {
    const toc = all('.docs-toc a[href^="#"]');
    function highlightSection() {
      const top = docs.getBoundingClientRect().top;
      let active = toc[0];
      toc.forEach(link => {
        const section = document.getElementById(decodeURIComponent(link.hash.slice(1)));
        if (section && section.getBoundingClientRect().top - top <= 120) active = link;
      });
      toc.forEach(link => link.classList.toggle('active', link === active));
    }
    docs.addEventListener('scroll', highlightSection, {passive: true});
    window.addEventListener('scroll', highlightSection, {passive: true});
    highlightSection();
  }
  all('[data-theme-switcher]').forEach(el => {
    const slides = all('[data-theme-slide]', el); if (!slides.length) return;
    let index = Math.max(0, slides.findIndex(s => s.classList.contains('is-active')));
    function show(delta) {
      index = (index + delta + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
      const label = el.querySelector('[data-theme-caption]');
      if (label) { label.textContent = slides[index].dataset.themeName || ''; label.style.color = slides[index].dataset.themeColor || ''; }
    }
    el.querySelector('[data-theme-prev]')?.addEventListener('click', () => show(-1));
    el.querySelector('[data-theme-next]')?.addEventListener('click', () => show(1));
  });
  all('[data-product-video] video').forEach(video => {
    video.muted = true;
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {}); else video.pause();
    }, {threshold: 0.4}).observe(video);
  });
  // The download background is a local video, separate from the 18-second demo.
  all('.dl-hero-video').forEach(video => {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    const play = () => {
      if (!reducedMotion.matches && document.visibilityState === 'visible') video.play().catch(() => {});
      else video.pause();
    };
    video.addEventListener('canplay', play, {once: true});
    document.addEventListener('visibilitychange', play);
    reducedMotion.addEventListener('change', play);
    play();
  });

  document.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    const link = event.target.closest('a[href*="#"]');
    if (!link) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname.replace(/\/+$/, '') !== location.pathname.replace(/\/+$/, '') || !url.hash) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    history.pushState(null, '', url.hash);
    target.scrollIntoView({behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start'});
  });
  if (location.hash) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) {
      const timers = [60,160,320,550].map(delay => setTimeout(() => target.scrollIntoView({behavior: 'instant', block: 'start'}), delay));
      const cancel = () => timers.forEach(clearTimeout);
      window.addEventListener('wheel', cancel, {once: true, passive: true});
      window.addEventListener('touchmove', cancel, {once: true, passive: true});
    }
  }

  all('.ls-trigger').forEach(trigger => {
    const wrap = trigger.closest('.ls-wrap');
    let panel;
    function close() {
      panel?.remove(); panel = null;
      wrap.classList.remove('open'); trigger.setAttribute('aria-expanded', 'false');
    }
    trigger.addEventListener('click', () => {
      if (panel) { close(); return; }
      const scope = 'svelte-qvd2q2';
      panel = document.createElement('div'); panel.className = 'ls-panel ' + scope;
      panel.setAttribute('role', 'dialog');
      const title = t('Choose your language', 'Выберите язык');
      panel.setAttribute('aria-label', title);
      const head = document.createElement('div'); head.className = 'ls-panel-head ' + scope;
      const closeButton = button('×', () => { close(); trigger.focus(); });
      closeButton.className = 'ls-close ' + scope; closeButton.setAttribute('aria-label', t('Close', 'Закрыть'));
      const label = document.createElement('span'); label.className = 'ls-panel-title ' + scope; label.textContent = title;
      const spacer = document.createElement('span'); spacer.className = 'ls-panel-spacer ' + scope;
      head.append(closeButton, label, spacer);
      const searchWrap = document.createElement('div'); searchWrap.className = 'ls-search-wrap ' + scope;
      const search = document.createElement('input'); search.type = 'search'; search.className = 'ls-search ' + scope;
      search.placeholder = t('Search language', 'Найти язык'); search.setAttribute('aria-label', search.placeholder);
      searchWrap.append(search);
      const list = document.createElement('div'); list.className = 'ls-options ' + scope; list.setAttribute('role', 'listbox');
      const path = location.pathname.split('/').filter(Boolean);
      if (localeNames.some(l => l[0] === path[0])) path.shift();
      localeNames.forEach(([locale, name, country]) => {
        const a = document.createElement('a');
        a.className = 'ls-option ' + scope;
        a.href = location.pathname + location.hash;
        a.setAttribute('role', 'option');
        const selected = document.documentElement.lang === locale;
        a.classList.toggle('selected', selected); a.setAttribute('aria-selected', String(selected));
        const text = document.createElement('div'); text.className = 'ls-option-text ' + scope;
        const native = document.createElement('span'); native.className = 'ls-native ' + scope; native.textContent = name;
        const region = document.createElement('span'); region.className = 'ls-english ' + scope; region.textContent = country;
        text.append(native, region); a.append(text);
        if (selected) {
          const check = document.createElement('span'); check.className = 'ls-check ' + scope; check.setAttribute('aria-hidden', 'true'); check.textContent = '✓'; a.append(check);
        }
        a.dataset.search = [locale,name,country].join(' ').toLowerCase(); list.append(a);
      });
      search.addEventListener('input', () => all('a', list).forEach(a => { a.hidden = !a.dataset.search.includes(search.value.trim().toLowerCase()); }));
      panel.append(head, searchWrap, list); wrap.append(panel); wrap.classList.add('open'); trigger.setAttribute('aria-expanded', 'true');
      panel.addEventListener('wheel', event => event.stopPropagation(), {passive: true});
    });
    document.addEventListener('click', event => { if (!wrap.contains(event.target)) close(); });
    document.addEventListener('keydown', event => { if (panel && event.key === 'Escape') { close(); trigger.focus(); } });
  });

})();

/* Cookie controls use the source site's layout and timings with local storage only. */
(() => {
  'use strict';
  const copy = {"en":{"cookie_banner_accept_all":"Accept all","cookie_banner_manage":"Manage settings","cookie_banner_necessary":"Necessary only","cookie_banner_text":"We use cookies to remember your preferences. You can change these settings anytime.","cookie_banner_title":"We use cookies","cookie_done":"Done","cookie_functional_desc":"These cookies remember interface preferences and convenience settings across visits.","cookie_functional_title":"Functional cookies","cookie_modal_intro":"Websites and apps use cookies and other identifiers to store and access information on your device. Manage your preferences below. You can change them anytime.","cookie_modal_title":"Cookie settings","cookie_necessary_desc":"These cookies save your cookie preferences and cannot be disabled.","cookie_necessary_title":"Strictly necessary"},"de":{"cookie_banner_accept_all":"Alle akzeptieren","cookie_banner_manage":"Einstellungen verwalten","cookie_banner_necessary":"Nur notwendige","cookie_banner_text":"Wir verwenden Cookies, um deine Einstellungen zu speichern. Du kannst sie jederzeit ändern.","cookie_banner_title":"Wir verwenden Cookies","cookie_done":"Fertig","cookie_functional_desc":"Diese Cookies merken sich Interface-Einstellungen und praktische Präferenzen zwischen Besuchen.","cookie_functional_title":"Funktionale Cookies","cookie_modal_intro":"Websites und Apps verwenden Cookies und ähnliche Technologien, um Informationen auf deinem Gerät zu speichern und darauf zuzugreifen. Mit dem Tool unten kannst du deine Einstellungen verwalten. Du kannst sie jederzeit ändern.","cookie_modal_title":"Cookie-Einstellungen","cookie_necessary_desc":"Diese Cookies speichern deine Cookie-Einstellungen und können nicht deaktiviert werden.","cookie_necessary_title":"Unbedingt erforderlich"},"es":{"cookie_banner_accept_all":"Aceptar todas","cookie_banner_manage":"Gestionar ajustes","cookie_banner_necessary":"Solo las necesarias","cookie_banner_text":"Usamos cookies para recordar tus preferencias. Puedes cambiar esta configuración cuando quieras.","cookie_banner_title":"Usamos cookies","cookie_done":"Listo","cookie_functional_desc":"Estas cookies recuerdan las preferencias de interfaz y la configuración de comodidad entre visitas.","cookie_functional_title":"Cookies funcionales","cookie_modal_intro":"Los sitios web y las aplicaciones usan cookies y otros identificadores para almacenar y acceder a información en tu dispositivo. Gestiona tus preferencias aquí. Puedes cambiarlas en cualquier momento.","cookie_modal_title":"Ajustes de cookies","cookie_necessary_desc":"Estas cookies guardan tus preferencias de cookies y no se pueden desactivar.","cookie_necessary_title":"Estrictamente necesarias"},"fr":{"cookie_banner_accept_all":"Tout accepter","cookie_banner_manage":"Gérer les paramètres","cookie_banner_necessary":"Nécessaires uniquement","cookie_banner_text":"Nous utilisons des cookies pour mémoriser vos préférences. Vous pouvez les modifier à tout moment.","cookie_banner_title":"Nous utilisons des cookies","cookie_done":"Terminé","cookie_functional_desc":"Ces cookies mémorisent les préférences d'interface et les paramètres de commodité entre les visites.","cookie_functional_title":"Cookies fonctionnels","cookie_modal_intro":"Les sites web et les applications utilisent des cookies et d'autres identifiants pour stocker des informations sur votre appareil et y accéder. Gérez vos préférences ci-dessous. Vous pouvez les modifier à tout moment.","cookie_modal_title":"Paramètres des cookies","cookie_necessary_desc":"Ces cookies enregistrent vos préférences de cookies et ne peuvent pas être désactivés.","cookie_necessary_title":"Strictement nécessaires"},"pt-BR":{"cookie_banner_accept_all":"Aceitar todos","cookie_banner_manage":"Gerenciar configurações","cookie_banner_necessary":"Somente necessários","cookie_banner_text":"Usamos cookies para lembrar suas preferências. Você pode alterar essas configurações a qualquer momento.","cookie_banner_title":"Usamos cookies","cookie_done":"Concluído","cookie_functional_desc":"Esses cookies lembram preferências de interface e configurações de conveniência entre as visitas.","cookie_functional_title":"Cookies funcionais","cookie_modal_intro":"Sites e apps usam cookies e outros identificadores para armazenar e acessar informações no seu dispositivo. Gerencie suas preferências abaixo. Você pode alterá-las a qualquer momento.","cookie_modal_title":"Configurações de cookies","cookie_necessary_desc":"Esses cookies salvam suas preferências de cookies e não podem ser desativados.","cookie_necessary_title":"Estritamente necessários"},"ru":{"cookie_banner_accept_all":"Принять все","cookie_banner_manage":"Управление настройками","cookie_banner_necessary":"Только необходимые","cookie_banner_text":"Мы используем файлы cookie для сохранения ваших настроек. Вы можете изменить их в любое время.","cookie_banner_title":"Мы используем файлы cookie","cookie_done":"Готово","cookie_functional_desc":"Эти файлы cookie сохраняют настройки интерфейса и параметры удобства между посещениями.","cookie_functional_title":"Функциональные файлы cookie","cookie_modal_intro":"Сайты и приложения используют файлы cookie и другие идентификаторы для хранения информации на вашем устройстве и доступа к ней. Управляйте своими настройками ниже. Вы можете изменить их в любое время.","cookie_modal_title":"Настройки файлов cookie","cookie_necessary_desc":"Эти файлы cookie сохраняют ваш выбор настроек cookie и не могут быть отключены.","cookie_necessary_title":"Строго необходимые"},"tr":{"cookie_banner_accept_all":"Tümünü kabul et","cookie_banner_manage":"Ayarları yönet","cookie_banner_necessary":"Yalnızca zorunlular","cookie_banner_text":"Tercihlerinizi hatırlamak için çerezler kullanıyoruz. Bu ayarları istediğiniz zaman değiştirebilirsiniz.","cookie_banner_title":"Çerez kullanıyoruz","cookie_done":"Tamam","cookie_functional_desc":"Bu çerezler, ziyaretler arasında arayüz tercihlerini ve kolaylık ayarlarını hatırlar.","cookie_functional_title":"İşlevsel çerezler","cookie_modal_intro":"Web siteleri ve uygulamalar, cihazınızdaki bilgileri depolamak ve bunlara erişmek için çerezler ve diğer tanımlayıcıları kullanır. Tercihlerinizi aşağıdaki araçla yönetin. İstediğiniz zaman değiştirebilirsiniz.","cookie_modal_title":"Çerez ayarları","cookie_necessary_desc":"Bu çerezler çerez tercihlerinizi kaydeder ve devre dışı bırakılamaz.","cookie_necessary_title":"Kesinlikle zorunlu"},"zh-CN":{"cookie_banner_accept_all":"全部接受","cookie_banner_manage":"管理设置","cookie_banner_necessary":"仅限必要","cookie_banner_text":"我们使用 Cookie 记住您的偏好。您可以随时更改这些设置。","cookie_banner_title":"我们使用 Cookie","cookie_done":"完成","cookie_functional_desc":"这些 Cookie 会在多次访问之间记住界面偏好和便捷设置。","cookie_functional_title":"功能性 Cookie","cookie_modal_intro":"网站和应用使用 Cookie 及其他标识符在你的设备上存储和访问信息。请使用下方工具管理你的偏好设置，可随时更改。","cookie_modal_title":"Cookie 设置","cookie_necessary_desc":"这些 Cookie 保存您的 Cookie 偏好，无法禁用。","cookie_necessary_title":"严格必要"},"ja":{"cookie_banner_accept_all":"すべて受け入れる","cookie_banner_manage":"設定を管理","cookie_banner_necessary":"必須のみ","cookie_banner_text":"Cookie を使用して設定を記憶します。設定はいつでも変更できます。","cookie_banner_title":"Cookieを使用しています","cookie_done":"完了","cookie_functional_desc":"これらのCookieは、訪問をまたいでインターフェースの設定や利便性の設定を記憶します。","cookie_functional_title":"機能性Cookie","cookie_modal_intro":"ウェブサイトやアプリは、Cookieやその他の識別子を使用してデバイス上の情報を保存・アクセスします。以下で設定を管理してください。いつでも変更できます。","cookie_modal_title":"Cookie設定","cookie_necessary_desc":"この Cookie は Cookie の設定を保存するため、無効にできません。","cookie_necessary_title":"厳密に必要"},"ko":{"cookie_banner_accept_all":"모두 수락","cookie_banner_manage":"설정 관리","cookie_banner_necessary":"필수만","cookie_banner_text":"쿠키를 사용하여 설정을 기억합니다. 언제든지 설정을 변경할 수 있습니다.","cookie_banner_title":"쿠키를 사용합니다","cookie_done":"완료","cookie_functional_desc":"이 쿠키는 방문 간 인터페이스 환경설정과 편의 설정을 기억합니다.","cookie_functional_title":"기능성 쿠키","cookie_modal_intro":"웹사이트와 앱은 쿠키 및 기타 식별자를 사용해 기기에 정보를 저장하고 접근합니다. 아래 도구로 환경설정을 관리하세요. 언제든지 변경할 수 있습니다.","cookie_modal_title":"쿠키 설정","cookie_necessary_desc":"이 쿠키는 쿠키 설정을 저장하며 비활성화할 수 없습니다.","cookie_necessary_title":"엄격히 필요한 쿠키"},"th":{"cookie_banner_accept_all":"ยอมรับทั้งหมด","cookie_banner_manage":"จัดการการตั้งค่า","cookie_banner_necessary":"เฉพาะที่จำเป็น","cookie_banner_text":"เราใช้คุกกี้เพื่อจดจำการตั้งค่าของคุณ คุณสามารถเปลี่ยนการตั้งค่าเหล่านี้ได้ทุกเมื่อ","cookie_banner_title":"เราใช้คุกกี้","cookie_done":"เสร็จสิ้น","cookie_functional_desc":"คุกกี้เหล่านี้จดจำการตั้งค่าอินเทอร์เฟซและความสะดวกในการใช้งานข้ามการเข้าชม","cookie_functional_title":"คุกกี้ด้านฟังก์ชัน","cookie_modal_intro":"เว็บไซต์และแอปใช้คุกกี้หรือตัวระบุอื่น ๆ เพื่อเก็บและเข้าถึงข้อมูลบนอุปกรณ์ของคุณ จัดการตัวเลือกของคุณได้ด้านล่าง และเปลี่ยนได้ทุกเมื่อ","cookie_modal_title":"การตั้งค่าคุกกี้","cookie_necessary_desc":"คุกกี้เหล่านี้บันทึกการตั้งค่าคุกกี้ของคุณและไม่สามารถปิดใช้งานได้","cookie_necessary_title":"จำเป็นอย่างเคร่งครัด"},"pl":{"cookie_banner_accept_all":"Akceptuj wszystko","cookie_banner_manage":"Zarządzaj","cookie_banner_necessary":"Tylko niezbędne","cookie_banner_text":"Używamy plików cookie, aby zapamiętać Twoje preferencje. Możesz je zmienić w dowolnej chwili.","cookie_banner_title":"Ustawienia cookies","cookie_done":"Zrobione","cookie_functional_desc":"Te pliki cookie zapamiętują preferencje interfejsu i ustawienia wygody podczas wizyt.","cookie_functional_title":"Funkcjonalne pliki cookie","cookie_modal_intro":"Strony internetowe i aplikacje wykorzystują pliki cookie i inne identyfikatory do przechowywania informacji na Twoim urządzeniu i uzyskiwania do nich dostępu. Skorzystaj z poniższego narzędzia, aby zarządzać swoimi preferencjami. Możesz je zmienić w dowolnym momencie.","cookie_modal_title":"Ustawienia plików cookie","cookie_necessary_desc":"Te pliki cookie zapisują ustawienia plików cookie i nie można ich wyłączyć.","cookie_necessary_title":"Ściśle konieczne"},"ar":{"cookie_banner_accept_all":"اقبل الكل","cookie_banner_manage":"إدارة","cookie_banner_necessary":"الضروري بس","cookie_banner_text":"نستخدم ملفات تعريف الارتباط لتذكر تفضيلاتك. يمكنك تغيير هذه الإعدادات في أي وقت.","cookie_banner_title":"إعدادات الكوكيز","cookie_done":"منتهي","cookie_functional_desc":"تتذكر الكوكيز هذه تفضيلات الواجهة وإعدادات الراحة عبر الزيارات.","cookie_functional_title":"وظيفية","cookie_modal_intro":"اختار شو بدك تسمح فيه. الكوكيز الضرورية دايماً شغالة لأنها لازمة للموقع.","cookie_modal_title":"إعدادات الكوكيز","cookie_necessary_desc":"تحفظ هذه الملفات تفضيلات ملفات تعريف الارتباط ولا يمكن تعطيلها.","cookie_necessary_title":"ضرورية"},"vi":{"cookie_banner_accept_all":"Chấp nhận tất cả","cookie_banner_manage":"Quản lý cài đặt","cookie_banner_necessary":"Chỉ cookie cần thiết","cookie_banner_text":"Chúng tôi dùng cookie để ghi nhớ tùy chọn của bạn. Bạn có thể thay đổi các cài đặt này bất cứ lúc nào.","cookie_banner_title":"Chúng tôi sử dụng cookie","cookie_done":"Xong","cookie_functional_desc":"Những cookie này ghi nhớ tùy chọn giao diện và các cài đặt tiện lợi giữa những lần truy cập.","cookie_functional_title":"Cookie chức năng","cookie_modal_intro":"Trang web và ứng dụng sử dụng cookie cùng các mã nhận dạng khác để lưu trữ và truy cập thông tin trên thiết bị. Hãy quản lý lựa chọn của bạn bên dưới. Bạn có thể thay đổi bất kỳ lúc nào.","cookie_modal_title":"Cài đặt cookie","cookie_necessary_desc":"Những cookie này lưu tùy chọn cookie của bạn và không thể tắt.","cookie_necessary_title":"Hoàn toàn cần thiết"},"id":{"cookie_banner_accept_all":"Terima semuanya","cookie_banner_manage":"Kelola pengaturan","cookie_banner_necessary":"Hanya yang diperlukan","cookie_banner_text":"Kami menggunakan cookie untuk mengingat preferensi Anda. Pengaturan ini dapat diubah kapan saja.","cookie_banner_title":"Kami menggunakan cookie","cookie_done":"Selesai","cookie_functional_desc":"Cookie ini mengingat preferensi antarmuka dan pengaturan kenyamanan di seluruh kunjungan.","cookie_functional_title":"Cookie fungsional","cookie_modal_intro":"Situs web dan aplikasi menggunakan cookie dan pengidentifikasi lainnya untuk menyimpan dan mengakses informasi di perangkat Anda. Kelola preferensi Anda di bawah. Anda dapat mengubahnya kapan saja.","cookie_modal_title":"Pengaturan cookie","cookie_necessary_desc":"Cookie ini menyimpan preferensi cookie Anda dan tidak dapat dinonaktifkan.","cookie_necessary_title":"Sangat diperlukan"}};
  const locale = document.documentElement.lang;
  const words = copy[locale] || copy.en;
  const key = 'real_cookie_consent';
  let banner, modal, returnFocus, previousOverflow;
  function getConsent() {
    try {
      const raw = document.cookie.split('; ').find(item => item.startsWith(key + '='));
      if (!raw) return null;
      const value = JSON.parse(decodeURIComponent(raw.slice(key.length + 1)));
      if (value.version !== 1 || typeof value.functional !== 'boolean') return null;
      return {essential: true, functional: value.functional, analytics: false, version: 1};
    } catch { return null; }
  }
  function publish(value) {
    window.realCookieConsent = value;
    window.dispatchEvent(new CustomEvent('real:cookies-updated', {detail: value}));
  }
  function closeSettings() {
    if (!modal) return;
    modal.remove(); modal = null;
    document.documentElement.style.overflow = previousOverflow;
    returnFocus?.focus();
  }
  function save(functional) {
    const value = {essential: true, functional: !!functional, analytics: false, version: 1};
    document.cookie = key + '=' + encodeURIComponent(JSON.stringify(value)) + '; Max-Age=31536000; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    publish(value);
    banner?.remove(); banner = null;
    closeSettings();
  }
  function fill(root) {
    root.querySelectorAll('[data-cookie-text]').forEach(node => { node.textContent = words[node.dataset.cookieText]; });
  }
  function openSettings() {
    if (modal) return;
    returnFocus = document.activeElement;
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    modal = document.createElement('div');
    modal.className = 'cookie-modal visible'; modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'cookie-modal-title');
    modal.innerHTML = '<div class="cookie-modal-backdrop"></div><div class="cookie-modal-panel" tabindex="-1"><div class="cookie-modal-head"><button type="button" class="cookie-modal-close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"></path></svg></button><h2 id="cookie-modal-title" data-cookie-text="cookie_modal_title"></h2><span class="cookie-modal-head-spacer" aria-hidden="true"></span></div><p class="cookie-modal-intro" data-cookie-text="cookie_modal_intro"></p><div class="cookie-preference-list"><label class="cookie-preference-row is-locked"><input type="checkbox" checked disabled><span><strong data-cookie-text="cookie_necessary_title"></strong><small data-cookie-text="cookie_necessary_desc"></small></span></label><label class="cookie-preference-row"><input type="checkbox" id="cookie-functional"><span><strong data-cookie-text="cookie_functional_title"></strong><small data-cookie-text="cookie_functional_desc"></small></span></label></div><div class="cookie-modal-actions"><button type="button" class="cookie-done-btn" data-cookie-text="cookie_done"></button></div></div>';
    fill(modal);
    modal.querySelector('#cookie-functional').checked = getConsent()?.functional ?? false;
    modal.querySelector('.cookie-modal-backdrop').addEventListener('click', closeSettings);
    modal.querySelector('.cookie-modal-close').addEventListener('click', closeSettings);
    modal.querySelector('.cookie-done-btn').addEventListener('click', () => save(modal.querySelector('#cookie-functional').checked));
    modal.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); closeSettings(); return; }
      if (event.key !== 'Tab') return;
      const controls = [...modal.querySelectorAll('button,input:not(:disabled)')];
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    document.body.append(modal);
    modal.querySelector('.cookie-modal-panel').focus();
  }
  function showBanner() {
    if (banner) return;
    banner = document.createElement('div'); banner.className = 'cookie-banner';
    banner.setAttribute('role', 'dialog'); banner.setAttribute('aria-modal', 'false');
    banner.setAttribute('aria-labelledby', 'cookie-banner-title'); banner.setAttribute('aria-describedby', 'cookie-banner-desc');
    banner.innerHTML = '<div class="cookie-banner-inner"><div class="cookie-banner-copy"><p id="cookie-banner-title" class="cookie-banner-title" data-cookie-text="cookie_banner_title"></p><p id="cookie-banner-desc" class="cookie-banner-text" data-cookie-text="cookie_banner_text"></p></div><div class="cookie-banner-actions"><button type="button" class="cookie-banner-btn" data-cookie-choice="manage" data-cookie-text="cookie_banner_manage"></button><button type="button" class="cookie-banner-btn" data-cookie-choice="necessary" data-cookie-text="cookie_banner_necessary"></button><button type="button" class="cookie-banner-btn" data-cookie-choice="all" data-cookie-text="cookie_banner_accept_all"></button></div></div>';
    fill(banner);
    banner.querySelector('[data-cookie-choice="manage"]').addEventListener('click', openSettings);
    banner.querySelector('[data-cookie-choice="necessary"]').addEventListener('click', () => save(false));
    banner.querySelector('[data-cookie-choice="all"]').addEventListener('click', () => save(true));
    document.body.append(banner);
    requestAnimationFrame(() => requestAnimationFrame(() => banner?.classList.add('visible')));
  }
  window.RealCookies = {
    getConsent, openSettings,
    reset() {
      document.cookie = key + '=; Max-Age=0; Path=/; SameSite=Lax';
      closeSettings(); publish(null); showBanner();
    }
  };
  const manage = document.createElement('button'); manage.type = 'button';
  manage.className = 'cookie-link-btn'; manage.textContent = words.cookie_modal_title;
  manage.setAttribute('data-cookie-manage', '');
  document.querySelector('.footer-bottom')?.append(manage);
  document.addEventListener('click', event => { if (event.target.closest('[data-cookie-manage]')) openSettings(); });
  const consent = getConsent();
  if (consent) publish(consent); else window.setTimeout(showBanner, 800);
})();
