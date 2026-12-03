import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFilePdf,
  faDownload,
  faClipboard,
  faPrint,
} from '@fortawesome/free-solid-symptoms';
import jsPDF from 'jsPDF';
import 'jsPDF/font/standard_fonts.js';
import './ReportGenerator.css';

const ReportGenerator = ({ setView, patients }) => {
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState('light');

  // Detect system theme
  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
    const updateTheme = () => setTheme(prefersDark.matches ? 'dark' : 'light');
    updateTheme();
    const onChange = e => setTheme(e.matches ? 'dark' : 'light');
    prefersDark.addEventListener('change', onChange);
    return () => prefersDark.removeEventListener('change', onChange);
  }, []);

  const generatePDF = async () => {
    if (!patients || patients.length === 0) return;

    setLoading(true);
    try {
      // Get all patients data
      const response = await fetch('/api/patients');
      const allPatients = await response.json();

      if (allPatients.length === 0) {
        alert('No patient data available to generate report');
        setLoading(false);
        return;
      }

      // Create PDF
      const doc = new jsPDF();

      // Color scheme based on theme
      const themeColors = theme === 'dark' ? {
        primary: '#1e293b',
        secondary: '#0f172b',
        accent: '#3b82f6',
        text: '#f8fafc',
        border: '#64748b',
      } : {
        primary: '#f8fafc',
        secondary: '#ffffff',
        accent: '#3b82f6',
        text: '#1e293b',
        border: '#e2e8f0',
      };

      // Title
      doc.setFillColor(...hexToRgb(themeColors.primary));
      doc.setDrawColor(...hexToRgb(themeColors.accent));
      doc.setLineWidth(2);
      doc.rect(0, 0, 210, 29.7, 'F');

      // Header text
      doc.setFontSize(22);
      doc.setTextColor(...hexToRgb(themeColors.text));
      doc.setFont('helvetica', 'bold');
      doc.text('AI HealthInsight Pro', 20, 30);

      doc.setFontSize(12);
      doc.setTextColor(...hexToRgb(themeColors.secondary));
      doc.setFont('helvetica', 'normal');
      doc.text('Patient Analysis Report', 20, 45);

      // Generation date
      const date = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      doc.setFontSize(10);
      doc.setTextColor(...hexToRgb(themeColors.border));
      doc.text(`Generated: ${date}`, 20, 55);

      // Patient stats section
      const totalPatients = allPatients.length;
      const avgSeverity =
        totalPatients > 0
          ? (
              allPatients.reduce((sum, p) => sum + (p.severity || 1), 0) /
              totalPatients
            ).toFixed(1) ||
          1
          : 1;
      const commonIllnesses = allPatients
        .map((p) => p.illness || 'Unknown')
        .reduce((acc, illness) => {
          acc[illness] = (acc[illness] || 0) + 1;
          return acc;
        }, {});

      const mostCommon = Object.entries(commonIllnesses).sort((a, b) => b[1] - a[1])[0][0];

      // Summary stats box
      doc.setFillColor(...hexToRgb(themeColors.secondary));
      doc.setDrawColor(...hexToRgb(themeColors.accent));
      doc.setLineWidth(1);
      doc.rect(15, 70, 180, 50, 'F');

      doc.setFontSize(10);
      doc.setTextColor(...hexToRgb(themeColors.text));

      doc.setFont('helvetica', 'bold');
      doc.text(`Total Patients: ${totalPatients}`, 20, 78);

      doc.setFont('helvetica', 'normal');
      doc.text(`Average Severity: ${avgSeverity}/10`, 20, 88);

      doc.setFont('helvetica', 'bold');
      doc.text(`Most Common Illness: ${mostCommon}`, 20, 98);

      // Patients list section start
      let yPos = 125;

      doc.setFontSize(10);
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...hexToRgb(themeColors.border));
      doc.setLineWidth(0.5);

      // Table header
      doc.setFillColor(...hexToRgb(themeColors.primary));
      doc.rect(15, yPos, 180, 12, 'F');

      doc.setTextColor(...hexToRgb(themeColors.text));
      doc.setFont('helvetica', 'bold');
      const headers = ['Name', 'Age', 'Illness', 'Severity', 'AI Analysis'];
      headers.forEach((header, i) => {
        doc.text(header, 16 + i * 32, yPos + 8);
      });

      yPos += 14;

      // Table rows - show last 10 patients
      const patientsToShow = allPatients.slice(-10).reverse();
      doc.setFont('helvetica', 'normal');

      patientsToShow.forEach((patient, index) => {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
          // Re-draw header
          doc.setFillColor(...hexToRgb(themeColors.primary));
          doc.rect(15, yPos, 180, 12, 'F');
          doc.setTextColor(...hexToRgb(themeColors.text));
          doc.setFont('helvetica', 'bold');
          headers.forEach((header, i) => {
            doc.text(header, 16 + i * 32, yPos + 8);
          });
          yPos += 14;
        }

        const severityColor =
          (patient.severity || 1) >= 8
            ? '#ef4444'
            : (patient.severity || 1) >= 5
              ? '#f59e0b'
              : '#10b981';

        doc.setTextColor(...hexToRgb(themeColors.text));
        doc.text(patient.name || 'Unknown', 16, yPos);
        doc.text(String(patient.age || 0), 48, yPos);
        doc.text(patient.illness || 'N/A', 80, yPos);
        doc.text(`${patient.severity || 1}/10`, 112, yPos);

        // Truncated AI analysis preview
        const analysisPreview =
          patient.aiAnalysis?.substring(0, 40) + '...';
        doc.text(analysisPreview || '—', 144, yPos);

        yPos += 8;
      });

      // Footer disclaimer
      yPos = 270;
      doc.setFillColor(240, 244, 248);
      doc.rect(15, yPos, 180, 20, 'F');
      doc.setFontSize(7);
      doc.setTextColor(100, 113, 133);
      doc.setFont('helvetica', 'italic');
      doc.text(
        'Disclaimer: This report is generated by AI for informational purposes only. NOT a medical diagnosis. Always consult qualified healthcare professionals for proper medical advice.',
        15,
        yPos + 5
      );

      // Download button styling info
      doc.setFontSize(8);
      doc.setTextColor(...hexToRgb(themeColors.border));
      doc.text(
        'Saved as: AI_HealthInsight_Report.pdf',
        15,
        yPos + 12
      );

      // Save PDF
      doc.save(`AI_HealthInsight_Report_${new Date().toISOString().split('T')[0]}.pdf`);

      setLoading(false);
    } catch (err) {
      console.error('PDF generation error:', err);
      alert('Failed to generate PDF report. Please try again.');
      setLoading(false);
    }
  };

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? [
          parseInt(result[1], 16),
          parseInt(result[2], 16),
          parseInt(result[3], 16),
        ]
      : [255, 255, 255];
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Report Section Header */}
      <header className="border-b bg-accent/50 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              <FontAwesomeIcon icon={faFilePdf} className="text-primary-600 mr-2" />
              Generate Report
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              AI-powered patient analysis report
            </p>
          </div>
          <div className="flex items-center gap-3">
            <FontAwesomeIcon
              icon={faMoon}
              onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
              className="cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors"
            />
            <span className="text-xs text-muted-foreground">{theme}</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4">
        {/* Patients Info Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {/* Total Patients Card */}
          <div className="rounded-2xl border-border/50 backdrop-blur-sm p-4 shadow-sm text-center">
            <FontAwesomeIcon icon={faUser} className="text-2xl text-primary-500 mb-2" />
            <p className="text-3xl font-bold text-foreground">
              {patients?.length || 0}+
            </p>
            <p className="text-sm text-muted-foreground">Total Patients</p>
          </div>

          {/* AI Analyses Card */}
          <div className="rounded-2xl border-border/50 backdrop-blur-sm p-4 shadow-sm text-center">
            <FontAwesomeIcon icon={faBrain} className="text-2xl text-primary-500 mb-2" />
            <p className="text-3xl font-bold text-foreground">
              {patients?.length || 0}+
            </p>
            <p className="text-sm text-muted-foreground">AI Analyses</p>
          </div>

          {/* Report Card */}
          <div
            onClick={generatePDF}
            className={`rounded-2xl border-border/50 backdrop-blur-sm p-4 shadow-sm cursor-pointer hover:shadow-lg transition-all ${loading ? 'opacity-50 cursor-not-allowed' : 'bg-primary-600 text-white'}`}
          >
            <FontAwesomeIcon
              icon={faFilePdf}
              className="text-2xl text-white mb-2 flex justify-center items-center"
            />
            <div className="text-sm">
              <p className="font-medium text-white">Generate PDF</p>
              <p className="text-opacity-80">Report</p>
            </div>
            {loading && (
              <div className="mt-2 text-xs opacity-90">
                Generating...
              </div>
            )}
          </div>
        </div>

        {/* Patients Summary */}
        {patients && patients.length > 0 && (
          <div className="rounded-2xl border-border/50 backdrop-blur-sm p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              <FontAwesomeIcon icon={faClipboard} className="text-primary-400 mr-2" />
              Patients Summary ({patients.length})
            </h2>

            <div className="space-y-3 text-sm">
              {patients
                .slice(-5)
                .reverse()
                .map((patient, index) => (
                  <div
                    key={patient._id || index}
                    className="p-3 rounded-lg border-border/50 bg-card transition-colors hover:bg-border"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">
                        {patient.name || 'Unknown Patient'}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {patient.severity ? `${patient.severity}/10` : '—'}
                      </span>
                    </div>
                    {patient.aiAnalysis && (
                      <p className="text-foreground truncate line-clamp-1">
                        {patient.aiAnalysis.substring(0, 80)}...
                      </p>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Quick Action */}
        <div className="mt-6 rounded-2xl border-border/50 backdrop-blur-sm p-6 shadow-sm">
          <h3 className="text-base font-medium text-foreground mb-3">
            <FontAwesomeIcon icon={faSearch} className="text-primary-400 mr-2" />
            Quick Filters
          </h3>
          <p className="text-sm text-muted-foreground">
            Filter by severity range, illness type, or date range to generate
            targeted reports for specific patient groups.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-8 border-t bg-background/50 backdrop-blur-sm py-4 text-center text-sm text-muted-foreground">
        <p>
          AI HealthInsight Pro • {'Not medical diagnosis'} • {'Consult healthcare professional'}
        </p>
      </footer>
    </div>
  );
};

export default ReportGenerator;