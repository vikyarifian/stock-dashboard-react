module.exports = {
  purge: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}'
  ],
  darkMode: false, // or 'media' or 'class'
  theme: {
    extend: {
      // colors: {
      //   gudangBlue: '#1e3a8a',
      //   gudangGreen: '#10b981'
      // }
    },
  },
  variants: {
    extend: {
      opacity: ['disabled'],
      cursor: ['disabled']
    },
  },
  plugins: [],
}
