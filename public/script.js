const footerCopyrightText = document.querySelector(".footer__copyright");
const year = new Date().getFullYear();
footerCopyrightText.textContent = `© ${year} Zentro.com. All rights reserved.`;

const form = document.querySelector('.form');
const submitButton = document.querySelector('.optionsBox button');
const fields = document.querySelectorAll('.field input');
const password = document.getElementById('password');
const passwordConfirmation = document.getElementById('password-confirmation');

const popupBackground = document.getElementById('popupBackground');
const popupContainer = document.getElementById('popupContainer');
const popupHeading = document.getElementById('popupHeading');
const popupMessage = document.getElementById('popupMessage');
const popupBtn = document.getElementById('closePopup');


popupBtn.addEventListener('click', hidePopup)
popupBackground.addEventListener('click', (e) => {
  if (e.target === popupBackground) hidePopup();
});

fields.forEach((field) => {
  field.addEventListener('blur', () => {
    if (field.id === 'password-confirmation') {
      arePasswordsEqual();
      return;
    }
    applyValidityClass(field);
  });
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    fields.forEach((f) => {
        if (f.id !== 'password-confirmation') applyValidityClass(f);
    });
    const passwordsOk = arePasswordsEqual();

    if (!form.checkValidity() || !passwordsOk) {
        form.reportValidity();
        return;
    }


    const formData = new FormData(form);
    const urlEncoded = new URLSearchParams();
    for (const [k, v] of formData.entries()) urlEncoded.append(k, v);

    try {
        const res = await fetch('/sign-up', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                'Accept': 'application/json'
            },
            body: urlEncoded.toString()
        });

        let data = null;
        try { data = await res.json(); } catch (_) {}

        if (!res.ok) {
            const msg = data || { 
                success: false, 
                title: 'Request failure', 
                message:`Request failed: ${res.status}`
            };
            showPopup(msg);
            return;
        }

        showPopup(data);
        form.reset();

    } catch (err) {
        console.error('Network error:', err);
        showPopup('Network error', 'Unable to contact server. Try again later.');
    } finally {
        fields.forEach((field) => removeValidityClass(field))
    }
});

function showPopup({ success, title, message }) {
  popupHeading.textContent = title;
  popupMessage.textContent = message;
  popupBackground.classList.remove('hidden');

  if (success === true) {
    popupBtn.classList.add('success')
    popupHeading.classList.add('success')
  } else {
    popupBtn.classList.add('failure')
    popupHeading.classList.add('failure')
  }
}
function hidePopup() {
  popupHeading.textContent = '';
  popupMessage.textContent = '';
  popupBackground.classList.add('hidden');

  popupHeading.classList.remove('success');
  popupHeading.classList.remove('failure');
  popupBtn.classList.remove('success');
  popupBtn.classList.remove('failure');
}
function applyValidityClass(field) {
  if (!field) return;
  if (field.checkValidity()) {
    field.classList.add('valid');
    field.classList.remove('invalid');
  } else {
    field.classList.add('invalid');
    field.classList.remove('valid');
  }
}
function removeValidityClass(field) {
    field.classList.remove('valid');
    field.classList.remove('invalid');
}
function arePasswordsEqual() {
  if (!password || !passwordConfirmation) return true;
  const isValidLength = passwordConfirmation.value.length >= 8;
  const isMatch = password.value === passwordConfirmation.value;
  if (isMatch && isValidLength) {
    passwordConfirmation.classList.add('valid');
    passwordConfirmation.classList.remove('invalid');
    password.classList.add('valid');
    password.classList.remove('invalid');
    passwordConfirmation.removeAttribute('title');
    return true;
  } else {
    passwordConfirmation.classList.add('invalid');
    passwordConfirmation.classList.remove('valid');
    password.classList.remove('valid');
    passwordConfirmation.setAttribute(
      'title',
      'Confirmed password must match the entered password and be at least 8 characters long.'
    );
    return false;
  }
}
