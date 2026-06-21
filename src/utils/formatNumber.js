/**
 * Formatação de número com `Intl.NumberFormat` reusado. Construir o formatter é
 * caro; em grid/lista `format()` roda por célula a cada render. Instância única,
 * saída idêntica.
 */
const numberFormatter = new Intl.NumberFormat("pt-BR");

export const formatNumber = (value) => numberFormatter.format(value);
