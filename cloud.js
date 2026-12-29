import { createClient } from '@supabase/supabase-js';

const config = globalThis.QuantumConfig;
const client = config?.url && config?.key
  ? createClient(config.url, config.key, { auth: { flowType: 'pkce', detectSessionInUrl: false } })
  : null;
const contentCache = new Map();
const captionUrls = new Map();
const returnKey = 'quantum-in-four:after-google';
const returnPageKey = 'quantum-in-four:sign-in-page';
let user = null;
let loading = Boolean(client);
let accountError = false;
let enrollments = new Map();
let expiryTimer;
let progress = new Set();
let pending = new Map();
let generation = 0;
let request = 0;
let flushing = false;
let writeError = false;

const activityKey = ({ course_id, position, task }) => JSON.stringify([course_id, position, task]);
const contentKey = (course, resource) => `${course}/${resource}`;
const queueKey = id => `quantum-in-four:pending:${config.url}:${id}`;
const signal = name => window.dispatchEvent(new Event(name));
const enrollmentDeadline = course => enrollments.get(course) ?? null;
const isEnrolled = course => enrollmentDeadline(course) > Date.now();
const hasExpired = course => enrollments.has(course) && !isEnrolled(course);

function watchEnrollmentDeadlines() {
  clearTimeout(expiryTimer);
  const now = Date.now();
  const deadline = Math.min(...[...enrollments.values()].filter(value => value > now));
  if (!Number.isFinite(deadline)) return;
  expiryTimer = setTimeout(() => {
    if (Date.now() >= deadline) {
      clearContent();
      signal('cloudaccount');
      void syncAccount();
    }
    watchEnrollmentDeadlines();
  }, Math.min(deadline - now, 2_147_483_647));
}

function clearContent() {
  contentCache.clear();
  for (const [media, url] of captionUrls) {
    URL.revokeObjectURL(url);
    delete media.captions;
  }
  captionUrls.clear();
}

function cachedContent(course, resource) {
  const item = contentCache.get(contentKey(course, resource));
  return item && (item.preview || isEnrolled(course)) ? item.payload : null;
}

function setCaption(media, text) {
  if (!media || typeof text !== 'string' || captionUrls.has(media)) return;
  const url = URL.createObjectURL(new Blob([text], { type: 'text/vtt' }));
  captionUrls.set(media, url);
  media.captions = url;
}

function getPending(id) {
  try {
    const saved = JSON.parse(localStorage.getItem(queueKey(id)) ?? '[]');
    return new Map(saved.filter(item => item.user_id === id).map(item => [activityKey(item), item]));
  } catch {
    return new Map();
  }
}

function savePending() {
  try {
    localStorage.setItem(queueKey(user.id), JSON.stringify([...pending.values()]));
  } catch {
    // In a browser that disables storage, pending writes can still retry until the tab closes.
  }
}

function canSyncProgress({ course_id, position, task }) {
  if (!hasExpired(course_id)) return true;
  if (position === 1 && ['lecture-1', 'lecture-1-answered'].includes(task)) return true;
  return position === (course_id === 'beginner' ? 1 : 2) && task === 'topic-notes-1-read';
}

async function flushProgress() {
  if (!user || !pending.size || flushing) return;
  const version = generation;
  flushing = true;
  try {
    while (generation === version && pending.size) {
      for (const [key, row] of pending) {
        if (!canSyncProgress(row)) {
          pending.delete(key);
          progress.delete(key);
        }
      }
      const batch = [...pending.entries()].slice(0, 50);
      if (!batch.length) {
        savePending();
        break;
      }
      const { error } = await client.from('learning_progress').upsert(batch.map(([, row]) => row), {
        onConflict: 'user_id,course_id,position,task',
        ignoreDuplicates: true,
      });
      if (generation !== version) return;
      if (error) throw error;
      for (const [key] of batch) pending.delete(key);
      savePending();
    }
    if (generation === version) writeError = false;
  } catch {
    if (generation === version) writeError = true;
  } finally {
    if (generation === version) {
      flushing = false;
      signal('cloudprogress');
    }
  }
}

async function readProgress() {
  const records = new Set();
  const pageSize = 500;
  for (let first = 0;; first += pageSize) {
    const { data, error } = await client.from('learning_progress').select('course_id,position,task')
      .order('course_id').order('position').order('task').range(first, first + pageSize - 1);
    if (error) throw error;
    for (const row of data) records.add(activityKey(row));
    if (data.length < pageSize) return records;
  }
}

