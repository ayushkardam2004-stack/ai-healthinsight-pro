import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import SymptomChecker from '../components/SymptomChecker';
import Dashboard from '../components/Dashboard';
import ReportGenerator from '../components/ReportGenerator';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faStethoscope,
  faHeartbeat,
  faChartLine,
  faClipboard,
  faMoon,
  faSun,
} from '@fortawesome/free-solid-sympy';

const Index = () => {
  const [view, setView] = useState('symptom-checker'); // symptom-checker | dashboard | reports
  const [theme, setTheme] = useState('light');

  // System theme detection
  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
    const updateTheme = () => {
      setTheme(prefersDark.matches ? 'dark' : 'light');
    };
    updateTheme();
    const onChange = e => setTheme(e.matches ? 'dark' : 'light');
    prefersDark.addEventListener('change', onChange);
    return () => prefersDark.removeEventListener('change', onChange);
  }, []);

  const toggleView = (newView) => setView(newView);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Theme Toggle in Header */}
      <header className="border-b bg-accent/50 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <FontAwesomeIcon icon={faHeartbeat} className="text-primary-600 text-2xl" />
            <span className="text-xl font-bold text-foreground">AI HealthInsight Pro</span>
          </div>
          <div className="flex items-center gap-2">
            <FontAwesomeIcon
              icon={theme === 'dark' ? faSun : faMoon}
              onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
              className="cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors"
            />
            <span className="text-xs text-muted-foreground">{theme}</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto p-4">
        {/* View Switcher */}
        <div className="mb-6 flex gap-2 rounded-md border-border/50 p-2">
          <button
            onClick={() => toggleView('symptom-checker')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${view === 'symptom-checker' ? 'bg-primary-600 text-white' : 'bg-background text-foreground hover:bg-border'}`}
          >
            Symptom Checker
          </button>
          <button
            onClick={() => toggleView('dashboard')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${view === 'dashboard' ? 'bg-primary-600 text-white' : 'bg-background text-foreground hover:bg-border'}`}
          >
            Dashboard
          </button>
          <button
            onClick={() => toggleView('reports')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${view === 'reports' ? 'bg-primary-600 text-white' : 'bg-background text-foreground hover:bg-border'}`}
          >
            Reports
          </button>
        </div>

        {/* Route Views */}
        {view === 'symptom-checker' && <SymptomChecker setView={toggleView} />}
        {view === 'dashboard' && <Dashboard setView={toggleView} />}
        {view === 'reports' && <ReportGenerator setView={toggleView} />}
      </main>

      {/* Footer */}
      <footer className="mt-8 text-center text-sm text-muted-foreground">
        <p>
          AI-powered health insights • {'Not medical diagnosis'} • Consult healthcare professional
        </p>
      </footer>
    </div>
  );
};

export default Index;