import {
  activities, activityChoices, dateKey, formatDate, goal,
  readJournal, recentHistory, summarizeActivity, updateJournal,
} from './data.js';

const main = document.querySelector('main');
const status = document.querySelector('#status');
const navigation = [...document.querySelectorAll('nav a')];
const titles = { home: 'Home', goals: 'Goals', progress: 'Progress', healing: 'Healing Space' };
let page;
let today;
let timer;
let statusTimer;
let journal = { days: {}, goal: { stage: 0, paused: false }, showDemo: true };
let readFailed = false;

try {
  journal = readJournal();
} catch {
  readFailed = true;
}

function announce(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  statusTimer = setTimeout(() => { status.textContent = ''; }, 6500);
}

function save(update) {
  try {
    journal = updateJournal(update);
    return true;
  } catch {
    announce('Your changes could not be saved. Check that this browser allows local storage.');
    return false;
  }
}

function updateDay(change) {
  return save(current => {
    const previous = current.days[today] ?? {};
    return { ...current, days: { ...current.days, [today]: { ...previous, ...change(previous) } } };
  });
}

function escape(text) {
  const span = document.createElement('span');
  span.textContent = text ?? '';
  return span.innerHTML;
}

function heading(title, description, date = '') {
  return `<header class="page-heading">
    ${date ? `<p class="muted"><time datetime="${today}">${date}</time></p>` : ''}
    <h1 tabindex="-1">${title}</h1><p class="muted">${description}</p>
  </header>`;
}

function gardenContent() {
  const record = journal.days[today];
  const daysTended = Object.values(journal.days).filter(day => day.tended).length;
  const label = record?.rest ? 'Your garden is resting with you today.'
    : daysTended ? 'Your garden is growing with the care you record.'
      : 'Your garden is ready to grow with you.';
  const flowers = Math.min(daysTended, 3);
  return `<div><h2 id="garden-title">My little garden</h2><p>${label}</p></div>
    <div class="garden-art" aria-hidden="true">${[0, 1, 2].map(index =>
      `<span class="sprout">${index < flowers ? '<i></i>' : ''}</span>`).join('')}</div>`;
}

function activityFields(record) {
  return activities.map(([id, title]) => `<fieldset class="activity"${record.rest ? ' disabled' : ''}>
    <legend>${title}</legend>
    <div class="choices">${[...activityChoices, ['', 'Not recorded']].map(([value, label]) => `<label class="choice">
      <input type="radio" name="${id}" value="${value}"${(record.activities?.[id] ?? '') === value ? ' checked' : ''}>
      ${label}</label>`).join('')}</div>
  </fieldset>`).join('');
}

function choiceField(id, label, options, selected) {
  return `<div class="field"><label for="${id}">${label}</label>
    <select id="${id}" name="${id}"><option value="">Not answered</option>
    ${options.map(([value, text]) => `<option value="${value}"${String(selected ?? '') === String(value) ? ' selected' : ''}>${text}</option>`).join('')}
    </select></div>`;
}

function home() {
  const record = journal.days[today] ?? {};
  const checkIn = record.checkIn ?? {};
  const pain = Array.from({ length: 11 }, (_, value) => [value, value === 0 ? '0 (no pain)' : value === 10 ? '10 (worst imaginable)' : value]);
  const stage = goal.stages[journal.goal.stage];
  return heading('Today', 'Make space for what you were able to do today.',
    formatDate(today, { weekday: 'long', month: 'long', day: 'numeric' })) + `
    <div class="layout">
      <div class="stack">
        <section class="card tint garden" aria-labelledby="garden-title">${gardenContent()}</section>
        <section class="card" aria-labelledby="activities-title">
          <h2 id="activities-title">Today’s activities</h2>
          <p id="activities-hint" class="muted">There is no right or wrong answer. Choose Not recorded to leave an activity blank.</p>
          <form id="activities" aria-describedby="activities-hint">
            <label class="rest"><input type="checkbox" name="rest"${record.rest ? ' checked' : ''}> Today is a rest day</label>
            ${activityFields(record)}
            <button class="button" type="submit">Save activities</button>
          </form>
        </section>
      </div>
      <div class="stack">
        <section class="card" aria-labelledby="current-goal-title">
          <h2 id="current-goal-title">Current goal</h2>
          <p>${journal.goal.paused ? 'Paused · ' : ''}${stage}</p>
          <a class="secondary" href="#goals">View my goal</a>
        </section>
        <section class="card summary-card" aria-labelledby="check-in-title">
          <h2 id="check-in-title">Daily check-in</h2>
          <p class="muted">A moment to notice how you feel. Every answer is optional.</p>
          <details>
            <summary>${record.checkIn ? 'Edit today’s check-in' : 'Open today’s check-in'}</summary>
            <form id="check-in">
              ${choiceField('pain', 'Overall pain (0 to 10)', pain, checkIn.pain)}
              ${choiceField('sleep', 'Last night’s sleep', [['poor', 'Poor'], ['fair', 'Fair'], ['good', 'Good']], checkIn.sleep)}
              ${choiceField('fatigue', 'Fatigue', [['low', 'Low'], ['moderate', 'Moderate'], ['high', 'High']], checkIn.fatigue)}
              ${choiceField('mood', 'Mood', [['low', 'Low'], ['okay', 'Okay'], ['good', 'Good']], checkIn.mood)}
              <div class="field"><label for="reflection">Reflection (optional)</label>
                <textarea name="reflection" id="reflection" rows="3" maxlength="500">${escape(checkIn.reflection)}</textarea>
              </div>
              <button class="button" type="submit">Save check-in</button>
            </form>
          </details>
        </section>
      </div>
    </div>`;
}

