import {
  createProviderError,
  mapProviderHttpError,
  mapProviderRequestError,
} from './contract.js';

const DEFAULT_API_BASE = 'https://api.openai.com/v1';
const DEFAULT_TIMEOUT_MS = 60_000;

function createEndpoint(urlBase) {
  try {
    const baseUrl = new URL(urlBase || DEFAULT_API_BASE);
    if (baseUrl.protocol !== 'https:') return null;

    baseUrl.pathname = `${baseUrl.pathname.replace(/\/+$/, '')}/chat/completions`;
    baseUrl.search = '';
    baseUrl.hash = '';
    return baseUrl.href;
  } catch {
    return null;
  }
}

/** Call an OpenAI Chat Completions compatible endpoint from the browser. */
export async function gerar({
  chave,
  modelo,
  urlBase,
  sistema,
  textoUsuario,
  imagensVaga = [],
  timeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  if (typeof chave !== 'string' || chave.trim() === '') {
    return createProviderError('CHAVE_INVALIDA');
  }
  if (!Array.isArray(imagensVaga)) {
    return createProviderError('ERRO_DESCONHECIDO');
  }
  if (imagensVaga.length > 0) {
    return createProviderError('IMAGEM_NAO_SUPORTADA');
  }
  if (
    typeof modelo !== 'string' || modelo.trim() === ''
    || typeof sistema !== 'string'
    || typeof textoUsuario !== 'string'
  ) {
    return createProviderError('ERRO_DESCONHECIDO');
  }

  const endpoint = createEndpoint(urlBase);
  if (!endpoint) return createProviderError('ERRO_DESCONHECIDO');

  const requestTimeout = Number.isFinite(timeoutMs) && timeoutMs > 0
    ? timeoutMs
    : DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, requestTimeout);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${chave.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelo.trim(),
        messages: [
          { role: 'system', content: sistema },
          { role: 'user', content: textoUsuario },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) return mapProviderHttpError(response.status);

    const payload = await response.json();
    const texto = payload?.choices?.[0]?.message?.content;
    if (typeof texto !== 'string') return createProviderError('ERRO_DESCONHECIDO');
    return { texto };
  } catch (error) {
    return mapProviderRequestError(error, timedOut);
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}
