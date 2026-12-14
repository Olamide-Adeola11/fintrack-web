
import { Plus, CalendarDays, Bell, 
        Wallet, TrendingUp, TrendingDown,
        PiggyBank
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip
} from "recharts";

import {
  ShoppingBag,
  Car,
  Coffee,
  ArrowUpRight,
  ArrowDownLeft
} from "lucide-react";
import { useEffect, useState } from "react";
import { getTransactions } from "../services/transactions";
import { getSavingsGoals } from "../services/savings";
import { getBudgets } from "../services/budgets";
function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [savingsGoals, setSavingsGoals] = useState([]);
  const [budgets, setBudgets] = useState([]);
  useEffect(() => {
  const fetchTransactions = async () => {
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error("Error fetching dashboard transactions:", error);
    }
  };

  fetchTransactions();
}, []);

useEffect(() => {
  const fetchSavings = async () => {
    try {
      const data = await getSavingsGoals();
      setSavingsGoals(data);
    } catch (error) {
      console.error("Error fetching savings goals:", error);
    }
  };

  fetchSavings();
}, []);

useEffect(() => {
  const fetchBudgets = async () => {
    try {
      const data = await getBudgets();
      setBudgets(data);
    } catch (error) {
      console.error("Error fetching budgets:", error);
    }
  };

  fetchBudgets();
}, []);

const totalIncome = transactions
  .filter((transaction) => transaction.type === "income")
  .reduce((total, transaction) => total + transaction.amount, 0);

const totalExpenses = transactions
  .filter((transaction) => transaction.type === "expense")
  .reduce((total, transaction) => total + transaction.amount, 0);

  const totalSavings = savingsGoals.reduce(
  (total, goal) => total + goal.current_amount,
  0
);
const totalBalance = totalIncome - totalExpenses;

const currentDate = new Date();

const monthlyIncome = transactions
  .filter((transaction) => {
    const date = new Date(transaction.transaction_date);

    return (
      transaction.type === "income" &&
      date.getMonth() === currentDate.getMonth() &&
      date.getFullYear() === currentDate.getFullYear()
    );
  })
  .reduce((total, transaction) => total + transaction.amount, 0);

const monthlyExpenses = transactions
  .filter((transaction) => {
    const date = new Date(transaction.transaction_date);

    return (
      transaction.type === "expense" &&
      date.getMonth() === currentDate.getMonth() &&
      date.getFullYear() === currentDate.getFullYear()
    );
  })
  .reduce((total, transaction) => total + transaction.amount, 0);


const spendingColors = [
  "#6D42A6",
  "#A88ACB",
  "#D4C2E8",
  "#E5D9F4",
  "#817B88",
];

