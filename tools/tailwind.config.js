// CSS de Tailwind ya compilado (reemplaza al CDN, que armaba el CSS en el teléfono).
// Si agregás clases de Tailwind nuevas en index.html o script.js, volvé a generarlo:
//   npx tailwindcss@3.4.17 -c tools/tailwind.config.js -i tools/tailwind.input.css -o assets/tailwind.css --minify
// y cambiá el ?v= del <link> en index.html.
module.exports = {
  content: ['./index.html', './script.js'],
  theme: { extend: {
    fontFamily: { serif: ['"Playfair Display"', 'serif'], sans: ['"DM Sans"', 'sans-serif'] },
    colors: { brand: { olive: '#2d3d27', oliveDark: '#1e2a1a', oliveLight: '#45583b', gold: '#d4af37', goldHover: '#b89628', pinkAccent: '#e8eedf' } }
  } }
}
