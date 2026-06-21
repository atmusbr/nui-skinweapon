import axios from "axios";

/**
 * Chamada NUI via axios. "Theme" é buscado no resource "vrp"; o resto no resource
 * pai (FiveM). Retorna os dados ou `false` em caso de falha/resposta vazia.
 * @param {string} method
 * @param {object} [data]
 * @returns {Promise<any|false>}
 */
export default async function fetchNui(method, data) {
  try {
    const resource =
      typeof GetParentResourceName === "function"
        ? GetParentResourceName()
        : "nui-fallback";
    const response = await axios.post(
      `https://${"Theme" === method ? "vrp" : resource}/${method}`,
      data ?? {},
    );
    const result = response.data;
    if (!result) return false;
    return result || {};
  } catch {
    return false;
  }
}
