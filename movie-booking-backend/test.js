try {
  require('./index.js');
} catch (e) {
  const fs = require('fs');
  fs.writeFileSync('error_out.txt', e.stack || e.message);
}
