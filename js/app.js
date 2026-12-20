import {
  getApiKey,
  getProfile,
  getPreferences,
  clearApiKey,
  saveProfile,
  saveApiKey,
  savePreferences,
} from './storage.js';
import { buildPrompt } from './prompt.js';
import { markdownToHtml } from './markdown.js';
import { printResume } from './exportar.js';
import { gerar as generateWithAnthropic } from './providers/anthropic.js';
import { gerar as generateWithOpenAICompat } from './providers/openai-compat.js';
import { createProviderError, isProviderResult } from './providers/contract.js';

const providerForm = document.querySelector('#provider-form');
const providerField = document.querySelector('#provider');
const modelField = document.querySelector('#model');
const apiKeyField = document.querySelector('#api-key');
const rememberKeyField = document.querySelector('#remember-key');
const profileField = document.querySelector('#profile-text');
const jobDescriptionField = document.querySelector('#job-description');
const generateButton = document.querySelector('#generate-resume');
const generationStatus = document.querySelector('#generation-status');
const generationProgress = document.querySelector('#generation-progress');
const curriculumOutput = document.querySelector('#curriculum-output');
const curriculumEmpty = document.querySelector('#curriculum-empty');
const analysisOutput = document.querySelector('#analysis-output');
const analysisEmpty = document.querySelector('#analysis-empty');
const printButton = document.querySelector('#print-resume');
const providerCatalog = new Map();
let generationState = 'idle';

async function loadProviderCatalog(statusField) {
  try {
    const configUrl = new URL('../config/providers.json', import.meta.url);
    const response = await fetch(configUrl);
    if (!response.ok) throw new Error('Catálogo de provedores indisponível.');

    const config = await response.json();
    if (!Array.isArray(config.provedores)) throw new TypeError('Catálogo de provedores inválido.');

    for (const provider of config.provedores) {
      if (
        typeof provider.id !== 'string'
        || typeof provider.nome !== 'string'
        || !['anthropic', 'openai-compat'].includes(provider.familia)
      ) continue;

      providerCatalog.set(provider.id, provider);
      const option = document.createElement('option');
      option.value = provider.id;
      option.textContent = provider.nome;
      providerField.append(option);
    }

    if (providerCatalog.size === 0) throw new TypeError('Nenhum provedor compatível foi configurado.');
  } catch {
    statusField.textContent = 'Não foi possível carregar os provedores. Abra o app por um servidor local e recarregue.';
  }
}

function splitGeneratedResponse(text) {
  const markers = [...text.matchAll(/^---ANALISE---\r?$/gm)];
  if (markers.length !== 1) return null;

  const markerIndex = markers[0].index;
  return {
    curriculum: text.slice(0, markerIndex).trim(),
    analysis: text.slice(markerIndex + markers[0][0].length).trim(),
  };
}

function clearGeneratedResponse() {
  printButton.disabled = true;
  curriculumOutput.replaceChildren();
  curriculumOutput.hidden = true;
  curriculumEmpty.hidden = false;
  analysisOutput.replaceChildren();
  analysisOutput.hidden = true;
  analysisEmpty.hidden = false;
  analysisEmpty.textContent = 'A análise do que a vaga pede e do que falta aparecerá aqui.';
}

function hasGenerationInputs() {
  return Boolean(
    providerField.value
    && modelField.value.trim()
    && apiKeyField.value.trim()
    && profileField.value.trim()
    && jobDescriptionField.value.trim(),
  );
}

function setGenerationState(state, message) {
  generationState = state;
  generationStatus.dataset.state = state;
  generationStatus.textContent = message;
  generationStatus.setAttribute('aria-busy', String(state === 'generating'));
  generationProgress.hidden = state !== 'generating';
  generateButton.disabled = state === 'generating' || !hasGenerationInputs();
}

function updateGenerateButton() {
  if (generationState === 'success' || generationState === 'error') {
    generationState = 'idle';
    generationStatus.dataset.state = 'idle';
    generationStatus.setAttribute('aria-busy', 'false');
    clearGeneratedResponse();
  }

  const ready = hasGenerationInputs();
  generateButton.disabled = generationState === 'generating' || !ready;
  if (generationState === 'idle') {
    generationStatus.textContent = ready
      ? 'Pronto para gerar.'
      : 'Preencha provedor, modelo, chave, Perfil Mestre e vaga para gerar.';
  }
}

