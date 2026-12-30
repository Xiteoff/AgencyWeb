import React, { useCallback, useEffect, useRef, useState } from 'react';
import { site, aiServices, devServices, demoCases } from './data/site.js';
import { ServicesPage, AboutPage, FaqPage, ContactsPage, Calculator, ConsentPage, CONSENT_VERSION, Signs, AiPrice } from './pages.jsx';
import Hero from './Hero.jsx';

const pages = { '#/services': ServicesPage, '#/about': AboutPage, '#/faq': FaqPage, '#/contacts': ContactsPage, '#/consent': ConsentPage };
const formReady = Boolean(site.formEndpoint && site.privacyPolicyUrl && Object.values(site.operator).every(Boolean));

const images = {
  hero: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1800&q=90',
  why: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1500&q=90',
  salon: 'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=900&q=88',
  coffee: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=88',
  fitness: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=88',
  school: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=88',
  offer: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=88',
  cta: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=88',
};

const navigation = [
  { label: 'Услуги', href: '#/services' },
  { label: 'Кейсы', href: '#cases' },
  { label: 'О нас', href: '#/about' },
  { label: 'FAQ', href: '#/faq' },
  { label: 'Контакты', href: '#/contacts' },
];


function Arrow({ diagonal = false, left = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="arrow-icon">
      {diagonal ? <path d="M5 15 15 5M6 5h9v9" /> : left ? <path d="M16 10H4m5-5-5 5 5 5" /> : <path d="M4 10h12m-5-5 5 5-5 5" />}
    </svg>
  );
}


function Logo() {
  return (
    <a className="brand" href="#top" aria-label="EVOL, на главную">
      <span className="brand-avatar" aria-hidden="true">E<img src="/avatar.png" alt="" data-brand="1" onError={(e) => { const img = e.currentTarget; if (img.src.endsWith('.png')) img.src = '/avatar.jpg'; else img.hidden = true; }} /></span>
      <span className="brand-text"><strong>EVOL</strong><small>Помогаем бизнесу развиваться и расти</small></span>
    </a>
  );
}

function Header({ onContact, themePreference, onThemeChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState('#top');
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const updateHeader = () => {
      const nextCompact = window.scrollY > 150;
      setCompact((current) => current === nextCompact ? current : nextCompact);
      if (nextCompact) setMenuOpen(false);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);

  useEffect(() => {
    const targets = navigation
      .map((item) => document.getElementById(item.href.slice(1)))
      .filter(Boolean);
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target?.id) setActiveHref('#' + visible.target.id);
    }, { rootMargin: '-24% 0px -62% 0px', threshold: [0.05, 0.2, 0.45] });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className={'site-header' + (compact ? ' is-compact' : '')}>
      <div className="container header-inner">
        <Logo />
        <button
          className="header-back-to-top"
          type="button"
          aria-label="Вернуться наверх"
          title="Наверх"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" /></svg>
        </button>
        <button className={'menu-toggle' + (menuOpen ? ' is-active' : '')} type="button" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}>
          <span /><span />
        </button>
        <nav className={'main-nav' + (menuOpen ? ' is-open' : '')} aria-label="Главная навигация">
          {navigation.map((item) => { const on = (window.location.hash.startsWith('#/') ? window.location.hash : activeHref) === item.href; return <a key={item.href} className={'nav-link' + (on ? ' is-active' : '')} href={item.href} aria-current={on ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{item.label}</a>; })}
          <div className="theme-switch" role="group" aria-label="Цветовая тема">
            {[['light', 'Светлая тема', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19'], ['dark', 'Тёмная тема', 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10'], ['system', 'Как в системе', 'M3 5h18v11H3zM8 20h8M12 16v4']].map(([value, label, icon]) => <button key={value} type="button" title={label} aria-label={label} aria-pressed={themePreference === value} onClick={() => onThemeChange(value)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg></button>)}
          </div>
          <button className="button button-dark nav-cta" type="button" onClick={() => { setMenuOpen(false); onContact(); }}>Оставить заявку <Arrow diagonal /></button>
        </nav>
      </div>
    </header>
  );
}

