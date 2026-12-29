'use strict';

const account = document.querySelector('#account');
const profileForm = document.querySelector('#profile-form');
const nickname = document.querySelector('#nickname');
const pin = document.querySelector('#pin');
const accountError = document.querySelector('#account-error');
const submitAccount = document.querySelector('#account-submit');
const switchMode = document.querySelector('#switch-mode');
const cloudSignIn = document.querySelector('#cloud-sign-in');
const googleLogin = document.querySelector('#google-login');
const emailForm = document.querySelector('#email-sign-in');
const emailLogin = document.querySelector('#email-login');
const emailAddress = document.querySelector('#sign-in-email');
const accountStatus = document.querySelector('#account-status');
const reminderConsent = document.querySelector('#course-reminder-consent');
const cloud = globalThis.QuantumCloud;
const sessionKey = 'quantum-in-four:session';
const profilePrefix = 'quantum-in-four:profile:';
let activeName = '';
let creatingProfile = false;
let savingReminderConsent = false;
const activeLearnerId = () => cloud ? cloud.user?.id : activeName.toLowerCase();

function profileKey(name) {
  return profilePrefix + name.trim().toLowerCase();
}

function restoreProfile() {
  activeName = '';
  try {
    const name = localStorage.getItem(sessionKey);
    if (name && localStorage.getItem(profileKey(name))) activeName = name;
  } catch {
    // The course can also run as a guest when browser storage is disabled.
  }
}

function renderAccount() {
  document.querySelector('#signed-out').hidden = Boolean(activeName);
  document.querySelector('#signed-in').hidden = !activeName;
  document.querySelector('#learner').textContent = activeName;
}

function openAccount(create) {
  if (cloud) {
    document.querySelector('#account-title').textContent = 'Sign in to Quantum in Four';
    document.querySelector('#account-info').textContent = cloud.configured
      ? 'Save your enrollment and progress across devices.'
      : 'Sign-in is waiting for the Supabase project configuration.';
    accountError.textContent = '';
    accountStatus.textContent = '';
    if (!account.open) account.showModal();
    if (cloud.configured && !googleLogin.disabled) googleLogin.focus();
    return;
  }
  creatingProfile = create;
  document.querySelector('#account-title').textContent = create ? 'Create your account' : 'Log in to Quantum in Four';
  document.querySelector('#account-info').textContent = create
    ? 'Pick a name and a PIN. For now your account, progress and streak are kept on this device only.'
    : 'Use the username and PIN you created in this browser.';
  submitAccount.textContent = create ? 'Sign Up' : 'Log In';
  switchMode.textContent = create ? 'Already have an account? Log in' : 'New here? Sign up';
  accountError.textContent = '';
  pin.value = '';
  if (!account.open) account.showModal();
  nickname.focus();
}

async function pinVerifier(code, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2',
    hash: 'SHA-256',
    salt: encoder.encode(salt),
    iterations: 600000
  }, key, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

profileForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (cloud) return;
  const name = nickname.value.trim();
  if (!name) {
    accountError.textContent = 'Enter a username.';
    return;
  }
  const key = profileKey(name);
  accountError.textContent = '';
  submitAccount.disabled = switchMode.disabled = true;
  const attempt = new AbortController();
  account.addEventListener('close', () => attempt.abort(), { once: true });
  try {
    let profile = JSON.parse(localStorage.getItem(key));
    if (creatingProfile && profile) {
      accountError.textContent = 'This username already exists here. Log in or choose another name.';
      return;
    }
    const salt = profile?.salt ?? crypto.randomUUID();
    const verifier = await pinVerifier(pin.value, salt);
    if (attempt.signal.aborted || !account.open) return;
    if (creatingProfile) {
      profile = { name, salt, verifier };
      localStorage.setItem(key, JSON.stringify(profile));
    } else if (profile?.verifier !== verifier) {
      accountError.textContent = 'That name and PIN don’t match. Try again, or sign up.';
      return;
    }
    localStorage.setItem(sessionKey, profile.name);
    activeName = profile.name;
    renderAccount();
    account.close();
    window.dispatchEvent(new Event('profilechange'));
  } catch {
    accountError.textContent = 'Accounts need browser storage, and it is switched off here.';
  } finally {
    submitAccount.disabled = switchMode.disabled = false;
  }
});