function goals() {
  const { stage, paused } = journal.goal;
  return heading('My goal', 'Small steps toward something meaningful.') + `
    <section class="card" aria-labelledby="goal-name">
      <h2 id="goal-name">${goal.name}</h2>
      <p class="muted">Example goal · ${paused ? 'Paused' : 'Stage ' + (stage + 1) + ' of ' + goal.stages.length}</p>
      <ol class="stages">${goal.stages.map((title, index) => `<li${index === stage ? ' aria-current="step"' : ''}>
        <strong>${title}</strong><br><span class="muted">${index < stage ? 'Previous stage' : index === stage ? (paused ? 'Paused at this stage' : 'Current stage') : 'When you’re ready'}</span>
      </li>`).join('')}</ol>
      <div class="actions">
        ${!paused && stage < goal.stages.length - 1 ? '<button class="button" id="next-stage" type="button">Move to the next stage</button>' : ''}
        <button class="secondary" id="pause-goal" type="button">${paused ? 'Resume goal' : 'Pause goal'}</button>
      </div>
    </section>`;
}

function historyDescription(day) {
  return day.demo ? day.label + ' (demo data)' : day.label;
}

function progress() {
  const history = recentHistory(journal, today);
  const personal = history.filter(day => !day.demo);
  const ownActivities = personal.filter(day => day.kind === 'activity');
  const demoActivities = history.filter(day => day.demo && day.kind === 'activity');
  const painScores = personal.map(day => day.record?.checkIn?.pain).filter(Number.isFinite);
  const reflections = personal.filter(day => day.record?.checkIn?.reflection);
  const dateRange = formatDate(history[0].key) + ' to ' + formatDate(today);
  const useDemoTrend = ownActivities.length === 0 && demoActivities.length >= 2;
  const recorded = useDemoTrend ? demoActivities : ownActivities;
  const comparison = recorded.length >= 2
    ? `<p class="metric">${recorded[0].independent}/${recorded[0].reported} to ${recorded.at(-1).independent}/${recorded.at(-1).reported}</p>
       <p>${useDemoTrend ? 'Demo data · ' : ''}Activities done independently on the first and latest activity days.</p>`
    : '<p>Record activities on at least two days to compare your results.</p>';
  return heading('My progress', 'Review how daily activities change over time.') + `
    <div class="layout">
      <div class="stack progress-main">
        <section class="card" aria-labelledby="independence-title">
          <h2 id="independence-title">Daily activity independence</h2>${comparison}
        </section>
        <section class="card" aria-labelledby="calendar-title">
          <h2 id="calendar-title">Activity calendar</h2>
          <p class="muted">${dateRange}. The first number is activities done independently. The second is applicable activities recorded.</p>
          <ol class="history-grid" aria-hidden="true">${history.map(day => `<li data-kind="${day.kind}">
            <time datetime="${day.key}">${formatDate(day.key)}</time><span>${day.kind === 'activity' ? day.independent + '/' + day.reported : day.kind === 'rest' ? 'Rest' : day.kind === 'not-applicable' ? 'N/A' : '—'}${day.demo ? ' *' : ''}</span>
          </li>`).join('')}</ol>
          ${journal.showDemo ? '<p class="muted">* Demo data. Days without an entry are marked with a dash.</p>' : '<p class="muted">Days without an entry are marked with a dash.</p>'}
          <details class="summary-card">
            <summary>Read daily activity results</summary>
            <table>
              <caption>Daily activity results, ${dateRange}</caption>
              <thead><tr><th scope="col">Date</th><th scope="col">Activity result</th></tr></thead>
              <tbody>${history.map(day => `<tr><th scope="row"><time datetime="${day.key}">${formatDate(day.key)}</time></th>
                <td>${historyDescription(day)}${day.kind === 'activity' && ownActivities.includes(day) ?
                  `<ul>${activities.map(([id, name]) => `<li>${name} · ${activityChoices.find(([value]) => value === day.record.activities[id])?.[1] ?? 'Not recorded'}</li>`).join('')}</ul>` : ''}</td></tr>`).join('')}</tbody>
            </table>
          </details>
        </section>
      </div>
      <div class="stack progress-side">
        <section class="card summary-card" aria-labelledby="summary-title">
          <h2 id="summary-title">Care visit summary</h2>
          <p>Review your saved records and goal before an appointment. Demo history is excluded.</p>
          <details id="care-summary">
            <summary>Open care visit summary</summary>
            <p><strong>Period</strong> · ${dateRange}</p>
            <p><strong>Daily activities</strong> · ${ownActivities.length} ${ownActivities.length === 1 ? 'day' : 'days'} with activity records. ${ownActivities.length >= 2
              ? 'Independent activities changed from ' + ownActivities[0].independent + ' of ' + ownActivities[0].reported + ' to ' + ownActivities.at(-1).independent + ' of ' + ownActivities.at(-1).reported + '.'
              : 'There are too few activity records to report change.'}</p>
            <p><strong>Example goal</strong> · ${goal.stages[journal.goal.stage]}${journal.goal.paused ? ' (paused)' : ''}.</p>
            <p><strong>Pain</strong> · ${painScores.length ? 'Average ' + (painScores.reduce((sum, value) => sum + value, 0) / painScores.length).toFixed(1) + ' out of 10 across ' + painScores.length + ' check-in' + (painScores.length === 1 ? '' : 's') + '.' : 'No pain scores recorded.'}</p>
            <p><strong>Latest well-being entries</strong> · ${['sleep', 'fatigue', 'mood'].map(id => {
              const value = personal.findLast(day => day.record?.checkIn?.[id]);
              return id + ' ' + (value ? value.record.checkIn[id] + ' (' + formatDate(value.key) + ')' : 'not recorded');
            }).join(', ')}.</p>
            ${reflections.length ? `<h3>Latest reflection</h3><p class="note">${escape(reflections.at(-1).record.checkIn.reflection)}</p>` : ''}
            <button class="secondary" id="print-summary" type="button">Print care visit summary</button>
          </details>
        </section>
        <section class="card" aria-labelledby="demo-title">
          <h2 id="demo-title">Example history</h2>
          <p class="muted">Show 14 days of simulated entries alongside your own records.</p>
          <label class="rest"><input type="checkbox" id="demo-history"${journal.showDemo ? ' checked' : ''}> Show demo history</label>
        </section>
      </div>
    </div>`;
}

