/** @type {import("tailwindcss").ThemeConfig["extend"]["colors"]} */
const colors = {
  // Superficies
  background: "#F8F9FA", // altbg
  surface: "#FFFFFF", // bg

  // Texto
  ink: {
    DEFAULT: "#212529", // text1
    soft: "#343A40", // text-2
    muted: "#6C757D", // text3
    subtle: "#999999", // octo-gray
  },
  "brand-dark": "#2A2828", // octo-black

  // Marca e acao
  primary: {
    DEFAULT: "#0063F5", // primary
    subtle: "#ECF4FF", // bluesec
  },
  outline: "#DFE2E4", // bordercolor

  // Variacao de preco (texto e rotulos)
  up: {
    DEFAULT: "#21BF73", // verde
    accent: "#0EBE66", // green2
    alt: "#00AD70", // green3
  },
  down: {
    DEFAULT: "#D90429", // vermelho
    accent: "#F15018", // red2
  },
};

module.exports = { colors };
