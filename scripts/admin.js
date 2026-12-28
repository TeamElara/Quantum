'use strict';

(() => {
  const backend = globalThis.QuantumCloud;
  const $ = id => document.getElementById(id);
  const gate = $('admin-gate');
  const dashboard = $('admin-dashboard');
  const login = $('admin-login');
  const logout = $('admin-logout');
  const learnerList = $('learner-list');
  const detailBody = $('detail-body');
  const detailTitle = $('detail-title');
  const detailStatus = $('detail-status');
  const pageSize = 25;
  const dates = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  let owner;
  let search = '';
  let offset = 0;
  let selected;
  let listRequest = 0;
  let detailRequest = 0;

  const when = value => value ? dates.format(new Date(value)) : '—';
  const course = id => `${id[0].toUpperCase()}${id.slice(1)}`;
  const clipName = url => url.split('/').pop()?.split('?')[0] || 'Video';
  const duration = ms => {
    const seconds = Math.floor(ms / 1000);
    return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`;
  };

  function element(tag, text, className) {
    const item = document.createElement(tag);
    if (text !== undefined) item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function showGate(message, allowLogin = false) {
    dashboard.hidden = true;
    gate.hidden = false;
    $('gate-message').textContent = message;
    login.hidden = !allowLogin;
  }

  function renderRows(id, items, empty, buildRow) {
    $(id).replaceChildren(...(items.length ? items.map(buildRow) : [element('li', empty, 'muted')]));
  }

  function eventRow(title, timestamp) {
    const row = element('li');
    row.append(element('strong', title), element('time', when(timestamp), 'detail-time'));
    return row;
  }

  function videoRow(item) {
    const row = element('li', undefined, 'watch-row');
    const label = item.title || clipName(item.video);
    const percent = item.duration_ms ? Math.min(100, Math.floor(100 * item.viewed_ms / item.duration_ms)) : null;
    row.append(element('strong', label), element('span', percent === null ? 'At least 80%' : `${percent}%`));
    if (percent !== null) {
      const bar = element('progress');
      bar.max = 100;
      bar.value = percent;
      bar.setAttribute('aria-label', `${label} watched`);
      row.append(bar);
    }
    const location = `${course(item.course)} · Day ${item.day}${item.lecture ? `, Lecture ${item.lecture}` : ''}`;
    const time = percent === null ? '' : ` · ${duration(item.viewed_ms)} of ${duration(item.duration_ms)}`;
    row.append(element('span', `${location}${time} · ${when(item.at)}`, 'secondary'));
    return row;
  }

  function resetDetail() {
    detailRequest++;
    selected = undefined;
    detailBody.hidden = true;
    detailTitle.textContent = 'Learner details';
    detailStatus.textContent = 'Select a learner to see their activity.';
    for (const id of ['detail-email', 'detail-joined', 'detail-login', 'activity-logins',
      'activity-enrollments', 'activity-videos', 'activity-lectures']) $(id).replaceChildren();
  }

  function clearDashboard() {
    resetDetail();
    learnerList.replaceChildren();
    for (const metric of ['accounts', 'enrolled', 'videos']) $(`metric-${metric}`).textContent = '0';
    $('learner-count').textContent = '';
  }

  async function loadDetail(learner) {
    const version = ++detailRequest;
    selected = learner;
    for (const button of learnerList.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.id === learner.id));
    detailTitle.textContent = learner.name || learner.email || 'Learner';
    detailBody.hidden = true;
    detailStatus.textContent = 'Loading activity…';
    try {
      const activity = await backend.adminLearnerActivity(learner.id);
      if (version !== detailRequest) return;
      $('detail-email').textContent = learner.email || '';
      $('detail-joined').textContent = when(learner.joined_at);
      $('detail-login').textContent = when(learner.last_sign_in_at);
      renderRows('activity-logins', activity.logins, 'No separate sign-in log entries available.', time => eventRow('Signed in', time));
      renderRows('activity-enrollments', activity.enrollments, 'No course enrollments yet.', e => eventRow(course(e.course), e.at));
      renderRows('activity-videos', activity.videos, 'No video progress recorded yet.', videoRow);
      renderRows('activity-lectures', activity.lectures, 'No lectures checked off yet.', e => eventRow(`${course(e.course)} · Day ${e.day}, Lecture ${e.lecture}`, e.at));
      detailStatus.textContent = '';
      detailBody.hidden = false;
      detailTitle.focus({ preventScroll: innerWidth > 740 });
    } catch (error) {
      if (version !== detailRequest) return;
      if (error.code === '42501') {
        clearDashboard();
        showGate('This page is unavailable for this account.');
      }
      else detailStatus.textContent = 'Could not load this learner’s activity. Select the learner again to retry.';
    }
  }

  async function loadLearners(refreshDetail = false) {
    const version = ++listRequest;
    const message = $('learner-empty');
    if (!dashboard.hidden) message.textContent = 'Loading learners…';
    try {
      const report = await backend.adminLearners(search, offset);
      if (version !== listRequest) return;
      gate.hidden = true;
      dashboard.hidden = false;
      for (const metric of ['accounts', 'enrolled', 'videos']) $(`metric-${metric}`).textContent = report[metric];
      $('learner-count').textContent = `${report.total} ${report.total === 1 ? 'learner' : 'learners'}`;
      message.textContent = report.learners.length ? '' : search ? 'No learners match that search.' : 'Learners will appear after their first sign-in.';
      learnerList.replaceChildren(...report.learners.map(learner => {
        const row = element('li');
        const button = element('button', undefined, 'learner-button');
        button.type = 'button';
        button.dataset.id = learner.id;
        button.setAttribute('aria-pressed', String(selected?.id === learner.id));
        button.append(element('strong', learner.name || learner.email || 'Learner'));
        if (learner.name && learner.email) button.append(element('span', learner.email, 'secondary'));
        button.append(element('span', `${learner.courses} enrolled · ${learner.lectures} lectures checked off`, 'secondary'));
        button.addEventListener('click', () => void loadDetail(learner));
        row.append(button);
        return row;
      }));
      $('learner-pagination').hidden = offset === 0 && report.total <= pageSize;
      $('learner-prev').disabled = offset === 0;
      $('learner-next').disabled = offset + pageSize >= report.total;
      $('learner-page').textContent = `${Math.min(offset + 1, report.total)}–${Math.min(offset + pageSize, report.total)}`;
      if (refreshDetail && selected) {
        const learner = report.learners.find(item => item.id === selected.id);
        if (learner) void loadDetail(learner);
        else resetDetail();
      }
    } catch (error) {
      if (version !== listRequest) return;
      if (error.code === '42501') {
        clearDashboard();
        showGate('This page is unavailable for this account.');
      } else if (dashboard.hidden) showGate('Could not check access. Refresh this page to try again.');
      else message.textContent = 'Could not refresh the list. Try again.';
    }
  }

  login.addEventListener('click', async () => {
    login.disabled = true;
    try { await backend.signIn(); }
    catch (error) { $('gate-message').textContent = error.message; }
    finally { login.disabled = false; }
  });
  logout.addEventListener('click', async () => {
    try { await backend.signOut(); }
    catch { showGate('Could not sign out. Try again.'); }
  });
  $('admin-refresh').addEventListener('click', () => void loadLearners(true));
  $('learner-search').addEventListener('submit', event => {
    event.preventDefault();
    search = $('learner-query').value.trim();
    offset = 0;
    resetDetail();
    void loadLearners();
  });
  $('learner-prev').addEventListener('click', () => { offset = Math.max(0, offset - pageSize); resetDetail(); void loadLearners(); });
  $('learner-next').addEventListener('click', () => { offset += pageSize; resetDetail(); void loadLearners(); });

  if (!backend?.configured) {
    showGate('Sign-in is unavailable right now.');
    return;
  }
  window.addEventListener('cloudaccount', () => {
    const id = backend.user?.id ?? null;
    if (id === owner) return;
    owner = id;
    listRequest++;
    clearDashboard();
    logout.hidden = !id;
    search = '';
    offset = 0;
    $('learner-query').value = '';
    if (!id) showGate('Sign in with an authorized team account.', true);
    else {
      showGate('Checking your access…');
      void loadLearners();
    }
  });
  backend.start();
})();
