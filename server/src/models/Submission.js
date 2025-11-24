// server/src/models/Submission.js
const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
  code: { type: String, required: true },
  language: { type: String, required: true },
  stdin: { type: String, default: '' },
  judge0TokenId: { type: String, default: '' },
  result: { type: mongoose.Schema.Types.Mixed }, // store judge0 result object
  llm: { type: mongoose.Schema.Types.Mixed }, // { explanation, fixedCode, testCase }
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Submission', SubmissionSchema);
