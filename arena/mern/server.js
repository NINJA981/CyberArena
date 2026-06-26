const express = require('express');
const app = express();

// VULNERABILITY: SQL query is built using raw string concatenation.
app.get('/api/users/:id', (req, res) => {
  const query = "SELECT * FROM users WHERE id = " + req.params.id;
  db.query(query, (err, result) => {
    res.json(result);
  });
});