if (providerForm) {
  const statusField = document.querySelector('#provider-status');
  await loadProviderCatalog(statusField);

  try {
    const preferences = getPreferences();
    if (preferences && typeof preferences === 'object') {
      const savedProvider = preferences.provider === 'openai-compat'
        ? 'openai'
        : preferences.provider;
      providerField.value = providerCatalog.has(savedProvider) ? savedProvider : '';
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
      updateGenerateButton();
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
      updateGenerateButton();
    } catch {
      statusField.textContent = 'Não foi possível apagar a chave neste navegador.';
    }
  });
}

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
    updateGenerateButton();
  });

  profileFileField.addEventListener('change', async () => {
    const file = profileFileField.files?.[0];
    if (!file) return;

    try {
      const profile = await file.text();
      profileField.value = profile;
      saveProfile(profile);
      updateProfileDownloadButton();
      updateGenerateButton();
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

async function generateResume() {
  if (!hasGenerationInputs() || generationState === 'generating') {
    updateGenerateButton();
    return;
  }

  clearGeneratedResponse();
  setGenerationState('generating', 'Gerando currículo. Aguarde…');

  try {
    const prompt = buildPrompt({
      masterProfile: profileField.value,
      jobDescription: jobDescriptionField.value,
    });
    const provider = providerCatalog.get(providerField.value);
    const adapter = provider?.familia === 'anthropic'
      ? generateWithAnthropic
      : provider?.familia === 'openai-compat'
        ? generateWithOpenAICompat
        : null;

    if (!adapter) {
      const result = createProviderError('ERRO_DESCONHECIDO');
      setGenerationState('error', result.erro.mensagem);
      return;
    }

    const result = await adapter({
      chave: apiKeyField.value,
      modelo: modelField.value.trim(),
      urlBase: provider.urlBase ?? undefined,
      sistema: prompt.systemPrompt,
      textoUsuario: prompt.userMessage,
      timeoutMs: 55_000,
    });

    if (!isProviderResult(result) || result.erro) {
      const error = result?.erro ?? createProviderError('ERRO_DESCONHECIDO').erro;
      setGenerationState('error', error.mensagem);
      return;
    }
    if (!result.texto.trim()) {
      setGenerationState('error', createProviderError('ERRO_DESCONHECIDO').erro.mensagem);
      return;
    }

    const separatedResponse = splitGeneratedResponse(result.texto);
    if (!separatedResponse) {
      curriculumOutput.innerHTML = markdownToHtml(result.texto);
      curriculumOutput.hidden = false;
      curriculumEmpty.hidden = true;
      analysisEmpty.textContent = 'A resposta não incluiu exatamente um marcador ---ANALISE--- em uma linha própria. O conteúdo completo foi mantido na área de currículo.';
      setGenerationState('success', 'Currículo gerado, mas o marcador de análise faltou ou veio repetido. Revise a resposta completa na área de currículo.');
      return;
    }

    curriculumOutput.innerHTML = markdownToHtml(separatedResponse.curriculum);
    curriculumOutput.hidden = false;
    curriculumEmpty.hidden = true;
    printButton.disabled = separatedResponse.curriculum.length === 0;
    if (separatedResponse.analysis) {
      analysisOutput.innerHTML = markdownToHtml(separatedResponse.analysis);
      analysisOutput.hidden = false;
      analysisEmpty.hidden = true;
    } else {
      analysisEmpty.textContent = 'A resposta não trouxe conteúdo após o marcador de análise.';
    }
    setGenerationState('success', 'Currículo e análise gerados. Revise todas as informações antes de usar.');
  } catch {
    setGenerationState('error', createProviderError('ERRO_DESCONHECIDO').erro.mensagem);
  }
}

for (const field of [providerField, modelField, apiKeyField, profileField, jobDescriptionField]) {
  field.addEventListener('input', updateGenerateButton);
  field.addEventListener('change', updateGenerateButton);
}

generateButton.addEventListener('click', generateResume);
printButton.addEventListener('click', printResume);
updateGenerateButton();
