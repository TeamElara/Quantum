'use strict';

const account = document.querySelector('#account');
const profileForm = document.querySelector('#profile-form');
const nickname = document.querySelector('#nickname');
const pin = document.querySelector('#pin');
const accountError = document.querySelector('#account-error');
const submitAccount = document.querySelector('#account-submit');
const switchMode = document.querySelector('#switch-mode');
const sessionKey = 'quantum-in-four:session';
const profilePrefix = 'quantum-in-four:profile:';
let activeName = '';
let creatingProfile = false;

function profileKey(name) {
  return profilePrefix + name.trim().toLowerCase();
}

function restoreProfile() {
  try {
    const name = sessionStorage.getItem(sessionKey);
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
  creatingProfile = create;
  document.querySelector('#account-title').textContent = create ? 'Create a local profile' : 'Log in to Quantum in Four';
  document.querySelector('#account-info').textContent = create
    ? 'Choose a username and PIN for this browser. Your progress stays on this device.'
    : 'Use the username and PIN you created in this browser.';
  submitAccount.textContent = create ? 'Create profile' : 'Log In';
  switchMode.textContent = create ? 'Already have a profile? Log in' : 'New here? Sign up';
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
      accountError.textContent = 'Check your local username and PIN, or sign up in this browser.';
      return;
    }
    sessionStorage.setItem(sessionKey, profile.name);
    activeName = profile.name;
    renderAccount();
    account.close();
    window.dispatchEvent(new Event('profilechange'));
  } catch {
    accountError.textContent = 'Local profiles need browser storage and Web Crypto. You can still use the course as a guest.';
  } finally {
    submitAccount.disabled = switchMode.disabled = false;
  }
});

account.addEventListener('close', () => profileForm.reset());
switchMode.addEventListener('click', () => openAccount(!creatingProfile));
document.querySelector('#login').addEventListener('click', () => openAccount(false));
document.querySelector('#signup').addEventListener('click', () => openAccount(true));
document.querySelector('#logout').addEventListener('click', () => {
  sessionStorage.removeItem(sessionKey);
  activeName = '';
  renderAccount();
  window.dispatchEvent(new Event('profilechange'));
});

restoreProfile();
renderAccount();
