import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { Thermometer, Flame, Snowflake, Droplets, Building2, Clock } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingScreen from '../components/LoadingScreen';
import { api } from '../services/api';
import { TemperatureData, TemperatureReading } from '../types';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Chart.js dark theme defaults
ChartJS.defaults.color = '#9ca3af';
ChartJS.defaults.borderColor = '#374151';

const defaultReadings: TemperatureReading[] = [
  { location: 'Room A', temp: 22.5, humidity: 45, status: 'normal', time: '10:30 AM' },
  { location: 'Room B', temp: 24.1, humidity: 52, status: 'normal', time: '10:28 AM' },
  { location: 'Room C', temp: 28.3, humidity: 58, status: 'warning', time: '10:25 AM' },
  { location: 'Room D', temp: 21.8, humidity: 48, status: 'normal', time: '10:22 AM' },
  { location: 'Room E', temp: 23.6, humidity: 50, status: 'normal', time: '10:20 AM' },
];

const TemperaturePage: React.FC = () => {
  const [data, setData] = useState<TemperatureData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.getTemperature();
        setData(res);
      } catch (err) {
        console.error('Failed to fetch temperature data:', err);
        // Fallback to default mock data if not set on backend
        setData({
          currentTemp: 24.2,
          maxTemp: 28.3,
          minTemp: 18.7,
          temperatureReadings: defaultReadings,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <LoadingScreen />;
  }

  const currentTemp = data?.currentTemp ?? 24.2;
  const maxTemp = data?.maxTemp ?? 28.3;
  const minTemp = data?.minTemp ?? 18.7;
  const readings = data?.temperatureReadings?.length ? data.temperatureReadings : defaultReadings;

  // Temperature Trend Line Chart data
  const tempChartData = {
    labels: ['6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM'],
    datasets: [
      {
        label: 'Temperature (°C)',
        data: [19, 21, 23, 25, 27, 26, 24],
        borderColor: '#8cbf3a',
        backgroundColor: 'rgba(140, 191, 58, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#8cbf3a',
        pointBorderColor: '#8cbf3a',
        pointHoverBackgroundColor: '#ffffff',
        pointHoverBorderColor: '#8cbf3a',
        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ],
  };

  // Humidity Levels Line Chart data
  const humidityChartData = {
    labels: ['6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM'],
    datasets: [
      {
        label: 'Humidity (%)',
        data: [55, 52, 48, 45, 43, 46, 50],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#3b82f6',
        pointHoverBackgroundColor: '#ffffff',
        pointHoverBorderColor: '#3b82f6',
        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ],
  };

  // Room Comparison Bar Chart data
  const roomChartData = {
    labels: ['Room A', 'Room B', 'Room C', 'Room D', 'Room E'],
    datasets: [
      {
        label: 'Temperature (°C)',
        data: [22.5, 24.1, 28.3, 21.8, 23.6],
        backgroundColor: [
          'rgba(140, 191, 58, 0.8)',
          'rgba(140, 191, 58, 0.8)',
          'rgba(251, 191, 36, 0.8)',
          'rgba(140, 191, 58, 0.8)',
          'rgba(140, 191, 58, 0.8)',
        ],
        borderColor: ['#8cbf3a', '#8cbf3a', '#fbbf24', '#8cbf3a', '#8cbf3a'],
        borderWidth: 2,
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: '#e5e7eb',
          font: { size: 12 },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        grid: { color: '#374151' },
        ticks: { color: '#9ca3af' },
      },
      x: {
        grid: { color: '#374151' },
        ticks: { color: '#9ca3af' },
      },
    },
  };

  return (
    <div className="min-h-screen bg-brand-dark text-brand-light flex flex-col justify-between font-source">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-8 p-6 bg-brand-tertiary border border-brand-border rounded-2xl shadow-xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-green mb-2 flex items-center justify-center gap-3">
            <Thermometer className="w-9 h-9" />
            <span>Temperature Monitor</span>
          </h1>
          <p className="text-brand-muted text-sm sm:text-base">
            Real-time smart environmental and thermal monitoring system
          </p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Latest Temp */}
          <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 shadow-xl hover:-translate-y-1 transition-all duration-300 hover:border-brand-green hover:shadow-brand-green/10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs uppercase tracking-wider text-brand-muted font-bold">Latest Temp</span>
              <div className="w-10 h-10 rounded-xl bg-brand-green/20 text-brand-green flex items-center justify-center">
                <Thermometer className="w-6 h-6" />
              </div>
            </div>
            <div className="text-4xl font-black text-brand-green mb-2">
              {currentTemp}
              <span className="text-lg font-normal text-brand-muted ml-1">°C</span>
            </div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brand-green/20 text-brand-green border border-brand-green/30">
              Normal
            </span>
          </div>

          {/* Max Today */}
          <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 shadow-xl hover:-translate-y-1 transition-all duration-300 hover:border-amber-400 hover:shadow-amber-400/10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs uppercase tracking-wider text-brand-muted font-bold">Max Today</span>
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center">
                <Flame className="w-6 h-6" />
              </div>
            </div>
            <div className="text-4xl font-black text-amber-400 mb-2">
              {maxTemp}
              <span className="text-lg font-normal text-brand-muted ml-1">°C</span>
            </div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400/20 text-amber-400 border border-amber-400/30">
              High
            </span>
          </div>

          {/* Min Today */}
          <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 shadow-xl hover:-translate-y-1 transition-all duration-300 hover:border-sky-400 hover:shadow-sky-400/10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs uppercase tracking-wider text-brand-muted font-bold">Min Today</span>
              <div className="w-10 h-10 rounded-xl bg-sky-400/20 text-sky-400 flex items-center justify-center">
                <Snowflake className="w-6 h-6" />
              </div>
            </div>
            <div className="text-4xl font-black text-sky-400 mb-2">
              {minTemp}
              <span className="text-lg font-normal text-brand-muted ml-1">°C</span>
            </div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-sky-400/20 text-sky-400 border border-sky-400/30">
              Low
            </span>
          </div>
        </div>

        {/* Charts Section */}
        <div className="space-y-6 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Temperature Trend */}
            <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-brand-green mb-4 flex items-center gap-2">
                <Thermometer className="w-5 h-5" />
                <span>Temperature Trend</span>
              </h3>
              <div className="h-64 sm:h-72 relative">
                <Line data={tempChartData} options={chartOptions} />
              </div>
            </div>

            {/* Humidity Levels */}
            <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-blue-400 mb-4 flex items-center gap-2">
                <Droplets className="w-5 h-5" />
                <span>Humidity Levels</span>
              </h3>
              <div className="h-64 sm:h-72 relative">
                <Line data={humidityChartData} options={chartOptions} />
              </div>
            </div>
          </div>

          {/* Room Comparison */}
          <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 shadow-xl">
            <h3 className="text-lg font-bold text-brand-green mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              <span>Room Comparison</span>
            </h3>
            <div className="h-64 sm:h-72 relative">
              <Bar data={roomChartData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Recent Readings Table */}
        <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 shadow-xl">
          <h2 className="text-xl font-bold text-brand-green mb-6 flex items-center gap-2">
            <Clock className="w-6 h-6" />
            <span>Recent Readings</span>
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-dark/80 border-b border-brand-border">
                  <th className="py-4 px-4 text-xs font-bold text-brand-green uppercase tracking-wider">Location</th>
                  <th className="py-4 px-4 text-xs font-bold text-brand-green uppercase tracking-wider">Temperature</th>
                  <th className="py-4 px-4 text-xs font-bold text-brand-green uppercase tracking-wider">Humidity</th>
                  <th className="py-4 px-4 text-xs font-bold text-brand-green uppercase tracking-wider">Status</th>
                  <th className="py-4 px-4 text-xs font-bold text-brand-green uppercase tracking-wider">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {readings.map((reading, index) => {
                  const isWarning = reading.status === 'warning';
                  const isCritical = reading.status === 'critical';
                  const statusBg = isCritical
                    ? 'bg-red-500/20 text-red-400 border-red-500/30'
                    : isWarning
                    ? 'bg-amber-400/20 text-amber-400 border-amber-400/30'
                    : 'bg-brand-green/20 text-brand-green border-brand-green/30';
                  const dotColor = isCritical
                    ? 'bg-red-500'
                    : isWarning
                    ? 'bg-amber-400'
                    : 'bg-brand-green';

                  return (
                    <tr
                      key={index}
                      className="hover:bg-brand-dark/50 transition-colors duration-200"
                    >
                      <td className="py-4 px-4 font-bold text-brand-light">{reading.location}</td>
                      <td className="py-4 px-4 text-brand-light">
                        <span className={`inline-block w-2.5 h-2.5 rounded-full mr-2 ${dotColor}`} />
                        {reading.temp}°C
                      </td>
                      <td className="py-4 px-4 text-brand-muted">{reading.humidity}%</td>
                      <td className="py-4 px-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${statusBg}`}>
                          {reading.status.charAt(0).toUpperCase() + reading.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-brand-muted text-sm">{reading.time}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TemperaturePage;
