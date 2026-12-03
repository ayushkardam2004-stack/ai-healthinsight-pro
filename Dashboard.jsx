import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartLine,
  faUser,
  faCalendar,
  faHeart,
  faStethoscope,
} from '@fortawesome/free-solid-symptoms';
import { Recharts } from 'recharts';
import './Dashboard.css';

const Dashboard = ({ setView }) => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('week'); // week | month | year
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

  useEffect(() => {
    fetch('/api/patients')
      .then(res => res.json())
      .then(data => {
        setPatients(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch patients:', err);
        setLoading(false);
      });
  }, [timeRange]);

  // Calculate stats
  const totalPatients = patients.length;
  const avgSeverity =
    totalPatients > 0
      ? (
          patients.reduce((sum, p) => sum + (p.severity || 1), 0) /
          totalPatients
        ).toFixed(1) ||
      1
      : 1;
  const commonIllnesses = patients
    .map((p) => p.illness || 'Unknown')
    .reduce((acc, illness) => {
      acc[illness] = (acc[illness] || 0) + 1;
      return acc;
    }, {});

  const mostCommonIllness =
    totalPatients > 0
      ? Object.entries(commonIllnesses).sort((a, b) => b[1] - a[1])[0][0]
      : 'No data';

  // Timeline data based on time range
  const getTimelineData = () => {
    const now = new Date();
    let startDate;

    if (timeRange === 'week') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (timeRange === 'month') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else {
      startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
    }

    const filtered = patients.filter(
      (p) => new Date(p.createdAt) >= startDate
    );

    // Group by date
    const dateMap = {};
    filtered.forEach((p) => {
      const date = new Date(p.createdAt).toISOString().split('T')[0];
      dateMap[date] = (dateMap[date] || 0) + 1;
    });

    // Create timeline array
    const timeline = [];
    let current = new Date(startDate);
    while (current <= now) {
      const dateStr = current.toISOString().split('T')[0];
      timeline.push({
        date: dateStr,
        count: dateMap[dateStr] || 0,
      });
      current = new Date(current.getTime() + 24 * 60 * 60 * 1000);
    }

    return timeline;
  };

  const timelineData = getTimelineData();

  // Chart data for Recharts
  const chartData = React.useMemo(() => {
    if (timelineData.length === 0) return [];

    // Get last 7-30-365 points depending on range
    const maxPoints = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 90;
    const step = Math.max(1, Math.ceil(timelineData.length / maxPoints));
    const sliced = timelineData.slice(0, -1); // exclude current

    return sliced
      .map((entry, index) => ({
        name: new Date(entry.date).toLocaleDateString('en-US', {
          month: timeRange === 'week' ? 'short' : timeRange === 'month' ? 'numeric' : 'short',
          day: timeRange === 'week' ? 'numeric' : undefined,
        }),
        count: entry.count,
      }))
      .filter((_, i) => i % step === 0);
  }, [timelineData, timeRange]);

  const barChartDomain = React.useMemo(() => {
    if (chartData.length === 0) return [0, 1];
    const maxCount = Math.max(...chartData.map((d) => d.count), 1);
    return [0, maxCount * 1.2];
  }, [chartData]);

  const handleViewChange = (newView) => setView(newView);

  return (
    <div className="space-y-6">
      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Patients Card */}
        <div className="rounded-2xl border-border/50 backdrop-blur-sm p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Total Patients</h3>
              <p className="text-3xl font-bold text-foreground">{totalPatients}</p>
            </div>
            <FontAwesomeIcon icon={faUser} className="text-primary-400 text-2xl" />
          </div>
        </div>

        {/* Average Severity Card */}
        <div className="rounded-2xl border-border/50 backdrop-blur-sm p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">
                Avg Severity
              </h3>
              <p className="text-3xl font-bold text-primary-500">
                {avgSeverity}/10
              </p>
            </div>
            <FontAwesomeIcon icon={faHeart} className="text-primary-300 text-2xl" />
          </div>
        </div>

        {/* Most Common Illness Card */}
        <div className="rounded-2xl border-border/50 backdrop-blur-sm p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">
                Most Common
              </h3>
              <p className="text-3xl font-bold text-primary-500">
                {mostCommonIllness}
              </p>
            </div>
            <FontAwesomeIcon icon={faStethoscope} className="text-primary-300 text-2xl" />
          </div>
        </div>

        {/* AI Analysis Card */}
        <div className="rounded-2xl border-border/50 backdrop-blur-sm p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">
                AI Analyses
              </h3>
              <p className="text-3xl font-bold text-success-500">
                {totalPatients}+
              </p>
            </div>
            <FontAwesomeIcon icon={faBrain} className="text-primary-300 text-2xl" />
          </div>
        </div>
      </div>

      {/* Timeline Chart Section */}
      {totalPatients > 0 && (
        <div className="rounded-2xl border-border/50 backdrop-blur-sm p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <FontAwesomeIcon icon={faChartLine} className="text-primary-400" />
            Patient Admission Trend ({timeRange})
          </h3>

          <RechartsWrapper
            data={chartData}
            domain={barChartDomain}
            theme={theme}
          />
        </div>
      )}

      {/* Quick Filters */}
      <div className="flex gap-2 rounded-xl border-border/50 p-2 bg-card/80">
        <button
          onClick={() => setTimeRange('week')}
          className={`flex-1 rounded-lg py-2 px-3 text-sm font-medium ${timeRange === 'week' ? 'bg-primary-600 text-white' : 'text-foreground hover:bg-border transition-colors'}`}
        >
          Week
        </button>
        <button
          onClick={() => setTimeRange('month')}
          className={`flex-1 rounded-lg py-2 px-3 text-sm font-medium ${timeRange === 'month' ? 'bg-primary-600 text-white' : 'text-foreground hover:bg-border transition-colors'}`}
        >
          Month
        </button>
        <button
          onClick={() => setTimeRange('year')}
          className={`flex-1 rounded-lg py-2 px-3 text-sm font-medium ${timeRange === 'year' ? 'bg-primary-600 text-white' : 'text-foreground hover:bg-border transition-colors'}`}
        >
          Year
        </button>
      </button>
    </div>

    {/* View Switcher */}
    <div className="mt-6 flex gap-2">
      <button
        onClick={() => handleViewChange('symptom-checker')}
        className={`p-3 rounded-md text-sm font-medium ${view === 'symptom-checker' ? 'bg-primary-600 text-white' : 'hover:bg-border transition-colors'}`}
      >
        ← Back to Symptom Checker
      </button>
      <button
        onClick={() => handleViewChange('reports')}
        className={`p-3 rounded-md text-sm font-medium ${view === 'reports' ? 'bg-primary-600 text-white' : 'hover:bg-border transition-colors'}`}
      >
        Generate Report →
      </button>
    </div>
  );
};

// Recharts Wrapper Component
const RechartsWrapper = ({ data, domain, theme }) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDark(prefersDark.matches);
    const onChange = e => setIsDark(e.matches);
    prefersDark.addEventListener('change', onChange);
    return () => prefersDark.removeEventListener('change', onChange);
  }, []);

  const ColorPalette = isDark
    ? { primary: '#f8fafc', background: '#0f172b', grid: '#334155' }
    : { primary: '#f8fafc', background: '#ffffff', grid: '#e2e8f0' };

  return (
    <div>
      <Recharts.LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
        <Recharts.XAxis
          dataKey="name"
          stroke="#64748b"
          unline={false}
          tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }}
          domain={['0%', '100%']}
        />
        <Recharts.YAxis
          domain={domain}
          stroke="#64748b"
          tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }}
        />
        <Recharts.Line
          type="monotone"
          dataKey="count"
          stroke="primary"
          fill="primary-alpha"
          activeDot={{ r: 8 }}
          hover={{ r: 12 }}
          connectDots={true}
        />
        <Recharts.Tooltip />
        <Recharts.Legend verticalAlign="middle" height={36} />
      </Recharts.LineChart>
    </div>
  );
};

export default Dashboard;