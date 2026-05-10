import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  Utensils,
  Leaf,
  Heart,
  TrendingUp,
  AlertCircle,
  Recycle,
  Sprout,
  Globe
} from 'lucide-react';
import Navbar from '../components/Navbar';

const AnalyticsDashboard = () => {
  const [data, setData] = useState({
    totalFood: 0,
    totalMeals: 0,
    totalCO2: 0,
    donations: 0,
    monthlyTrend: []
  });
  
  const [cityData, setCityData] = useState([]);

  const [sustainability, setSustainability] = useState({
    co2Saved: 0,
    compostGenerated: 0,
    wasteDiverted: 0,
    impactPercentage: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const ANALYTICS_API = import.meta.env.VITE_ANALYTICS_API || "http://localhost:5001";
        
        const [overviewRes, cityRes, sustainabilityRes] = await Promise.all([
          fetch(`${ANALYTICS_API}/analytics/overview`),
          fetch(`${ANALYTICS_API}/analytics/city-wise`),
          fetch(`${ANALYTICS_API}/analytics/sustainability-insights`)
        ]);

        if (!overviewRes.ok) {
          throw new Error('Analytics service is unavailable');
        }

        const [overviewResult, cityResult, sustainabilityResult] = await Promise.all([
          overviewRes.json(),
          cityRes.json().catch(() => []),
          sustainabilityRes.json().catch(() => ({}))
        ]);

        setData({
          totalFood: overviewResult?.totalFood || 0,
          totalMeals: overviewResult?.totalMeals || 0,
          totalCO2: overviewResult?.totalCO2 || 0,
          donations: overviewResult?.donations || 0,
          monthlyTrend: Array.isArray(overviewResult?.monthlyTrend) ? overviewResult.monthlyTrend : []
        });
        
        setCityData(Array.isArray(cityResult) ? cityResult : []);

        setSustainability({
          co2Saved: sustainabilityResult?.co2Saved || 0,
          compostGenerated: sustainabilityResult?.compostGenerated || 0,
          wasteDiverted: sustainabilityResult?.wasteDiverted || 0,
          impactPercentage: sustainabilityResult?.impactPercentage || 0
        });

      } catch (err) {
        console.error("Error fetching analytics:", err);
        setError("Unable to load analytics data at the moment. Please try again later.");
        setCityData([]);
        setSustainability({
          co2Saved: 0,
          compostGenerated: 0,
          wasteDiverted: 0,
          impactPercentage: 0
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  // Use optional chaining for formatting
  const formatNumber = (num) => {
    return Number(num || 0).toLocaleString();
  };

  const formatDecimal = (num) => {
    return Number(num || 0).toLocaleString(undefined, { maximumFractionDigits: 1 });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Food Redistribution Analytics</h1>
          <p className="mt-2 text-gray-600">Track the impact of our community's food rescue efforts over time.</p>
        </div>

        {error ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-md flex items-start">
            <AlertCircle className="text-red-500 mr-3 mt-0.5" size={20} />
            <div>
              <h3 className="text-red-800 font-medium">Service Unavailable</h3>
              <p className="text-red-700 mt-1">{error}</p>
            </div>
          </div>
        ) : (
          <>
            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="bg-green-100 p-4 rounded-xl text-green-600">
                  <Utensils size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Total Food Rescued</p>
                  <p className="text-2xl font-bold text-gray-900">{formatDecimal(data?.totalFood)} <span className="text-sm font-normal text-gray-500">kg</span></p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="bg-orange-100 p-4 rounded-xl text-orange-600">
                  <Heart size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Meals Served</p>
                  <p className="text-2xl font-bold text-gray-900">{formatNumber(data?.totalMeals)}</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="bg-blue-100 p-4 rounded-xl text-blue-600">
                  <Leaf size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">CO₂ Emissions Saved</p>
                  <p className="text-2xl font-bold text-gray-900">{formatDecimal(data?.totalCO2)} <span className="text-sm font-normal text-gray-500">kg</span></p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                <div className="bg-purple-100 p-4 rounded-xl text-purple-600">
                  <TrendingUp size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Total Donations</p>
                  <p className="text-2xl font-bold text-gray-900">{formatNumber(data?.donations)}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
              {/* Line Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Monthly Food Redistribution Trend</h2>

                {data?.monthlyTrend?.length > 0 ? (
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={data.monthlyTrend}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6b7280', fontSize: 12 }}
                          dy={10}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6b7280', fontSize: 12 }}
                          dx={-10}
                        />
                        <Tooltip
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}
                          formatter={(value) => [`${formatDecimal(value)} kg`, 'Food Rescued']}
                          labelStyle={{ color: '#374151', fontWeight: 'bold', marginBottom: '4px' }}
                        />
                        <Line
                          type="monotone"
                          dataKey="amount"
                          stroke="#22c55e"
                          strokeWidth={3}
                          dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                          activeDot={{ r: 6, strokeWidth: 0 }}
                          animationDuration={1500}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[300px] w-full flex items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <p className="text-gray-500">No trend data available for the selected period.</p>
                  </div>
                )}
              </div>

              {/* City-wise Donations Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6">City-wise Donations</h2>
                {cityData && cityData.length > 0 ? (
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={cityData}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                        <XAxis 
                          dataKey="city" 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6b7280', fontSize: 12 }}
                          dy={10}
                        />
                        <YAxis 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6b7280', fontSize: 12 }}
                          dx={-10}
                        />
                        <Tooltip 
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}
                          formatter={(value) => [`${formatDecimal(value)} kg`, 'Food Donated']}
                          cursor={{ fill: '#f3f4f6' }}
                        />
                        <Bar dataKey="food" fill="#3b82f6" radius={[4, 4, 0, 0]} animationDuration={1500} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[300px] w-full flex items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <p className="text-gray-500">No city data available.</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Sustainability Insights Section */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Sustainability Insights</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-emerald-100 hover:shadow-md transition-shadow relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 opacity-5">
                    <Globe size={100} />
                  </div>
                  <div className="flex flex-col">
                    <div className="bg-emerald-50 text-emerald-600 p-3 rounded-lg w-fit mb-4 border border-emerald-100">
                      <Globe size={24} />
                    </div>
                    <p className="text-sm font-medium text-gray-500 mb-1">CO₂ Saved</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {formatDecimal(sustainability?.co2Saved)}
                      <span className="text-sm font-normal text-gray-500 ml-1">kg</span>
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-amber-100 hover:shadow-md transition-shadow relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 opacity-5">
                    <Sprout size={100} />
                  </div>
                  <div className="flex flex-col">
                    <div className="bg-amber-50 text-amber-600 p-3 rounded-lg w-fit mb-4 border border-amber-100">
                      <Sprout size={24} />
                    </div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Compost Generated</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {formatDecimal(sustainability?.compostGenerated)}
                      <span className="text-sm font-normal text-gray-500 ml-1">kg</span>
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-sky-100 hover:shadow-md transition-shadow relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 opacity-5">
                    <Recycle size={100} />
                  </div>
                  <div className="flex flex-col">
                    <div className="bg-sky-50 text-sky-600 p-3 rounded-lg w-fit mb-4 border border-sky-100">
                      <Recycle size={24} />
                    </div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Waste Diverted</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {formatDecimal(sustainability?.wasteDiverted)}
                      <span className="text-sm font-normal text-gray-500 ml-1">kg</span>
                    </p>
                  </div>
                </div>

                <div className="bg-emerald-600 rounded-2xl p-6 shadow-sm border border-emerald-500 hover:shadow-md transition-shadow relative overflow-hidden text-white">
                  <div className="absolute -right-4 -top-4 opacity-10">
                    <Leaf size={100} />
                  </div>
                  <div className="flex flex-col">
                    <div className="bg-emerald-500 text-white p-3 rounded-lg w-fit mb-4">
                      <Leaf size={24} />
                    </div>
                    <p className="text-sm font-medium text-emerald-100 mb-1">Impact Percentage</p>
                    <p className="text-3xl font-bold text-white">
                      {sustainability?.impactPercentage?.toLocaleString?.() || "0"}
                      <span className="text-lg font-normal text-emerald-100 ml-1">%</span>
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </>
        )}
      </main>
    </div>
  );
};

export default AnalyticsDashboard;