const spendingData = Object.values(
  transactions
    .filter((transaction) => {
      const date = new Date(transaction.transaction_date);

      return (
        transaction.type === "expense" &&
        date.getMonth() === currentDate.getMonth() &&
        date.getFullYear() === currentDate.getFullYear()
      );
    })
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
).map((item, index) => ({
  ...item,
  color: spendingColors[index % spendingColors.length],
}));

  const recentTransactions = [...transactions]
  .sort(
    (a, b) =>
      new Date(b.transaction_date) - new Date(a.transaction_date)
  )
  .slice(0, 5)
  .map((transaction) => ({
    ...transaction,
    date: new Date(transaction.transaction_date).toLocaleDateString("en-NG"),
    amount: `${transaction.type === "income" ? "+" : "-"}₦${transaction.amount.toLocaleString("en-NG")}`,
  }));


 const budgetData = budgets
  .filter((budget) => {
    const date = new Date(budget.month);

    return (
      date.getMonth() === currentDate.getMonth() &&
      date.getFullYear() === currentDate.getFullYear()
    );
  })
  .map((budget) => {
    const spent = transactions
      .filter((transaction) => {
        const date = new Date(transaction.transaction_date);

        return (
          transaction.type === "expense" &&
          transaction.category === budget.category &&
          date.getMonth() === currentDate.getMonth() &&
          date.getFullYear() === currentDate.getFullYear()
        );
      })
      .reduce((total, transaction) => total + transaction.amount, 0);

    return {
      category: budget.category,
      spent,
      limit: budget.amount,
    };
  });

  return (
    <div className="dashboard-page">

      <header className="dashboard-header">
        <div>
         
          <h1>Dashboard</h1>
          <p className="page-subtitle">
            Here's what's happening with your finances.
          </p>
        </div>

        <div className="header-actions">
          <button className="icon-button">
            <CalendarDays size={19} />
          </button>

          <button className="icon-button">
            <Bell size={19} />
          </button>

         
        </div>
      </header>
    

      <section className="summary-grid">

        <div className="summary-card balance-card">
          <div className="summary-card-top">
            <span>Total Balance</span>
            <div className="summary-icon purple-icon">
              <Wallet size={20} />
            </div>
          </div>

         <h2>₦{totalBalance.toLocaleString("en-NG", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})}</h2> 
          <p>Your available balance</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-top">
            <span>Monthly Income</span>
            <div className="summary-icon green-icon">
              <TrendingUp size={20} />
            </div>
          </div>

          <h2>₦{monthlyIncome.toLocaleString("en-NG", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})}</h2>
          <p>Income received this month</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-top">
            <span>Monthly Expenses</span>
            <div className="summary-icon red-icon">
              <TrendingDown size={20} />
            </div>
          </div>

       <h2>₦{monthlyExpenses.toLocaleString("en-NG", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})}</h2>
          <p>Expenses recorded this month</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-top">
            <span>Total Savings</span>
            <div className="summary-icon cream-icon">
              <PiggyBank size={20} />
            </div>
          </div>

         <h2>₦{totalSavings.toLocaleString("en-NG", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})}</h2>
          <p>Across all savings goals</p>
        </div>

      </section>
    
      <section className="dashboard-content-grid">
    <section className="dashboard-panel budget-panel">
  <div className="panel-header">
    <div>
      <h3>Budget Progress</h3>
      <p>Track your monthly spending limits</p>
    </div>
    <button className="view-all-button">Manage Budgets</button>
  </div>

  <div className="budget-list">
    {budgetData.map((budget) => {
      const percentage = Math.min(
        (budget.spent / budget.limit) * 100,
        100
      );

      const status =
        budget.spent >= budget.limit
          ? "exceeded"
          : percentage >= 75
          ? "warning"
          : "good";

      return (
        <div className="budget-item" key={budget.category}>
          <div className="budget-item-header">
            <strong>{budget.category}</strong>
            <span>
              ₦{budget.spent.toLocaleString()} / ₦
              {budget.limit.toLocaleString()}
            </span>
          </div>

          <div className="budget-progress-track">
            <div
              className={`budget-progress-fill ${status}`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <p className={`budget-status ${status}`}>
            {status === "exceeded"
              ? "Budget exceeded"
              : status === "warning"
              ? "Approaching limit"
              : "Within budget"}
          </p>
        </div>
      );
    })}
  </div>
</section>

        {/* SPENDING BY CATEGORY */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h3>Spending by Category</h3>
              <p>Where your money goes</p>
            </div>

            <button className="view-all-button">
              This Month
            </button>
          </div>

          <div className="spending-chart">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={spendingData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {spendingData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) =>
                    `₦${value.toLocaleString()}`
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="category-legend">
            {spendingData.map((item) => (
              <div className="legend-item" key={item.name}>
                <span
                  className="legend-dot"
                  style={{ background: item.color }}
                />
                <span>{item.name}</span>
                <strong>
                  ₦{item.value.toLocaleString()}
                </strong>
              </div>
            ))}
          </div>
        </div>

        {/* RECENT TRANSACTIONS */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <h3>Recent Transactions</h3>
              <p>Your latest financial activities</p>
            </div>

            <button className="view-all-button">
              View All
            </button>
          </div>

          <div className="transaction-list">
            {recentTransactions.map((transaction, index) => (
              <div
                className="transaction-item"
                key={index}
              >
                <div className="transaction-info">
                  <div className={`transaction-icon ${transaction.type}`}>
                    {transaction.type === "income" ? (
                      <ArrowDownLeft size={19} />
                    ) : (
                      <ArrowUpRight size={19} />
                    )}
                  </div>

                  <div>
                    <h4>{transaction.title}</h4>
                    <p>
                      {transaction.category} · {transaction.date}
                    </p>
                  </div>
                </div>

                <strong className={transaction.type}>
                  {transaction.amount}
                </strong>
              </div>
            ))}
          </div>
        </div>

      </section>



    </div>
  );
}

export default Dashboard;
