import React, { useEffect, useRef, useState } from 'react';
import { Wave } from './pages.jsx';
import './hero.css';

// примеры сценариев: [время, событие, подробности]
const SCENARIOS = [
  ['Запись клиента', [
    ['21:47', 'Клиент пишет в Telegram', '«Можно записаться на завтра?»'],
    ['21:47', 'Бот предлагает время', 'Клиент выбирает 15:30'],
    ['21:48', 'Запись попадает в CRM', 'Услуга, время и контакт уже заполнены'],
    ['21:48', 'Администратор получает уведомление', 'Переписывать ничего не нужно'],
    ['13:30', 'Клиенту уходит напоминание', 'За два часа до визита'],
  ]],
  ['Заявка с сайта', [
    ['10:12', 'Приходит заявка с сайта', 'Имя, контакт и задача'],
    ['10:12', 'AI определяет тему', 'И выбирает нужного менеджера'],
    ['10:12', 'Клиент получает ответ', '«Заявку приняли, скоро свяжемся»'],
    ['10:13', 'Создаётся задача в CRM', 'Со сроком первого звонка'],
    ['10:43', 'Менеджеру приходит напоминание', 'Если он ещё не позвонил'],
  ]],
  ['Утренний отчёт', [
    ['08:00', 'Данные собираются сами', 'Из CRM, таблиц и кассы'],
    ['08:00', 'Цифры сводятся вместе', 'Заявки, записи и выручка'],
    ['08:01', 'AI отмечает изменения', 'Например, где стало меньше заявок'],
    ['08:01', 'Отчёт приходит в Telegram', 'До начала рабочего дня'],
  ]],
];

export default function Hero({ onContact }) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [tab, setTab] = useState(0);
  const [done, setDone] = useState(calm ? 9 : 0);
  const [seen, setSeen] = useState(true);
  const ref = useRef(null);
  useEffect(() => {   // вне экрана пример не крутится
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const [held, setHeld] = useState(false);
  const steps = SCENARIOS[tab][1];
  const finished = done >= steps.length;

  useEffect(() => {
    if (calm || !seen || (finished && held)) return undefined;
    const id = setTimeout(() => {
      if (finished) setTab((tab + 1) % SCENARIOS.length);
      setDone(finished ? 0 : done + 1);
    }, finished ? 3500 : done ? 1100 : 600);
    return () => clearTimeout(id);
  }, [tab, done, finished, calm, seen, held]);

  const glow = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <section ref={ref} className="ev-hero" id="top" onPointerMove={glow}>
      <div className="container ev-layout">
        <div>
          <h1 aria-label="Убираем рутину из бизнеса">
            <span aria-hidden="true"><Wave text="Убираем" /> <s><Wave text="рутину" /></s><br /><Wave text="из бизнеса" /></span>
          </h1>
          <p className="ev-lead">Настраиваем ботов и связки сервисов, чтобы заявки принимались, клиенты записывались, а отчёты приходили без ручной работы.</p>
          <div className="ev-actions">
            <button className="button button-dark" type="button" onClick={onContact}>Обсудить проект</button>
            <a className="button button-outline" href="#calculator">Посчитать выгоду</a>
          </div>
          <p className="ev-note">Боты в Telegram и VK, AI-помощники, сайты для заявок.</p>
        </div>
        <div className="ev-flow" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
          <div className="ev-tabs">
            {SCENARIOS.map(([name], i) => <button key={name} type="button" aria-pressed={i === tab} onClick={() => { setTab(i); setDone(calm ? 9 : 0); }}>{name}</button>)}
          </div>
          <ol>
            {steps.map(([time, title, text], i) => (
              <li key={title} className={i < done ? 'is-done' : i === done ? 'is-now' : ''}>
                <time>{time}</time><span className="ev-dot" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M2.5 6.2 5 8.7l4.5-5.2" /></svg></span>
                <div><strong>{title}</strong><small>{text}</small></div>
              </li>
            ))}
          </ol>
          <p className="ev-status"><b>{finished ? 'Готово без ручной работы' : 'Выполняется…'}</b><span>Пример сценария</span></p>
        </div>
      </div>
    </section>
  );
}
