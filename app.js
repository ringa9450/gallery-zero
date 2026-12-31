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
  const memberSignatureKey = "gallery-zero-member-snow-signed";
  let memberSigned = false;
  try { memberSigned = localStorage.getItem(memberSignatureKey) === "1"; } catch {}
  const routes = ['welcome', 'member', 'hall', 'exhibit', 'ticket'];
  let extraExhibit;
  let hallLabelObserver;
  let visitor = readVisit();
  let view = '';
  const preparedPortraits = new Map();
  let selectedVersion = 'normal';
  const root = document.documentElement;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let firstSeen = visitor !== "new" || readFirstEvent();
  let normalUntil = 0;
  let readingTimer = 0;
  let sceneTimer = 0;
  let submerged = null;
  let rippleLayer = null;
  let rippleTimer = 0;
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

  function readFirstEvent() {
    try {
      return sessionStorage.getItem(visitKey + "-first") === "1";
    } catch {
      return false;
    }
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

  function signature() {
    return `<svg class="snow-signature" viewBox="0 0 160 57" role="img" aria-label="Snow">
      <path pathLength="1" d="M48 11C44 2 23 6 16 16c-7 12 24 8 20 22-3 10-22 19-30 14-7-4 2-11 10-12"/>
      <path pathLength="1" d="M31 46c9-2 17-16 22-21 5-5 3 4-2 13l-4 9c7-7 16-20 21-19 7 1-6 14-2 17 3 3 9-3 15-9"/>
      <path pathLength="1" d="M92 26c-5-2-12 4-15 10-5 11 4 15 12 7 5-4 8-13 4-16-4-3-8 3-3 7 5 4 13-1 18-6"/>
      <path pathLength="1" d="M109 26c-5 7-9 17-5 19 5 2 13-10 16-17-5 10-7 18-2 17 8-2 16-25 14-24-3 0-3 10 4 12 7 2 15-7 17-9"/>
    </svg>`;
  }

  function welcome() {
    return `<section class="museum-home shell" aria-labelledby="view-title">
      <div class="welcome museum-hero">
        <div class="welcome-copy">
          <p class="overline"><span></span> PRIVATE ART MUSEUM</p>
          <h1 id="view-title" tabindex="-1">第零美术馆 <small>GALLERY ZERO</small></h1>
          <p class="museum-statement">收藏世界线之间的记忆与证物。</p>
          ${action('#member', '持函入馆')}
        </div>
        <div class="welcome-plate museum-hero-art">
          <img src="assets/aperture-ivory.svg" width="640" height="760" alt="八芒星馆徽、拱门和椭圆轨道的雾紫色线稿。">
        </div>
      </div>
      <section class="museum-register" aria-label="美术馆介绍">
        ${featured.open ? `<div><p class="overline">ON VIEW</p><h2>当前展览</h2><p>${featured.id} <i></i> ${featured.series}</p><p class="museum-work">${featured.title}</p></div>` : ''}
        <div><p class="overline">THE COLLECTION</p><h2>馆藏介绍</h2><p>第零美术馆为唯一一位访客收藏不同世界线中的人物、记忆与故事。</p></div>
      </section>
    </section>`;
  }

  function memberPage() {
    return `<section class="shell member-page stage" aria-labelledby="view-title">
      <p class="overline"><span></span> PRIVATE MEMBERSHIP</p>
      <h1 id="view-title" tabindex="-1">电子会员卡</h1>
      <p class="stage-intro">此卡仅为一位访客签发。</p>
      <div class="member-arrival"><article class="member-card" aria-label="雪的终身荣誉会员卡">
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
        <div class="member-signature"><div class="member-ink" ${memberSigned ? '' : 'hidden'}>${signature()}</div></div>
        <button class="member-card-sign" type="button" data-member-sign aria-label="签署邀请函" ${memberSigned ? 'hidden' : ''}></button>
      </article></div>
      <div class="member-identity">
        <p class="member-sign-hint" ${memberSigned ? 'hidden' : ''}>轻触卡面，即可签署邀请函</p>
        <div class="member-confirm" ${memberSigned ? '' : 'hidden'}>${action('#hall', '确认身份')}</div>
      </div>
    </section>`;
  }

  function bindMembershipCard() {
    const card = main.querySelector('.member-card');
    const move = (event) => {
      if (reducedMotion.matches || (event.pointerType !== 'mouse' && event.type !== 'pointerdown' && !card.classList.contains('card-pressed'))) return;
      const rect = card.parentElement.getBoundingClientRect();
      const tilt = (value) => Math.max(-1, Math.min(1, value * 2 - 1)) * 4;
      card.style.setProperty('--tilt-x', tilt(1 - (event.clientY - rect.top) / rect.height) + 'deg');
      card.style.setProperty('--tilt-y', tilt((event.clientX - rect.left) / rect.width) + 'deg');
    };
    const reset = () => {
      card.classList.remove('card-pressed');
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    };
    card.addEventListener('pointermove', move, { passive: true });
    card.addEventListener('pointerdown', (event) => {
      if (reducedMotion.matches || event.button !== 0) return;
      card.classList.add('card-pressed');
      move(event);
    }, { passive: true });
    for (const event of ['pointerleave', 'pointerup', 'pointercancel']) card.addEventListener(event, reset);
  }

  function hall() {
    const entries = exhibitions.filter((exhibit) => exhibit.open).map((exhibit) => {
      const route = exhibit === featured ? '#exhibit' : '#exhibit/' + exhibit.id;
      const image = exhibit === featured ? { path: 'assets/ex00-orbit.svg' } : exhibit.artwork?.normal;
      return `<li class="hall-open">
        <a href="${route}" class="entry-link${image ? '' : ' entry-text-only'}">
          <div class="entry-copy"><p class="overline"><span></span> ${exhibit.id} <i></i> 现正开放</p>
            <p class="entry-series">${exhibit.series}</p><h2>${exhibit.title}</h2>
            <span class="entry-action">进入展厅 ${icon('arrow')}</span>
          </div>
          ${image ? `<img src="${image.placeholder ?? image.path}" alt=""${exhibit === featured ? ' class="ex00-cover-orbit"' : ''}>` : ''}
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
          <div class="portrait-frame"><img id="portrait-image" src="${preparedPortraits.get(selectedVersion)?.readyPath || art.path}" width="720" height="900" alt="${art.alt}"></div>
          <figcaption><span>${featured.artwork.title} <i></i> ${featured.id}</span><span id="portrait-edition"></span></figcaption>
          <div class="versions" role="group" aria-label="肖像版本" hidden>
            <button class="version" type="button" data-version="normal">初展时</button>
            <button class="version" type="button" data-version="variant">异变后</button>
          </div>
        </figure>
        <aside class="record">
          <p class="overline">COLLECTION RECORD</p>
          <h2>藏品档案</h2>
          <div class="record-catalog">
            <p class="record-index"><span aria-hidden="true"></span> 私人馆藏 <i></i> ${featured.id}</p>
            <dl class="record-credit">
              ${field('作品', featured.artwork.title)}
              ${field('特邀画师', featured.artwork.artist)}
            </dl>
          </div>
          <p class="record-status">保存状态 <strong id="condition"></strong><span aria-hidden="true">·</span> 观展人数 <strong id="visitors"></strong></p>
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
      <p class="overline"><span></span> SOUVENIR TICKET</p>
      <h1 id="view-title" tabindex="-1">离馆纪念票根</h1>
      <p class="stage-intro">雪小姐，感谢您来赴约。</p>
      <article class="ticket" aria-label="开馆纪念特展票根">
        <div class="ticket-main">
          <div class="ticket-top">${icon('seal')}<span>第零美术馆<br><small>GALLERY ZERO</small></span><span class="ticket-number">№ ${member.number}</span></div>
          <div class="ticket-title"><span>${featured.series}</span><h2>${featured.title}</h2></div>
          <dl class="ticket-info">
            ${field('展览编号', featured.id)}
            ${field('开幕日期', featured.date)}
            ${field('参观人数', `${featured.labels.incident.visitors}人`)}
          </dl>
        </div>
        <div class="ticket-stub"><span>馆藏纪念 <i></i> ${featured.id}</span><span class="ticket-bars" aria-hidden="true"></span><span>${member.number}</span></div>
      </article>
      <p class="ticket-instructions">您可将票根截图发至微信贵宾接待室，领取本期原图。</p>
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

  function loadPortrait(image, resource, readyPath, onFailure) {
    const paths = [...new Set([readyPath, resource.path, resource.legacyPath, resource.placeholder].filter(Boolean))];
    let index = 0;
    image.onerror = () => {
      index += 1;
      if (paths[index]) image.src = paths[index];
      else {
        image.onerror = null;
        onFailure?.();
      }
    };
    if (image.getAttribute('src') !== paths[0]) image.src = paths[0];
  }

  function setVersion(version) {
    selectedVersion = version;
    const artwork = loadArtwork(version);
    const image = document.querySelector('#portrait-image');
    if (image.dataset.artwork !== artwork.path) {
      image.dataset.artwork = artwork.path;
      loadPortrait(image, artwork, preparedPortraits.get(version)?.readyPath);
    }
    image.alt = artwork.alt;
    document.querySelector('#portrait-edition').textContent = version === 'normal' ? '初展时' : '异变后';
    document.querySelectorAll('[data-version]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.version === version));
    });
  }

  function syncExhibit() {
    const labels = exhibitLabels();
    document.querySelector('#greeting').textContent = labels.greeting;
    document.querySelector('#condition').textContent = labels.condition;
    document.querySelector('#visitors').textContent = `${labels.visitors}人`;
    document.querySelector('#caution').textContent = labels.caution;
    document.querySelector('.versions').hidden = visitor === 'new';
    const panel = document.querySelector('#threshold-body');
    if (visitor === 'incident') {
      panel.innerHTML = `<p class="incident-note">访客登记异常</p>
        <p>入馆凭证仅有一份。请联系馆方核对人数。</p>
        <button class="action" type="button" data-contact><span>联系馆方</span>${icon('arrow')}</button>
        <a href="#portrait-image" class="text-link" data-portrait>查看异常肖像 ${icon('arrow')}</a>`;
    } else if (visitor === 'restored') {
      panel.innerHTML = `<div class="restored-notice" tabindex="-1">
        <h2>馆方致歉通知</h2>
        <p>雪小姐，很抱歉打扰了您。</p>
        <p>我们已核对过入馆记录。今日到访的，确实只有您一位。</p>
        <p>展室已恢复正常，请收好您的票根。</p>
        </div>${action('#ticket', '领取纪念票根')}`;
    } else {
      panel.innerHTML = '<p class="standing-note">展室状态正常。<br>藏品状态稳定。</p>';
    }
    const mark = document.querySelector('.threshold-seal use');
    mark.setAttribute('href', visitor === 'incident' ? '#seal-shifted' : '#seal');
    setVersion(selectedVersion);
  }

  function stopWatching() {
    window.removeEventListener('scroll', onExhibitScroll);
    window.removeEventListener('resize', onExhibitScroll);
    cancelAnimationFrame(scrollFrame);
    clearTimeout(readingTimer);
    scrollFrame = 0;
  }

  function firstInterruption() {
    firstSeen = true;
    try { sessionStorage.setItem(visitKey + '-first', '1'); } catch {}
    normalUntil = performance.now() + 2150;
    if (!reducedMotion.matches) {
      setTheme(true);
      root.classList.add('first-interruption');
    }
    eventTimer = setTimeout(() => {
      root.classList.remove('first-interruption');
      setTheme(false);
    }, 250);
    readingTimer = setTimeout(onExhibitScroll, 2150);
  }

  function onExhibitScroll() {
    if (scrollFrame || view !== 'exhibit' || visitor !== 'new') return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      if (window.scrollY < 24) return;
      const landmark = main.querySelector(firstSeen ? '#threshold' : '.record');
      if (landmark.getBoundingClientRect().top >= innerHeight * .82) return;
      if (!firstSeen) firstInterruption();
      else if (performance.now() >= normalUntil) startSubmersion();
    });
  }

  function watchExhibit() {
    preparePortrait('variant');
    window.addEventListener('scroll', onExhibitScroll, { passive: true });
    window.addEventListener('resize', onExhibitScroll, { passive: true });
  }

  function drawBubbles(field, count) {
    for (let index = 0; index < count; index++) {
      const bubble = document.createElement('span');
      bubble.style.setProperty('--x', ((index + Math.random()) / count * 100) + '%');
      bubble.style.setProperty('--size', (6 + Math.random() * 37) + 'px');
      bubble.style.setProperty('--delay', (Math.random() * .65) + 's');
      bubble.style.setProperty('--time', (1.25 + Math.random() * 1.15) + 's');
      field.append(bubble);
    }
  }

  function lockBackground(locked) {
    root.classList.toggle('submerged', locked);
    for (const element of [main, document.querySelector('.site-head'), document.querySelector('.site-foot')]) {
      element.inert = locked;
    }
  }

  function removeSubmersion() {
    clearTimeout(sceneTimer);
    if (!submerged) return;
    submerged.remove();
    submerged = null;
    lockBackground(false);
  }

  function startSubmersion() {
    stopWatching();
    saveVisit('incident');
    const reduced = reducedMotion.matches;
    submerged = document.createElement('section');
    submerged.className = 'water-scene';
    submerged.tabIndex = -1;
    submerged.setAttribute('aria-label', '深水异常');
    const field = document.createElement('div');
    field.className = 'water-bubbles';
    field.setAttribute('aria-hidden', 'true');
    const words = document.createElement('p');
    words.setAttribute('role', 'status');
    submerged.append(field, words);
    if (!reduced) {
      drawBubbles(field, 28);
      root.classList.add('signal-loss');
    }
    if (reduced) revealWaterScene(field, words, true);
    else sceneTimer = setTimeout(() => revealWaterScene(field, words, false), 120);
  }

  function revealWaterScene(field, words, reduced) {
    document.body.append(submerged);
    lockBackground(true);
    submerged.focus({ preventScroll: true });
    sceneTimer = setTimeout(() => {
      submerged.classList.add('water-black');
      root.classList.remove('signal-loss');
      field.replaceChildren();
      if (!reduced) drawBubbles(field, 5);
      words.textContent = featured.incidentLines[0];
      sceneTimer = setTimeout(() => {
        words.textContent = featured.incidentLines[1];
        sceneTimer = setTimeout(finishSubmersion, 1450);
      }, 1200);
    }, reduced ? 120 : 1060);
  }

  function finishSubmersion() {
    selectedVersion = 'variant';
    setTheme(true);
    syncExhibit();
    removeSubmersion();
    announcer.textContent = '访客登记异常。请联系馆方核对人数。';
    window.scrollTo(0, 0);
    document.querySelector('#view-title').focus({ preventScroll: true });
  }

  function addRipple(x, y) {
    if (!rippleLayer || reducedMotion.matches) return;
    if (rippleLayer.childElementCount >= 6) rippleLayer.firstElementChild.remove();
    const ripple = document.createElement('span');
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.style.setProperty('--ripple-size', (68 + Math.random() * 105) + 'px');
    ripple.style.setProperty('--ripple-time', (1.65 + Math.random() * 1.05) + 's');
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    rippleLayer.append(ripple);
  }

  function touchRipple(event) {
    addRipple(event.clientX, event.clientY);
    if (rippleLayer?.lastElementChild) rippleLayer.lastElementChild.classList.add('ripple-contact');
  }

  function startRipples() {
    if (rippleLayer || reducedMotion.matches) return;
    rippleLayer = document.createElement('div');
    rippleLayer.className = 'residual-water';
    rippleLayer.setAttribute('aria-hidden', 'true');
    document.body.append(rippleLayer);
    document.addEventListener('pointerdown', touchRipple, { passive: true });
    for (let index = 0; index < 3; index++) randomRipple();
    scheduleRipples();
  }

  function randomRipple() {
    addRipple(innerWidth * (.07 + Math.random() * .86), innerHeight * (.07 + Math.random() * .86));
  }

  function scheduleRipples() {
    rippleTimer = setTimeout(() => {
      randomRipple();
      scheduleRipples();
    }, 290 + Math.random() * 210);
  }

  function stopRipples() {
    clearTimeout(rippleTimer);
    document.removeEventListener('pointerdown', touchRipple);
    rippleLayer?.remove();
    rippleLayer = null;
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
    removeSubmersion();
    stopRipples();
    root.classList.remove('first-interruption');
    document.documentElement.classList.remove('signal-loss');
    view = next;
    selectedVersion = visitor === 'incident' ? 'variant' : 'normal';
    const [label, render] = view === 'additional' ? [extraExhibit.id, additionalExhibit] : screens[view];
    setTheme(view === 'exhibit' && visitor === 'incident');
    siteLabel.textContent = label;
    main.dataset.view = view;
    hallLabelObserver?.disconnect();
    main.innerHTML = render();
    if (view === 'hall') {
      alignForthcomingLabel();
      if (featured.open) preparePortrait(visitor === 'incident' ? 'variant' : 'normal');
    }
    if (view === 'member') bindMembershipCard();
    window.scrollTo(0, 0);
    if (focusHeading) document.querySelector('#view-title').focus({ preventScroll: true });

    if (view === 'exhibit') {
      syncExhibit();
      if (visitor === 'new') watchExhibit();
      if (visitor === 'restored') startRipples();
    }
  }

  function signMembership(button) {
    if (memberSigned || button.disabled) return;
    const ink = main.querySelector('.member-ink');
    const confirm = main.querySelector('.member-confirm');
    const hint = main.querySelector('.member-sign-hint');
    button.disabled = true;
    ink.hidden = false;

    const finish = () => {
      memberSigned = true;
      try { localStorage.setItem(memberSignatureKey, '1'); } catch {}
      ink.classList.remove('member-writing');
      button.hidden = true;
      hint.hidden = true;
      confirm.hidden = false;
      if (confirm.isConnected) confirm.querySelector('a').focus({ preventScroll: true });
    };

    if (reducedMotion.matches) {
      finish();
      return;
    }
    ink.classList.add('member-writing');
    const lastStroke = ink.querySelector('path:last-child');
    lastStroke.addEventListener('animationend', finish, { once: true });
    lastStroke.addEventListener('animationcancel', finish, { once: true });
  }
  function preparePortrait(version) {
    if (preparedPortraits.has(version)) return preparedPortraits.get(version);
    const image = new Image();
    const prepared = { image, readyPath: '' };
    prepared.done = new Promise((resolve) => {
      image.onload = async () => {
        if (image.decode) {
          try { await image.decode(); } catch {}
        }
        prepared.readyPath = image.currentSrc || image.src;
        resolve(true);
      };
      loadPortrait(image, loadArtwork(version), '', () => {
        preparedPortraits.delete(version);
        resolve(false);
      });
    });
    preparedPortraits.set(version, prepared);
    return prepared;
  }

  async function enterPreparedExhibit(entry) {
    if (entry.getAttribute('aria-busy') === 'true') return;
    const prepared = preparePortrait(visitor === 'incident' ? 'variant' : 'normal');
    if (prepared.readyPath) {
      location.hash = 'exhibit';
      return;
    }
    const label = entry.querySelector('.entry-action');
    const original = label.firstChild;
    entry.setAttribute('aria-busy', 'true');
    original.nodeValue = '正在准备画作 ';
    announcer.textContent = '正在准备画作。';
    const ready = await prepared.done;
    if (!entry.isConnected || view !== 'hall') return;
    entry.removeAttribute('aria-busy');
    if (ready) location.hash = 'exhibit';
    else {
      original.nodeValue = '点击重试 ';
      announcer.textContent = '画作暂时无法载入，请再试一次。';
    }
  }

  main.addEventListener('click', (event) => {
    const entry = event.target.closest('.hall-open a[href="#exhibit"]');
    if (entry && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
      event.preventDefault();
      enterPreparedExhibit(entry);
      return;
    }
    const signButton = event.target.closest('[data-member-sign]');
    if (signButton) {
      signMembership(signButton);
      return;
    }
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
      startRipples();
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