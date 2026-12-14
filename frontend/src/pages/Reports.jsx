
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { useEffect, useState } from "react";
import { getTransactions } from "../services/transactions";
function Reports() {
  const [transactions, setTransactions] = useState([]);
  
useEffect(() => {
  const fetchTransactions = async () => {
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  fetchTransactions();
}, []);
const monthlyData = Object.values(
  transactions.reduce((acc, transaction) => {
    const date = new Date(transaction.transaction_date);
    const monthKey = `${date.getFullYear()}-${date.getMonth()}`;

    if (!acc[monthKey]) {
      acc[monthKey] = {
        month: date.toLocaleDateString("en-US", { month: "short" }),
        income: 0,
        expenses: 0,
      };
    }

    if (transaction.type === "income") {
      acc[monthKey].income += transaction.amount;
    } else if (transaction.type === "expense") {
      acc[monthKey].expenses += transaction.amount;
    }

    return acc;
  }, {})
);

const categoryData = Object.values(
  transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((acc, transaction) => {
      const category = transaction.category;

      if (!acc[category]) {
        acc[category] = {
          name: category,
          value: 0,
        };
      }

      acc[category].value += transaction.amount;

      return acc;
    }, {})
);

const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const dailyData = daysOfWeek.map((day, index) => {
  const spending = transactions
    .filter((transaction) => {
      return (
        transaction.type === "expense" &&
        new Date(transaction.transaction_date).getDay() === index
      );
    })
    .reduce((total, transaction) => total + transaction.amount, 0);

  return { day, spending };
});
  const COLORS = ["#6D42A6", "#A98BCB", "#D1BCE5", "#E6D9F2", "#817B88"];

 const totalIncome = transactions
  .filter((transaction) => transaction.type === "income")
  .reduce((total, transaction) => total + transaction.amount, 0);

const totalExpenses = transactions
  .filter((transaction) => transaction.type === "expense")
  .reduce((total, transaction) => total + transaction.amount, 0); 

  const netSavings = totalIncome - totalExpenses;

  const handleExportCSV = () => {
    const headers = ["Month", "Income", "Expenses"];

    const rows = monthlyData.map((item) => [
      item.month,
      item.income,
      item.expenses,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "FinTrack-Monthly-Report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
        
          <h1>Reports & Analytics</h1>
          <p>Understand your financial habits and spending patterns.</p>
        </div>

        <button
          className="add-transaction-btn"
          onClick={handleExportCSV}
        >
          Export CSV
        </button>
      </div>

      <div className="report-summary-grid">
        <div className="report-summary-card">
          <span>Total Income</span>
          <h2>₦{totalIncome.toLocaleString()}</h2>
        </div>

        <div className="report-summary-card">
          <span>Total Expenses</span>
          <h2>₦{totalExpenses.toLocaleString()}</h2>
        </div>

        <div className="report-summary-card">
          <span>Net Savings</span>
          <h2>₦{netSavings.toLocaleString()}</h2>
        </div>
      </div>

      <div className="report-section">
        <div className="report-section-header">
          <div>
            <h2>Income vs Expenses</h2>
            <p>Monthly financial performance</p>
          </div>
        </div>

        <div className="report-chart">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="income" name="Income" fill="#6D42A6" radius={[5, 5, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#D1BCE5" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="report-section">
        <div className="report-section-header">
          <div>
            <h2>Spending by Category</h2>
            <p>See where your money goes.</p>
          </div>
        </div>

        <div className="report-chart">
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={110}
                label
              >
                {categoryData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="report-section">
        <div className="report-section-header">
          <div>
            <h2>Daily Spending Trends</h2>
            <p>Your spending activity throughout the week.</p>
          </div>
        </div>

        <div className="report-chart">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="spending"
                name="Daily Spending"
                stroke="#6D42A6"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default Reports;
