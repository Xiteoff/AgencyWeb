import React, { useEffect, useRef, useState } from 'react';
import { site, navLinks, services, demoCases, processSteps, faqs } from './data/site.js';

const images = {
  hero: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=88',
  darkDesk: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1500&q=88',
  salon: 'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=900&q=85',
  coffee: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85',
  fitness: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=85',
  school: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=85',
  detail: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=85',
};

function Arrow({ diagonal = false, left = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="arrow-icon">
      {diagonal ? <path d="M7 17 17 7M8 7h9v9" /> : left ? <path d="M19 12H5m6 6-6-6 6-6" /> : <path d="M5 12h14m-6-6 6 6-6 6" />}
    </svg>
  );
}

function Icon({ name }) {
  const paths = {
    website: <><rect x="3" y="4" width="18" height="15" rx="2" /><path d="M3 8h18M7 6h.01M10 6h.01M8 22h8m-4-3v3" /></>,
    bot: <><path d="M12 3v3m-7 4h14v9H5z" /><path d="M9 13h.01M15 13h.01M9 16h6M3 12v4m18-4v4" /></>,
    ai: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
    visual: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m7 16 4-4 3 3 2-2 2 3M9 9h.01" /></>,
    text: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 12h7m-7 4h7m-7 4h4" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" /></>,
  };
  return <svg className="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.spark}</svg>;
}