account.addEventListener('close', () => {
  profileForm.reset();
  emailForm.reset();
  reminderConsent.checked = false;
});
switchMode.addEventListener('click', () => openAccount(!creatingProfile));
document.querySelector('#login').addEventListener('click', () => openAccount(false));
document.querySelector('#signup').addEventListener('click', () => openAccount(true));
document.querySelector('#logout').addEventListener('click', async () => {
  if (cloud) {
    try { await cloud.signOut(); } catch (error) { showCloudStatus(error.message); }
    return;
  }
  localStorage.removeItem(sessionKey);
  activeName = '';
  renderAccount();
  window.dispatchEvent(new Event('profilechange'));
});

async function runCloudSignIn(action, successMessage = '') {
  if (googleLogin.disabled || !cloud.configured) return;
  googleLogin.disabled = emailLogin.disabled = true;
  accountError.textContent = '';
  accountStatus.textContent = '';
  try {
    await action();
    accountStatus.textContent = successMessage;
  } catch (error) {
    accountError.textContent = error.message;
  } finally {
    googleLogin.disabled = emailLogin.disabled = false;
  }
}

const reminderChoiceKey = 'quantum-in-four:pending-day-01-reminder';

function rememberReminderConsent(address) {
  try {
    const storage = address ? localStorage : sessionStorage;
    if (!reminderConsent.checked) {
      storage.removeItem(reminderChoiceKey);
      return;
    }
    storage.setItem(reminderChoiceKey, JSON.stringify({
      address: address?.toLowerCase(),
      deadline: Date.now() + 60 * 60 * 1000,
    }));
  } catch { /* A browser without storage can still sign in. */ }
}

async function syncReminderConsent() {
  if (!cloud.user || cloud.loading || savingReminderConsent) return;
  savingReminderConsent = true;
  try {
    const stores = [sessionStorage, localStorage];
    for (const storage of stores) {
      const saved = JSON.parse(storage.getItem(reminderChoiceKey) ?? 'null');
      if (!saved) continue;
      if (saved.deadline <= Date.now()) {
        storage.removeItem(reminderChoiceKey);
        continue;
      }
      if (saved.address && saved.address !== cloud.user?.email?.toLowerCase()) continue;
      if (await cloud.enableCourseReminders()) storage.removeItem(reminderChoiceKey);
    }
  } catch { /* Leave a pending choice available after a temporary failure. */ }
  finally { savingReminderConsent = false; }
}

if (cloud) {
  profileForm.hidden = switchMode.hidden = true;
  cloudSignIn.hidden = !cloud.configured;
  document.querySelector('#signup').hidden = true;
  googleLogin.addEventListener('click', () => {
    rememberReminderConsent();
    void runCloudSignIn(cloud.signIn);
  });
  emailForm.addEventListener('submit', event => {
    event.preventDefault();
    const email = emailAddress.value.trim();
    rememberReminderConsent(email);
    void runCloudSignIn(() => cloud.signInWithEmail(email), 'Check your inbox. Open the sign-in link in this browser.');
  });
  window.addEventListener('cloudaccount', () => {
    const { user } = cloud;
    const name = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email;
    activeName = user ? (typeof name === 'string' && name.trim() ? name.slice(0, 80) : 'Learner') : '';
    renderAccount();
    if (activeName && !cloud.loading && account.open) account.close();
    window.dispatchEvent(new Event('profilechange'));
    void syncReminderConsent();
  });
  window.addEventListener('online', syncReminderConsent);
  window.addEventListener('cloudprogress', () => {
    showCloudStatus(cloud.writeError ? 'Checklist changes are waiting to sync.' : '');
  });
  document.querySelector('#cloud-retry').addEventListener('click', () => cloud.syncAccount());
  cloud.start();
} else {
  restoreProfile();
}
renderAccount();

function showCloudStatus(message) {
  const status = document.querySelector('#cloud-status');
  status.querySelector('p').textContent = message;
  status.hidden = !message;
  status.querySelector('button').hidden = !cloud?.writeError;
}

window.addEventListener('storage', event => {
  if (cloud) return;
  if (event.key !== null && event.key !== sessionKey && event.key !== profileKey(activeName)) return;
  const previousName = activeName;
  restoreProfile();
  if (activeName === previousName) return;
  renderAccount();
  window.dispatchEvent(new Event('profilechange'));
});
