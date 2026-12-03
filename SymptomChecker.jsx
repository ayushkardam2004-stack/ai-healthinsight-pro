import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch,
  faMicrophone,
  faFaceFrown,
  faFaceGrimace,
  faPlus,
  faTimes,
} from '@fortawesome/free-solid-symptoms';
import { AlphaPicker } from 'react-color';
import './SymptomChecker.css';

const SymptomChecker = ({ setView }) => {
  const [symptoms, setSymptoms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');

  const genderOptions = [
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' },
    { value: 'Other', label: 'Other' },
  ];

  const addSymptom = (e) => {
    const value = e.target.value.trim();
    if (value && !symptoms.includes(value)) {
      setSymptoms([...symptoms, value]);
      e.target.value = '';
    }
  };

  const removeSymptom = (index) => setSymptoms(symptoms.filter((_, i) => i !== index));

  const analyzeWithAI = async () => {
    if (symptoms.length === 0) return;

    setLoading(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms }),
      });
      const data = await response.json();
      setAiResult(data);
    } catch (err) {
      console.error('AI Analysis error:', err);
      setAiResult({
        analysis:
          'AI analysis unavailable. Please try again later. Remember: This is not medical advice. Consult a healthcare professional for proper diagnosis.',
      });
    } finally {
      setLoading(false);
    }
  };

  const registerPatient = async () => {
    if (!name || symptoms.length === 0) return;

    setLoading(true);
    try {
      const response = await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, age: parseInt(age) || 0, gender, symptoms, severity: 5 }),
      });
      const data = await response.json();
      console.log('Patient registered:', data);

      // Reset form
      setSymptoms([]);
      setName('');
      setAge('');
      setGender('Male');
      setAiResult(null);
    } catch (err) {
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Common disclaimer text
  const disclaimer = (
    <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
      {''}{'}
      {'Not medical diagnosis. This AI analysis is for informational purposes only and does not constitute medical advice. Always consult with a qualified healthcare professional for proper diagnosis and treatment. In case of emergency, seek immediate medical attention.}
      {''
    }
  );

  return (
    <div className="space-y-6">
      {/* Symptom Input Section */}
      <div className="p-6 rounded-2xl border-border/50 backdrop-blur-sm shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          <FontAwesomeIcon icon={faStethoscope} className="text-primary-600 mr-2" />
          Symptom Analyzer
        </h3>

        {/* Symptom Chips */}
        <div className="space-y-2">
          {symptoms.map((symptom, index) => (
            <div
              key={index}
              className="inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-medium transition-all duration-200"
              style={{
                background: 'rgba(100, 116, 139, 0.2)',
                borderColor: 'rgba(100, 116, 139, 0.4)',
                color: '#64748b',
              }}
            >
              {symptom}
              <FontAwesomeIcon
                icon={faTimes}
                onClick={() => removeSymptom(index)}
                className="ml-2 cursor-pointer text-opacity-50 hover:text-foreground transition-colors"
                style={{ fontSize: '0.65em' }}
              />
            </div>
          ))}
          {symptoms.length < 5 && (
            <div className="flex rounded-full border border-border/50 p-2">
              <input
                type="text"
                value=""
                onChange={addSymptom}
                placeholder="Add a symptom..."
                className="flex-1 bg-transparent border-none outline-none text-sm text-placeholder placeholder:text-muted-foreground"
                aria-label="Add symptom"
                autoComplete="off"
              />
              <FontAwesomeIcon
                icon={faPlus}
                onClick={() => addSymptom({ target: { value: '' } })} // manual add
                className="ml-2 cursor-pointer opacity-50"
                style={{ fontSize: '0.7em' }}
              />
            </div>
          )}
        </div>

        {/* AI Analyze Button */}
        <button
          onClick={analyzeWithAI}
          disabled={loading || symptoms.length === 0}
          className={`w-full py-3 rounded-xl font-medium transition-all ${loading ? 'opacity-50 cursor-not-allowed' : 'bg-primary-600 text-white hover:bg-primary-700:focus-visible:outline-none:focus-visible:ring-2:focus-visible:ring-primary-500'}`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <FontAwesomeIcon icon={faMicrophone} className="animate-spin text-sm" />
              Analyzing...
            </span>
          ) : (
            <span>
              <FontAwesomeIcon icon={faFaceGrimace} className="mr-2" />
              AI Analyze Symptoms
            </span>
          )}
        </button>
      </div>

      {/* AI Results Section */}
      {aiResult && (
        <div className="p-6 rounded-2xl border border-primary-200/50 backdrop-blur-sm shadow-lg">
          <h3 className="text-lg font-semibold text-primary-400 mb-4">
            <FontAwesomeIcon icon={faFaceFrown} className="text-primary-500 mr-2" />
            AI Insights
          </h3>
          <div className="prose max-w-none text-primary-300">
            <p dangerouslySetInnerHTML={{ __html: aiResult.analysis }} />
          </div>
          <div className="mt-4 text-xs text-primary-500">
            {''}{'}
            {'Analysis generated: '}{new Date().toLocaleTimeString()}
            {''
          </div>
        </div>
      )}

      {/* Patient Registration Section */}
      <div className="p-6 rounded-2xl border-border/50 backdrop-blur-sm shadow-sm">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          <FontAwesomeIcon icon={faClipboard} className="text-primary-600 mr-2" />
          Register Patient Record
        </h3>

        <form onSubmit={(e) => {
          e.preventDefault();
          registerPatient();
        }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Patient Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter patient name"
                required
                className="w-full rounded-lg border-border px-3 py-2 focus:border-primary-500 focus:outline-none transition-colors"
                autoComplete="name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Age
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Age in years"
                min="0"
                max="120"
                className="w-full rounded-lg border-border px-3 py-2 focus:border-primary-500 focus:outline-none transition-colors"
                autoComplete="off"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-lg border-border px-3 py-2 focus:border-primary-500 focus:outline-none transition-colors"
              >
                {genderOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl font-medium transition-all ${loading ? 'opacity-50 cursor-not-allowed bg-border text-muted-foreground' : 'bg-primary-600 text-white hover:bg-primary-700:focus-visible:outline-none:focus-visible:ring-2:focus-visible:ring-primary-500'}`}
          >
            {loading ? '⏳ Registering...' : '💾 Register Patient'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SymptomChecker;