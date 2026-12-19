// RepairRoot Technology — Private Access Lock Screen
(function () {
  'use strict';

  // Change this default password/PIN before uploading to GitHub/Netlify:
  const DEFAULT_PASSCODE = '1234';

  const CUSTOM_KEY = 'repairroot_custom_passcode_v1';
  const SESSION_KEY = 'repairroot_unlocked_session_v1';

  const overlay = document.getElementById('rrLockOverlay');
  const form = document.getElementById('rrLockForm');
  const input = document.getElementById('rrLockInput');
  const errorEl = document.getElementById('rrLockError');
  const lockNowBtn = document.getElementById('lockNowBtn');
  const changePassBtn = document.getElementById('changePassBtn');

  function getActivePasscode() {
    try {
      return localStorage.getItem(CUSTOM_KEY) || DEFAULT_PASSCODE;
    } catch {
      return DEFAULT_PASSCODE;
    }
  }

  function unlock() {
    if (overlay) overlay.hidden = true;
    document.body.style.overflow = '';
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore
    }
  }

  function lock() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    if (overlay) overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 50);
    }
    if (errorEl) errorEl.hidden = true;
  }

  // Check if already unlocked in this tab session
  let isUnlocked = false;
  try {
    isUnlocked = sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    isUnlocked = false;
  }

  if (isUnlocked) {
    unlock();
  } else {
    lock();
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = (input?.value || '').trim();
      if (entered === getActivePasscode()) {
        unlock();
      } else {
        if (errorEl) errorEl.hidden = false;
        if (input) {
          input.value = '';
          input.focus();
        }
      }
    });
  }

  if (lockNowBtn) {
    lockNowBtn.addEventListener('click', lock);
  }

  if (changePassBtn) {
    changePassBtn.addEventListener('click', () => {
      const current = prompt('Enter current password / PIN:');
      if (current === null) return;
      if (current.trim() !== getActivePasscode()) {
        alert('Current password is incorrect.');
        return;
      }
      const nextPass = prompt('Enter new password / PIN (minimum 4 characters):');
      if (nextPass === null) return;
      if (nextPass.trim().length < 4) {
        alert('Password must be at least 4 characters.');
        return;
      }
      try {
        localStorage.setItem(CUSTOM_KEY, nextPass.trim());
        alert('Password updated for this browser! (To update globally for all devices, edit DEFAULT_PASSCODE in js/lock.js before uploading.)');
      } catch {
        alert('Could not save password in browser storage.');
      }
    });
  }
})();
