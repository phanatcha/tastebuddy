const fs = require('fs');
const files = [
  'src/services/api.js',
  'src/components/Navbar.jsx',
  'src/components/RecipeCard.jsx',
  'src/pages/RecipeDetail.jsx'
];
files.forEach(f => {
  let c = fs.readFileSync(f, 'utf8');
  c = c.replace(/\\`/g, '`').replace(/\$/g, '$');
  fs.writeFileSync(f, c);
});
