import {
  createProviderError,
  mapProviderHttpError,
  mapProviderRequestError,
} from './contract.js';

const API_URL = 'https://api.anthropic.com/v1/messages';
const API_VERSION = '2026-10-21';
const MAX_OUTPUT_TOKENS = 2500;
const DEFAULT_TIMEOUT_MS = 60_000;

function mapAnthropicHttpError(status, payload) {
  const errorCode = payload?.error?.details?.error_code;
  if (status === 400 && errorCode === 'enforced_spend_limit_reached') {
    return createProviderError('LIMITE_EXCEDIDO');
  }
  return mapProviderHttpError(status);
}

/** Call the Anthropic Messages API from the browser. */
export async function gerar({
  chave,
  modelo,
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
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${chave.trim()}`,
        'anthropic-version': API_VERSION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelo.trim(),
        max_tokens: MAX_OUTPUT_TOKENS,
        system: sistema,
        messages: [{ role: 'user', content: textoUsuario }],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        // The HTTP status remains enough to return a safe, generic error.
      }
      return mapAnthropicHttpError(response.status, payload);
    }

    const payload = await response.json();
    const texto = Array.isArray(payload?.content)
      ? payload.content
        .filter((block) => block?.type === 'text' && typeof block.text === 'string')
        .map((block) => block.text)
        .join('')
      : '';

    if (!texto) return createProviderError('ERRO_DESCONHECIDO');
    return { texto };
  } catch (error) {
    return mapProviderRequestError(error, timedOut);
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}
