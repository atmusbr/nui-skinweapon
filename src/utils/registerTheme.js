import fetchNui from "./fetchNui";
import colors from "./colors";
import { useSettingsStore } from "@stores/settings";

/**
 * Busca o tema ("Theme" no vrp) e preenche o estado reativo `theme` do store.
 * Deriva --from/--to a partir do matiz da cor principal e --mainHover (escurecido
 * 20%). As variáveis são aplicadas no elemento raiz via getter `styles`.
 * Cores específicas do script (scripts[resource].main/mainText) têm prioridade.
 */
export default async function registerTheme() {
  const theme = await fetchNui("Theme");
  if (!theme) return;

  const settings = useSettingsStore();
  settings.shadow = theme.shadow;

  const baseFrom = colors.rgbToHsl(18, 4, 2);
  const baseTo = colors.rgbToHsl(31, 6, 3);

  const resource =
    typeof GetParentResourceName === "function"
      ? GetParentResourceName()
      : "nui-fallback";

  let main = colors.hexToRgb(theme.main);
  if (theme.scripts?.[resource]?.main) {
    const scripted = colors.hexToRgb(theme.scripts[resource].main);
    if (scripted) main = scripted;
  }

  if (main) {
    const hsl = colors.rgbToHsl(main.r, main.g, main.b);
    const from = colors.hslToRgb(
      hsl.h,
      0 == hsl.s ? hsl.s : baseFrom.s,
      baseFrom.l,
    );
    const to = colors.hslToRgb(hsl.h, 0 == hsl.s ? hsl.s : baseTo.s, baseTo.l);
    const hover = colors.darken(main.r, main.g, main.b, 20);
    if (0 == hsl.s) settings.grayscale = true;
    settings.theme.main = `${main.r} ${main.g} ${main.b}`;
    settings.theme.mainHover = `${hover.r} ${hover.g} ${hover.b}`;
    settings.theme.from = `${from.r} ${from.g} ${from.b}`;
    settings.theme.to = `${to.r} ${to.g} ${to.b}`;
  }

  let mainText = colors.hexToRgb(theme.mainText);
  if (theme.scripts?.[resource]?.mainText) {
    const scripted = colors.hexToRgb(theme.scripts[resource].mainText);
    if (scripted) mainText = scripted;
  }
  if (mainText)
    settings.theme.mainText = `${mainText.r} ${mainText.g} ${mainText.b}`;
}
