// The server only serves this page for a valid authorization request.
const authorization = new URLSearchParams(window.location.search);
const form = document.querySelector('form');
const status = document.querySelector('#status');
const submitButton = document.querySelector('button[type="submit"]');
const cancelButton = document.querySelector('#cancel');
const setBusy = (busy) => {
  submitButton.disabled = busy;
  cancelButton.disabled = busy;
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  setBusy(true);
  status.textContent = 'Signing in...';
  try {
    // The authorization request stays in the query string.
    const response = await fetch(window.location.href, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: form.username.value,
        password: form.password.value,
        group: form.group.value,
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error('Sign-in failed');
    status.textContent = 'Signed in. Returning to your application...';
    window.location.assign(result.redirectUrl);
  } catch {
    status.textContent = 'Unable to sign in. Try again.';
    setBusy(false);
  } finally {
    form.password.value = '';
  }
});

cancelButton.addEventListener('click', () => {
  const redirectUrl = new URL(authorization.get('redirect_uri'));
  redirectUrl.searchParams.set('error', 'access_denied');
  redirectUrl.searchParams.set('error_description', 'Sign-in was cancelled');
  redirectUrl.searchParams.set('state', authorization.get('state'));
  window.location.assign(redirectUrl.href);
});
/* global document, fetch, window, URL, URLSearchParams */
