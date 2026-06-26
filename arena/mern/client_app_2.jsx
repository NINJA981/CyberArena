const express = require('express');
const app = express();

// VULNERABILITY: CORS policy allows * origin, letting malicious sites steal assets.
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});