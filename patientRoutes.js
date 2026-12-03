const express = require('express');
const router = express.Router();
const Patient = require('../models/patientModel');

// @route   GET api/patients
// @desc    Get all patients
// @access  Public
router.get('/', async (req, res) => {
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
router.post('/', async (req, res) => {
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
router.get('/:id', async (req, res) => {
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
router.put('/:id', async (req, res) => {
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
router.delete('/:id', async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json({ message: 'Patient removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;