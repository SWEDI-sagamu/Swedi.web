/**
 * SWEDI — Netlify form handling with client-side validation.
 * Submits via fetch (URL-encoded) so Netlify records the entry while the
 * visitor stays on the page and sees a modal confirmation.
 */
import { openModal } from './main.js';

const RULES = {
  required: (v) => v.trim().length > 0,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
  // Nigerian formats: 0806 044 1639, +2348060441639, 08060441639
  phone: (v) => /^(\+?234|0)[\d\s-]{9,14}$/.test(v.trim()),
  minlen: (v, n) => v.trim().length >= Number(n)
};

function fieldWrap(input) {
  return input.closest('.field');
}

function setError(input, message) {
  const wrap = fieldWrap(input);
  if (!wrap) return;
  wrap.classList.add('has-error');
  const box = wrap.querySelector('.field__error');
  if (box) box.textContent = message;
  input.setAttribute('aria-invalid', 'true');
}

function clearError(input) {
  const wrap = fieldWrap(input);
  if (!wrap) return;
  wrap.classList.remove('has-error');
  input.removeAttribute('aria-invalid');
}

function validateField(input) {
  const value = input.value || '';

  if (input.required && !RULES.required(value)) {
    setError(input, `${input.dataset.label || 'This field'} is required.`);
    return false;
  }
  if (value.trim() && input.type === 'email' && !RULES.email(value)) {
    setError(input, 'Enter a valid email address, e.g. name@example.com.');
    return false;
  }
  if (value.trim() && input.type === 'tel' && !RULES.phone(value)) {
    setError(input, 'Enter a valid Nigerian phone number, e.g. 0806 044 1639.');
    return false;
  }
  if (input.dataset.minlen && !RULES.minlen(value, input.dataset.minlen)) {
    setError(input, `Please write at least ${input.dataset.minlen} characters.`);
    return false;
  }

  clearError(input);
  return true;
}

function encode(formData) {
  return new URLSearchParams(formData).toString();
}

export function initForms() {
  const forms = document.querySelectorAll('form[data-netlify="true"]');
  if (!forms.length) return;

  forms.forEach((form) => {
    const fields = [...form.querySelectorAll('input, select, textarea')].filter(
      (el) => el.type !== 'hidden' && !el.closest('.hp-field')
    );

    fields.forEach((input) => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (fieldWrap(input)?.classList.contains('has-error')) validateField(input);
      });
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      // Honeypot: silently accept bot submissions without notifying the user.
      const honey = form.querySelector('input[name="bot-field"]');
      if (honey && honey.value) return;

      const invalid = fields.filter((input) => !validateField(input));
      if (invalid.length) {
        invalid[0].focus();
        invalid[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      const submit = form.querySelector('[type="submit"]');
      const original = submit.textContent;
      submit.disabled = true;
      submit.textContent = 'Sending…';

      try {
        const data = new FormData(form);
        data.set('form-name', form.getAttribute('name'));

        const response = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: encode(data)
        });
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);

        form.reset();
        fields.forEach(clearError);
        openModal('modal-success');
      } catch (error) {
        console.error('[SWEDI] form submission failed', error);
        openModal('modal-error');
      } finally {
        submit.disabled = false;
        submit.textContent = original;
      }
    });
  });
}

initForms();
