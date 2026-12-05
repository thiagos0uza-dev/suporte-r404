/** Modo turbo (só para testes): abra o site com ?turbo no endereço. */
export const TURBO = typeof location !== 'undefined' && new URLSearchParams(location.search).has('turbo')
export const SPEED = TURBO ? 5 : 1
