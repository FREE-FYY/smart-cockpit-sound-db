/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "Noto Sans SC", "Microsoft YaHei", "sans-serif"]
      },
      colors: {
        cockpit: {
          ink: "#06100d",
          panel: "#0b1713",
          glass: "rgba(17, 34, 29, 0.64)",
          line: "rgba(142, 255, 206, 0.16)",
          green: "#38f7a5",
          mint: "#9afbd2",
          cyan: "#63e6ff",
          dim: "#8aa199"
        }
      },
      boxShadow: {
        glow: "0 0 40px rgba(56, 247, 165, 0.18)",
        insetGlow: "inset 0 1px 0 rgba(255,255,255,.08)"
      },
      backgroundImage: {
        "radial-grid":
          "radial-gradient(circle at 15% 10%, rgba(56,247,165,.18), transparent 28%), radial-gradient(circle at 85% 0%, rgba(99,230,255,.12), transparent 26%), linear-gradient(180deg, #07100d 0%, #081713 56%, #050807 100%)"
      }
    }
  },
  plugins: []
};
