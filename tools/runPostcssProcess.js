const fs = require('fs');
const postcss = require('postcss');
const path = require('path');
const input = path.resolve(__dirname, '..', 'src', 'index.css');
const css = fs.readFileSync(input, 'utf8');
(async () => {
  try {
    const result = await postcss([require('@tailwindcss/postcss'), require('autoprefixer')]).process(css, { from: input });
    console.log('Processed OK — length:', result.css.length);
  } catch (err) {
    console.error('Processing failed:');
    console.error(err.stack || err.message || err);
    process.exit(1);
  }
})();
