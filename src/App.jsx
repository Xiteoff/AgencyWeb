import { useState } from 'react';
import { site, navLinks, services, demoCases, processSteps, faqs } from './data/site.js';

function Arrow({ diagonal = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="arrow-icon">
      {diagonal ? (
        <path d="M5 15 15 5M6 5h9v9" />
      ) : (
        <path d="M3.5 10h12m-5-5 5 5-5 5" />
      )}
    </svg>
  );
}

function Logo() {
  return (
    <a className="brand" href="#top" aria-label="На главную">
      <span className="brand-mark">D<span>.</span></span>
      <span className="brand-copy">
        <strong>{site.brandName}</strong>
        <small>{site.brandDescriptor}</small>
      </span>
    </a>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <span /><span />
        </button>
        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Главная навигация">
          {navLinks.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>
          ))}
          <a className="button button-small button-dark nav-cta" href="#contact" onClick={() => setMenuOpen(false)}>
            Обсудить проект <Arrow diagonal />
          </a>
        </nav>
      </div>
    </header>
  );
}

function SectionHeading({ eyebrow, title, text, light = false }) {
  return (
    <div className={light ? 'section-heading section-heading-light' : 'section-heading'}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function SystemPreview() {
  return (
    <div className="system-preview" aria-label="Схема цифровой системы: сайт, чат-бот, AI и CRM">
      <div className="preview-glow" />
      <div className="preview-topline">
        <span className="live-dot" /> ЦИФРОВАЯ СИСТЕМА БИЗНЕСА
        <span className="preview-topline-right">01 / 04</span>
      </div>
      <div className="system-canvas">
        <div className="system-lines" aria-hidden="true">
          <svg viewBox="0 0 520 340" preserveAspectRatio="none">
            <path d="M110 90 C190 90 170 165 260 165 S345 90 410 90" />
            <path d="M110 250 C190 250 175 165 260 165 S345 250 410 250" />
            <path d="M110 90 C110 165 110 175 110 250" />
            <path d="M410 90 C410 165 410 175 410 250" />
            <circle cx="260" cy="165" r="5" />
          </svg>
        </div>
        <div className="system-node node-site">
          <span className="node-icon">⌘</span><strong>Сайт</strong><small>Точка входа</small>
        </div>
        <div className="system-node node-bot">
          <span className="node-icon">▣</span><strong>Чат-бот</strong><small>Общение</small>
        </div>
        <div className="system-hub">
          <span className="hub-spark">✳</span>
          <strong>Ваш бизнес</strong>
          <small>Единый сценарий</small>
        </div>
        <div className="system-node node-ai">
          <span className="node-icon">✦</span><strong>AI</strong><small>Помощник</small>
        </div>
        <div className="system-node node-crm">
          <span className="node-icon">▤</span><strong>CRM</strong><small>Заявки и данные</small>
        </div>
      </div>
      <div className="preview-footer">
        <span>МЕНЬШЕ РУТИНЫ</span><span className="preview-footer-line" /><span>БОЛЬШЕ ПОРЯДКА</span>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="kicker-line" /> САЙТЫ · ЧАТ-БОТЫ · AI · АВТОМАТИЗАЦИЯ</div>
          <h1>Ваш бизнес может работать <span>умнее.</span></h1>
          <p className="hero-lead">Создаём цифровые решения, которые помогают привлекать обращения, быстрее отвечать клиентам и убирать лишнюю ручную работу.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#contact">Обсудить задачу <Arrow /></a>
            <a className="button button-ghost" href="#cases">Посмотреть примеры <Arrow diagonal /></a>
          </div>
          <div className="hero-note"><span className="note-check">✓</span> От одной задачи до единой цифровой системы</div>
        </div>
        <SystemPreview />
      </div>
      <div className="container hero-bottom">
        <span>ПРОДУМЫВАЕМ</span><i /><span>РАЗРАБАТЫВАЕМ</span><i /><span>СВЯЗЫВАЕМ</span><i /><span>ЗАПУСКАЕМ</span>
      </div>
    </section>
  );
}

function IntroStrip() {
  return (
    <section className="intro-strip">
      <div className="container intro-strip-inner">
        <div><span className="strip-number">01</span><strong>Сначала задача — потом технология</strong></div>
        <p>Не предлагаем инструменты ради инструментов. Разбираемся, что действительно нужно вашему бизнесу.</p>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="section services-section" id="services">
      <div className="container">
        <SectionHeading
          eyebrow="ЧТО МЫ ДЕЛАЕМ"
          title={<>Цифровые инструменты,<br /><span className="text-muted">которые работают вместе</span></>}
          text="Можно заказать отдельную разработку или собрать несколько решений в одну систему — под ваши процессы и задачи."
        />
        <div className="services-grid">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <div className="service-card-top"><span>{service.number}</span><span className="service-symbol">{service.symbol}</span></div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <div className="tag-list">{service.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Solutions() {
  const items = [
    ['01', 'Клиенты долго ждут ответа', 'Настраиваем понятные сценарии ответов и передачи диалога человеку.'],
    ['02', 'Заявки теряются в переписках', 'Собираем обращения из форм и ботов в удобный для команды процесс.'],
    ['03', 'Запись ведётся вручную', 'Проектируем самостоятельную запись с подтверждениями и уведомлениями.'],
    ['04', 'Сотрудники повторяют одни и те же действия', 'Связываем сервисы и автоматизируем регулярные операции.'],
  ];
  return (
    <section className="section solutions-section" id="solutions">
      <div className="container solutions-layout">
        <div className="solutions-intro">
          <span className="eyebrow">КОГДА МЫ ПОЛЕЗНЫ</span>
          <h2>Убираем лишние шаги <span>из работы бизнеса.</span></h2>
          <p>Если часть клиентского пути или внутренних задач постоянно повторяется, возможно, её можно сделать проще.</p>
          <a className="text-link" href="#contact">Разобрать мою задачу <Arrow diagonal /></a>
        </div>
        <div className="solution-list">
          {items.map(([number, title, text]) => (
            <article className="solution-item" key={number}>
              <span className="solution-number">{number}</span>
              <div><h3>{title}</h3><p>{text}</p></div>
              <span className="solution-arrow">↗</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CaseVisual({ type }) {
  if (type === 'booking') {
    return (
      <div className="case-visual booking-visual">
        <div className="mini-window">
          <div className="mini-window-top"><span /><span /><span /><small>Запись на услугу</small></div>
          <div className="booking-title">Выберите услугу</div>
          <div className="booking-option"><span>Маникюр</span><b>01</b></div>
          <div className="booking-option selected"><span>Комплексный уход</span><b>02</b></div>
          <div className="booking-option"><span>Педикюр</span><b>03</b></div>
          <div className="booking-bottom"><span>Продолжить</span><Arrow /></div>
        </div>
        <div className="floating-bubble">✓ Заявка готова</div>
      </div>
    );
  }
  if (type === 'assistant') {
    return (
      <div className="case-visual assistant-visual">
        <div className="assistant-card">
          <div className="assistant-avatar">✳</div>
          <div className="assistant-message"><small>AI-ПОМОЩНИК</small><strong>Подберём программу?</strong><span>Какой результат вы хотите получить от обучения?</span></div>
        </div>
        <div className="assistant-chips"><span>С нуля</span><span>Повысить уровень</span><span>Для работы</span></div>
        <div className="assistant-status"><i /> Ответ структурирован для менеджера</div>
      </div>
    );
  }
  return (
    <div className="case-visual website-visual">
      <div className="website-browser">
        <div className="browser-bar"><span /><span /><span /><small>company-site.ru</small></div>
        <div className="website-content">
          <div className="website-nav">COMPANY <span>УСЛУГИ　 О НАС　 КОНТАКТЫ</span></div>
          <div className="website-headline">Решения для<br /><b>ваших задач.</b></div>
          <div className="website-line" /><div className="website-cta">Обсудить проект ↗</div>
        </div>
      </div>
      <div className="website-sticker">Понятно<br />с первого<br />экрана.</div>
    </div>
  );
}

function Cases() {
  return (
    <section className="section cases-section" id="cases">
      <div className="container">
        <div className="cases-heading-row">
          <SectionHeading
            eyebrow="ПРИМЕРЫ РЕШЕНИЙ"
            title={<>Как это может<br /><span className="text-muted">работать в бизнесе</span></>}
            text="Ниже — демонстрационные концепции, которые показывают подход к решению типовых задач."
          />
          <span className="demo-stamp">DEMO<br />CONCEPTS</span>
        </div>
        <div className="cases-grid">
          {demoCases.map((item) => (
            <article className="case-card" key={item.number}>
              <CaseVisual type={item.visual} />
              <div className="case-content">
                <div className="case-meta"><span>{item.category}</span><span className="demo-label">ДЕМО-КОНЦЕПТ</span></div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="case-result"><span>ИДЕЯ РЕШЕНИЯ</span><strong>{item.result}</strong></div>
                <div className="tag-list">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              </div>
            </article>
          ))}
        </div>
        <p className="cases-disclaimer">Это демонстрационные сценарии, а не отчёты о внедрениях. Реальные проекты, отзывы и измеренные результаты добавляются только с разрешения клиентов.</p>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section className="section process-section" id="process">
      <div className="container">
        <SectionHeading eyebrow="ПОНЯТНЫЙ ПРОЦЕСС" title={<>От идеи до работающего<br /><span className="text-muted">цифрового решения</span></>} />
        <div className="process-grid">
          {processSteps.map((step) => (
            <article className="process-card" key={step.number}>
              <span className="process-number">{step.number}</span>
              <div className="process-connector" />
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyUs() {
  const points = [
    ['Одна команда', 'Сайт, бот и интеграции можно спроектировать вместе — не придётся координировать нескольких исполнителей.'],
    ['Без лишних функций', 'Подбираем состав решения под задачу и бюджет, а не усложняем проект ради списка технологий.'],
    ['Понятные этапы', 'До старта согласуем объём работ, сроки, стоимость и то, что вы получите на выходе.'],
    ['Передача и поддержка', 'Объясняем, как пользоваться готовым решением, и заранее обсуждаем сопровождение.'],
  ];
  return (
    <section className="section why-section">
      <div className="container why-layout">
        <div><span className="eyebrow">ПОЧЕМУ С НАМИ УДОБНО</span><h2>Технологии — наша работа. <span>Понятность — ваша.</span></h2><p className="why-lead">Вам не нужно разбираться в API, интеграциях и платформах. Достаточно рассказать, что в бизнесе хочется улучшить.</p></div>
        <div className="why-list">
          {points.map(([title, text], index) => <article key={title}><span>0{index + 1}</span><div><h3>{title}</h3><p>{text}</p></div></article>)}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  return (
    <section className="section faq-section" id="faq">
      <div className="container faq-layout">
        <div><span className="eyebrow">ОТВЕЧАЕМ ЗАРАНЕЕ</span><h2>Частые <span className="text-muted">вопросы</span></h2><p>Если не нашли ответ — расскажите о задаче, обсудим её напрямую.</p><a className="text-link" href="#contact">Задать свой вопрос <Arrow diagonal /></a></div>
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
      setStatus({ type: 'notice', message: 'Форма пока не подключена. Перед публикацией настройте серверный обработчик заявок и политику обработки персональных данных.' });
      return;
    }
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch(site.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Request failed');
      form.reset();
      setStatus({ type: 'success', message: 'Спасибо! Заявка отправлена. Мы свяжемся с вами.' });
    } catch {
      setStatus({ type: 'error', message: 'Не удалось отправить заявку. Попробуйте ещё раз или свяжитесь с нами другим способом.' });
    }
  }

  return (
    <section className="contact-section" id="contact">
      <div className="container contact-layout">
        <div className="contact-copy">
          <span className="eyebrow eyebrow-light">ОБСУДИМ ВАШУ ЗАДАЧУ</span>
          <h2>Есть идея, которую пора <span>превратить в систему?</span></h2>
          <p>Расскажите, как устроен ваш бизнес и что хочется улучшить. Мы поможем определить следующий шаг и предложим подходящий формат работы.</p>
          <div className="contact-promise"><span>↗</span> Без обязательств и сложных технических вопросов на старте.</div>
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="form-heading"><strong>Коротко о проекте</strong><span>01 — 04</span></div>
          <label>Как к вам обращаться<input name="name" placeholder="Ваше имя" autoComplete="name" required /></label>
          <label>Контакт для связи<input name="contact" placeholder="Telegram, телефон или email" required /></label>
          <label>Что вас интересует?
            <select name="service" defaultValue="" required>
              <option value="" disabled>Выберите направление</option>
              <option>Сайт или лендинг</option><option>Чат-бот</option><option>AI-решение</option><option>Автоматизация и интеграции</option><option>Комплексное решение</option><option>Пока не знаю — нужна консультация</option>
            </select>
          </label>
          <label>Пара слов о задаче<textarea name="message" rows="3" placeholder="Что хотите улучшить в бизнесе?" /></label>
          {site.privacyPolicyUrl && <label className="consent"><input type="checkbox" name="consent" value="yes" required /><span>Согласен(на) с <a href={site.privacyPolicyUrl} target="_blank" rel="noreferrer">политикой обработки персональных данных</a>.</span></label>}
          <button className="button button-primary form-submit" type="submit">Отправить заявку <Arrow /></button>
          {!site.formEndpoint || !site.privacyPolicyUrl ? <p className="form-note">Демонстрационная форма. Для приёма реальных заявок подключите endpoint и политику конфиденциальности в настройках проекта.</p> : <p className="form-note">Нажимая кнопку, вы соглашаетесь с обработкой персональных данных.</p>}
          {status.message && <p className={`form-status ${status.type}`} role="status">{status.message}</p>}
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div><Logo /><p>Цифровые решения, которые помогают бизнесу работать понятнее и эффективнее.</p></div>
        <div className="footer-nav"><span>НАВИГАЦИЯ</span>{navLinks.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</div>
        <div className="footer-nav"><span>НАПРАВЛЕНИЯ</span>{services.slice(0, 4).map((service) => <a key={service.number} href="#services">{service.title}</a>)}</div>
        <div className="footer-nav"><span>СВЯЗЬ</span>{site.telegramUrl ? <a href={site.telegramUrl} target="_blank" rel="noreferrer">Telegram ↗</a> : <span className="footer-muted">Добавьте Telegram</span>}{site.email ? <a href={`mailto:${site.email}`}>{site.email}</a> : <span className="footer-muted">Добавьте email</span>}</div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} {site.brandName}. Все права защищены.</span><span>Сделано с вниманием к деталям.</span></div>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <IntroStrip />
        <Services />
        <Solutions />
        <Cases />
        <Process />
        <WhyUs />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
