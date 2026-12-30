import React, { useState } from 'react';
import { aiServices, devServices, processSteps, faqs, site } from './data/site.js';

export function Wave({ text }) {
  return text.split(' ').map((word, i) => <React.Fragment key={i}>{i > 0 && ' '}<span className="word">{[...word].map((c, j) => <span className="ch" key={j}>{c}</span>)}</span></React.Fragment>);
}

function Page({ eyebrow, title, intro, children }) {
  return (
    <section className="page">
      <div className="container">
        <span className="eyebrow">EVOL / {eyebrow}</span>
        <h1 aria-label={title}><span aria-hidden="true"><Wave text={title} /></span></h1>
        <p className="page-intro">{intro}</p>
        {children}
      </div>
    </section>
  );
}

const Discuss = ({ onClick }) => <button className="button button-dark" type="button" onClick={onClick}>Обсудить проект</button>;

export function ServicesPage({ onContact }) {
  return (
    <Page eyebrow="УСЛУГИ" title="Услуги" intro="Разработка под ключ. Нажмите на услугу, чтобы оставить заявку. Точную цену назовём после разбора задачи.">
      <div className="price-grid services-list">
        {devServices.map(([title, price]) => <button type="button" className="price-card" key={title} onClick={() => onContact(title)}><strong>{title}</strong><span>Оставить заявку</span><b>{price}</b></button>)}
      </div>
      <p className="price-note">Цены не являются публичной офертой.</p>
      <Discuss onClick={onContact} />
    </Page>
  );
}

export function AboutPage({ onContact }) {
  return (
    <Page eyebrow="О НАС" title="Как мы работаем" intro="Помогаем бизнесу развиваться: вникаем в задачу, работаем прозрачно и остаёмся на связи после запуска.">
      <div className="page-grid">
        {processSteps.map((s) => <article className="page-card" key={s.title}><h2>{s.title}</h2><p>{s.text}</p></article>)}
      </div>
      <Discuss onClick={onContact} />
    </Page>
  );
}

export function FaqPage({ onContact }) {
  return (
    <Page eyebrow="FAQ" title="Частые вопросы" intro="Коротко о том, что спрашивают чаще всего.">
      {faqs.map((f, i) => <details key={f.question} open={i === 0}><summary>{f.question}</summary><p>{f.answer}</p></details>)}
      <Discuss onClick={onContact} />
    </Page>
  );
}

export function ContactsPage({ children }) {
  const links = [['Telegram', site.telegramUrl], ['ВКонтакте', site.vkUrl], [site.email, site.email && 'mailto:' + site.email]].filter(([, url]) => url);
  return (
    <Page eyebrow="КОНТАКТЫ" title="Свяжитесь с нами" intro="Расскажите о задаче, и мы обсудим подходящее решение.">
      {links.length > 0 && <div className="contact-links">{links.map(([name, url]) => <a className="button button-outline" key={url} href={url}>{name}</a>)}</div>}
      {children}
    </Page>
  );
}

export function Calculator({ onContact }) {
  const [v, setV] = useState({ people: 3, hours: 2, rate: 400, share: 50 });
  const month = v.people * v.hours * 21;
  const saved = Math.round(month * v.share / 100);
  const money = (n) => Math.round(n).toLocaleString('ru-RU') + ' ₽';
  const fields = [
    ['people', 'Сотрудников занято рутиной', 1, 30, 1],
    ['hours', 'Часов рутины в день у каждого', 0.5, 8, 0.5],
    ['rate', 'Стоимость часа работы, ₽', 200, 3000, 50],
    ['share', 'Какую часть можно автоматизировать, %', 10, 80, 5],
  ];
  return (
    <section className="section calc" id="calculator">
      <div className="container">
        <h2>Сколько стоит <em>ваша рутина?</em></h2>
        <p className="page-intro">Подвигайте ползунки и посмотрите на свои цифры.</p>
        <div className="calc-grid">
          <div className="calc-box">
            {fields.map(([key, label, min, max, step]) => <label key={key}><span>{label}<b>{v[key]}</b></span><input type="range" min={min} max={max} step={step} value={v[key]} onChange={(e) => setV({ ...v, [key]: Number(e.target.value) })} /></label>)}
          </div>
          <div className="calc-box" aria-live="polite">
            <span>Рутина обходится в месяц</span><strong>{money(month * v.rate)}</strong>
            <span>Можно освободить в месяц</span><strong>{saved} ч и {money(saved * v.rate)}</strong>
            <small>Расчёт по вашим цифрам за 21 рабочий день, а не обещание результата.</small>
            <button className="button button-dark" type="button" onClick={onContact}>Разобрать мой процесс</button>
          </div>
        </div>
      </div>
    </section>
  );
}

export const CONSENT_VERSION = '2026-12-27';

