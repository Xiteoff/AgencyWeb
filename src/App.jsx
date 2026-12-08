import React, { useEffect, useRef, useState } from 'react';
import { site, navLinks, services, demoCases, processSteps, faqs } from './data/site.js';

const images = {
  hero: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1800&q=88',
  why: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1500&q=88',
  cta: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=85',
  salon: 'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=900&q=85',
  coffee: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=900&q=85',
  fitness: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=85',
  school: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=85',
  side: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=700&q=80',
  review: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80',
};

function Arrow({ diagonal = false, left = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="arrow-icon">
      {diagonal ? <path d="M5 15 15 5M6 5h9v9" /> : left ? <path d="M16 10H4m5-5-5 5 5 5" /> : <path d="M3.5 10h13m-5-5 5 5-5 5" />}
    </svg>
  );
}

function LineIcon({ name }) {
  const paths = {
    website: <><path d="M3.5 5.5h13a2 2 0 0 1 2 2v9h-17v-9a2 2 0 0 1 2-2Z" /><path d="M1.5 18.5h19M7 21h6m-3-2.5V21M6 9h10M6 12h6" /></>,
    bot: <><path d="M10 3v3m-6 2h12v10H4z" /><path d="M7.5 12h.01M12.5 12h.01M7 15h6M1.5 11v4m17-4v4" /></>,
    ai: <><path d="m10 2 2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z" /><path d="m17 16 .8 2.2L20 19l-2.2.8L17 22l-.8-2.2L14 19l2.2-.8L17 16Z" /></>,
    visual: <><rect x="3" y="3" width="14" height="14" rx="2" /><path d="m5 14 3.5-4 3 2.5 2-2 2.5 3.5M7 7h.01" /></>,
    text: <><path d="M4 2.5h9l4 4v14H4z" /><path d="M12.5 2.5v5h4.5M7 11h7m-7 4h7m-7 4h4" /></>,
    bolt: <><path d="m12 2-8 11h6l-1 9 8-12h-6l1-8Z" /></>,
    shield: <><path d="M10 2 18 5v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V5l8-3Z" /><path d="m6.5 10 2.2 2.2 4.8-5" /></>,
    heart: <><path d="M10 18s-8-4.8-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 18 8c0 5.2-8 10-8 10Z" /></>,
    star: <><path d="m10 2 2.4 5.1 5.6.8-4 3.9.9 5.6-4.9-2.7-5 2.7 1-5.6-4.1-3.9 5.7-.8L10 2Z" /></>,
  };
  return <svg className="line-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.website}</svg>;
}

function Logo({ footer = false }) {
  return (
    <a className={footer ? 'brand brand-footer' : 'brand'} href="#top" aria-label="FlowTech — на главную">
      <span className="brand-name">FlowTech</span>
      <span className="brand-caption">Цифровая упаковка<br />вашего бизнеса</span>
    </a>
  );
}

function Header({ onOpenContact }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  const handleNav = (event, item) => {
    setMenuOpen(false);
    if (item.href === '#faq') {
      const faq = document.getElementById('faq');
      if (faq) faq.open = true;
    }
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />
        <button className={'menu-toggle' + (menuOpen ? ' is-active' : '')} type="button" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span />
        </button>
        <nav className={'main-nav' + (menuOpen ? ' is-open' : '')} aria-label="Главная навигация">
          {navLinks.map((item) => <a key={item.href} href={item.href} onClick={(event) => handleNav(event, item)}>{item.label}</a>)}
          <button className="button button-dark nav-cta" type="button" onClick={() => { setMenuOpen(false); onOpenContact(); }}>Оставить заявку <Arrow diagonal /></button>
        </nav>
      </div>
    </header>
  );
}

function SectionHeading({ number, title, description, href, linkLabel }) {
  return (
    <div className="section-heading">
      <span className="section-number">{number}</span>
      <div className="section-heading-copy">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {href && <a className="section-more" href={href}>{linkLabel || 'Подробнее'} <Arrow diagonal /></a>}
    </div>
  );
}

