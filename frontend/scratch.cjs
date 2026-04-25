const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let c = fs.readFileSync(fullPath, 'utf8');
      if (c.includes('\`') || c.includes('\$')) {
          c = c.replace(/\\`/g, '`').replace(/\$/g, '$');
          fs.writeFileSync(fullPath, c);
      }
    }
  }
}
processDir('src');

