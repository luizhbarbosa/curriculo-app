const STORAGE_PREFIX = 'curriculo-app:';
const API_KEY_STORAGE = `${STORAGE_PREFIX}api-key`;
const PROFILE_STORAGE = `${STORAGE_PREFIX}profile`;
const PREFERENCES_STORAGE = `${STORAGE_PREFIX}preferences`;

/** Save the API key for this tab unless the user explicitly asks to remember it. */
export function saveApiKey(apiKey, { remember = false } = {}) {
  if (typeof apiKey !== 'string') {
    throw new TypeError('A chave de API deve ser um texto.');
  }

  if (remember) {
    localStorage.setItem(API_KEY_STORAGE, apiKey);
    sessionStorage.removeItem(API_KEY_STORAGE);
    return;
  }

  sessionStorage.setItem(API_KEY_STORAGE, apiKey);
  localStorage.removeItem(API_KEY_STORAGE);
}

/** Read the key from this tab, falling back to an explicitly remembered key. */
export function getApiKey() {
  return sessionStorage.getItem(API_KEY_STORAGE)
    ?? localStorage.getItem(API_KEY_STORAGE)
    ?? '';
}

/** Remove the key from both storage areas. */
export function clearApiKey() {
  sessionStorage.removeItem(API_KEY_STORAGE);
  localStorage.removeItem(API_KEY_STORAGE);
}

export function saveProfile(profile) {
  if (typeof profile !== 'string') {
    throw new TypeError('O Perfil Mestre deve ser um texto.');
  }

  localStorage.setItem(PROFILE_STORAGE, profile);
}

export function getProfile() {
  return localStorage.getItem(PROFILE_STORAGE) ?? '';
}

export function clearProfile() {
  localStorage.removeItem(PROFILE_STORAGE);
}

export function savePreferences(preferences) {
  localStorage.setItem(PREFERENCES_STORAGE, JSON.stringify(preferences));
}

export function getPreferences() {
  const storedPreferences = localStorage.getItem(PREFERENCES_STORAGE);
  if (storedPreferences === null) return null;

  try {
    return JSON.parse(storedPreferences);
  } catch {
    return null;
  }
}

export function clearPreferences() {
  localStorage.removeItem(PREFERENCES_STORAGE);
}

/** Remove only this app's saved data; unrelated browser storage is left alone. */
export function clearAllData() {
  for (const storage of [sessionStorage, localStorage]) {
    for (let index = storage.length - 1; index >= 0; index -= 1) {
      const key = storage.key(index);
      if (key?.startsWith(STORAGE_PREFIX)) storage.removeItem(key);
    }
  }
}