export function ConsentPage() {
  const { name, inn, address, email } = site.operator;
  const v = (value, label) => value || <mark>[{label}]</mark>;
  return (
    <section className="page legal">
      <div className="container">
        <h1>Согласие на обработку персональных данных</h1>
        <p>Редакция от 27.12.2026</p>
        <p>Отмечая галочку согласия и отправляя форму на этом сайте, я свободно, своей волей и в своём интересе даю согласие на обработку моих персональных данных оператору: {v(name, 'ФИО ИП / самозанятого или название компании')}, ИНН {v(inn, 'ИНН')}, адрес: {v(address, 'адрес')} (далее — Оператор).</p>
        <h2>Цель обработки</h2>
        <p>Рассмотреть мою заявку, связаться со мной, проконсультировать и подготовить предложение по услугам.</p>
        <h2>Перечень данных</h2>
        <p>Имя; контакт для связи (телефон, email или имя пользователя в Telegram); выбранное направление; сведения, указанные мной в описании задачи.</p>
        <h2>Действия с данными</h2>
        <p>Сбор, запись, систематизация, накопление, хранение, уточнение, извлечение, использование, блокирование, удаление и уничтожение, с использованием средств автоматизации и без них. Распространение данных не осуществляется.</p>
        <h2>Срок действия</h2>
        <p>До достижения цели обработки, но не более одного года с даты отправки заявки, либо до отзыва согласия.</p>
        <h2>Как отозвать согласие</h2>
        <p>Согласие можно отозвать в любой момент письмом на {v(email, 'email для обращений')}. После отзыва Оператор прекращает обработку и уничтожает данные в срок до 30 дней, если у него нет иного законного основания их обрабатывать.</p>
      </div>
    </section>
  );
}

const SIGNS = [
  ['Клиенты пишут вечером, а ответ получают только утром?', 'ИИ-чат-бот'],
  ['Сотрудники весь день отвечают на одни и те же вопросы?', 'ИИ-ассистент'],
  ['Переносите данные из документов в таблицы вручную?', 'Распознавание документов'],
  ['Не знаете, почему клиенты отказываются после звонка?', 'Речевая аналитика'],
  ['Отчёты приходится собирать часами?', 'ИИ-аналитика'],
];

export function Signs({ onContact }) {
  const [answers, setAnswers] = useState({});
  const fit = SIGNS.filter((_, i) => answers[i]);
  const answered = Object.keys(answers).length;
  const price = (name) => aiServices.find(([title]) => title === name)[1];
  return (
    <div className="ev-block">
      <h2>5 признаков, что компании нужен ИИ</h2>
      <p>Ответьте «Да» или «Нет», и мы покажем, что вам подойдёт.</p>
      <ul className="quiz">
        {SIGNS.map(([question], i) => <li key={question}><span>{question}</span><div role="group" aria-label={question}>{[['Да', true], ['Нет', false]].map(([label, value]) => <button type="button" key={label} aria-pressed={answers[i] === value} onClick={() => setAnswers({ ...answers, [i]: value })}>{label}</button>)}</div></li>)}
      </ul>
      <div className="quiz-result" aria-live="polite">
        <div className="quiz-bar"><i style={{ width: `${answered * 20}%` }} /></div>
        {fit.length > 0
          ? <><strong>Вам подойдёт:</strong><ul>{fit.map(([, name]) => <li key={name}>{name}, {price(name)}</li>)}</ul></>
          : <strong>{answered === 5 ? 'Пока ИИ может подождать. Если сомневаетесь, обсудим.' : `Отвечено ${answered} из 5`}</strong>}
        <button className="button button-dark" type="button" onClick={() => onContact(fit[0]?.[1])}>Обсудить задачу</button>
      </div>
    </div>
  );
}

const PLANS = [
  ['Пилот', 'Один процесс, например ответы на частые вопросы.'],
  ['Рабочее решение', 'ИИ-помощник с вашей базой знаний и приёмом заявок.'],
  ['Комплекс', 'Несколько процессов, связки сервисов и отчёты.'],
];

export function AiPrice({ onContact }) {
  return (
    <div className="ev-block">
      <h2>Сколько стоит внедрение ИИ</h2>
      <p>Зависит от числа процессов, нужных интеграций и объёма ваших материалов.</p>
      <div className="ev-plans">
        {PLANS.map(([name, text], i) => <article key={name}><h3>{name}</h3><p>{text}</p><b>{site.aiPrices[i] || 'Цена после разбора'}</b></article>)}
      </div>
      <p>Отдельно оплачиваются нейросеть и сервер: расходы зависят от нагрузки.</p>
      <button className="button button-dark" type="button" onClick={onContact}>Рассчитать стоимость</button>
    </div>
  );
}