function Logo({ footer = false }) {
  return (
    <a className={footer ? 'brand brand-footer' : 'brand'} href="#top" aria-label="FlowTech — на главную">
      <span className="brand-name">FlowTech<span className="brand-period">.</span></span>
      <span className="brand-caption">Цифровая упаковка<br />вашего бизнеса</span>
    </a>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />
        <button className={'menu-toggle' + (menuOpen ? ' is-active' : '')} type="button" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span />
        </button>
        <nav className={'main-nav' + (menuOpen ? ' is-open' : '')} aria-label="Главная навигация">
          {navLinks.map((item) => <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
          <a className="button button-dark nav-cta" href="#contact" onClick={() => setMenuOpen(false)}>Оставить заявку <Arrow diagonal /></a>
        </nav>
      </div>
    </header>
  );
}

function SectionTitle({ number, eyebrow, title, text, action }) {
  return (
    <div className="section-title">
      <div className="section-index">{number}</div>
      <div className="section-title-copy">
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {action && <a className="section-link" href={action.href}>{action.label}<Arrow diagonal /></a>}
    </div>
  );
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="breadcrumb">САЙТЫ <i /> ЧАТ-БОТЫ <i /> АВТОМАТИЗАЦИЯ <i /> AI</div>
            <h1>Упаковываем ваш бизнес <em>в цифровые решения</em></h1>
            <p className="hero-description">Создаём современные сайты, чат-боты и автоматизируем бизнес-процессы с помощью нейросетей и цифровых инструментов. Под ключ — от идеи до готовой системы.</p>
            <div className="hero-actions">
              <a className="button button-dark" href="#contact">Обсудить проект <Arrow /></a>
              <a className="button button-outline" href="#services">Посмотреть услуги</a>
            </div>
            <div className="hero-footnote"><span className="tiny-star">✳</span> Технологии, которые работают на ваш бизнес</div>
          </div>
          <div className="hero-visual">
            <img src={images.hero} alt="Светлый современный рабочий офис с большим столом" fetchPriority="high" />
            <div className="hero-photo-shade" />
            <div className="hero-screen-card">
              <div className="screen-top"><span className="screen-dot" /><span>FLOWTECH / DIGITAL WORKSPACE</span><span className="screen-menu">•••</span></div>
              <div className="screen-headline">Больше клиентов.<br />Больше порядка.<br /><em>Меньше рутины.</em></div>
              <div className="screen-line" />
              <div className="screen-bottom"><span>Цифровая система бизнеса</span><span>↗</span></div>
            </div>
            <div className="phone-card">
              <div className="phone-speaker" />
              <div className="phone-chat-head"><span className="phone-avatar">F</span><span><b>FlowTech</b><small>бот-помощник</small></span><i /></div>
              <div className="phone-message">Здравствуйте! Чем можем помочь?</div>
              <div className="phone-option">Выбрать услугу <b>↗</b></div>
              <div className="phone-option">Оставить заявку <b>↗</b></div>
              <div className="phone-option">Задать вопрос <b>↗</b></div>
            </div>
            <div className="photo-note">Современные инструменты<br />для роста вашего бизнеса <span>↙</span></div>
            <div className="photo-counter">01 <i /> 04</div>
          </div>
        </div>
        <div className="hero-stats">
          <div><strong>5</strong><small>направлений<br />работы</small></div>
          <div><strong>1</strong><small>команда для<br />ваших задач</small></div>
          <div><strong>Под ключ</strong><small>от идеи до<br />запуска</small></div>
          <div><strong>AI + IT</strong><small>технологии с<br />понятной целью</small></div>
        </div>
      </div>
    </section>
  );
}


function ServiceTicker() {
  const labels = ['САЙТЫ И ЛЕНДИНГИ', 'ЧАТ-БОТЫ И AI', 'АВТОМАТИЗАЦИЯ', 'ВИЗУАЛЬНАЯ УПАКОВКА', 'ЦИФРОВЫЕ СИСТЕМЫ'];
  return (
    <div className="service-ticker" aria-label="Направления работы FlowTech">
      <div className="ticker-track">
        {[...labels, ...labels].map((label, index) => (
          <span className="ticker-item" key={label + index}>
            {label}<i aria-hidden="true">✳</i>
          </span>
        ))}
      </div>
    </div>
  );
}

function Services() {
  return (
    <section className="section services-section" id="services">
      <div className="container">
        <SectionTitle number="01" eyebrow="ЧТО МЫ ДЕЛАЕМ" title={<>Комплексная упаковка бизнеса —<br /><em>всё, что нужно для роста</em></>} text="Отдельные инструменты или единая цифровая система — под ваши задачи и процессы." action={{ href: '#contact', label: 'Все услуги' }} />
        <div className="services-grid">
          {services.map((service, index) => (
            <a className="service-card" href="#contact" key={service.number}>
              <div className="service-card-top"><span className="service-number">{service.number}</span><span className="service-icon"><Icon name={['website', 'bot', 'ai', 'visual', 'text'][index]} /></span></div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <ul>{service.tags.slice(0, 4).map((tag) => <li key={tag}>{tag}</li>)}</ul>
              <span className="round-arrow"><Arrow /></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhySection() {
  const benefits = [
    ['01', 'Индивидуальный подход', 'Не используем шаблонные решения — подбираем инструменты под ваш бизнес и аудиторию.'],
    ['02', 'Чёткие сроки и прозрачность', 'Согласуем этапы, стоимость и ожидаемый результат до начала работы.'],
    ['03', 'Поддержка после запуска', 'Не бросаем проект после сдачи. Помогаем разобраться и развивать решение дальше.'],
    ['04', 'Гибкие условия', 'Подберём формат сотрудничества и состав работ под ваши задачи.'],
  ];
  return (
    <section className="why-section" id="about">
      <div className="why-image">
        <img src={images.darkDesk} alt="Рабочее пространство с ноутбуком и чашкой кофе" loading="lazy" />
        <div className="why-image-overlay" />
        <div className="why-image-copy"><span>ПОЧЕМУ ВЫБИРАЮТ НАС?</span><h2>Мы не просто<br />разрабатываем —<br /><em>мы думаем о вашем бизнесе.</em></h2></div>
        <div className="why-image-caption">Меньше хаоса.<br />Больше ясности. <span>↙</span></div>
      </div>
      <div className="why-content">
        <span className="eyebrow">ВАШ РЕЗУЛЬТАТ — НАШ ПРИОРИТЕТ</span>
        <h2>Работаем на результат, <em>а не ради процесса.</em></h2>
        <div className="benefit-list">
          {benefits.map(([number, title, text], index) => (
            <article className="benefit-item" key={number}>
              <span className="benefit-icon"><Icon name={['spark', 'website', 'bot', 'ai'][index]} /></span>
              <div><h3>{title}</h3><p>{text}</p></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cases() {
  const [active, setActive] = useState(0);
  const trackRef = useRef(null);
  const max = demoCases.length;

  const goToCase = (index) => {
    const next = (index + max) % max;
    setActive(next);
    const card = trackRef.current?.children[next];
    card?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  };

  const handleTrackScroll = (event) => {
    const track = event.currentTarget;
    const cards = Array.from(track.children);
    if (!cards.length) return;
    const trackStart = track.getBoundingClientRect().left;
    let nearestIndex = 0;
    let nearestDistance = Infinity;
    cards.forEach((card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().left - trackStart);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    setActive(nearestIndex);
  };

  return (
    <section className="section cases-section" id="cases">
      <div className="container">
        <SectionTitle number="02" eyebrow="НАШИ КЕЙСЫ" title={<>Решения для разных<br /><em>сфер бизнеса</em></>} text="Демонстрационные концепции, показывающие, как цифровые инструменты решают реальные задачи." action={{ href: '#contact', label: 'Обсудить свой проект' }} />
        <div className="cases-grid" ref={trackRef} onScroll={handleTrackScroll} aria-label="Примеры концепций проектов">
          {demoCases.map((item, index) => (
            <article className={'case-card' + (active === index ? ' is-featured' : '')} key={item.number} onFocus={() => setActive(index)}>
              <div className="case-image">
                <img src={[images.salon, images.coffee, images.fitness, images.school][index]} alt={item.imageAlt} loading="lazy" decoding="async" />
                <span className="case-number">{item.number}</span>
                <span className="case-demo">ДЕМО-КОНЦЕПТ</span>
              </div>
              <div className="case-body">
                <span className="case-category">{item.category}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <a className="case-link" href="#contact">Обсудить похожее решение <Arrow diagonal /></a>
              </div>
            </article>
          ))}
        </div>
        <div className="cases-controls">
          <span aria-live="polite">0{active + 1} <i /> 0{max}</span>
          <div>
            <button type="button" aria-label="Предыдущий кейс" onClick={() => goToCase(active - 1)}><Arrow left /></button>
            <button type="button" aria-label="Следующий кейс" onClick={() => goToCase(active + 1)}><Arrow /></button>
          </div>
        </div>
        <p className="demo-disclaimer">Кейсы на этой странице — демонстрационные концепции, а не отчёты о выполненных проектах. Реальные работы и результаты будут добавляться с согласия клиентов.</p>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section className="section process-section" id="process">
      <div className="container">
        <SectionTitle number="03" eyebrow="КАК МЫ РАБОТАЕМ" title={<>Понятный путь —<br /><em>от идеи до результата</em></>} text="Прозрачный процесс, в котором вы понимаете, что происходит на каждом этапе." />
        <div className="process-grid">
          {processSteps.map((step, index) => (
            <article className="process-step" key={step.number}>
              <div className="process-step-head"><span>{step.number}</span>{index < processSteps.length - 1 && <i />}</div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function TrustSection() {
  return (
    <section className="trust-section">
      <div className="trust-photo"><img src={images.detail} alt="Светлый офис и рабочее место" loading="lazy" /></div>
      <div className="trust-card">
        <span className="eyebrow">ВАЖНО ДЛЯ НАС</span>
        <h2>Ваш бизнес достоин <em>большего.</em></h2>
        <p>Оставьте заявку — обсудим вашу задачу, подскажем направление и предложим решение, которое действительно подойдёт.</p>
        <a className="button button-dark" href="#contact">Оставить заявку <Arrow /></a>
        <div className="trust-note">Первый разговор — без обязательств</div>
      </div>
    </section>
  );
}

function FAQ() {
  return (
    <section className="section faq-section" id="faq">
      <div className="container faq-layout">
        <div className="faq-intro"><span className="eyebrow">ПЕРЕД СТАРТОМ</span><h2>Остались <em>вопросы?</em></h2><p>Собрали ответы на то, о чём чаще всего спрашивают перед началом проекта.</p><a className="text-link" href="#contact">Задать свой вопрос <Arrow diagonal /></a></div>
        <div className="faq-list">
          {faqs.map((item, index) => <details className="faq-item" key={item.question} open={index === 0}><summary><span>{item.question}</span><b>+</b></summary><p>{item.answer}</p></details>)}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [status, setStatus] = useState({ type: '', message: '' });

  async function handleSubmit(event) {
    event.preventDefault();
    if (!site.formEndpoint || !site.privacyPolicyUrl) {
      setStatus({ type: 'notice', message: 'Форма пока работает в демонстрационном режиме. Для приёма заявок подключите обработчик формы и политику обработки персональных данных.' });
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
    <section className="contact-section" id="contact">
      <div className="container contact-inner">
        <div className="contact-heading">
          <span className="eyebrow eyebrow-light">ГОТОВЫ РАЗВИВАТЬ БИЗНЕС?</span>
          <h2>Обсудим ваш проект<br />и подберём <em>лучшее решение</em></h2>
          <p>Расскажите о задаче — мы поможем превратить её в понятный план действий.</p>
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="form-top"><strong>Оставьте заявку</strong><span>ОТВЕТИМ В БЛИЖАЙШЕЕ ВРЕМЯ</span></div>
          <label>Ваше имя<input name="name" placeholder="Как к вам обращаться?" autoComplete="name" required /></label>
          <label>Контакт для связи<input name="contact" placeholder="Telegram, телефон или email" autoComplete="email" required /></label>
          <label>Направление
            <select name="service" defaultValue="" required>
              <option value="" disabled>Что вас интересует?</option>
              <option>Создание сайта</option><option>Чат-бот и автоматизация</option><option>Нейросети и AI</option><option>Визуальная упаковка</option><option>Тексты и контент</option><option>Комплексное решение</option><option>Нужна консультация</option>
            </select>
          </label>
          <label>Коротко о задаче<textarea name="message" rows="2" placeholder="Что хотите улучшить в бизнесе?" /></label>
          {site.privacyPolicyUrl && <label className="consent"><input type="checkbox" name="consent" value="yes" required /><span>Согласен(на) с <a href={site.privacyPolicyUrl} target="_blank" rel="noreferrer">политикой обработки персональных данных</a>.</span></label>}
          <button className="button button-light form-submit" type="submit">Отправить заявку <Arrow /></button>
          {!site.formEndpoint || !site.privacyPolicyUrl ? <p className="form-note">Сейчас форма демонстрационная. Для отправки заявок настройте адрес обработчика и политику конфиденциальности в src/data/site.js.</p> : <p className="form-note">Нажимая кнопку, вы соглашаетесь с обработкой персональных данных.</p>}
          {status.message && <p className={'form-status ' + status.type} role="status">{status.message}</p>}
        </form>
        <div className="contact-signature">FlowTech <span>— цифровая упаковка вашего бизнеса</span></div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-column"><Logo footer /><p>Создаём цифровые решения, которые помогают бизнесу расти, привлекать клиентов и работать эффективнее.</p></div>
        <div className="footer-column"><span>НАВИГАЦИЯ</span>{navLinks.slice(0, 4).map((link) => <a href={link.href} key={link.href}>{link.label}</a>)}</div>
        <div className="footer-column"><span>УСЛУГИ</span>{services.slice(0, 4).map((service) => <a href="#services" key={service.number}>{service.title}</a>)}</div>
        <div className="footer-column"><span>КОНТАКТЫ</span>{site.telegramUrl ? <a href={site.telegramUrl} target="_blank" rel="noreferrer">Telegram ↗</a> : <span className="footer-muted">Telegram — добавьте ссылку</span>}{site.email ? <a href={'mailto:' + site.email}>{site.email}</a> : <span className="footer-muted">Email — добавьте адрес</span>}<a href="#contact">Оставить заявку ↗</a></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} {site.brandName}. Все права защищены.</span><span>Сделано с вниманием к деталям.</span><a href="#top">Наверх ↑</a></div>
    </footer>
  );
}

export default function App() {
  useEffect(() => {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    const onClick = (event) => {
      const selector = event.currentTarget.getAttribute('href');
      const target = selector && document.querySelector(selector);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        history.replaceState(null, '', selector);
      }
    };
    anchorLinks.forEach((link) => link.addEventListener('click', onClick));

    const revealItems = document.querySelectorAll('.section-title, .service-card, .benefit-item, .case-card, .process-step, .trust-card, .faq-item');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return () => anchorLinks.forEach((link) => link.removeEventListener('click', onClick));
    }

    document.documentElement.classList.add('has-reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => observer.observe(item));

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('has-reveal');
      anchorLinks.forEach((link) => link.removeEventListener('click', onClick));
    };
  }, []);

  return (
    <>
      <Header />
      <main>
        <Hero />
        <ServiceTicker />
        <Services />
        <WhySection />
        <Cases />
        <Process />
        <TrustSection />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