function SectionHeading({ title, text, action, actionLabel = 'Все услуги' }) {
  return (
    <div className="section-heading">
      <div className="section-heading-copy">
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {action && <button className="section-action" type="button" onClick={action}>{actionLabel}<Arrow diagonal /></button>}
    </div>
  );
}

function Services({ onContact }) {
  return (
    <section className="section services-section" id="services">
      <div className="container">
        <SectionHeading title={<>Инструменты для роста</>} text="ИИ-услуги для бизнеса. Нажмите на услугу, чтобы обсудить задачу." />
        <div className="price-grid">
          {aiServices.map(([title, price, text]) => <button type="button" className="price-card" key={title} onClick={() => onContact(title)}><strong>{title}</strong><span>{text}</span><b>{price}</b></button>)}
        </div>
        <p className="price-note">Цены начальные и не являются публичной офертой. Расходы на нейросети и связь оплачиваются отдельно.</p>
      </div>
    </section>
  );
}

function WhySection({ onContact }) {
  return (
    <section className="why-offer" id="about">
      <Signs onContact={onContact} />
      <aside className="offer-panel">
        <div className="offer-copy">
          <span className="eyebrow">EVOL / ПАРТНЁР ПО РАЗВИТИЮ</span>
          <h2>Есть задача?<br />Давайте <em>обсудим.</em></h2>
          <p>Расскажите, что хотите изменить.</p>
          <button className="button button-dark" type="button" onClick={onContact}>Оставить заявку <Arrow /></button>
        </div>
        <img src={images.offer} alt="Деталь современного офисного интерьера" loading="lazy" />
      </aside>
    </section>
  );
}

function Cases({ onContact }) {
  const [active, setActive] = useState(0);
  const trackRef = useRef(null);
  const caseImages = [images.salon, images.coffee, images.fitness, images.school];
  const count = demoCases.length;

  const moveTo = (index) => {
    const next = (index + count) % count;
    setActive(next);
    const card = trackRef.current?.children[next];
    card?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  };

  const updateActive = () => {
    if (!trackRef.current) return;
    const start = trackRef.current.getBoundingClientRect().left;
    const cards = Array.from(trackRef.current.children);
    let closest = 0;
    let distance = Number.POSITIVE_INFINITY;
    cards.forEach((card, index) => {
      const current = Math.abs(card.getBoundingClientRect().left - start);
      if (current < distance) { distance = current; closest = index; }
    });
    setActive(closest);
  };

  return (
    <section className="section cases-section" id="cases">
      <div className="container cases-container">
        <SectionHeading
         
          title={<>Проекты и опыт</>}
          text="Реальные задачи. Продуманные решения. Честный результат."
        />
        <div className="cases-track-wrap">
          <button className="case-nav case-nav-prev" type="button" aria-label="Предыдущий кейс" onClick={() => moveTo(active - 1)}><Arrow left /></button>
          <div className="cases-track" ref={trackRef} onScroll={updateActive}>
            {demoCases.map((item, index) => (
              <article className="case-card" key={item.number}>
                <div className="case-image">
                  <img src={caseImages[index]} alt={item.imageAlt} loading="lazy" decoding="async" />
                  <span className="case-demo-tag">МЕСТО ДЛЯ КЕЙСА</span>
                </div>
                <div className="case-content">
                  <span className="case-category">{item.category.replace(/^\d+ \/ /, '')}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <button className="case-link" type="button" onClick={onContact}>Обсудить похожую задачу <Arrow diagonal /></button>
                </div>
              </article>
            ))}
          </div>
          <button className="case-nav case-nav-next" type="button" aria-label="Следующий кейс" onClick={() => moveTo(active + 1)}><Arrow /></button>
        </div>
        <div className="case-progress" aria-live="polite"><span>0{active + 1}</span><i><b style={{ width: ((active + 1) / count * 100) + '%' }} /></i><span>0{count}</span></div>
        <p className="case-disclaimer">Сейчас здесь заглушки. Реальные проекты добавим после согласования.</p>
      </div>
    </section>
  );
}

