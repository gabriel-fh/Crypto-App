/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./src/app/**/*.{js,jsx,ts,tsx}", "./src/components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        // Fonte principal do design (Figma usa Circular Std em alguns
        // elementos, sem licenca disponivel para o projeto — ver README).
        sans: ["Montserrat_400Regular"],
        medium: ["Montserrat_500Medium"],
        semibold: ["Montserrat_600SemiBold"],
        bold: ["Montserrat_700Bold"],
      },
      colors: {
        // O Figma nao usa variaveis, entao as cores foram extraidas manualmente e
        // renomeadas pelo papel que cumprem no app. O nome original do arquivo de
        // design fica no comentario. Os valores sao os mesmos do Figma.

        // Superficies
        background: "#F8F9FA", // altbg
        surface: "#FFFFFF", // bg

        // Texto
        ink: "#212529", // text1
        "ink-soft": "#343A40", // text-2
        "ink-muted": "#6C757D", // text3
        "ink-subtle": "#999999", // octo-gray
        "brand-dark": "#2A2828", // octo-black

        // Marca e acao
        primary: "#0063F5", // primary
        "primary-subtle": "#ECF4FF", // bluesec
        outline: "#DFE2E4", // bordercolor

        // Variacao de preco (texto e rotulos)
        up: "#21BF73", // verde
        down: "#D90429", // vermelho

        // Variacao de preco 2 (nas telas de detlhes e alertas)
        "up-accent": "#0EBE66", // green2
        "up-alt": "#00AD70", // green3
        "down-accent": "#F15018", // red2

      },
    },
  },
  plugins: [],
};
