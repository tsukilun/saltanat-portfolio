const swatches = {
  terracotta:'#A86250', apricot:'#EDC9A0', beige:'#EFECC9', teaGreen:'#E3F6B6',
  lavender:'#A7A6C9', grape:'#8E3E73', midnight:'#3D1534',
} as const;
export const palette = {
  ...swatches,
  light:swatches.beige, cream:swatches.apricot, rose:swatches.lavender,
  mauve:swatches.grape, pine:swatches.midnight,
} as const;
export const letterColors = [palette.beige, palette.apricot, palette.teaGreen, palette.lavender, palette.beige];
