/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      // Cores de tema como string `rgb(var(--x))` SEM <alpha-value> → a utility base
      // sai limpa (`rgb(var(--main))`), sem a maquinaria --tw-*-opacity. As variáveis
      // não vão no :root; são aplicadas inline via getter `styles` do store.
      colors: {
        main: "rgb(var(--main))",
        mainText: "rgb(var(--mainText))",
        mainHover: "rgb(var(--mainHover))",
        from: "rgb(var(--from))",
        to: "rgb(var(--to))",
      },
      backgroundImage: {
        // Fade nas duas bordas (3 gradientes "to right" + 3 "to left").
        default:
          "linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 40%), linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 40%), linear-gradient(to right, rgb(var(--from) / 0.25), rgb(var(--to) / 0) 40%), linear-gradient(to left, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 40%), linear-gradient(to left, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 40%), linear-gradient(to left, rgb(var(--from) / 0.25), rgb(var(--to) / 0) 40%)",
        full: "linear-gradient(to bottom right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / var(--tw-bg-opacity, 0.9)))",
        "shadow-circle":
          "radial-gradient(circle, rgb(var(--main)), rgb(var(--main) / 0) 75%)",
        "shadow-circle-grayscale":
          "radial-gradient(circle, #c8c8c8, hsla(0, 0%, 78%, 0) 75%)",
      },
    },
  },
  plugins: [],
};
