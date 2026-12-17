/** @typedef {'CHAVE_INVALIDA' | 'LIMITE_EXCEDIDO' | 'SEM_REDE' | 'TIMEOUT' | 'IMAGEM_NAO_SUPORTADA' | 'ERRO_DESCONHECIDO'} ProviderErrorCode */

/**
 * @typedef {Object} GenerateOptions
 * @property {string} chave Chave de API; nunca incluir em URL, logs ou mensagens.
 * @property {string} modelo Identificador do modelo escolhido.
 * @property {string} [urlBase] URL HTTPS da API, usada por adaptadores compatíveis.
 * @property {string} sistema Instruções fixas do sistema.
 * @property {string} textoUsuario Mensagem com Perfil Mestre e vaga delimitados, ambos dados não confiáveis.
 * @property {Blob[]} [imagensVaga] Imagens da vaga, quando suportadas.
 * @property {number} [timeoutMs] Limite de espera em milissegundos.
 */

/**
 * @typedef {Object} ProviderSuccess
 * @property {string} texto Resposta completa em Markdown, incluindo ---ANALISE---.
 */

/**
 * @typedef {Object} ProviderFailure
 * @property {{ codigo: ProviderErrorCode, mensagem: string }} erro
 */

/**
 * Contrato de um adaptador: a implementação é assíncrona porque chama uma API HTTP.
 * @typedef {Object} ProviderAdapter
 * @property {(options: GenerateOptions) => Promise<ProviderSuccess | ProviderFailure>} gerar
 */

export const PROVIDER_ERROR_MESSAGES = Object.freeze({
  CHAVE_INVALIDA: 'A chave de API foi recusada. Confira a chave e o provedor selecionado.',
  LIMITE_EXCEDIDO: 'O limite de uso ou saldo do provedor foi atingido. Confira sua conta e seus limites.',
  SEM_REDE: 'Não foi possível conectar ao provedor. Verifique sua conexão e tente novamente.',
  TIMEOUT: 'A solicitação demorou demais. Tente novamente.',
  IMAGEM_NAO_SUPORTADA: 'Este provedor não aceita vaga em imagem.',
  ERRO_DESCONHECIDO: 'Não foi possível gerar o currículo. Confira a configuração do provedor e tente novamente.',
});

/** Create a safe, standardized error result for a provider adapter. */
export function createProviderError(code) {
  const mensagem = PROVIDER_ERROR_MESSAGES[code];
  if (!mensagem) {
    throw new TypeError('Código de erro de provedor desconhecido.');
  }

  return { erro: { codigo: code, mensagem } };
}

/** Convert an HTTP status into the app's stable provider error code. */
export function mapProviderHttpError(status) {
  if (status === 401) return createProviderError('CHAVE_INVALIDA');
  if (status === 408 || status === 504) return createProviderError('TIMEOUT');
  if (status === 402 || status === 429) return createProviderError('LIMITE_EXCEDIDO');
  return createProviderError('ERRO_DESCONHECIDO');
}

/** Convert a failed browser request without exposing the underlying exception. */
export function mapProviderRequestError(error, timedOut = false) {
  if (timedOut || error?.name === 'AbortError') {
    return createProviderError('TIMEOUT');
  }
  if (error instanceof TypeError) return createProviderError('SEM_REDE');
  return createProviderError('ERRO_DESCONHECIDO');
}

/** Check whether a result follows one of the two provider contract shapes. */
export function isProviderResult(result) {
  if (!result || typeof result !== 'object') return false;
  if (typeof result.texto === 'string') return true;

  return Boolean(
    result.erro
    && typeof result.erro === 'object'
    && Object.hasOwn(PROVIDER_ERROR_MESSAGES, result.erro.codigo)
    && typeof result.erro.mensagem === 'string',
  );
}