async function syncAccount() {
  if (!user) return;
  const version = generation;
  const sequence = ++request;
  try {
    const [result, latest] = await Promise.all([
      client.from('course_enrollments').select('course_id,expires_at'),
      readProgress(),
    ]);
    if (result.error) throw result.error;
    if (version !== generation || sequence !== request) return;
    const incoming = new Map(result.data.map(row => [row.course_id, Date.parse(row.expires_at)]));
    const changed = incoming.size !== enrollments.size || [...incoming].some(([id, expiry]) => expiry !== enrollments.get(id));
    if (changed) clearContent();
    enrollments = incoming;
    watchEnrollmentDeadlines();
    // Completed items are append-only. Keep any successful writes made during this fetch.
    progress = new Set([...progress, ...latest, ...pending.keys()]);
    const announceAccount = loading || accountError || changed;
    loading = false;
    accountError = false;
    if (announceAccount) signal('cloudaccount');
    signal('cloudprogress');
    void flushProgress();
  } catch {
    if (version !== generation || sequence !== request) return;
    loading = false;
    accountError = true;
    signal('cloudaccount');
    signal('cloudprogress');
  }
}

function receiveSession(session) {
  const next = session?.user ?? null;
  if (next?.id === user?.id && !loading) return;
  if (next && next.id === user?.id) return;
  generation++;
  user = next;
  loading = Boolean(user);
  accountError = false;
  writeError = false;
  flushing = false;
  clearContent();
  enrollments = new Map();
  watchEnrollmentDeadlines();
  pending = user ? getPending(user.id) : new Map();
  progress = new Set(pending.keys());
  signal('cloudaccount');
  if (user) void syncAccount();
}

function start() {
  if (!client) return;
  client.auth.onAuthStateChange((event, session) => {
    if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
      // Supabase may hold the auth lock while callbacks run.
      setTimeout(() => receiveSession(session), 0);
    }
  });

  const resume = () => { if (document.visibilityState === 'visible') void syncAccount(); };
  window.addEventListener('online', resume);
  document.addEventListener('visibilitychange', resume);
}

function signInRedirect() {
  if (!client) throw new Error('Sign-in is waiting for the Supabase project configuration.');
  try {
    sessionStorage.setItem(returnKey, location.hash);
    sessionStorage.setItem(returnPageKey, location.pathname.endsWith('/admin.html') ? 'admin.html' : 'index.html');
  } catch { /* Return to the courses if storage is unavailable. */ }
  return new URL('auth-callback.html', location.href).href;
}

async function signIn() {
  const redirectTo = signInRedirect();
  const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
  if (error) throw new Error('Google sign-in could not start. Please try again.');
}

async function signInWithEmail(email) {
  const emailRedirectTo = signInRedirect();
  const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo } });
  if (!error) return;
  if (error.status === 429) {
    throw new Error('Please wait before requesting another sign-in link, or continue with Google.');
  }
  throw new Error('Could not send a sign-in link to this address. Check the address or continue with Google.');
}

async function completeSignIn() {
  if (!client) throw new Error('The Supabase project is missing from this build.');
  const address = new URL(location.href);
  const code = address.searchParams.get('code');
  if (!code) throw new Error('Sign-in did not finish. Return to the site and try again.');
  const { error } = await client.auth.exchangeCodeForSession(code);
  if (error) throw new Error('This sign-in link could not be completed. Return to the site and sign in again.');
  let hash = '';
  let page = 'index.html';
  try {
    hash = sessionStorage.getItem(returnKey) ?? '';
    if (sessionStorage.getItem(returnPageKey) === 'admin.html') page = 'admin.html';
    sessionStorage.removeItem(returnKey);
    sessionStorage.removeItem(returnPageKey);
  } catch { /* A fresh session can safely go to the course list. */ }
  const target = new URL(page, address);
  if (page === 'index.html') target.hash = /^#[a-z0-9/_-]+$/i.test(hash) ? hash : '#courses';
  location.replace(target.href);
}

async function signOut() {
  const { error } = await client.auth.signOut({ scope: 'local' });
  if (error) throw new Error('Could not sign out. Please try again.');
  receiveSession(null);
}

async function recordVideoProgress(details) {
  if (user?.id !== details.p_user_id) return;
  const { error } = await client.rpc('save_video_progress', details);
  if (error) throw error;
}

