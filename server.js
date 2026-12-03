const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/healthtrack')
  .then(() => console.log('📊 MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// Patient Schema & Model
const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dateOfAdmission: { type: Date, required: true },
  illness: { type: String, required: true },
  severity: { type: Number, min: 1, max: 10, default: 1 },
  symptoms: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Patient = mongoose.model('Patient', patientSchema);

// API Routes

// @route   GET api/patients
// @desc    Get all patients
// @access  Public
app.get('/api/patients', async (req, res) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });
    res.json(patients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   POST api/patients
// @desc    Create new patient
// @access  Public
app.post('/api/patients', async (req, res) => {
  try {
    const { name, dateOfAdmission, illness, severity, symptoms } = req.body;
    const newPatient = new Patient({
      name,
      dateOfAdmission,
      illness,
      severity: severity || 1,
      symptoms: symptoms || [],
    });
    const patient = await newPatient.save();
    res.status(201).json(patient);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// @route   GET api/patients/:id
// @desc    Get single patient
// @access  Public
app.get('/api/patients/:id', async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   PUT api/patients/:id
// @desc    Update patient
// @access  Public
app.put('/api/patients/:id', async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        dateOfAdmission: req.body.dateOfAdmission,
        illness: req.body.illness,
        severity: req.body.severity,
        symptoms: req.body.symptoms,
        updatedAt: Date.now()
      },
      { new: true }
    );
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// @route   DELETE api/patients/:id
// @desc    Delete patient
// @access  Public
app.delete('/api/patients/:id', async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json({ message: 'Patient removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'HealthTrack Pro API Running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🏥 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}`);
});

module.exports = app;