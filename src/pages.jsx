import React, { useState } from 'react';
import { services, processSteps, faqs, site } from './data/site.js';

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
    <Page eyebrow="УСЛУГИ" title="Услуги" intro="Подбираем решение под вашу задачу. Можно начать с одной услуги.">
      <div className="page-grid">
        {services.map((s) => <article className="page-card" key={s.title}><h2>{s.title}</h2><p>{s.description}</p><ul>{s.tags.map((t) => <li key={t}>{t}</li>)}</ul></article>)}
      </div>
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
  ['Клиенты ждут ответа', 'Вечерние и выходные заявки остаются без реакции.', 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18'],
  ['Вопросы повторяются', 'Сотрудники весь день называют цены, адрес и график.', 'M4 5h16v11H9l-5 4z'],
  ['Данные переносят руками', 'Из чатов в таблицы, из таблиц в CRM.', 'M4 8h13l-3-3M20 16H7l3 3'],
  ['Заявки теряются', 'Никто не помнит, кому и когда перезвонить.', 'M12 4 3 20h18zM12 10v4M12 17v.5'],
  ['Отчёты собирают часами', 'Цифры появляются, когда решать уже поздно.', 'M4 20h16M7 20v-7M12 20V6M17 20v-10'],
];

export function Signs({ onContact }) {
  const [on, setOn] = useState([]);
  const toggle = (i) => setOn(on.includes(i) ? on.filter((x) => x !== i) : [...on, i]);
  return (
    <div className="ev-block">
      <h2>5 признаков, что компании нужен ИИ</h2>
      <p>Отметьте то, что похоже на вас.</p>
      <ul className="ev-cells">
        {SIGNS.map(([title, text, icon], i) => <li key={title}><button type="button" aria-pressed={on.includes(i)} onClick={() => toggle(i)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg><strong>{title}</strong><small>{text}</small></button></li>)}
      </ul>
      <div className="ev-block-foot" aria-live="polite">
        <span>{on.length === 0 ? 'Пока ничего не отмечено' : `Отмечено ${on.length} из 5: ${on.length === 1 ? 'начните с одного процесса' : 'есть что автоматизировать'}`}</span>
        <button className="button button-dark" type="button" onClick={onContact}>Разобрать мой случай</button>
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