function healing() {
  return heading('Healing Space', 'Take a quiet moment whenever you need one.') + `
    <section class="card tint breath" aria-labelledby="breathing-title">
      <div><h2 id="breathing-title">A breathing pause</h2>
      <p>Follow the cues at a comfortable pace. You can stop at any time.</p></div>
      <p class="breath-step" role="status" id="breath-cue" aria-atomic="true">Ready when you are.</p>
      <button class="button" id="breathing" type="button">Start breathing pause</button>
    </section>`;
}

const pages = { home, goals, progress, healing };

function render({ focus = false } = {}) {
  const route = location.hash.slice(1);
  if (route === 'main-content' && page) return;
  const next = Object.hasOwn(pages, route) ? route : 'home';
  clearTimeout(timer);
  page = next;
  today = dateKey();
  main.innerHTML = pages[page]();
  document.title = titles[page] + ' | DayWell';
  navigation.forEach(link => {
    if (link.hash === '#' + page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (focus) {
    window.scrollTo(0, 0);
    main.querySelector('h1').focus({ preventScroll: true });
  }
}

function beginBreathing() {
  const button = document.querySelector('#breathing');
  const cue = document.querySelector('#breath-cue');
  const steps = ['Breathe in gently.', 'Breathe out slowly.'];
  let step = 0;
  clearTimeout(timer);
  if (button.dataset.running) {
    delete button.dataset.running;
    button.textContent = 'Start breathing pause';
    cue.textContent = 'Breathing pause stopped.';
    return;
  }
  button.dataset.running = 'true';
  button.textContent = 'Stop breathing pause';
  function showCue() {
    if (step === 6) {
      delete button.dataset.running;
      button.textContent = 'Start breathing pause';
      cue.textContent = 'Breathing pause complete.';
      return;
    }
    cue.textContent = steps[step % steps.length];
    timer = setTimeout(showCue, step % 2 ? 5000 : 4000);
    step += 1;
  }
  showCue();
}

function refreshGarden() {
  document.querySelector('.garden').innerHTML = gardenContent();
}

main.addEventListener('submit', event => {
  if (event.target.id !== 'activities' && event.target.id !== 'check-in') return;
  event.preventDefault();
  if (dateKey() !== today) {
    announce('A new day has started. Open the Home page again to enter today’s record.');
    return;
  }
  const fields = new FormData(event.target);
  if (event.target.id === 'activities') {
    const rest = fields.has('rest');
    const answers = Object.fromEntries(activities.map(([id]) => [id, fields.get(id)]).filter(([, value]) => value));
    const supportedActivity = Object.values(answers).some(answer => answer === 'independent' || answer === 'assisted');
    if (updateDay(previous => ({
      rest, activities: rest ? previous.activities : answers, tended: previous.tended || supportedActivity,
    }))) {
      refreshGarden();
      announce(rest ? 'Rest day saved. Your garden is resting with you.' :
        Object.keys(answers).length ? 'Activities saved. ' + summarizeActivity(journal.days[today]).label + '.' : 'No activities recorded for today.');
    }
    return;
  }
  const checkIn = Object.fromEntries([...fields].map(([key, value]) => [key, value.trim()]).filter(([, value]) => value));
  if (checkIn.pain !== undefined) checkIn.pain = Number(checkIn.pain);
  const hasAnswers = Object.keys(checkIn).length > 0;
  if (updateDay(previous => ({ checkIn: hasAnswers ? checkIn : undefined, tended: previous.tended || hasAnswers }))) {
    refreshGarden();
    event.target.closest('details').querySelector('summary').textContent =
      hasAnswers ? 'Edit today’s check-in' : 'Open today’s check-in';
    announce(hasAnswers ? 'Check-in saved.' : 'No check-in answers recorded for today.');
  }
});

main.addEventListener('change', event => {
  const { target } = event;
  if (target.name === 'rest') {
    document.querySelectorAll('.activity').forEach(field => { field.disabled = target.checked; });
  } else if (target.id === 'demo-history') {
    if (save(current => ({ ...current, showDemo: target.checked }))) {
      render();
      document.querySelector('#demo-history').focus();
      announce(target.checked ? 'Demo history is shown.' : 'Demo history is hidden.');
    } else {
      target.checked = !target.checked;
    }
  }
});

main.addEventListener('click', event => {
  const { id } = event.target;
  if (id === 'breathing') beginBreathing();
  if (id === 'print-summary') {
    document.body.classList.add('print-summary');
    try { window.print(); } finally { document.body.classList.remove('print-summary'); }
  }
  if (id !== 'pause-goal' && id !== 'next-stage') return;
  if (save(current => ({
    ...current,
    goal: id === 'pause-goal' ? { ...current.goal, paused: !current.goal.paused }
      : { ...current.goal, stage: Math.min(current.goal.stage + 1, goal.stages.length - 1) },
  }))) {
    render();
    (document.getElementById(id) ?? document.getElementById('pause-goal')).focus();
    announce(id === 'pause-goal' ? (journal.goal.paused ? 'Goal paused.' : 'Goal resumed.')
      : 'New stage saved. ' + goal.stages[journal.goal.stage] + '.');
  }
});

window.addEventListener('hashchange', () => render({ focus: true }));
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
navigation.forEach(link => link.addEventListener('click', () => {
  if (link.hash === location.hash) render({ focus: true });
}));
render();
if (readFailed) announce('Saved records could not be read in this browser.');
