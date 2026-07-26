import { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Layout from '../components/Layout';
import api from '../api';

function Dashboard() {
  const { user } = useContext(AuthContext);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch dashboard summary and category reports concurrently
        const [summaryRes, categoriesRes] = await Promise.all([
          api.get('/api/reports/summary'),
          api.get('/api/reports/categories')
        ]);
        
        setSummary(summaryRes.data);
        setCategories(categoriesRes.data);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
        setError('Failed to retrieve financial metrics. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(val || 0);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex h-[60vh] items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            <p className="text-[12px] font-semibold text-primary uppercase tracking-widest">Compiling Dashboard Summary...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="max-w-[600px] mx-auto bg-surface-container-lowest p-8 rounded-xl sunset-glow text-center border border-error/10">
          <span className="material-symbols-outlined text-error text-[48px] mb-4">error</span>
          <h2 className="text-[20px] font-bold mb-2">Error Loading Dashboard</h2>
          <p className="text-[14px] text-on-surface-variant mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 bg-primary text-on-primary rounded-full font-semibold text-[14px] active-scale transition-all hover:brightness-110 cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </Layout>
    );
  }

  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Layout>
      {/* Top Banner Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-[32px] font-extrabold text-on-surface tracking-tight">
            Hello, {user?.name}!
          </h1>
          <p className="text-[14px] text-outline font-medium mt-1">{todayStr}</p>
        </div>
        <Link
          to="/transactions"
          className="px-8 py-3.5 bg-primary text-on-primary rounded-full font-semibold text-[14px] sunset-glow hover-lift transition-all active-scale self-start flex items-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          New Transaction
        </Link>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {/* Net Balance Card */}
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/30 sunset-glow flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[12px] font-semibold text-outline uppercase tracking-wider">
              Net Balance
            </span>
            <div className="w-8 h-8 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">account_balance</span>
            </div>
          </div>
          <div>
            <p className="text-[28px] font-extrabold text-on-surface tracking-tight">
              {formatCurrency(summary?.currentBalance)}
            </p>
            <p className="text-[12px] text-outline mt-1 font-medium">Monthly net savings flow</p>
          </div>
        </div>

        {/* Monthly Income Card */}
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/30 sunset-glow flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[12px] font-semibold text-outline uppercase tracking-wider">
              Monthly Income
            </span>
            <div className="w-8 h-8 rounded-full bg-green-100 text-green-800 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">trending_up</span>
            </div>
          </div>
          <div>
            <p className="text-[28px] font-extrabold text-on-surface tracking-tight">
              {formatCurrency(summary?.totalIncome)}
            </p>
            <p className="text-[12px] text-outline mt-1 font-medium">Sum of all salary & deposits</p>
          </div>
        </div>

        {/* Monthly Expenses Card */}
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/30 sunset-glow flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[12px] font-semibold text-outline uppercase tracking-wider">
              Monthly Expenses
            </span>
            <div className="w-8 h-8 rounded-full bg-pink-100 text-pink-800 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">trending_down</span>
            </div>
          </div>
          <div>
            <p className="text-[28px] font-extrabold text-on-surface tracking-tight">
              {formatCurrency(summary?.totalExpenses)}
            </p>
            <p className="text-[12px] text-outline mt-1 font-medium">Sum of cash outflows</p>
          </div>
        </div>

        {/* Budget target progress card */}
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/30 sunset-glow flex flex-col justify-between">
          {summary?.monthlyBudgetLimit > 0 ? (
            <>
              <div className="flex justify-between items-start mb-2">
                <span className="text-[12px] font-semibold text-outline uppercase tracking-wider">
                  Monthly Budget
                </span>
                <div className="w-8 h-8 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-baseline gap-2 mb-2">
                  <p className="text-[28px] font-extrabold text-on-surface tracking-tight">
                    {summary?.budgetUsagePercentage}%
                  </p>
                  <span className="text-[12px] font-bold text-primary">
                    {formatCurrency(summary?.monthlyBudgetLimit)}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full transition-all duration-500 ${
                      summary?.budgetUsagePercentage >= 90 ? 'bg-error' : 'bg-primary'
                    }`}
                    style={{ width: `${Math.min(summary?.budgetUsagePercentage, 100)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[11px] text-outline font-semibold uppercase">
                  <span>Spent: {formatCurrency(summary?.budgetUsed)}</span>
                  <span>Left: {formatCurrency(summary?.budgetRemaining)}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col h-full justify-between py-1">
              <span className="text-[12px] font-semibold text-outline uppercase tracking-wider">
                Monthly Budget
              </span>
              <p className="text-[14px] text-on-surface-variant font-medium my-2">
                Set a target to keep track of spending.
              </p>
              <Link
                to="/budgets"
                className="text-[12px] font-bold text-primary hover:underline flex items-center gap-1"
              >
                Configure Budget Limit
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Main Bottom Section Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Transactions Table (2/3 width) */}
        <div className="lg:col-span-2 bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/30 sunset-glow">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-[20px] font-bold text-on-surface">Recent Transactions</h2>
            <Link to="/transactions" className="text-[12px] font-bold text-primary hover:underline">
              View History
            </Link>
          </div>

          {summary?.recentTransactions?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant/20 text-[11px] font-bold text-outline uppercase tracking-wider">
                    <th className="pb-3 pl-2">Category</th>
                    <th className="pb-3">Description</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Method</th>
                    <th className="pb-3 pr-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recentTransactions.map((tx) => {
                    const isExpense = tx.type === 'EXPENSE';
                    return (
                      <tr key={tx.id} className="border-b border-outline-variant/10 last:border-0 hover:bg-surface-container-low/30 transition-colors">
                        {/* Category */}
                        <td className="py-4 pl-2 font-semibold text-[14px] flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                              isExpense ? 'bg-primary' : 'bg-green-500'
                            }`}
                          ></span>
                          {tx.categoryName}
                        </td>
                        {/* Description */}
                        <td className="py-4 text-[14px] text-on-surface-variant truncate max-w-[150px]">
                          {tx.description || <span className="italic text-outline">No desc</span>}
                        </td>
                        {/* Date */}
                        <td className="py-4 text-[13px] text-on-surface-variant">
                          {formatDate(tx.date)}
                        </td>
                        {/* Payment Method */}
                        <td className="py-4 text-[13px] font-semibold text-outline">
                          {tx.paymentMethod}
                        </td>
                        {/* Amount */}
                        <td
                          className={`py-4 pr-2 text-right font-bold text-[14px] ${
                            isExpense ? 'text-primary' : 'text-green-600'
                          }`}
                        >
                          {isExpense ? '-' : '+'}
                          {formatCurrency(tx.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center">
                <span className="material-symbols-outlined text-outline">info</span>
              </div>
              <p className="text-[14px] text-on-surface-variant">No transactions logged for this month yet.</p>
              <Link
                to="/transactions"
                className="px-6 py-2 border border-primary text-primary rounded-full font-semibold text-[13px] hover:bg-primary/5 active-scale transition-all"
              >
                Log First Cashflow
              </Link>
            </div>
          )}
        </div>

        {/* Right Column: Category Breakdown Share (1/3 width) */}
        <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/30 sunset-glow">
          <h2 className="text-[20px] font-bold text-on-surface mb-6">Category Breakdown</h2>

          {categories?.length > 0 ? (
            <div className="flex flex-col gap-6">
              {categories.map((cat) => (
                <div key={cat.categoryId} className="flex flex-col gap-2">
                  <div className="flex justify-between items-center text-[13px] font-semibold">
                    <span className="text-on-surface">{cat.categoryName}</span>
                    <div className="text-right">
                      <span className="text-outline font-medium">{formatCurrency(cat.totalAmount)}</span>
                      <span className="text-primary ml-2">{cat.percentage}%</span>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${cat.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 flex flex-col items-center gap-4 h-[250px] justify-center">
              <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center">
                <span className="material-symbols-outlined text-outline">pie_chart</span>
              </div>
              <p className="text-[14px] text-on-surface-variant">No expenses registered yet in this range.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;
