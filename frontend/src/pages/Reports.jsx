import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import Layout from '../components/Layout';
import api from '../api';

function Reports() {
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [limit, setLimit] = useState(6); // last 6 months default
  
  const initialStartDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().substring(0, 10);
  const initialEndDate = new Date().toISOString().substring(0, 10);
  
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);

  const COLORS = [
    '#b60055', // Electric Pink (Primary)
    '#7000ff', // Deep Violet (Tertiary)
    '#fd8b00', // Burnt Orange (Secondary)
    '#22c55e', // Green
    '#3b82f6', // Blue
    '#ec4899', // Light Pink
    '#8b5cf6', // Violet
    '#f59e0b', // Amber
    '#10b981', // Emerald
    '#64748b', // Slate
  ];

  const fetchTrends = async () => {
    try {
      const res = await api.get(`/api/reports/monthly?limit=${limit}`);
      setTrends(res.data || []);
    } catch (err) {
      console.error('Error fetching trends:', err);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get(`/api/reports/categories?startDate=${startDate}&endDate=${endDate}`);
      setCategories(res.data || []);
    } catch (err) {
      console.error('Error fetching category shares:', err);
    }
  };

  useEffect(() => {
    const loadAllReports = async () => {
      setLoading(true);
      setError('');
      try {
        await Promise.all([fetchTrends(), fetchCategories()]);
      } catch (err) {
        setError('Failed to retrieve chart analytics.');
      } finally {
        setLoading(false);
      }
    };
    loadAllReports();
  }, [limit, startDate, endDate]);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val || 0);
  };

  // Custom styled Tooltip component matching theme variables
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const firstPayload = payload[0].payload;
      const title = firstPayload.monthName || firstPayload.categoryName;
      return (
        <div className="bg-surface-container-lowest p-3 rounded-xl border border-outline-variant/30 sunset-glow text-[12px] font-semibold">
          <p className="text-on-surface mb-1.5 font-bold">{title}</p>
          {payload.map((item, index) => (
            <p key={index} style={{ color: item.color || item.fill }}>
              {item.name}: {formatCurrency(item.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Calculate sum of category shares
  const totalExpense = categories.reduce((sum, item) => sum + (item.totalAmount || 0), 0);

  return (
    <Layout>
      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-[32px] font-extrabold text-on-surface tracking-tight">Financial Analytics</h1>
        <p className="text-[14px] text-outline font-medium mt-1">Audit cash flow history and analyze category shares.</p>
      </div>

      {loading ? (
        <div className="flex h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
      ) : error ? (
        <div className="bg-surface-container p-8 rounded-xl border border-error/10 text-center text-error">
          {error}
        </div>
      ) : (
        <div className="flex flex-col gap-12">
          
          {/* Section 1: Monthly Income vs Expense Trend Bar Chart */}
          <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/30 sunset-glow">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-[20px] font-bold text-on-surface">Cashflow History</h2>
                <p className="text-[13px] text-on-surface-variant">Compare cash inflows against outflows chronologically.</p>
              </div>

              {/* Limit Select dropdown filter */}
              <div className="flex items-center gap-2 self-start">
                <label className="text-[12px] font-bold text-outline uppercase tracking-wider">Interval:</label>
                <select
                  value={limit}
                  onChange={(e) => setLimit(parseInt(e.target.value))}
                  className="px-4 py-2 bg-background border border-outline-variant/60 rounded-full text-[13px] focus:outline-none focus:border-primary text-on-surface font-semibold cursor-pointer"
                >
                  <option value={3}>Last 3 Months</option>
                  <option value={6}>Last 6 Months</option>
                  <option value={12}>Last 12 Months</option>
                </select>
              </div>
            </div>

            {trends.length > 0 ? (
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1ede4" vertical={false} />
                    <XAxis
                      dataKey="monthName"
                      tick={{ fill: '#906e75', fontSize: 11, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#906e75', fontSize: 11, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `$${val}`}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f2ede4', opacity: 0.4 }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 13, fontWeight: 600, paddingTop: 10 }} />
                    <Bar dataKey="income" name="Income" fill="#7000ff" radius={[10, 10, 0, 0]} barSize={24} />
                    <Bar dataKey="expense" name="Expense" fill="#b60055" radius={[10, 10, 0, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-16 text-on-surface-variant text-[14px]">
                No cashflow logs recorded for the selected interval.
              </div>
            )}
          </div>

          {/* Section 2: Category shares Pie Chart */}
          <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/30 sunset-glow">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
              <div>
                <h2 className="text-[20px] font-bold text-on-surface">Category Spending Share</h2>
                <p className="text-[13px] text-on-surface-variant">Analyze expense percentage distributions for a date range.</p>
              </div>

              {/* Date Filters */}
              <div className="flex flex-wrap items-center gap-3 self-start">
                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-bold text-outline uppercase tracking-wider">From:</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-4 py-2 bg-background border border-outline-variant/60 rounded-full text-[13px] focus:outline-none focus:border-primary text-on-surface font-semibold cursor-pointer"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-bold text-outline uppercase tracking-wider">To:</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-4 py-2 bg-background border border-outline-variant/60 rounded-full text-[13px] focus:outline-none focus:border-primary text-on-surface font-semibold cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {categories.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                {/* Pie Chart container (5 columns) */}
                <div className="md:col-span-5 h-[300px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categories}
                        dataKey="totalAmount"
                        nameKey="categoryName"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={4}
                      >
                        {categories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend list details (7 columns) */}
                <div className="md:col-span-7 flex flex-col gap-4">
                  <div className="text-[14px] font-bold text-on-surface uppercase tracking-wider border-b border-outline-variant/20 pb-2 mb-2 flex justify-between">
                    <span>Category Share</span>
                    <span>Total: {formatCurrency(totalExpense)}</span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {categories.map((item, index) => (
                      <div key={item.categoryId} className="flex items-center justify-between p-3.5 bg-surface-container-low/30 rounded-xl border border-outline-variant/10">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          ></span>
                          <span className="text-[13px] font-bold text-on-surface truncate">{item.categoryName}</span>
                        </div>
                        <div className="text-right ml-4 shrink-0">
                          <p className="text-[13px] font-extrabold text-on-surface">{item.percentage}%</p>
                          <p className="text-[11px] font-semibold text-outline">{formatCurrency(item.totalAmount)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-on-surface-variant text-[14px]">
                No expense logs recorded for the configured date range.
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}

export default Reports;