function ProcessAndReview({ onContact }) {
  return (
    <section className="process-review">
      <AiPrice onContact={onContact} />
      <aside className="review-panel" id="reviews">
        <img src={images.offer} alt="Светлый интерьер офиса" loading="lazy" />
        <div className="review-panel-shade" />
        <div className="review-card">
          <span className="review-label">МНЕНИЕ КЛИЕНТА</span>
          <div className="review-quote-mark">“</div>
          <p>Здесь появится настоящий отзыв клиента.</p>
          <div className="review-author"><span className="review-avatar">E</span><span><strong>EVOL</strong><small>Место для имени и компании</small></span></div>
          <div className="review-stars" aria-label="Место для оценки клиента">МЕСТО ДЛЯ РЕАЛЬНОГО ОТЗЫВА</div>
        </div>
      </aside>
    </section>
  );
}

function CTA({ onContact }) {
  return (
    <section className="final-cta" id="contact">
      <img src={images.cta} alt="" aria-hidden="true" loading="lazy" />
      <div className="final-cta-overlay" />
      <div className="container final-cta-inner">
        <div><span className="eyebrow">EVOL — ПОМОГАЕМ БИЗНЕСУ РАСТИ</span><h2>Пора расти.<br /><em>Давайте начнём.</em></h2></div>
        <button className="button button-light" type="button" onClick={onContact}>Оставить заявку <Arrow /></button>
        <div className="final-cta-note">Развиваться.<br /><em>Действовать. Расти.</em><span>↙</span></div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="ev-footer">
      <div className="container">
        <div className="ev-footer-card">
          <div><Logo /><p>Боты, AI-помощники и сайты для заявок.</p><a className="button button-dark" href="#/contacts">Оставить заявку</a></div>
          <nav aria-label="Разделы сайта"><b>Разделы</b><a href="#/services">Услуги</a><a href="#cases">Кейсы</a><a href="#/about">О нас</a><a href="#/faq">Частые вопросы</a></nav>
          <nav aria-label="Связь и документы"><b>Связь</b><a href="#/contacts">Контакты</a>{site.telegramUrl && <a href={site.telegramUrl}>Telegram</a>}{site.vkUrl && <a href={site.vkUrl}>ВКонтакте</a>}{site.email && <a href={'mailto:' + site.email}>{site.email}</a>}<a href="#/consent">Согласие на обработку данных</a></nav>
        </div>
        <p className="ev-copy">© {new Date().getFullYear()} EVOL. Все права защищены.</p>
      </div>
    </footer>
  );
}

