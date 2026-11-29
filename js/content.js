(function () {
  const BASE = window.SITE_BASE || '.';
  window.TotalMedia = window.TotalMedia || {};

  const copyPaths = {
    hero_tag: ['hero', 'eyebrow'],
    hero_title: ['hero', 'title'],
    hero_sub: ['hero', 'subtitle'],
    corp_card_title: ['segments', 'corporativo', 'title'],
    corp_card_desc: ['segments', 'corporativo', 'description'],
    soc_card_title: ['segments', 'sociales', 'title'],
    soc_card_desc: ['segments', 'sociales', 'description'],
    about_title: ['about', 'heading'],
    about_text: ['about', 'body'],
    stat_1: ['metrics', 0, 'label'],
    stat_2: ['metrics', 1, 'label'],
    stat_3: ['metrics', 2, 'label'],
    stat_4: ['metrics', 3, 'label']
  };

  function copyValue(pack, key) {
    const path = copyPaths[key];
    if (path) {
      const value = path.reduce((node, part) => (node == null ? undefined : node[part]), pack);
      if (value) return value;
    }
    return pack.ui && pack.ui[key];
  }

  function applyLanguage(lang) {
    const content = window.TotalMedia.siteContent;
    const pack = content && content.copy && (content.copy[lang] || content.copy.es);
    if (!pack) return;
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-btn').forEach((button) => {
      button.classList.toggle('active', button.dataset.lang === lang);
    });
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const value = copyValue(pack, el.dataset.i18n);
      if (value) el.textContent = value;
    });
    if (Array.isArray(pack.metrics)) {
      document.querySelectorAll('[data-stat]').forEach((node, index) => {
        const metric = pack.metrics[index];
        if (metric && metric.value) node.textContent = metric.value;
      });
    }
    document.querySelectorAll('[data-es]').forEach((el) => {
      const value = lang === 'en' ? el.dataset.en : el.dataset.es;
      if (value) el.textContent = value;
    });
    const contact = pack.contact || {};
    if (contact.whatsapp) {
      const number = String(contact.whatsapp).replace(/[^\d]/g, '');
      document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
        const next = new URL(link.href);
        link.href = `https://wa.me/${number}${next.search}`;
      });
    }
    document.dispatchEvent(new CustomEvent('totalmedia:lang', { detail: lang }));
  }

  window.TotalMedia.applyLanguage = applyLanguage;

  function mediaSrc(path) {
    if (!path) return '';
    if (/^(https?:|data:)/.test(path)) return path;
    const clean = String(path).replace(/^\//, '').replace(/^total-media-site\//, '');
    return `${BASE}/${clean}`.replace(/([^:])\/{2,}/g, '$1/');
  }

  function watchUrl(url) {
    if (!url) return '';
    try {
      const parsed = new URL(url, window.location.href);
      const host = parsed.hostname.replace(/^www\./, '');
      if (host === 'youtu.be') {
        const id = parsed.pathname.split('/').filter(Boolean)[0];
        return id ? `https://www.youtube.com/watch?v=${id}` : url;
      }
      if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        const embedId = parsed.pathname.startsWith('/embed/') ? parsed.pathname.split('/').filter(Boolean)[1] : '';
        const id = parsed.searchParams.get('v') || embedId;
        return id ? `https://www.youtube.com/watch?v=${id}` : parsed.toString();
      }
      if (host === 'player.vimeo.com') {
        const id = parsed.pathname.split('/').filter(Boolean).pop();
        return id ? `https://vimeo.com/${id}` : url;
      }
      if (host === 'facebook.com' && parsed.pathname.startsWith('/plugins/video.php')) {
        return parsed.searchParams.get('href') || url;
      }
      return parsed.toString();
    } catch (error) {
      return url;
    }
  }

  function applyHome(site) {
    if (site.hero_poster) {
      const video = document.querySelector('#inicio video');
      if (video) video.poster = mediaSrc(site.hero_poster);
    }

    if (site.showreel_url) {
      const showreel = site.showreel_url.trim();
      window.TotalMedia = window.TotalMedia || {};
      if (/\.mp4($|\?)/i.test(showreel)) {
        const video = document.querySelector('#inicio video');
        const src = mediaSrc(showreel);
        window.TotalMedia.showreelUrl = src;
        if (video && !video.querySelector('source')) {
          const source = document.createElement('source');
          source.src = src;
          source.type = 'video/mp4';
          video.appendChild(source);
          video.load();
        }
      } else {
        window.TotalMedia.showreelUrl = watchUrl(showreel);
      }
    }

    if (site.whatsapp) {
      const number = String(site.whatsapp).replace(/[^\d]/g, '');
      document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
        link.href = `https://wa.me/${number}`;
      });
    }

    const covers = {
      corporativo: site.corporativo_cover,
      sociales: site.sociales_cover
    };
    Object.entries(covers).forEach(([key, src]) => {
      const image = document.querySelector(`[data-cover="${key}"]`);
      if (image && src) image.src = mediaSrc(src);
    });

    if (Array.isArray(site.stats)) {
      document.querySelectorAll('[data-stat]').forEach((node, index) => {
        const stat = site.stats[index];
        if (stat && stat.value) node.textContent = stat.value;
      });
    }

    if (Array.isArray(site.brands) && site.brands.length) {
      const grid = document.querySelector('[data-brands]');
      if (!grid) return;
      grid.replaceChildren();
      site.brands.forEach((brand, position) => {
        const cell = document.createElement('li');
        const number = document.createElement('span');
        number.textContent = String(position + 1).padStart(2, '0');
        const name = document.createElement('span');
        name.className = 'brand-name';
        if (brand.logo) {
          const image = document.createElement('img');
          image.src = mediaSrc(brand.logo);
          image.alt = brand.name || '';
          name.appendChild(image);
        } else {
          name.textContent = brand.name || '';
        }
        const line = document.createElement('span');
        line.className = 'brand-line';
        line.setAttribute('aria-hidden', 'true');
        cell.append(number, name, line);
        grid.appendChild(cell);
      });

      const invite = document.createElement('li');
      invite.className = 'brand-invite';
      const inviteLabel = document.createElement('span');
      inviteLabel.dataset.es = 'La próxima historia';
      inviteLabel.dataset.en = 'The next story';
      inviteLabel.textContent = 'La próxima historia';
      const inviteText = document.createElement('p');
      inviteText.dataset.es = 'Puede ser la tuya.';
      inviteText.dataset.en = 'It could be yours.';
      inviteText.textContent = 'Puede ser la tuya.';
      const inviteLink = document.createElement('a');
      inviteLink.href = `${BASE}/contacto`;
      const inviteWords = document.createElement('span');
      inviteWords.dataset.es = 'Hablemos';
      inviteWords.dataset.en = "Let's talk";
      inviteWords.textContent = 'Hablemos';
      inviteLink.append(inviteWords, document.createTextNode(' →'));
      invite.append(inviteLabel, inviteText, inviteLink);
      grid.appendChild(invite);
    }
  }

  const categoryLabels = {
    institucionales: 'Institucionales',
    comerciales: 'Comerciales',
    'reels-verticales': 'Reels verticales',
    'motion-graphics': 'Motion graphics',
    drone: 'Dron',
    inmobiliaria: 'Inmobiliaria',
    'fotografia-producto': 'Fotografía de producto',
    bodas: 'Bodas',
    '15-anios': '15 años',
    cumpleanos: 'Cumpleaños',
    embarazo: 'Embarazo',
    'baby-shower': 'Baby shower',
    'pedidas-de-matrimonio': 'Pedidas',
    newborn: 'Newborn'
  };

  function galleryImages(item) {
    if (!Array.isArray(item.gallery)) return [];
    return item.gallery.map((entry) => (typeof entry === 'string' ? entry : entry && entry.image)).filter(Boolean);
  }

  function renderPortfolio(items) {
    const segment = document.body.dataset.portfolio;
    if (!segment) return;
    const grid = document.getElementById('portfolioGrid');
    const empty = document.getElementById('portfolioEmpty');
    const filters = document.getElementById('portfolioFilters');
    if (!grid) return;

    const pieces = items.filter((item) => item && item.segment === segment);
    const categories = [...new Set(pieces.map((item) => item.category).filter(Boolean))];

    function paint(active) {
      const visible = active ? pieces.filter((item) => item.category === active) : pieces;
      grid.replaceChildren();
      if (empty) empty.hidden = visible.length > 0;
      visible.forEach((item) => {
        const card = document.createElement(item.video_url ? 'a' : 'article');
        card.className = 'piece-card';
        if (item.video_url) {
          card.href = watchUrl(item.video_url);
          card.target = '_blank';
          card.rel = 'noopener';
        }
        const cover = item.cover || galleryImages(item)[0];
        if (cover) {
          const image = document.createElement('img');
          image.src = mediaSrc(cover);
          image.alt = item.title || '';
          card.appendChild(image);
        }
        const meta = document.createElement('div');
        meta.className = 'piece-meta';
        const label = document.createElement('span');
        label.className = 'mono-tag';
        label.textContent = categoryLabels[item.category] || item.category || '';
        const title = document.createElement('h3');
        title.textContent = item.title || '';
        meta.append(label, title);
        card.appendChild(meta);
        grid.appendChild(card);
      });
    }

    if (filters) {
      filters.replaceChildren();
      const makeChip = (id, text) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'chip';
        button.dataset.category = id;
        button.textContent = text;
        button.addEventListener('click', () => {
          filters.querySelectorAll('.chip').forEach((chip) => chip.classList.toggle('is-active', chip === button));
          paint(id);
        });
        return button;
      };
      const all = makeChip('', 'Todas');
      all.classList.add('is-active');
      filters.appendChild(all);
      categories.forEach((category) => {
        filters.appendChild(makeChip(category, categoryLabels[category] || category));
      });
    }

    const hash = decodeURIComponent(window.location.hash.replace('#', ''));
    const initial = categories.includes(hash) ? hash : '';
    filters?.querySelectorAll('.chip').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.category === initial);
    });
    paint(initial);
  }

  async function loadJson(path) {
    const response = await fetch(`${BASE}/${path}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(path);
    return response.json();
  }

  Promise.all([
    loadJson('content/site.json').catch(() => ({})),
    loadJson('site-content.json').catch(() => null)
  ]).then(([site, content]) => {
    if (site && Object.keys(site).length) applyHome(site);
    if (!content) return;
    window.TotalMedia.siteContent = content;
    const showreel = (content.items || []).find((item) => String(item.videoUrl || '').includes('EL3fzhQntUg'));
    if (showreel && showreel.videoUrl) {
      window.TotalMedia.showreelUrl = watchUrl(showreel.videoUrl);
      window.TotalMedia.showreelDirect = Boolean(showreel.directLinkOnly);
    }
    const selected = document.documentElement.lang === 'en' ? 'en' : 'es';
    applyLanguage(selected);
  }).catch(() => {});

  if (document.body.dataset.portfolio) {
    loadJson('content/portfolio.json').then((items) => renderPortfolio(Array.isArray(items) ? items : [])).catch(() => {});
  }
})();
