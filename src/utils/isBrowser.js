/**
 * `true` quando rodando num navegador comum (dev), `false` dentro do CEF do
 * FiveM. No CEF existe `window.invokeNative`; no navegador não. Usado junto com
 * `import.meta.env.DEV` para ligar o mock só fora do jogo e fora da build.
 * @returns {boolean}
 */
export default function isBrowser() {
  return typeof window !== "undefined" && !window.invokeNative;
}
