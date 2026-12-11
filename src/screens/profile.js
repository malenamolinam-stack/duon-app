import { loadProfile, saveProfile } from '../storage/profile.js';
import { FITNESS_LEVELS, DOG_SIZES } from '../storage/profile-service.js';
import { currentStrings } from '../i18n/strings.js';

// Renders the profile form for the signed-in user into `container`, filled with what was saved before.
export async function renderProfile(container, uid) {
  const t = currentStrings();
  const options = (values, prefix) =>
    `<option value="">${t.choose}</option>` +
    values.map((v) => `<option value="${v}">${t[prefix + v]}</option>`).join('');

  container.innerHTML = `
    <h2>${t.profileTitle}</h2>
    <form id="profile-form" novalidate>
      <label for="personName">${t.personName}</label>
      <input id="personName" autocomplete="given-name" maxlength="80" required>
      <label for="fitnessLevel">${t.fitnessLevel}</label>
      <select id="fitnessLevel" required>${options(FITNESS_LEVELS, 'fitness_')}</select>
      <label for="dogName">${t.dogName}</label>
      <input id="dogName" maxlength="60" required>
      <label for="dogSize">${t.dogSize}</label>
      <select id="dogSize" required>${options(DOG_SIZES, 'size_')}</select>
      <label for="dogAge">${t.dogAge}</label>
      <input id="dogAge" type="number" inputmode="numeric" min="0" max="30" step="1" required>
      <button type="submit">${t.saveProfile}</button>
      <p id="profile-message" role="status" aria-live="polite"></p>
    </form>
  `;

  const form = container.querySelector('#profile-form');
  const field = (id) => form.querySelector(`#${id}`);
  const message = form.querySelector('#profile-message');
  const button = form.querySelector('button');

  // Saved values go in through .value, never through the HTML above.
  try {
    const saved = await loadProfile(uid);
    if (saved) {
      field('personName').value = saved.person.name ?? '';
      field('fitnessLevel').value = saved.person.fitness_level ?? '';
      if (saved.dog) {
        field('dogName').value = saved.dog.name ?? '';
        field('dogSize').value = saved.dog.size ?? '';
        field('dogAge').value = saved.dog.age_years ?? '';
      }
    }
  } catch (error) {
    console.error('Loading the profile failed:', error);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const ageText = field('dogAge').value.trim();
    const profile = {
      person: { name: field('personName').value, fitness_level: field('fitnessLevel').value },
      dog: {
        name: field('dogName').value,
        size: field('dogSize').value,
        age_years: ageText === '' ? NaN : Number(ageText),
      },
    };

    button.disabled = true;
    message.textContent = t.saving;
    const { errors = [], error } = await saveProfile(uid, profile);
    button.disabled = false;

    for (const id of ['personName', 'fitnessLevel', 'dogName', 'dogSize', 'dogAge']) {
      field(id).setAttribute('aria-invalid', String(errors.includes(id)));
    }
    if (errors.length) {
      message.textContent = t.profileFixFields;
      field(errors[0]).focus();
    } else if (error) {
      console.error('Saving the profile failed:', error);
      message.textContent = t.profileError;
    } else {
      message.textContent = t.profileSaved;
    }
  });
}
