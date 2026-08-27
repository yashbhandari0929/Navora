import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { ChartCard } from '@/components/charts/ChartCard';
import { KPICard } from '@/components/common/KPICard';
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Area, AreaChart } from 'recharts';
import { Activity, TrendingUp, DollarSign, Target } from 'lucide-react';
import { mlApi } from '@/api/mlApi';

const initialForecastData = [
  { date: 'Aug 20', actual: 14.20, predicted: 14.25, lower: 14.0, upper: 14.5 },
  { date: 'Aug 21', actual: 14.40, predicted: 14.30, lower: 14.1, upper: 14.6 },
  { date: 'Aug 22', actual: 14.60, predicted: 14.50, lower: 14.3, upper: 14.8 },
  { date: 'Aug 23', actual: 14.30, predicted: 14.65, lower: 14.4, upper: 14.9 },
  { date: 'Aug 24', actual: 14.10, predicted: 14.40, lower: 14.1, upper: 14.7 },
  { date: 'Aug 25', actual: 14.50, predicted: 14.30, lower: 14.0, upper: 14.6 },
  { date: 'Aug 26', actual: null, predicted: 14.20, lower: 13.9, upper: 14.5 }, // Today
  { date: 'Aug 27', actual: null, predicted: 14.05, lower: 13.7, upper: 14.4 },
  { date: 'Aug 28', actual: null, predicted: 13.80, lower: 13.5, upper: 14.1 },
  { date: 'Aug 29', actual: null, predicted: 13.75, lower: 13.4, upper: 14.0 },
  { date: 'Aug 30', actual: null, predicted: 13.90, lower: 13.6, upper: 14.2 },
];

export const RateForecastConsole = () => {
  const [chartData, setChartData] = useState(initialForecastData);
  const [mlBenchmark, setMlBenchmark] = useState<number>(14.20);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchForecast = async () => {
      try {
        const features = {
          'Cargo Quantity (Metric Tonnes)': 150000, 
          'Route Distance (Nautical Miles)': 4500,
          'Estimated Voyage Duration (Days)': 15,
          'Baltic Dry Index': 1800,
          'Baltic Capesize Index': 2500,
          'Baltic Panamax Index': 1500,
          'Thermal Coal Price (USD per Metric Tonne)': 120,
          'Iron Ore Price (USD per Metric Tonne)': 100,
          'Crude Oil Price (USD per Barrel)': 80,
          'Very Low Sulphur Fuel Oil Price (USD per Metric Tonne)': 600,
          'Commodity Type': 'Iron Ore',
          'Vessel Type': 'Capesize',
          'Route Identifier': 'Australia to India'
        };
        const response = await mlApi.getFreightForecast(features);
        if (response && response.predicted_freight_rate_usd) {
          const rate = Number(response.predicted_freight_rate_usd.toFixed(2));
          setMlBenchmark(rate);
          setChartData(prev => prev.map(d => 
            d.date === 'Aug 26' ? { ...d, predicted: rate, lower: rate - 0.3, upper: rate + 0.3 } : d
          ));
        }
      } catch (err) {
        console.error("Failed to fetch ML forecast:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchForecast();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Freight Rate Forecast Console" 
        description="ML-powered insights for the Australia (Hedland) to India (Paradip) route."
        breadcrumbs={[{ label: 'Chartering' }, { label: 'Rate Forecast' }]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Current Market Rate" value="$14.50" icon={DollarSign} trend={{ value: 1.5, isPositive: true }} />
        <KPICard title="ML Benchmark" value={`$${mlBenchmark.toFixed(2)}`} icon={Target} description={isLoading ? "Loading..." : "Target rate for today"} />
        <KPICard title="5-Day Forecast" value="$13.75" icon={TrendingUp} trend={{ value: 5.1, isPositive: false }} description="Expected drop" />
        <KPICard title="Confidence Score" value="89%" icon={Activity} description="High confidence" className="border-l-4 border-l-emerald-500" />
      </div>

      <div className="grid grid-cols-1 gap-6">
        <ChartCard title="XGBoost Freight Rate Forecast" description="Actual vs Predicted Rates with 95% Confidence Interval ($/MT)" height={450}>
          <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="date" axisLine={false} tickLine={false} />
            <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val.toFixed(2)}`} />
            <Tooltip 
              cursor={{ fill: 'rgba(0,0,0,0.05)' }} 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
              formatter={(value: any) => `$${Number(value).toFixed(2)}`}
            />
            <Legend />
            <Area type="monotone" dataKey="upper" stroke="none" fill="#dbeafe" activeDot={false} name="Upper Bound" />
            <Area type="monotone" dataKey="lower" stroke="none" fill="#ffffff" activeDot={false} name="Lower Bound" />
            <Line type="monotone" dataKey="predicted" stroke="#2563eb" strokeWidth={3} strokeDasharray="5 5" name="ML Predicted Rate" dot={false} />
            <Line type="monotone" dataKey="actual" stroke="#0f172a" strokeWidth={3} name="Actual Market Rate" dot={{ r: 4 }} activeDot={{ r: 6 }} />
          </AreaChart>
        </ChartCard>
      </div>
      
      {/* Best Booking Window */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 flex flex-col md:flex-row items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-emerald-900 mb-1">Optimal Booking Window Identified</h3>
          <p className="text-emerald-700">The ML model suggests the best time to fix the vessel is between <strong>Aug 28 and Aug 29</strong> to capture the lowest rates.</p>
        </div>
        <button className="mt-4 md:mt-0 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-6 rounded-md transition-colors whitespace-nowrap">
          Set Rate Alert
        </button>
      </div>
    </div>
  );
};
