(() => {
  'use strict';

  const { season, themes, member, exhibitions, showForthcoming } = window.GALLERY;
  const featured = exhibitions[0];
  const main = document.querySelector('#main');
  const siteLabel = document.querySelector('#site-label');
  const siteSeal = document.querySelector('#site-seal');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const announcer = document.querySelector('#announcer');
  const visitKey = 'gallery-zero-visit';
  const routes = ['welcome', 'member', 'hall', 'exhibit', 'ticket'];
  let extraExhibit;
  let hallLabelObserver;
  let visitor = readVisit();
  let view = '';
  let selectedVersion = 'normal';
  let trigger = null;
  let eventTimer = 0;
  let scrollFrame = 0;

  function readVisit() {
    try {
      const saved = sessionStorage.getItem(visitKey);
      if (saved === 'incident' || saved === 'restored') return saved;
    } catch {
      // 浏览器禁用会话存储时，当前页面内的流程仍可完成。
    }
    return 'new';
  }

  function saveVisit(status) {
    visitor = status;
    try {
      sessionStorage.setItem(visitKey, status);
    } catch {
      // 当前页面内仍保留状态。
    }
  }

  function icon(id, classes = '') {
    return `<svg class="icon ${classes}" aria-hidden="true"><use href="#${id}"></use></svg>`;
  }

  function action(href, label, classes = '') {
    return `<a class="action ${classes}" href="${href}"><span>${label}</span>${icon('arrow')}</a>`;
  }

  function field(label, value) {
    return `<div><dt>${label}</dt><dd>${value}</dd></div>`;
  }

  function loadArtwork(version) {
    const resource = featured.artwork[version];
    if (!['svg', 'image'].includes(resource.type)) throw new Error('未知展品资源类型');
    return resource;
  }

  function welcome() {
    return `<section class="welcome shell" aria-labelledby="view-title">
      <div class="welcome-copy">
        <p class="overline"><span></span> 私人美术馆 <i></i> 开馆邀请函</p>
        <h1 id="view-title" tabindex="-1">第零美术馆 <small>GALLERY ZERO</small></h1>
        <div class="world-notice">
          <span class="world-code">404</span>
          <p>当前世界不存在此美术馆。<br>但有一封邀请函找到了您。</p>
        </div>
        ${action('#member', '持函入馆')}
      </div>
      <figure class="welcome-plate">
        <img src="assets/aperture.svg" width="640" height="760" alt="八芒星馆徽悬于一座深紫色尖拱之内。">
        <figcaption><span>图版 01 <i></i> 馆徽</span><span>THE EIGHT-POINT SEAL</span></figcaption>
      </figure>
    </section>`;
  }

  function memberPage() {
    return `<section class="shell member-page stage" aria-labelledby="view-title">
      <p class="overline"><span></span> PRIVATE MEMBERSHIP</p>
      <h1 id="view-title" tabindex="-1">电子会员卡</h1>
      <p class="stage-intro">此卡仅为一位访客签发。</p>
      <article class="member-card" aria-label="雪的终身荣誉会员卡">
        <div class="member-card-inner">
          <div class="member-card-head"><span>GALLERY ZERO<br><small>第零美术馆</small></span><span class="member-no">№ ${member.number}</span></div>
          <div class="member-watermark">${icon('seal')}</div>
          <div class="member-holder"><span>终身荣誉会员</span><strong>${member.name}</strong></div>
          <dl class="member-fields">
            ${field('会员等级', member.level)}
            ${field('所属世界', '<span class="classified-field" role="img" aria-label="机密"></span>')}
            ${field('访问权限', member.access)}
            ${field('签发日期', member.issued)}
            ${field('有效期限', member.expires)}
          </dl>
        </div>
      </article>
      ${action('#hall', '确认身份')}
    </section>`;
  }

  function hall() {
    const entries = exhibitions.filter((exhibit) => exhibit.open).map((exhibit) => {
      const route = exhibit === featured ? '#exhibit' : '#exhibit/' + exhibit.id;
      const image = exhibit.artwork?.normal;
      return `<li class="hall-open">
        <a href="${route}" class="entry-link${image ? '' : ' entry-text-only'}">
          <div class="entry-copy"><p class="overline"><span></span> ${exhibit.id} <i></i> 现正开放</p>
            <p class="entry-series">${exhibit.series}</p><h2>${exhibit.title}</h2>
            <span class="entry-action">进入展厅 ${icon('arrow')}</span>
          </div>
          ${image ? `<img src="${image.path}" alt="">` : ''}
        </a>
      </li>`;
    }).join('');
    return `<section class="shell hall stage" aria-labelledby="view-title">
      <div class="hall-head">
        <div><p class="overline"><span></span> CENTRAL GALLERY</p><h1 id="view-title" tabindex="-1">中央展厅</h1></div>
        <span class="hall-member">荣誉会员 <i></i> № ${member.number}</span>
      </div>
      <ul class="hall-list${showForthcoming ? ' has-forthcoming' : ''}">${entries}${showForthcoming ? forthcomingCard() : ''}</ul>
    </section>`;
  }

  function alignForthcomingLabel() {
    const label = main.querySelector('.hall-open .overline');
    const card = main.querySelector('.forthcoming-card');
    if (!label || !card) return;
    const align = () => card.style.setProperty('--forthcoming-label-height', label.getBoundingClientRect().height + 'px');
    align();
    if ('ResizeObserver' in window) {
      hallLabelObserver = new ResizeObserver(align);
      hallLabelObserver.observe(label);
    }
  }

  function forthcomingCard() {
    return `<li class="hall-forthcoming">
      <div class="entry-link forthcoming-card">
        <div class="entry-copy">
          <p class="overline"><span></span> EX.?? <i></i> FORTHCOMING</p>
          <p class="entry-series">特别企划</p>
          <h2>「 ？？？ 」</h2>
          <span class="entry-action">布展进行中……</span>
        </div>
        <svg class="forthcoming-art" viewBox="0 0 360 220" fill="none" aria-hidden="true">
          <g stroke="currentColor" stroke-width=".65">
            <path d="M24 110H334M191 14v192M89 62h205M89 158h205" opacity=".34"/>
            <ellipse cx="191" cy="110" rx="114" ry="48" transform="rotate(-23 191 110)" stroke-dasharray="155 27 94 140" opacity=".64"/>
            <ellipse cx="191" cy="110" rx="114" ry="48" transform="rotate(23 191 110)" stroke-dasharray="46 14 154 160" opacity=".49"/>
            <circle cx="191" cy="110" r="75" stroke-dasharray="58 11 107 294" opacity=".49"/>
            <path d="M118 64h-9v9m155-9h9v9m-155 83h-9v-9m155 9h9v-9"/>
            <path d="M73 110h8m-4-4v8m224-4h8m-4-4v8"/>
          </g>
          <use href="#seal" x="141" y="60" width="100" height="100" opacity=".48"/>
        </svg>
      </div>
    </li>`;
  }

  function exhibit() {
    const art = loadArtwork(selectedVersion);
    const labels = exhibitLabels();
    return `<section class="shell exhibit" aria-labelledby="view-title">
      <a class="text-link back-link" href="#hall">${icon('arrow')} 中央展厅</a>
      <div class="exhibit-head">
        <div>
          <p class="overline"><span></span> ${featured.id} <i></i> ${featured.series}</p>
          <h1 id="view-title" tabindex="-1">${featured.title}</h1>
        </div>
        <p class="greeter" id="greeting">${labels.greeting}</p>
      </div>
      <div class="exhibit-grid">
        <figure class="portrait">
          <div class="portrait-frame"><img id="portrait-image" src="${art.path}" width="720" height="900" alt="${art.alt}"></div>
          <figcaption><span>${featured.artwork.title} <i></i> ${featured.id}</span><span id="portrait-edition"></span></figcaption>
          <div class="versions" role="group" aria-label="肖像版本" hidden>
            <button class="version" type="button" data-version="normal">正常版本</button>
            <button class="version" type="button" data-version="variant">血迹差分</button>
          </div>
        </figure>
        <aside class="record">
          <p class="overline">COLLECTION RECORD</p>
          <h2>藏品档案</h2>
          <dl class="record-fields">
            ${field('作品', featured.artwork.title)}
            ${field('画师署名', featured.artwork.artist)}
            ${field('媒介', featured.artwork.medium)}
            ${field('归属', featured.artwork.origin)}
            ${field('保存状态', '<span id="condition"></span>')}
            ${field('观展人数', '<span id="visitors"></span>')}
          </dl>
          <p class="record-caution"><span></span><span id="caution"></span></p>
        </aside>
      </div>
      <div class="curatorial">
        <p class="overline"><span></span> CURATOR’S NOTE</p>
        <h2>策展人手记</h2>
        ${featured.notes.map((note) => `<p>${note}</p>`).join('')}
      </div>
      <div class="threshold" id="threshold">
        <div class="threshold-id">${icon('seal', 'threshold-seal')}<span>${featured.id} <i></i> 展室记录</span></div>
        <div id="threshold-body"></div>
      </div>
    </section>`;
  }

  function exhibitLabels() {
    return featured.labels[visitor === 'incident' ? 'incident' : 'normal'];
  }

  function ticket() {
    return `<section class="shell ticket-page stage" aria-labelledby="view-title">
      <p class="overline"><span></span> SOUVENIR ADMISSION</p>
      <h1 id="view-title" tabindex="-1">离馆纪念票根</h1>
      <p class="stage-intro">感谢您的莅临，${member.name}。</p>
      <article class="ticket" aria-label="开馆纪念特展票根">
        <div class="ticket-main">
          <div class="ticket-top">${icon('seal')}<span>第零美术馆<br><small>GALLERY ZERO</small></span><span class="ticket-number">№ ${member.number}</span></div>
          <div class="ticket-title"><span>${featured.series}</span><h2>${featured.title}</h2></div>
          <dl class="ticket-info">
            ${field('展览编号', featured.id)}
            ${field('展览日期', featured.date)}
            ${field('参观人数', `${featured.labels.incident.visitors} 人`)}
          </dl>
        </div>
        <div class="ticket-stub"><span>馆藏纪念 <i></i> ${featured.id}</span><span class="ticket-bars" aria-hidden="true"></span><span>${member.number}</span></div>
      </article>
      <p class="ticket-instructions">截图保存此票根，凭票根在微信领取原图纪念品。</p>
      <a class="text-link" href="#exhibit">回看展览 ${icon('arrow')}</a>
    <div class="closing-note">${icon('seal')}<p>本次展览到此结束。</p><p>下一封邀请函，<br>将在适当的时候抵达。</p><div>GALLERY ZERO<br>第零美术馆</div></div>
    </section>`;
  }

  function additionalExhibit() {
    const { artwork, notes = [] } = extraExhibit;
    return `<section class="shell exhibit" aria-labelledby="view-title">
      <a class="text-link back-link" href="#hall">${icon('arrow')} 中央展厅</a>
      <div class="exhibit-head">
        <div>
          <p class="overline"><span></span> ${extraExhibit.id} <i></i> ${extraExhibit.series}</p>
          <h1 id="view-title" tabindex="-1">${extraExhibit.title}</h1>
        </div>
      </div>
      ${artwork?.normal ? `<div class="exhibit-grid">
        <figure class="portrait">
          <div class="portrait-frame"><img src="${artwork.normal.path}" alt="${artwork.normal.alt}"></div>
          <figcaption><span>${artwork.title} <i></i> ${extraExhibit.id}</span></figcaption>
        </figure>
        <aside class="record">
          <p class="overline">COLLECTION RECORD</p><h2>藏品档案</h2>
          <dl class="record-fields">
            ${field('作品', artwork.title)}
            ${field('画师署名', artwork.artist)}
            ${field('媒介', artwork.medium)}
            ${field('归属', artwork.origin)}
          </dl>
        </aside>
      </div>` : '<p class="stage-intro">作品布置中。</p>'}
      ${notes.length ? `<div class="curatorial">
        <p class="overline"><span></span> CURATOR’S NOTE</p><h2>策展人手记</h2>
        ${notes.map((note) => `<p>${note}</p>`).join('')}
      </div>` : ''}
    </section>`;
  }

  function closed() {
    return `<section class="shell closed stage" aria-labelledby="view-title">
      ${icon('seal', 'closed-seal')}
      <p class="overline"><span></span> GALLERY CLOSED</p>
      <h1 id="view-title" tabindex="-1">美术馆已闭馆</h1>
      <p class="stage-intro">感谢您在这一条世界线的短暂驻留。</p>
      <p class="closed-dates">${season.opens} — ${season.closes}</p>
    </section>`;
  }

  const screens = {
    welcome: ['私人入馆函', welcome],
    member: ['会员凭证', memberPage],
    hall: ['中央展厅', hall],
    exhibit: [featured.id, exhibit],
    ticket: ['离馆纪念', ticket],
    closed: ['闭馆通知', closed],
  };

  function setTheme(isIncident) {
    const theme = isIncident ? themes.incident : themes.normal;
    for (const [name, value] of Object.entries(theme)) {
      document.documentElement.style.setProperty(`--${name}`, value);
    }
    document.documentElement.classList.toggle('is-incident', isIncident);
    siteSeal.setAttribute('href', isIncident ? '#seal-shifted' : '#seal');
    themeColor.setAttribute('content', theme.paper);
  }

  function setVersion(version) {
    selectedVersion = version;
    const artwork = loadArtwork(version);
    const image = document.querySelector('#portrait-image');
    if (image.getAttribute('src') !== artwork.path) image.src = artwork.path;
    image.alt = artwork.alt;
    document.querySelector('#portrait-edition').textContent = version === 'normal' ? '原始版本' : '异常差分';
    document.querySelectorAll('[data-version]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.version === version));
    });
  }

  function syncExhibit() {
    const labels = exhibitLabels();
    document.querySelector('#greeting').textContent = labels.greeting;
    document.querySelector('#condition').textContent = labels.condition;
    document.querySelector('#visitors').textContent = `${labels.visitors} 人`;
    document.querySelector('#caution').textContent = labels.caution;
    document.querySelector('.versions').hidden = visitor === 'new';
    const panel = document.querySelector('#threshold-body');
    if (visitor === 'incident') {
      panel.innerHTML = `<p class="incident-note">${labels.greeting}</p>
        <p>保存状态已变更。请按馆方指引处理。</p>
        <button class="action" type="button" data-contact><span>联系馆方</span>${icon('arrow')}</button>
        <a href="#portrait-image" class="text-link" data-portrait>查看异常肖像 ${icon('arrow')}</a>`;
    } else if (visitor === 'restored') {
      panel.innerHTML = `<div class="restored-notice" tabindex="-1">
        <h2>馆方致歉通知</h2>
        <p>本展室已恢复正常。第零美术馆为您刚才的观展中断致歉。</p>
        </div>${action('#ticket', '领取纪念票根')}`;
    } else {
      panel.innerHTML = '<p class="standing-note">本次馆藏状态已归档。</p>';
    }
    const mark = document.querySelector('.threshold-seal use');
    mark.setAttribute('href', visitor === 'incident' ? '#seal-shifted' : '#seal');
    setVersion(selectedVersion);
  }

  function stopWatching() {
    window.removeEventListener('scroll', onExhibitScroll);
    window.removeEventListener('resize', onExhibitScroll);
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    trigger = null;
  }

  function onExhibitScroll() {
    if (!trigger || scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      if (!trigger || visitor !== 'new') return;
      const boundary = trigger.getBoundingClientRect();
      if (boundary.top > window.innerHeight * 0.83 || boundary.bottom < 0 || window.scrollY < 24) return;

      stopWatching();
      saveVisit('incident');
      selectedVersion = 'variant';
      setTheme(true);
      syncExhibit();
      announcer.textContent = '展室出现异常。你终于来了。请联系馆方。';
      document.documentElement.classList.add('signal-loss');
      eventTimer = window.setTimeout(() => document.documentElement.classList.remove('signal-loss'), 520);
    });
  }

  function watchExhibit() {
    trigger = document.querySelector('#threshold');
    // 提前缓存差分资源，避免主题变化后留下空白画框。
    const cachedVariant = new Image();
    cachedVariant.src = loadArtwork('variant').path;
    window.addEventListener('scroll', onExhibitScroll, { passive: true });
    window.addEventListener('resize', onExhibitScroll, { passive: true });
  }

  function showScreen(focusHeading) {
    const route = location.hash.slice(1);
    let next = routes.includes(route) ? route : 'welcome';
    const extraId = route.startsWith('exhibit/') ? route.slice(8) : '';
    const extra = exhibitions.slice(1).find((exhibit) => exhibit.id === extraId && exhibit.open);
    if (extraId) next = extra ? 'additional' : 'hall';
    if (season.state === 'closed') next = 'closed';
    if (next === 'exhibit' && !featured.open) next = 'hall';
    if (next === 'ticket' && visitor !== 'restored') next = featured.open ? 'exhibit' : 'hall';
    if (view === next && extraExhibit === extra) return;
    extraExhibit = extra;

    stopWatching();
    window.clearTimeout(eventTimer);
    document.documentElement.classList.remove('signal-loss');
    view = next;
    selectedVersion = visitor === 'incident' ? 'variant' : 'normal';
    const [label, render] = view === 'additional' ? [extraExhibit.id, additionalExhibit] : screens[view];
    setTheme(view === 'exhibit' && visitor === 'incident');
    siteLabel.textContent = label;
    main.dataset.view = view;
    hallLabelObserver?.disconnect();
    main.innerHTML = render();
    if (view === 'hall') alignForthcomingLabel();
    window.scrollTo(0, 0);
    if (focusHeading) document.querySelector('#view-title').focus({ preventScroll: true });

    if (view === 'exhibit') {
      syncExhibit();
      if (visitor === 'new') watchExhibit();
    }
  }

  main.addEventListener('click', (event) => {
    const versionButton = event.target.closest('[data-version]');
    if (versionButton) {
      setVersion(versionButton.dataset.version);
      return;
    }
    if (event.target.closest('[data-portrait]')) {
      event.preventDefault();
      const figure = document.querySelector('.portrait');
      figure.scrollIntoView({ block: 'start' });
      document.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
      return;
    }
    if (event.target.closest('[data-contact]') && visitor === 'incident') {
      saveVisit('restored');
      selectedVersion = 'normal';
      setTheme(false);
      syncExhibit();
      announcer.textContent = '展室已恢复正常。馆方致歉通知已送达。';
      document.querySelector('.restored-notice').focus({ preventScroll: true });
      document.querySelector('#threshold').scrollIntoView({ block: 'center' });
    }
  });

  const dates = season.opens + ' — ' + season.closes.slice(5);
  document.querySelector('#footer-dates').textContent = dates;
  document.title = window.GALLERY.title;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('hashchange', () => showScreen(true));
  showScreen(false);
})();