function ContactDialog({ open, onClose, inline, service }) {
  const [status, setStatus] = useState({ type: '', message: '' });
  const firstField = useRef(null);

  useEffect(() => {
    if (!open || inline) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const opener = document.activeElement;
    firstField.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      opener?.focus?.();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, inline]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (status.type === 'sending') return;
    if (!formReady) {
      setStatus({ type: 'notice', message: 'Отправка заявок пока не подключена, поэтому ваша заявка не ушла. Пожалуйста, попробуйте позже.' });
      return;
    }
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    Object.assign(payload, { consentVersion: CONSENT_VERSION, consentAt: new Date().toISOString() });
    setStatus({ type: 'sending', message: 'Отправляем…' });
    try {
      const response = await fetch(site.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error('Request failed');
      form.reset();
      setStatus({ type: 'success', message: 'Спасибо! Заявка отправлена. Мы свяжемся с вами.' });
    } catch {
      setStatus({ type: 'error', message: 'Не удалось отправить заявку. Попробуйте ещё раз.' });
    }
  }

  return (
    <div className={'contact-backdrop' + (inline ? ' contact-inline' : '')} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="contact-dialog" role={inline ? undefined : 'dialog'} aria-modal="true" aria-labelledby="dialog-title">
        <button className="dialog-close" type="button" aria-label="Закрыть форму" onClick={onClose}>×</button>
        <span className="eyebrow">EVOL / CONTACT</span>
        <h2 id="dialog-title">Расскажите<br /><em>о вашей задаче</em></h2>
        <p className="dialog-intro">Оставьте контакты, и мы обсудим подходящее решение.</p>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <label>Ваше имя<input ref={firstField} name="name" autoComplete="name" placeholder="Как к вам обращаться?" required /></label>
          <label>Контакт для связи<input name="contact" autoComplete="email" placeholder="Telegram, телефон или email" required /></label>
          <label>Что вас интересует?
            <select name="service" defaultValue={service || ''} required>
              <option value="" disabled>Выберите направление</option>
              {[...aiServices, ...devServices].map(([title]) => <option key={title}>{title}</option>)}
              <option>Комплексное решение</option>
            </select>
          </label>
          <label>Коротко о задаче<textarea name="message" rows="3" placeholder="Что хотите улучшить в бизнесе?" /></label>
          <label className="dialog-consent"><input type="checkbox" name="consent" value="yes" required /><span>Даю <a href="#/consent" target="_blank" rel="noreferrer">согласие на обработку персональных данных</a></span></label>
          {site.privacyPolicyUrl && <p className="dialog-note"><a href={site.privacyPolicyUrl} target="_blank" rel="noreferrer">Политика обработки персональных данных</a></p>}
          <button className="button button-dark dialog-submit" type="submit">Отправить заявку <Arrow /></button>
          {status.message && <p className={'dialog-status ' + status.type} role="status">{status.message}</p>}
        </form>
      </section>
    </div>
  );
}

export default function App() {
  const [contactOpen, setContactOpen] = useState(false);
  const [themePreference, setThemePreference] = useState(() => {
    try {
      const saved = window.localStorage.getItem('evol-theme');
      return ['system', 'light', 'dark'].includes(saved) ? saved : 'system';
    } catch {
      return 'system';
    }
  });

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const resolved = themePreference === 'system' ? (media.matches ? 'dark' : 'light') : themePreference;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.dataset.themePreference = themePreference;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#100d15' : '#eee8de');
    };
    const onSystemChange = () => { if (themePreference === 'system') applyTheme(); };
    applyTheme();
    media.addEventListener?.('change', onSystemChange);
    return () => media.removeEventListener?.('change', onSystemChange);
  }, [themePreference]);

  const changeTheme = (nextTheme) => {
    setThemePreference(nextTheme);
    try { window.localStorage.setItem('evol-theme', nextTheme); } catch { /* storage may be unavailable */ }
  };
  const [route, setRoute] = useState(() => window.location.hash);
  const Page = pages[route];
  const [preset, setPreset] = useState('');   // услуга, с карточки которой открыли форму
  const openContact = (service) => { setPreset(typeof service === 'string' ? service : ''); setContactOpen(true); };
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 600);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const closeContact = useCallback(() => setContactOpen(false), []);

  useEffect(() => {
    const revealItems = document.querySelectorAll('.section-heading, .service-card, .why-panel-heading, .why-benefit, .offer-panel, .case-card, .process-step, .review-card');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return undefined;
    }
    document.documentElement.classList.add('has-reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });
    revealItems.forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('has-reveal');
    };
  }, [route]);

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const titles = { '#/services': 'Услуги', '#/about': 'О нас', '#/faq': 'Частые вопросы', '#/contacts': 'Контакты', '#/consent': 'Согласие на обработку данных' };
    document.title = titles[route] ? `${titles[route]} — EVOL` : 'EVOL — автоматизация бизнеса';
    const target = route && document.getElementById(route.slice(1));
    if (target) target.scrollIntoView();
    else if (route) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [route]);

  return (
    <>
      <Header key={Page ? route : 'home'} onContact={openContact} themePreference={themePreference} onThemeChange={changeTheme} />
      <main key={'main' + (Page ? route : '')}>
        {Page ? <Page onContact={openContact}>{route === '#/contacts' && <ContactDialog open inline onClose={() => {}} />}</Page> : <>
        <Hero onContact={openContact} />
        <Services onContact={openContact} />
        <Calculator onContact={openContact} />
        <WhySection onContact={openContact} />
        <Cases onContact={openContact} />
        <ProcessAndReview onContact={openContact} />
        <CTA onContact={openContact} />
      </>}
      </main>
      <Footer />
      {contactOpen && <ContactDialog open service={preset} onClose={closeContact} />}
      {scrolled && !contactOpen && route !== '#/contacts' && <button type="button" className="button ev-float" onClick={() => openContact()}>Оставить заявку</button>}
    </>
  );
}
