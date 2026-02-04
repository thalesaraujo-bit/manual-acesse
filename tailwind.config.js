module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: { extend: {} },
  plugins: [],
}

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        acesse: {
          purple: "#8A2BE2",
          purpleLight: "#B96CFF",
          purpleXLight: "#E9C9FF",
          purpleDark: "#1A0A23",
          purpleDarker: "#120718",

          success: "#3ED27A",
          successLight: "#B9F3D1",

          white: "#FFFFFF",
          grayLight: "#F5F5F5",
          gray: "#BEBEC4",
          grayDark: "#6A6A6A",
          blackSoft: "#0D0D0F",
        },
      },
      fontFamily: {
        sans: ["Inter", "Roboto", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        acesse: "0 4px 24px rgba(138, 43, 226, 0.18)",
        card: "0 2px 10px rgba(0,0,0,0.08)",
      },
    },
  },
  plugins: [],
};


// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'acesse-purpleDark': '#5B2D8B',
        'acesse-purple': '#7A3EB1',
        'acesse-grayDark': '#4B4B4B',
      },
    },
  },
  plugins: [],
};
