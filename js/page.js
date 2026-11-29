(function () {
  const slug = document.body.dataset.page;
  if (!slug) return;
  const BASE = window.SITE_BASE || '.';

  const order = {
    corporativo: ['institucionales', 'comerciales', 'reels-verticales', 'motion-graphics', 'drone', 'inmobiliaria', 'fotografia-producto'],
    sociales: ['bodas', '15-anios', 'cumpleanos', 'embarazo', 'baby-shower', 'pedidas-de-matrimonio', 'revelacion-de-genero', 'cumpleanos-de-bebe', 'newborn', 'sesiones-personales']
  };

  function mediaSrc(path) {
    if (!path) return '';
    if (/^(https?:|data:)/.test(path)) return path;
    const clean = String(path).replace(/^\//, '').replace(/^total-media-site\//, '');
    return `${BASE}/${clean}`;
  }

  function whatsappDigits(value) {
    return String(value || '').replace(/[^\d]/g, '');
  }

  function whatsappHref(value) {
    const digits = whatsappDigits(value);
    return digits ? `https://wa.me/${digits}` : '';
  }

  function whatsappLabel(value) {
    const local = whatsappDigits(value).replace(/^504/, '');
    return local.length === 8 ? `${local.slice(0, 4)}-${local.slice(4)}` : local;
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

  function watchLabel(url) {
    try {
      const host = new URL(url, window.location.href).hostname.replace(/^www\./, '');
      if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') return 'Ver en YouTube';
      if (host === 'facebook.com' || host === 'fb.watch') return 'Ver en Facebook';
      if (host === 'vimeo.com' || host === 'player.vimeo.com') return 'Ver en Vimeo';
    } catch (error) {
      return 'Ver video';
    }
    return 'Ver video';
  }

  function photosOf(page) {
    if (!Array.isArray(page.photos)) return [];
    return page.photos.map((entry) => (typeof entry === 'string' ? entry : entry && entry.image)).filter(Boolean);
  }

  function openPhoto(src, alt) {
    const frame = document.getElementById('reelFrame');
    const image = document.getElementById('reelImage');
    const modal = document.getElementById('reelModal');
    if (!image || !modal) return;
    if (frame) {
      frame.src = 'about:blank';
      frame.hidden = true;
    }
    image.hidden = false;
    image.src = src;
    image.alt = alt || '';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function profileLink(url) {
    if (!url) return '';
    try {
      const path = new URL(url).pathname.replace(/\/+$/, '');
      return path ? url : '';
    } catch (error) {
      return '';
    }
  }

  function currentLang() {
    return document.documentElement.lang === 'en' ? 'en' : 'es';
  }

  function isDirect(item) {
    const url = item.url || item.videoUrl || '';
    return Boolean(item.directLinkOnly) || url.includes('EL3fzhQntUg');
  }

  function cueFor(item, lang) {
    const url = item.url || item.videoUrl || '';
    const english = lang === 'en';
    if (!isDirect(item)) return watchLabel(url);
    if (/youtube\.com|youtu\.be|youtube-nocookie\.com/.test(url)) return english ? 'Watch on YouTube' : 'Ver en YouTube';
    if (/facebook\.com|fb\.watch/.test(url)) return english ? 'Watch on Facebook' : 'Ver en Facebook';
    return english ? 'Watch video' : 'Ver video';
  }

  function setBilingual(el, es, en) {
    el.dataset.es = es;
    el.dataset.en = en || es;
    el.textContent = currentLang() === 'en' ? (en || es) : es;
  }

  function thumbFor(item) {
    if (item.imageUrl) return item.imageUrl;
    const id = ((item.url || '').match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/) || [])[1];
    return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '';
  }

  function itemsFromContent(content, page) {
    const items = content && Array.isArray(content.items) ? content.items : [];
    const matched = items.filter((item) => {
      if (!item || !item.videoUrl) return false;
      if (page.layout === 'segment') return item.segment === page.group;
      return item.category === page.slug;
    });
    return matched.map((item) => ({
      title: item.titleEs || '',
      titleEs: item.titleEs || '',
      titleEn: item.titleEn || item.titleEs || '',
      url: item.videoUrl,
      imageUrl: item.imageUrl || '',
      directLinkOnly: Boolean(item.directLinkOnly),
      type: item.category === 'reels-verticales' || /\/reel\//.test(item.videoUrl) ? 'reel' : 'largo'
    }));
  }

  function filmCard(item) {
    const link = document.createElement('a');
    link.className = 'film-card';
    link.href = watchUrl(item.url);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const thumb = document.createElement('span');
    thumb.className = 'film-thumb';
    const src = thumbFor(item);
    if (src) {
      const image = document.createElement('img');
      image.src = src;
      image.alt = '';
      thumb.appendChild(image);
    }
    const play = document.createElement('span');
    play.className = 'film-play';
    play.setAttribute('aria-hidden', 'true');
    play.textContent = '▶';
    thumb.appendChild(play);
    const meta = document.createElement('span');
    meta.className = 'film-meta';
    const title = document.createElement('p');
    setBilingual(title, item.titleEs || item.title || 'Video', item.titleEn || item.title || 'Video');
    const where = document.createElement('span');
    if (isDirect(item)) {
      setBilingual(where, cueFor(item, 'es'), cueFor(item, 'en'));
    } else {
      where.textContent = watchLabel(item.url).replace('Ver en ', '');
    }
    meta.append(title, where);
    link.append(thumb, meta);
    return link;
  }

  function videoCard(item) {
    const link = document.createElement('a');
    link.className = 'piece-card';
    link.href = watchUrl(item.url);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const src = thumbFor(item);
    if (src) {
      const image = document.createElement('img');
      image.src = src;
      image.alt = item.titleEs || item.title || '';
      link.appendChild(image);
    }
    const meta = document.createElement('div');
    meta.className = 'piece-meta';
    const label = document.createElement('span');
    label.className = 'mono-tag';
    label.textContent = item.type === 'reel' ? 'Reel' : 'Video';
    const title = document.createElement('h3');
    setBilingual(title, item.titleEs || item.title || 'Video', item.titleEn || item.title || 'Video');
    const hint = document.createElement('span');
    hint.className = 'watch-hint';
    if (isDirect(item)) {
      setBilingual(hint, `${cueFor(item, 'es')} ↗`, `${cueFor(item, 'en')} ↗`);
    } else {
      hint.textContent = `${watchLabel(item.url)} ↗`;
    }
    meta.append(label, title, hint);
    link.appendChild(meta);
    return link;
  }

  function section(title, nodes) {
    if (!nodes.length) return null;
    const block = document.createElement('div');
    block.className = 'media-block';
    const heading = document.createElement('h2');
    heading.textContent = title;
    const grid = document.createElement('div');
    grid.className = 'portfolio-grid';
    nodes.forEach((node) => grid.appendChild(node));
    block.append(heading, grid);
    return block;
  }

  function extrasFromPortfolio(page, pieces) {
    const matches = pieces.filter((item) => {
      if (page.layout === 'segment') return item.segment === page.group;
      return item.category === page.slug;
    });
    const videos = matches
      .filter((item) => item.video_url)
      .map((item) => ({ title: item.title, url: item.video_url, type: 'largo' }));
    const photos = matches.flatMap((item) => {
      if (!Array.isArray(item.gallery)) return [];
      return item.gallery.map((entry) => (typeof entry === 'string' ? entry : entry && entry.image)).filter(Boolean);
    });
    return { videos, photos };
  }

  function icon(name) {
    const paths = {
      camera: '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',
      clapper: '<path d="m12.296 3.464 3.02 3.956"/><path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="m6.18 5.276 3.1 3.899"/>',
      message: '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>',
      mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
      youtube: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
      facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
      arrow: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
      pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
      chevron: '<path d="m9 18 6-6-6-6"/>',
      down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
      play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>'
    };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = paths[name] || '';
    return svg;
  }

  function renderAbout(root, page, site) {
    document.title = 'Sobre nosotros — Total Media Pro';
    const hero = document.createElement('section');
    hero.className = 'about-hero';
    const copy = document.createElement('div');
    const eyebrow = document.createElement('p');
    eyebrow.className = 'mono-tag';
    eyebrow.textContent = page.eyebrow || 'Detrás de Total Media Pro';
    const title = document.createElement('h1');
    title.className = 'about-name';
    String(page.title || 'Enrique Turcios').split(/\s+/).forEach((part) => {
      title.append(document.createTextNode(part), document.createElement('br'));
    });
    if (title.lastChild) title.lastChild.remove();
    const quote = document.createElement('div');
    quote.className = 'about-quote';
    const intro = page.intro || '';
    const marker = 'Total Media Pro es el estudio';
    const splitAt = intro.indexOf(marker);
    const leadText = splitAt === -1 ? intro : intro.slice(0, splitAt).trim();
    const noteText = splitAt === -1 ? '' : intro.slice(splitAt).trim();
    const lead = document.createElement('p');
    const place = 'San Pedro Sula';
    if (leadText.includes(place)) {
      const [before, after] = leadText.split(place);
      lead.append(document.createTextNode(before));
      const strong = document.createElement('span');
      strong.textContent = place;
      lead.append(strong, document.createTextNode(after));
    } else {
      lead.textContent = leadText;
    }
    quote.appendChild(lead);
    if (noteText) {
      const note = document.createElement('p');
      note.textContent = noteText;
      quote.appendChild(note);
    }
    copy.append(eyebrow, title, quote);

    const photo = photosOf(page)[0];
    if (photo) {
      const figure = document.createElement('figure');
      figure.className = 'about-portrait';
      const frame = document.createElement('div');
      const image = document.createElement('img');
      image.src = mediaSrc(photo);
      image.alt = 'Enrique Turcios, fundador de Total Media Pro';
      frame.appendChild(image);
      const caption = document.createElement('figcaption');
      caption.textContent = 'San Pedro Sula · Honduras';
      figure.append(frame, caption);
      hero.append(copy, figure);
    } else {
      hero.appendChild(copy);
    }

    const team = document.createElement('section');
    team.className = 'about-team';
    const people = Array.isArray(page.collaborators) ? page.collaborators : [];
    const head = document.createElement('div');
    head.className = 'about-team-head';
    const heading = document.createElement('h2');
    heading.textContent = 'Colaboradores';
    const count = document.createElement('span');
    count.textContent = `${String(people.length).padStart(2, '0')} — equipo`;
    head.append(heading, count);
    const grid = document.createElement('div');
    grid.className = 'about-team-grid';
    people.forEach((person, index) => {
      const card = document.createElement('article');
      const top = document.createElement('div');
      const badge = document.createElement('span');
      badge.className = 'about-icon';
      const roleName = `${person.name || ''} ${person.role || ''}`.toLowerCase();
      badge.appendChild(icon(roleName.includes('edic') ? 'clapper' : 'camera'));
      const number = document.createElement('span');
      number.textContent = String(index + 1).padStart(2, '0');
      top.append(badge, number);
      const name = document.createElement('h3');
      name.textContent = person.name || '';
      const role = document.createElement('p');
      role.className = 'about-role';
      role.textContent = person.role || '';
      const bio = document.createElement('p');
      bio.textContent = person.bio || '';
      card.append(top, name, role, bio);
      grid.appendChild(card);
    });
    team.append(head, grid);

    const panel = document.createElement('section');
    panel.className = 'about-contact';
    const ask = document.createElement('h2');
    ask.textContent = '¿Tienes un proyecto en mente?';
    const hint = document.createElement('p');
    hint.textContent = 'Escríbenos por el canal que prefieras.';
    const actions = document.createElement('div');
    actions.className = 'about-actions';
    const number = String((site && site.whatsapp) || page.phone || '').replace(/[^\d]/g, '');
    const channels = [
      number && { href: whatsappHref(number), label: `WhatsApp ${whatsappLabel(number)}`, icon: 'message', external: true, primary: true },
      page.email && { href: `mailto:${page.email}`, label: page.email, icon: 'mail' },
      profileLink(page.youtube) && { href: page.youtube, label: 'YouTube', icon: 'youtube', external: true },
      profileLink(page.facebook) && { href: page.facebook, label: 'Facebook', icon: 'facebook', external: true }
    ].filter(Boolean);
    channels.forEach((channel) => {
      const link = document.createElement('a');
      link.href = channel.href;
      link.className = channel.primary ? 'btn btn-primary' : 'btn btn-outline';
      if (channel.external) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      link.append(icon(channel.icon), document.createTextNode(channel.label));
      if (channel.primary) link.append(icon('arrow'));
      actions.appendChild(link);
    });
    panel.append(ask, hint, actions);
    root.append(hero, team, panel);
  }

  function renderContact(root, page, site, pages) {
    document.title = 'Contacto — Total Media Pro | Tu próximo proyecto';
    const about = (pages || []).find((item) => item.slug === 'sobre-mi');
    const photo = photosOf(page)[0] || (about && photosOf(about)[0]);
    const wa = String((site && site.whatsapp) || page.phone || '').replace(/[^\d]/g, '');
    const email = page.email || '';

    const crumb = document.createElement('p');
    crumb.className = 'contact-crumb';
    const here = document.createElement('span');
    here.textContent = 'Contacto';
    crumb.append(document.createTextNode('Total Media Pro'), icon('chevron'), here);

    const grid = document.createElement('section');
    grid.className = 'contact-grid';
    grid.setAttribute('aria-labelledby', 'contact-title');

    const copy = document.createElement('div');
    const eyebrow = document.createElement('p');
    eyebrow.className = 'mono-tag';
    eyebrow.textContent = 'Hagamos algo memorable';
    const title = document.createElement('h1');
    title.id = 'contact-title';
    title.append(document.createTextNode('Hablemos de tu'), document.createElement('br'), document.createTextNode('próximo '));
    const gold = document.createElement('span');
    gold.textContent = 'proyecto.';
    title.appendChild(gold);
    const lead = document.createElement('p');
    lead.className = 'contact-lead';
    lead.textContent = 'Una idea, una marca, una historia por contar. Démosle vida con video y fotografía.';
    const place = document.createElement('p');
    place.className = 'contact-place';
    place.append(icon('pin'), document.createTextNode('San Pedro Sula, Honduras'));

    const direct = document.createElement('div');
    direct.className = 'contact-direct';
    const directLabel = document.createElement('p');
    directLabel.textContent = 'También podemos hablar directamente';
    direct.appendChild(directLabel);
    if (email) {
      const mail = document.createElement('a');
      mail.href = `mailto:${email}`;
      const mailText = document.createElement('span');
      mailText.append(icon('mail'), document.createTextNode(email));
      mail.append(mailText, icon('arrow'));
      direct.appendChild(mail);
    }
    if (wa) {
      const chat = document.createElement('a');
      chat.href = `https://wa.me/${wa}`;
      chat.target = '_blank';
      chat.rel = 'noopener noreferrer';
      const chatText = document.createElement('span');
      chatText.append(icon('message'), document.createTextNode(whatsappLabel(wa) || 'WhatsApp'));
      chat.append(chatText, icon('arrow'));
      direct.appendChild(chat);
    }

    const person = document.createElement('div');
    person.className = 'contact-person';
    if (photo) {
      const image = document.createElement('img');
      image.src = mediaSrc(photo);
      image.alt = 'Enrique Turcios, fundador de Total Media Pro';
      person.appendChild(image);
    }
    const who = document.createElement('div');
    const whoName = document.createElement('p');
    whoName.textContent = 'Enrique Turcios';
    const whoRole = document.createElement('p');
    whoRole.textContent = 'La persona detrás de Total Media Pro';
    const whoLink = document.createElement('a');
    whoLink.href = `${BASE}/sobre-mi`;
    whoLink.append(document.createTextNode('Conóceme '), icon('arrow'));
    who.append(whoName, whoRole, whoLink);
    person.appendChild(who);
    copy.append(eyebrow, title, lead, place, direct, person);

    const panel = document.createElement('section');
    panel.className = 'contact-panel';
    panel.setAttribute('aria-labelledby', 'form-title');
    const panelHead = document.createElement('div');
    const formTitle = document.createElement('h2');
    formTitle.id = 'form-title';
    formTitle.textContent = 'Cuéntanos tu idea';
    const formHint = document.createElement('p');
    formHint.textContent = 'Los grandes proyectos empiezan con una conversación.';
    panelHead.append(formTitle, formHint, icon('down'));

    const form = document.createElement('form');
    form.className = 'contact-sheet';
    form.dataset.channel = 'whatsapp';
    const fieldset = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = '¿Por dónde prefieres enviarlo?';
    const channels = document.createElement('div');
    channels.className = 'contact-channels';
    const mailButton = document.createElement('button');
    mailButton.type = 'button';
    mailButton.append(icon('mail'), document.createTextNode('Correo'));
    const chatButton = document.createElement('button');
    chatButton.type = 'button';
    chatButton.className = 'is-active';
    chatButton.setAttribute('aria-pressed', 'true');
    mailButton.setAttribute('aria-pressed', 'false');
    chatButton.append(icon('message'), document.createTextNode('WhatsApp'));
    channels.append(mailButton, chatButton);
    fieldset.append(legend, channels);

    const field = (id, label, control, required) => {
      const wrap = document.createElement('div');
      const name = document.createElement('label');
      name.htmlFor = id;
      name.append(document.createTextNode(label));
      if (required === true) {
        const mark = document.createElement('span');
        mark.textContent = ' *';
        name.appendChild(mark);
      } else if (required === false) {
        const mark = document.createElement('span');
        mark.className = 'is-optional';
        mark.textContent = ' (opcional)';
        name.appendChild(mark);
      }
      wrap.append(name, control);
      return wrap;
    };
    const input = (id, name, type, placeholder, required) => {
      const control = document.createElement('input');
      control.id = id;
      control.name = name;
      control.type = type;
      control.placeholder = placeholder || '';
      if (required) control.required = true;
      return control;
    };
    const nameRow = document.createElement('div');
    nameRow.className = 'contact-row';
    nameRow.append(
      field('name', 'Tu nombre', input('name', 'nombre', 'text', 'Nombre y apellido', true), true),
      field('phone', 'Teléfono', input('phone', 'telefono', 'tel', '+504', false), false)
    );
    const emailInput = input('email', 'correo', 'email', 'tu@correo.com', true);
    emailInput.autocomplete = 'email';
    const service = document.createElement('select');
    service.id = 'service';
    service.name = 'servicio';
    ['Corporativo', 'Sociales', 'Fotografía', 'Otro'].forEach((option) => {
      const item = document.createElement('option');
      item.textContent = option;
      service.appendChild(item);
    });
    const date = input('date', 'fecha', 'date', '', false);
    const detailRow = document.createElement('div');
    detailRow.className = 'contact-row';
    detailRow.append(
      field('service', 'Tipo de proyecto', service),
      field('date', 'Fecha estimada', date, false)
    );
    const message = document.createElement('textarea');
    message.id = 'message';
    message.name = 'mensaje';
    message.required = true;
    message.placeholder = 'Cuéntanos sobre tu proyecto, lo que necesitas y lo que te gustaría lograr…';
    const submit = document.createElement('button');
    submit.className = 'btn btn-primary';
    submit.type = 'submit';
    const submitLabel = document.createElement('span');
    submitLabel.textContent = 'Enviar por WhatsApp';
    submit.append(icon('message'), submitLabel, icon('arrow'));
    const privacy = document.createElement('p');
    privacy.className = 'contact-privacy';
    privacy.textContent = 'Tu información se usará únicamente para conversar sobre tu proyecto.';
    form.append(fieldset, nameRow, field('email', 'Correo electrónico', emailInput, true), detailRow, field('message', '¿Qué tienes en mente?', message, true), submit, privacy);

    const setChannel = (channel) => {
      form.dataset.channel = channel;
      const whatsapp = channel === 'whatsapp';
      chatButton.classList.toggle('is-active', whatsapp);
      mailButton.classList.toggle('is-active', !whatsapp);
      chatButton.setAttribute('aria-pressed', whatsapp ? 'true' : 'false');
      mailButton.setAttribute('aria-pressed', whatsapp ? 'false' : 'true');
      submitLabel.textContent = whatsapp ? 'Enviar por WhatsApp' : 'Enviar por correo';
    };
    mailButton.addEventListener('click', () => setChannel('correo'));
    chatButton.addEventListener('click', () => setChannel('whatsapp'));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const text = [
        `Nombre: ${data.get('nombre')}`,
        data.get('telefono') ? `Teléfono: ${data.get('telefono')}` : '',
        `Correo: ${data.get('correo')}`,
        `Proyecto: ${data.get('servicio')}`,
        data.get('fecha') ? `Fecha: ${data.get('fecha')}` : '',
        `Mensaje: ${data.get('mensaje')}`
      ].filter(Boolean).join('\n');
      if (form.dataset.channel === 'correo' && email) {
        window.location.href = `mailto:${email}?subject=${encodeURIComponent('Proyecto Total Media Pro')}&body=${encodeURIComponent(text)}`;
        return;
      }
      if (wa) window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    });
    panel.append(panelHead, form);
    grid.append(copy, panel);

    const strip = document.createElement('section');
    strip.className = 'contact-strip';
    strip.setAttribute('aria-label', 'Servicios');
    const stripTitle = document.createElement('p');
    stripTitle.textContent = 'Tu historia. Nuestra mirada.';
    const services = document.createElement('div');
    [['clapper', 'Video corporativo'], ['camera', 'Fotografía'], ['play', 'Eventos sociales']].forEach(([mark, label]) => {
      const item = document.createElement('span');
      item.append(icon(mark), document.createTextNode(label));
      services.appendChild(item);
    });
    strip.append(stripTitle, services);
    root.append(crumb, grid, strip);
  }

  function renderBrands(root, page, site) {
    document.title = 'Marcas — Total Media Pro | Confianza comercial';
    const brands = site && Array.isArray(site.brands) ? site.brands.filter((brand) => brand && (brand.name || brand.logo)) : [];

    const section = document.createElement('section');
    section.className = 'brands-page';
    section.setAttribute('aria-labelledby', 'brands-title');

    const bar = document.createElement('div');
    bar.className = 'brands-bar';
    const eyebrow = document.createElement('p');
    eyebrow.className = 'mono-tag';
    eyebrow.textContent = page.eyebrow || 'Confianza comercial';
    const index = document.createElement('span');
    index.textContent = '01 / MARCAS';
    bar.append(eyebrow, index);

    const intro = document.createElement('div');
    intro.className = 'brands-intro';
    const title = document.createElement('h1');
    title.id = 'brands-title';
    title.append(document.createTextNode('Marcas que confían'), document.createElement('br'), document.createTextNode('en '));
    const gold = document.createElement('span');
    gold.textContent = 'Total Media Pro.';
    title.appendChild(gold);
    const lead = document.createElement('p');
    lead.append(document.createTextNode('Empresas con una historia que contar.'), document.createElement('br'), document.createTextNode('Una mirada compartida para darle vida.'));
    intro.append(title, lead);

    const list = document.createElement('ul');
    list.className = 'brands-board';
    list.setAttribute('aria-label', 'Marcas y empresas');
    brands.forEach((brand, position) => {
      const item = document.createElement('li');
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
      item.append(number, name, line);
      list.appendChild(item);
    });

    const invite = document.createElement('li');
    invite.className = 'brand-invite';
    const inviteLabel = document.createElement('span');
    inviteLabel.textContent = 'La próxima historia';
    const inviteText = document.createElement('p');
    inviteText.textContent = 'Puede ser la tuya.';
    const inviteLink = document.createElement('a');
    inviteLink.href = `${BASE}/contacto`;
    inviteLink.append(document.createTextNode('Hablemos '), icon('arrow'));
    invite.append(inviteLabel, inviteText, inviteLink);
    list.appendChild(invite);

    const note = document.createElement('p');
    note.className = 'brands-note';
    note.textContent = 'Distintas marcas. El mismo compromiso.';
    section.append(bar, intro, list, note);
    root.appendChild(section);
  }

  function render(page, pages, site, pieces, content) {
    const root = document.getElementById('pageRoot');
    if (!root || !page) return;
    const contact = content && content.copy && content.copy[currentLang()] && content.copy[currentLang()].contact;
    if (contact) {
      page = Object.assign({}, page, {
        phone: contact.phone || page.phone,
        email: contact.email || page.email,
        facebook: contact.facebook || page.facebook,
        youtube: contact.youtube || page.youtube
      });
      if (contact.whatsapp) site = Object.assign({}, site, { whatsapp: contact.whatsapp });
    }
    document.title = `${page.title} | Total Media Pro`;
    root.replaceChildren();
    if (page.layout === 'about') {
      renderAbout(root, page, site);
      return;
    }
    if (page.layout === 'contact') {
      renderContact(root, page, site, pages);
      return;
    }
    if (page.layout === 'brands') {
      renderBrands(root, page, site);
      return;
    }

    const eyebrow = document.createElement('span');
    eyebrow.className = 'mono-tag';
    eyebrow.textContent = page.eyebrow || '';
    const title = document.createElement('h1');
    title.textContent = page.title || '';
    const intro = document.createElement('p');
    intro.className = 'section-lead';
    intro.textContent = page.intro || '';
    root.append(eyebrow, title, intro);

    if (page.reel_url) {
      const link = document.createElement('a');
      link.className = 'btn btn-primary';
      link.href = watchUrl(page.reel_url);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const reelItem = { url: page.reel_url, directLinkOnly: String(page.reel_url).includes('EL3fzhQntUg') || (content && Array.isArray(content.items) && content.items.some((item) => item.directLinkOnly && item.videoUrl === page.reel_url)) };
      if (isDirect(reelItem)) setBilingual(link, cueFor(reelItem, 'es'), cueFor(reelItem, 'en'));
      else link.textContent = 'Ver reel';
      root.appendChild(link);
    }

    if (page.layout === 'segment') {
      const listed = order[page.group] || [];
      const extraKeys = pages
        .filter((item) => item.group === page.group && item.layout === 'category' && !listed.includes(item.slug))
        .map((item) => item.slug);
      const spans = {
        bodas: 'tile-lg',
        '15-anios': 'tile-tall',
        'sesiones-personales': 'tile-wide',
        institucionales: 'tile-lg',
        comerciales: 'tile-tall',
        'fotografia-producto': 'tile-wide'
      };
      const cards = document.createElement('div');
      cards.className = 'social-mosaic';
      listed.concat(extraKeys).forEach((key) => {
        const child = pages.find((item) => item.slug === key);
        if (!child) return;
        const link = document.createElement('a');
        link.href = `${BASE}/${child.slug}`;
        link.className = `social-tile ${spans[child.slug] || ''}`.trim();
        const cover = photosOf(child)[0];
        if (cover) {
          const image = document.createElement('img');
          image.src = mediaSrc(cover);
          image.alt = child.card_title || child.title;
          link.appendChild(image);
        }
        const shade = document.createElement('span');
        shade.className = 'tile-shade';
        const copy = document.createElement('span');
        copy.className = 'tile-copy';
        const name = document.createElement('h2');
        name.textContent = child.card_title || child.title;
        copy.appendChild(name);
        if (child.summary) {
          const line = document.createElement('p');
          line.textContent = child.summary;
          copy.appendChild(line);
        }
        const arrow = document.createElement('span');
        arrow.className = 'tile-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '↗';
        link.append(shade, copy, arrow);
        cards.appendChild(link);
      });
      root.appendChild(cards);
    }

    const extra = extrasFromPortfolio(page, pieces);
    const fromContent = itemsFromContent(content, page);
    const videos = fromContent.length
      ? fromContent
      : (Array.isArray(page.videos) ? page.videos.filter((item) => item && item.url) : []).concat(extra.videos);
    const photos = photosOf(page).concat(extra.photos);
    const showcase = page.layout === 'segment';
    const filmTitle = page.slug === 'corporativo' ? 'Piezas y recaps' : 'Películas y mejores momentos';

    if (showcase) {
      if (videos.length) {
        const block = document.createElement('div');
        block.className = 'media-block';
        const kicker = document.createElement('p');
        kicker.className = 'section-kicker';
        kicker.textContent = '03 // VIDEOS';
        const heading = document.createElement('h2');
        heading.textContent = filmTitle;
        const grid = document.createElement('div');
        grid.className = 'film-grid';
        videos.forEach((item) => grid.appendChild(filmCard(item)));
        block.append(kicker, heading, grid);
        root.appendChild(block);
      }
    } else {
      const longVideos = videos.filter((item) => item.type !== 'reel');
      const reels = videos.filter((item) => item.type === 'reel');
      [section('Videos', longVideos.map(videoCard)), section('Reels', reels.map(videoCard))].forEach((block) => {
        if (block) root.appendChild(block);
      });
    }

    if (photos.length) {
      const block = document.createElement('div');
      block.className = 'media-block';
      if (showcase) {
        const kicker = document.createElement('p');
        kicker.className = 'section-kicker';
        kicker.textContent = '04 // FOTOGRAFÍAS';
        block.appendChild(kicker);
      }
      const heading = document.createElement('h2');
      heading.textContent = page.layout === 'brands' ? 'Logos' : 'Fotografías';
      const grid = document.createElement('div');
      grid.className = showcase ? 'photo-grid social-photos' : 'photo-grid';
      photos.forEach((src) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'photo-button';
        const image = document.createElement('img');
        image.src = mediaSrc(src);
        image.alt = page.title || '';
        button.appendChild(image);
        button.addEventListener('click', () => openPhoto(image.src, image.alt));
        grid.appendChild(button);
      });
      block.append(...(showcase ? [grid] : [heading, grid]));
      root.appendChild(block);
    }

    if (page.layout === 'brands' && site && Array.isArray(site.brands) && site.brands.length) {
      const grid = document.createElement('div');
      grid.className = 'brands-grid';
      site.brands.forEach((brand) => {
        const cell = document.createElement('div');
        cell.className = 'brand-cell';
        if (brand.logo) {
          const image = document.createElement('img');
          image.src = mediaSrc(brand.logo);
          image.alt = brand.name || '';
          cell.appendChild(image);
        } else {
          cell.textContent = brand.name || '';
        }
        grid.appendChild(cell);
      });
      root.appendChild(grid);
    }

    if (Array.isArray(page.collaborators) && page.collaborators.length) {
      const block = document.createElement('div');
      block.className = 'media-block';
      const heading = document.createElement('h2');
      heading.textContent = 'Colaboradores';
      const grid = document.createElement('div');
      grid.className = 'category-grid';
      page.collaborators.forEach((person) => {
        const card = document.createElement('article');
        card.className = 'category-card';
        const name = document.createElement('h3');
        name.textContent = person.name || '';
        const role = document.createElement('p');
        role.textContent = [person.role, person.bio].filter(Boolean).join(' — ');
        card.append(name, role);
        grid.appendChild(card);
      });
      block.append(heading, grid);
      root.appendChild(block);
    }

    if (Array.isArray(page.sisters) && page.sisters.length) {
      const block = document.createElement('div');
      block.className = 'media-block';
      const heading = document.createElement('h2');
      heading.textContent = 'Empresas hermanas';
      const grid = document.createElement('div');
      grid.className = 'category-grid';
      page.sisters.forEach((company) => {
        const card = document.createElement('article');
        card.className = 'category-card';
        const name = document.createElement('h3');
        name.textContent = company.name || '';
        const text = document.createElement('p');
        text.textContent = company.description || '';
        card.append(name, text);
        if (company.url) {
          const link = document.createElement('a');
          link.href = company.url;
          link.textContent = 'Visitar';
          link.target = '_blank';
          link.rel = 'noopener';
          card.appendChild(link);
        }
        grid.appendChild(card);
      });
      block.append(heading, grid);
      root.appendChild(block);
    }

    if (page.layout === 'segment') {
      const corporate = page.slug === 'corporativo';
      const cta = document.createElement('div');
      cta.className = 'social-cta';
      const copy = document.createElement('div');
      const heading = document.createElement('h2');
      heading.textContent = corporate ? '¿Listo para el próximo proyecto?' : '¿Lista para guardar tu evento?';
      const text = document.createElement('p');
      text.textContent = corporate
        ? 'Cuéntanos la fecha, la ciudad y el tipo de pieza. Te compartimos disponibilidad y paquetes.'
        : 'Cuéntanos la fecha, la ciudad y el tipo de evento. Te compartimos disponibilidad y paquetes.';
      const actions = document.createElement('div');
      actions.className = 'cta-actions';
      const quote = document.createElement('a');
      quote.className = 'btn btn-primary';
      quote.href = `${BASE}/contacto`;
      quote.textContent = corporate ? 'Cotizar mi proyecto' : 'Cotizar mi evento';
      actions.appendChild(quote);
      const contactPage = pages.find((item) => item.slug === 'contacto');
      const more = profileLink(page.instagram) || profileLink(contactPage && contactPage.facebook);
      if (more) {
        const link = document.createElement('a');
        link.className = 'btn btn-outline';
        link.href = more;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = 'Ver más trabajo';
        actions.appendChild(link);
      }
      const number = (site && site.whatsapp) || '';
      if (number) {
        const whatsapp = document.createElement('a');
        whatsapp.className = 'btn btn-outline';
        whatsapp.href = `https://wa.me/${String(number).replace(/[^\d]/g, '')}`;
        whatsapp.target = '_blank';
        whatsapp.rel = 'noopener';
        whatsapp.textContent = `WhatsApp ${whatsappLabel(number)}`;
        actions.appendChild(whatsapp);
      }
      copy.append(heading, text, actions);
      const points = document.createElement('ul');
      points.className = 'social-points';
      (corporate
        ? ['Video, foto y reels para tu marca', 'Entrega en 3 a 4 semanas', 'Cobertura en toda la república']
        : ['Cobertura en foto y video', 'Entrega en 3 a 4 semanas', 'Cobertura en toda la república']
      ).forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        points.appendChild(li);
      });
      cta.append(copy, points);
      root.appendChild(cta);
    } else if (page.layout === 'segment' || page.layout === 'category') {
      const cta = document.createElement('div');
      cta.className = 'page-cta';
      const heading = document.createElement('h2');
      heading.textContent = 'Cotiza tu evento';
      const text = document.createElement('p');
      text.textContent = 'Cuéntanos la fecha y el tipo de cobertura.';
      const actions = document.createElement('div');
      actions.className = 'cta-actions';
      const quote = document.createElement('a');
      quote.className = 'btn btn-primary';
      quote.href = `${BASE}/contacto`;
      quote.textContent = 'Cotiza tu evento';
      actions.appendChild(quote);
      const number = (site && site.whatsapp) || page.phone || '';
      if (number) {
        const whatsapp = document.createElement('a');
        whatsapp.className = 'btn btn-outline';
        whatsapp.href = `https://wa.me/${String(number).replace(/[^\d]/g, '')}`;
        whatsapp.target = '_blank';
        whatsapp.rel = 'noopener';
        whatsapp.textContent = `WhatsApp ${whatsappLabel(number)}`;
        actions.appendChild(whatsapp);
      }
      cta.append(heading, text, actions);
      root.appendChild(cta);
    }

    if (page.layout === 'contact' || page.phone || page.email) {
      const block = document.createElement('div');
      block.className = 'media-block';
      const links = document.createElement('div');
      links.className = 'footer-links';
      const number = (site && site.whatsapp) || page.phone || '';
      if (number) {
        const whatsapp = document.createElement('a');
        whatsapp.href = `https://wa.me/${String(number).replace(/[^\d]/g, '')}`;
        whatsapp.target = '_blank';
        whatsapp.rel = 'noopener';
        whatsapp.textContent = `WhatsApp ${whatsappLabel(number)}`;
        links.appendChild(whatsapp);
      }
      [['Correo', page.email, page.email && `mailto:${page.email}`], ['Instagram', 'Instagram', page.instagram], ['TikTok', 'TikTok', page.tiktok], ['YouTube', 'YouTube', page.youtube], ['Facebook', 'Facebook', page.facebook]].forEach(([label, text, href]) => {
        if (!href) return;
        const link = document.createElement('a');
        link.href = href;
        link.textContent = label === 'Correo' ? page.email : text;
        if (!href.startsWith('mailto:')) {
          link.target = '_blank';
          link.rel = 'noopener';
        }
        links.appendChild(link);
      });
      block.appendChild(links);

      if (page.layout === 'contact') {
        const form = document.createElement('form');
        form.className = 'contact-form';
        form.innerHTML = `
          <input name="nombre" placeholder="Nombre" required />
          <input name="telefono" placeholder="Teléfono" required />
          <input name="correo" type="email" placeholder="Correo" required />
          <select name="servicio">
            <option>Corporativo</option>
            <option>Bodas</option>
            <option>15 años</option>
            <option>Otro evento social</option>
          </select>
          <input name="fecha" type="date" />
          <textarea name="mensaje" rows="5" placeholder="Mensaje" required></textarea>
          <button class="btn btn-primary" type="submit">Enviar por WhatsApp</button>
        `;
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const data = new FormData(form);
          const text = [
            `Nombre: ${data.get('nombre')}`,
            `Teléfono: ${data.get('telefono')}`,
            `Correo: ${data.get('correo')}`,
            `Servicio: ${data.get('servicio')}`,
            data.get('fecha') ? `Fecha: ${data.get('fecha')}` : '',
            `Mensaje: ${data.get('mensaje')}`
          ].filter(Boolean).join('\n');
          const wa = String((site && site.whatsapp) || page.phone || '').replace(/[^\d]/g, '');
          window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
        });
        block.appendChild(form);
      }
      root.appendChild(block);
    }
  }

  let lastRender = null;

  function paint() {
    if (!lastRender) return;
    render(lastRender.page, lastRender.pages, lastRender.site, lastRender.pieces, lastRender.content);
  }

  document.addEventListener('totalmedia:lang', paint);

  Promise.all([
    fetch(`${BASE}/content/pages.json`, { cache: 'no-store' }).then((response) => response.json()),
    fetch(`${BASE}/content/site.json`, { cache: 'no-store' }).then((response) => response.json()).catch(() => ({})),
    fetch(`${BASE}/content/portfolio.json`, { cache: 'no-store' }).then((response) => response.json()).catch(() => []),
    fetch(`${BASE}/site-content.json`, { cache: 'no-store' }).then((response) => (response.ok ? response.json() : null)).catch(() => null)
  ]).then(([pages, site, portfolio, content]) => {
    const list = Array.isArray(pages) ? pages : [];
    lastRender = {
      page: list.find((page) => page.slug === slug),
      pages: list,
      site,
      pieces: Array.isArray(portfolio) ? portfolio : [],
      content
    };
    paint();
  }).catch(() => {
    const root = document.getElementById('pageRoot');
    if (root) root.textContent = 'No se pudo cargar esta página.';
  });
})();
