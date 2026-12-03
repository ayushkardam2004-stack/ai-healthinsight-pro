const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dateOfAdmission: { type: Date, required: true },
  illness: { type: String, required: true },
  severity: { type: Number, min: 1, max: 10, default: 1 },
  symptoms: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Patient', patientSchema);