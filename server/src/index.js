// server/src/index.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const runRouter = require('./routes/run');
const llmRouter = require('./routes/llm');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json({ limit: '2mb' }));
app.use(cors({ origin: process.env.ORIGIN_ALLOWED || '*' }));

app.use('/api/run', runRouter);
app.use('/api/llm', llmRouter);

app.get('/', (req, res) => {
  res.json({ ok: true, message: "CodeRunner Server Running" });
});

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log("MongoDB Connected");
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
})
.catch(err => {
  console.error("MongoDB Error:", err.message);
  // still start server for development
  app.listen(PORT, () => console.log(`Server started without Mongo on http://localhost:${PORT}`));
});