function Hero({ onOpenContact }) {
  return (
    <section className="hero" id="top">
      <div className="container hero-layout">
        <div className="hero-copy">
          <div className="breadcrumb">САЙТЫ <i /> ЧАТ-БОТЫ <i /> АВТОМАТИЗАЦИЯ <i /> AI</div>
          <h1>Упаковываем ваш бизнес <em>в цифровые решения</em></h1>
          <p className="hero-description">Создаём современные сайты, чат-боты и автоматизируем бизнес-процессы с помощью нейросетей и цифровых инструментов. Под ключ — от идеи до готовой системы.</p>
          <div className="hero-actions">
            <button className="button button-dark" type="button" onClick={onOpenContact}>Обсудить проект <Arrow /></button>
            <a className="button button-outline" href="#services">Посмотреть услуги</a>
          </div>
          <div className="hero-stats">
            <div><strong>5</strong><small>направлений<br />работы</small></div>
            <div><strong>1</strong><small>команда для<br />ваших задач</small></div>
            <div><strong>360°</strong><small>цифровая<br />упаковка</small></div>
            <div><strong>Под ключ</strong><small>от идеи до<br />запуска</small></div>
          </div>
        </div>

        <div className="hero-visual">
          <img className="hero-photo" src={images.hero} alt="Современное рабочее пространство в тёплых нейтральных оттенках" fetchPriority="high" />
          <div className="hero-photo-wash" />
          <div className="laptop-mockup" aria-label="Макет сайта FlowTech на ноутбуке">
            <div className="laptop-screen">
              <div className="laptop-browser"><span /><span /><span /><small>flowtech.studio</small></div>
              <div className="laptop-screen-content">
                <span className="laptop-brand">F / FLOWTECH</span>
                <strong>Больше клиентов.<br />Больше порядка.<br /><em>Меньше рутины.</em></strong>
                <span className="laptop-screen-button">Обсудить проект ↗</span>
              </div>
            </div>
            <div className="laptop-base"><span /></div>
          </div>
          <div className="hero-phone">
            <div className="phone-notch" />
            <div className="phone-header"><span className="phone-avatar">F</span><span><b>FlowTech</b><small>обычно отвечает быстро</small></span><i /></div>
            <div className="phone-greeting">Здравствуйте!<br />Чем можем помочь?</div>
            <div className="phone-choice">Выбрать услугу <b>↗</b></div>
            <div className="phone-choice">Оставить заявку <b>↗</b></div>
            <div className="phone-choice">Задать вопрос <b>↗</b></div>
          </div>
          <div className="hero-photo-note">Современные инструменты<br />для роста вашего бизнеса <span>↙</span></div>
          <span className="hero-image-index">01 / 04</span>
        </div>
      </div>
    </section>
  );
}

