const express = require('express');
const app = express();

// VULNERABILITY: Allows saving files without checking extension types (RCE).
app.post('/api/upload', (req, res) => {
  const file = req.files.avatar;
  file.mv('./uploads/' + file.name);
  res.send('Uploaded');
});