async function adminRequest(operation, args) {
  if (!user) throw new Error('Sign in to view the learner dashboard.');
  const version = generation;
  const { data, error } = await client.rpc(operation, args);
  if (version !== generation) throw new Error('Your session changed.');
  if (error) throw error;
  return data;
}

async function enrollBeginner() {
  if (!user || loading || accountError) throw new Error('Sign in to enroll in Beginner.');
  const version = generation;
  const { error } = await client.rpc('enroll_in_beginner');
  if (version !== generation) return false;
  if (error) {
    if (error.message === 'Course access has expired') {
      await syncAccount();
      throw new Error('Your two-month access period has ended.');
    }
    throw new Error('Could not save your enrollment. Please try again.');
  }
  // Fetch the actual server deadline after enrolling.
  await syncAccount();
  if (version !== generation || !isEnrolled('beginner')) return false;
  signal('enrolchange');
  return true;
}

async function loadContent(course, resource) {
  if (!user || loading || accountError) throw new Error('Sign in to open this material.');
  const cached = cachedContent(course, resource);
  if (cached) return cached;
  const key = contentKey(course, resource);
  const version = generation;
  const { data, error } = await client.from('course_content').select('payload,preview')
    .eq('course_id', course).eq('resource', resource).maybeSingle();
  if (version !== generation) throw new Error('Your session changed. Please try again.');
  if (error) throw new Error('Could not load the course material. Please try again.');
  if (!data || (!data.preview && !isEnrolled(course))) {
    if (hasExpired(course)) throw new Error('Your two-month access period has ended.');
    throw new Error('This material is unavailable for your account.');
  }
  const [kind, dayOrChapter, lecture] = resource.split('/');
  if (kind === 'lecture' || kind === 'lecture-written') {
    setCaption(lectureMedia[`${course}/${dayOrChapter}/${lecture}`], data.payload.captions);
  } else if (kind === 'chapter' && data.payload.captions) {
    const media = chapterMedia[`${course}/${dayOrChapter}`];
    for (const [section, captions] of Object.entries(data.payload.captions)) {
      captions.forEach((text, index) => setCaption(media?.[section]?.[index], text));
    }
  }
  contentCache.set(key, data);
  return data.payload;
}

async function signedLectureMedia(course, day, lecture) {
  if (!user) throw new Error('Sign in to watch this video.');
  const version = generation;
  const { data, error } = await client.functions.invoke('course-media', { body: { course, day, lecture } });
  if (version !== generation) throw new Error('Your session changed. Please sign in again.');
  if (error) {
    const status = error.context?.status;
    if (status === 401 || status === 403) throw new Error('This video is unavailable for your account.');
    if (status === 404) throw new Error('This video has not been uploaded yet.');
    throw new Error('Could not load this video.');
  }
  return data;
}

// Is Qubit's server there? It turns this request down, but only if it exists.
const qubitAnswers = () => fetch(new URL('/functions/v1/qubit', config.url)).then((response) => response.status === 405, () => false);

// Qubit's server checks who is asking, so the learner's session goes with the question
async function askQubit(body, signal) {
  const { data } = await client.auth.getSession();
  if (!data.session) throw new Error('Sign in to ask Qubit.');
  return fetch(new URL('/functions/v1/qubit', config.url), {
    method: 'POST',
    headers: { Authorization: `Bearer ${data.session.access_token}`, apikey: config.key, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
}

function markComplete(course, position, task) {
  if (!user) return;
  const row = { user_id: user.id, course_id: course, position: Number(position), task };
  if (!canSyncProgress(row)) return;
  const key = activityKey(row);
  if (progress.has(key)) return;
  progress.add(key);
  pending.set(key, row);
  savePending();
  void flushProgress();
}

globalThis.QuantumCloud = {
  get configured() { return Boolean(client); },
  get user() { return user; },
  get loading() { return loading; },
  get accountError() { return accountError; },
  get writeError() { return writeError; },
  start, signIn, signInWithEmail, completeSignIn, signOut, enrollBeginner, syncAccount, loadContent, markComplete, askQubit, qubitAnswers,
  recordVideoProgress, signedLectureMedia,
  adminLearners: (search, offset) => adminRequest('admin_learners', { p_search: search, p_offset: offset }),
  adminLearnerActivity: id => adminRequest('admin_learner_activity', { p_user_id: id }),
  isEnrolled, enrollmentDeadline,
  completed: (course, position, task) => progress.has(activityKey({ course_id: course, position: Number(position), task })),
  content: cachedContent,
};