function Services() {
  const iconNames = ['website', 'bot', 'ai', 'visual', 'text'];
  return (
    <section className="services-section" id="services">
      <div className="container">
        <SectionHeading number="01" title="Что мы делаем" description="Комплексная упаковка бизнеса — всё, что нужно для привлечения клиентов и автоматизации процессов." href="#contact" linkLabel="Все услуги" />
        <div className="services-grid">
          {services.map((service, index) => (
            <a className="service-card" href="#contact" key={service.number}>
              <span className="service-icon"><LineIcon name={iconNames[index]} /></span>
              <h3>{service.title}</h3>
              <ul>{service.tags.slice(0, 4).map((tag) => <li key={tag}>{tag}</li>)}</ul>
              <span className="service-arrow"><Arrow /></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyAndAside({ onOpenContact }) {
  const benefits = [
    ['bolt', 'Индивидуальный подход', 'к каждому проекту'],
    ['shield', 'Чёткие сроки', 'и прозрачный процесс'],
    ['heart', 'Поддержка', 'после запуска проекта'],
    ['star', 'Гибкие условия', 'и понятная оплата'],
  ];

  return (
    <section className="why-row" id="about">
      <div className="why-main">
        <img src={images.why} alt="Тёмное уютное рабочее место с чашкой кофе" loading="lazy" />
        <div className="why-overlay" />
        <div className="why-copy">
          <span className="eyebrow eyebrow-on-dark">ПОЧЕМУ ВЫБИРАЮТ НАС?</span>
          <h2>Почему выбирают<br />нас?</h2>
          <p>Мы не просто разрабатываем отдельные инструменты — мы создаём комплексные решения для роста вашего бизнеса.</p>
        </div>
        <div className="benefit-row">
          {benefits.map(([icon, title, text]) => (
            <div className="benefit" key={title}>
              <span><LineIcon name={icon} /></span>
              <strong>{title}</strong>
              <small>{text}</small>
            </div>
          ))}
        </div>
        <div className="why-note">Меньше рутины.<br />Больше ясности. <span>↙</span></div>
      </div>
      <aside className="side-cta">
        <div className="side-cta-copy">
          <h2>Ваш бизнес<br />достоин большего</h2>
          <p>Оставьте заявку — мы подскажем, какое решение подойдёт именно вам.</p>
          <button className="button button-dark" type="button" onClick={onOpenContact}>Оставить заявку <Arrow /></button>
        </div>
        <img src={images.side} alt="Светлый современный офис" loading="lazy" />
      </aside>
    </section>
  );
}

function Cases() {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);

  const updateActive = () => {
    if (!trackRef.current) return;
    const cards = Array.from(trackRef.current.children);
    if (!cards.length) return;
    const left = trackRef.current.getBoundingClientRect().left;
    let nearest = 0;
    let distance = Number.POSITIVE_INFINITY;
    cards.forEach((card, index) => {
      const current = Math.abs(card.getBoundingClientRect().left - left);
      if (current < distance) {
        nearest = index;
        distance = current;
      }
    });
    setActive(nearest);
  };

  const move = (direction) => {
    const next = (active + direction + demoCases.length) % demoCases.length;
    setActive(next);
    const card = trackRef.current?.children[next];
    if (card && window.innerWidth <= 760) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    }
  };

  return (
    <section className="cases-section" id="cases">
      <div className="container">
        <SectionHeading number="03" title="Наши кейсы" description="Реальные проекты, которые приносят результат." href="#contact" linkLabel="Все кейсы" />
        <div className="cases-wrap">
          <button className="cases-arrow cases-arrow-left" type="button" aria-label="Предыдущий кейс" onClick={() => move(-1)}><Arrow left /></button>
          <div className="cases-grid" ref={trackRef} onScroll={updateActive}>
            {demoCases.map((item, index) => (
              <article className={'case-card' + (active === index ? ' is-active' : '')} key={item.number}>
                <div className="case-image">
                  <img src={[images.salon, images.coffee, images.fitness, images.school][index]} alt={item.imageAlt} loading="lazy" decoding="async" />
                  <span className="case-concept">КОНЦЕПЦИЯ</span>
                </div>
                <div className="case-content">
                  <span className="case-category">{item.category}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <a href="#contact" className="case-more">Подробнее <Arrow diagonal /></a>
                </div>
              </article>
            ))}
          </div>
          <button className="cases-arrow cases-arrow-right" type="button" aria-label="Следующий кейс" onClick={() => move(1)}><Arrow /></button>
        </div>
        <div className="case-pagination" aria-live="polite"><span>0{active + 1}</span><i /><span>0{demoCases.length}</span></div>
        <p className="case-disclaimer">Карточки представлены как демонстрационные концепции. Реальные проекты и результаты добавим после подготовки портфолио.</p>
      </div>
    </section>
  );
}

function ProcessAndReview() {
  return (
    <section className="process-review" id="reviews">
      <div className="process-panel">
        <div className="process-heading">
          <span className="section-number">04</span>
          <div><h2>Как мы работаем</h2><p>Прозрачный процесс — от первого созвона до результата.</p></div>
        </div>
        <div className="process-steps">
          {processSteps.map((step) => (
            <article className="process-step" key={step.number}>
              <span className="step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="review-panel">
        <img src={images.review} alt="Уютное рабочее пространство" loading="lazy" />
        <div className="review-shade" />
        <div className="review-card">
          <span className="review-label">ПРИМЕР ОТЗЫВА — МАКЕТ</span>
          <p>«Сайт и автоматизация собраны в единую систему. Клиенту проще разобраться, а команде — работать с обращениями».</p>
          <div className="review-author"><span className="review-avatar">FT</span><span><b>Пример обратной связи</b><small>Здесь разместим согласованный отзыв клиента</small></span></div>
        </div>
        <div className="review-controls"><span>01 / 01</span><span>↗</span></div>
      </div>
    </section>
  );
}

function FinalCta({ onOpenContact }) {
  return (
    <section className="final-cta" id="contact">
      <img src={images.cta} alt="" aria-hidden="true" loading="lazy" />
      <div className="final-cta-overlay" />
      <div className="container final-cta-inner">
        <div className="final-cta-copy"><span>ГОТОВЫ РАЗВИВАТЬ БИЗНЕС?</span><h2>Обсудим ваш проект<br />и подберём лучшее решение</h2></div>
        <button className="button button-cream" type="button" onClick={onOpenContact}>Оставить заявку <Arrow /></button>
        <div className="final-cta-note">Ваш успех —<br />наша цель <span>↙</span></div>
      </div>
    </section>
  );
}

function ContactForm({ open, onClose }) {
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!site.formEndpoint || !site.privacyPolicyUrl) {
      setStatus({ type: 'notice', message: 'Форма пока работает в демонстрационном режиме. Для приёма заявок нужно подключить обработчик и политику обработки персональных данных.' });
      return;
    }
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch(site.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error('Request failed');
      form.reset();
      setStatus({ type: 'success', message: 'Спасибо! Заявка отправлена. Мы свяжемся с вами.' });
    } catch {
      setStatus({ type: 'error', message: 'Не удалось отправить заявку. Попробуйте ещё раз или свяжитесь с нами другим способом.' });
    }
  }

  return (
    <div className="contact-modal" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="contact-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Закрыть форму">×</button>
        <span className="eyebrow">ОБСУДИМ ВАШУ ЗАДАЧУ</span>
        <h2 id="contact-title">Расскажите о проекте</h2>
        <p>Оставьте контакты — обсудим задачу и предложим подходящий формат работы.</p>
        <form className="contact-form" onSubmit={handleSubmit}>
          <label>Имя<input name="name" placeholder="Как к вам обращаться?" autoComplete="name" required /></label>
          <label>Контакт для связи<input name="contact" placeholder="Telegram, телефон или email" required /></label>
          <label>Что вас интересует?
            <select name="service" defaultValue="" required>
              <option value="" disabled>Выберите направление</option>
              {services.map((service) => <option key={service.number}>{service.title}</option>)}
              <option>Комплексное решение</option>
            </select>
          </label>
          <label>Коротко о задаче<textarea name="message" rows="2" placeholder="Что хотите улучшить в бизнесе?" /></label>
          {site.privacyPolicyUrl && <label className="form-consent"><input type="checkbox" name="consent" value="yes" required /><span>Согласен(на) с <a href={site.privacyPolicyUrl} target="_blank" rel="noreferrer">политикой обработки персональных данных</a>.</span></label>}
          <button className="button button-dark" type="submit">Отправить заявку <Arrow /></button>
          <p className="form-note">{!site.formEndpoint || !site.privacyPolicyUrl ? 'Демонстрационная форма. Для приёма заявок подключите formEndpoint и privacyPolicyUrl в src/data/site.js.' : 'Нажимая кнопку, вы соглашаетесь с обработкой персональных данных.'}</p>
          {status.message && <p className={'form-status ' + status.type} role="status">{status.message}</p>}
        </form>
      </section>
    </div>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Logo footer />
        <nav className="footer-nav" aria-label="Навигация в подвале">
          <a href="#services">Услуги</a><a href="#cases">Кейсы</a><a href="#about">О нас</a><a href="#reviews">Отзывы</a><a href="#faq" onClick={() => { const faq = document.getElementById('faq'); if (faq) faq.open = true; }}>FAQ</a>
        </nav>
        <div className="footer-social">
          {site.telegramUrl && <a href={site.telegramUrl} target="_blank" rel="noreferrer" aria-label="Telegram">TG</a>}
          {site.vkUrl && <a href={site.vkUrl} target="_blank" rel="noreferrer" aria-label="VK">VK</a>}
          {site.email && <a href={'mailto:' + site.email} aria-label="Email">@</a>}
        </div>
        <span className="footer-copyright">© {new Date().getFullYear()} FlowTech. Все права защищены.</span>
      </div>
      <div className="container footer-faq-wrap">
        <details id="faq" className="footer-faq">
          <summary>Частые вопросы</summary>
          <div>{faqs.map((item) => <article key={item.question}><strong>{item.question}</strong><p>{item.answer}</p></article>)}</div>
        </details>
      </div>
    </footer>
  );
}

export default function App() {\n  const [contactOpen, setContactOpen] = useState(false);
  useEffect(() => {
    const links = document.querySelectorAll('a[href^="#"]');
    const onClick = (event) => {
      const selector = event.currentTarget.getAttribute('href');
      if (!selector || selector === '#') return;
      const target = document.querySelector(selector);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', selector);
    };
    links.forEach((link) => link.addEventListener('click', onClick));
    return () => links.forEach((link) => link.removeEventListener('click', onClick));
  }, []);

  return (
    <>
      <Header onOpenContact={() => setContactOpen(true)} />
      <main>
        <Hero onOpenContact={() => setContactOpen(true)} />
        <Services />
        <WhyAndAside onOpenContact={() => setContactOpen(true)} />
        <Cases />
        <ProcessAndReview />
        <FinalCta onOpenContact={() => setContactOpen(true)} />
        <ContactForm open={contactOpen} onClose={() => setContactOpen(false)} />
      </main>
      <Footer />
    </>
  );
}
