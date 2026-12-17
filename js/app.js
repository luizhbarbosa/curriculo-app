import {
  getApiKey,
  getProfile,
  getPreferences,
  clearApiKey,
  saveProfile,
  saveApiKey,
  savePreferences,
} from './storage.js';

const providerForm = document.querySelector('#provider-form');

if (providerForm) {
  const providerField = document.querySelector('#provider');
  const modelField = document.querySelector('#model');
  const apiKeyField = document.querySelector('#api-key');
  const rememberKeyField = document.querySelector('#remember-key');
  const statusField = document.querySelector('#provider-status');

  try {
    const preferences = getPreferences();
    if (preferences && typeof preferences === 'object') {
      providerField.value = preferences.provider ?? '';
      modelField.value = preferences.model ?? '';
      rememberKeyField.checked = preferences.rememberKey === true;
    }
    apiKeyField.value = getApiKey();
  } catch {
    statusField.textContent = 'Não foi possível ler os dados salvos neste navegador.';
  }

  providerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    statusField.textContent = '';

    try {
      saveApiKey(apiKeyField.value, { remember: rememberKeyField.checked });
      savePreferences({
        provider: providerField.value,
        model: modelField.value.trim(),
        rememberKey: rememberKeyField.checked,
      });
      statusField.textContent = 'Configuração salva neste navegador.';
    } catch {
      statusField.textContent = 'Não foi possível salvar. Verifique o espaço disponível no navegador.';
    }
  });

  document.querySelector('#clear-api-key').addEventListener('click', () => {
    try {
      clearApiKey();
      apiKeyField.value = '';
      rememberKeyField.checked = false;
      const preferences = getPreferences() ?? {};
      savePreferences({ ...preferences, rememberKey: false });
      statusField.textContent = 'Chave apagada deste navegador.';
    } catch {
      statusField.textContent = 'Não foi possível apagar a chave neste navegador.';
    }
  });
}

const profileField = document.querySelector('#profile-text');

if (profileField) {
  const profileFileField = document.querySelector('#profile-file');
  const profileStatus = document.querySelector('#profile-status');
  const templateDownloadButton = document.querySelector('#download-profile-template');
  const profileDownloadButton = document.querySelector('#download-profile');

  function updateProfileDownloadButton() {
    profileDownloadButton.disabled = profileField.value.trim().length === 0;
  }

  function downloadFile(blob, filename) {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  try {
    profileField.value = getProfile();
  } catch {
    profileStatus.textContent = 'Não foi possível ler o Perfil Mestre salvo neste navegador.';
  }
  updateProfileDownloadButton();

  profileField.addEventListener('input', () => {
    try {
      saveProfile(profileField.value);
      profileStatus.textContent = 'Perfil salvo automaticamente neste navegador.';
    } catch {
      profileStatus.textContent = 'Não foi possível salvar o Perfil Mestre neste navegador.';
    }
    updateProfileDownloadButton();
  });

  profileFileField.addEventListener('change', async () => {
    const file = profileFileField.files?.[0];
    if (!file) return;

    try {
      const profile = await file.text();
      profileField.value = profile;
      saveProfile(profile);
      updateProfileDownloadButton();
      profileStatus.textContent = 'Arquivo carregado e Perfil Mestre salvo neste navegador.';
    } catch {
      profileStatus.textContent = 'Não foi possível ler ou salvar esse arquivo Markdown.';
    } finally {
      profileFileField.value = '';
    }
  });

  templateDownloadButton.addEventListener('click', async () => {
    profileStatus.textContent = '';
    try {
      const templateUrl = new URL('../modelos/perfil-mestre-modelo.md', import.meta.url);
      const response = await fetch(templateUrl);
      if (!response.ok) throw new Error('Template indisponível.');
      downloadFile(await response.blob(), 'perfil-mestre-modelo.md');
      profileStatus.textContent = 'Modelo em branco baixado.';
    } catch {
      profileStatus.textContent = 'Não foi possível baixar o modelo. Abra o app por um servidor local.';
    }
  });

  profileDownloadButton.addEventListener('click', () => {
    if (!profileField.value.trim()) return;
    const profileBlob = new Blob([profileField.value], {
      type: 'text/markdown;charset=utf-8',
    });
    downloadFile(profileBlob, 'perfil-mestre.md');
    profileStatus.textContent = 'Perfil Mestre baixado.';
  });
}
