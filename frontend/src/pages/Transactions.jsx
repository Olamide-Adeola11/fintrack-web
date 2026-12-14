
import {
  Plus,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal
} from "lucide-react";
import { useEffect, useState } from "react";
import TransactionModal from "../components/TransactionModal";
import {
  getTransactions,
  createTransaction,
  deleteTransaction
} from "../services/transactions";

function Transactions() {
const [showModal, setShowModal] = useState(false);
const [transactions, setTransactions] = useState([]);

const [searchTerm, setSearchTerm] = useState("");
const [filterType, setFilterType] = useState("all");

useEffect(() => {
  const loadTransactions = async () => {
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error("Failed to load transactions:", error);
    }
  };

  loadTransactions();
}, []);

const handleAddTransaction = async (transaction) => {
  try {
    await createTransaction(transaction);

    const updatedTransactions = await getTransactions();
    setTransactions(updatedTransactions);
  } catch (error) {
    console.error("Failed to save transaction:", error);
    alert("Could not save transaction. Please try again.");
  }
};

const handleDeleteTransaction = async (transactionToDelete) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this transaction?"
  );

  if (!confirmed) return;

  try {
    await deleteTransaction(transactionToDelete.id);

    setTransactions((prev) =>
      prev.filter(
        (transaction) => transaction.id !== transactionToDelete.id
      )
    );
  } catch (error) {
    console.error("Failed to delete transaction:", error);
    alert("Could not delete transaction. Please try again.");
  }
};

const totalIncome = transactions
  .filter((transaction) => transaction.type === "income")
  .reduce((total, transaction) => total + transaction.amount, 0);

const totalExpenses = transactions
  .filter((transaction) => transaction.type === "expense")
  .reduce((total, transaction) => total + transaction.amount, 0);

const totalTransactions = transactions.length;

const filteredTransactions = transactions.filter((transaction) => {
  const matchesSearch = transaction.title
    .toLowerCase()
    .includes(searchTerm.toLowerCase());

  const matchesType =
    filterType === "all" || transaction.type === filterType;

  return matchesSearch && matchesType;
});


  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>Transactions</h1>
          <p className="page-subtitle">
            Keep track of where your money comes from and where it goes.
          </p>
        {showModal && (
  <TransactionModal
    onClose={() => setShowModal(false)}
    onSave={handleAddTransaction}
  />
)}
        </div>

        <div className="header-actions">
          <button
  className="add-transaction-btn"
  onClick={() => setShowModal(true)}
>
  <Plus size={18} />
  Add Transaction
</button>
        </div>
      </header>

      <section className="transaction-summary-grid">
        <div className="transaction-summary-card">
          <div className="transaction-summary-icon income">
            <ArrowDownLeft size={20} />
          </div>
          <p>Total Income</p>
          <h2>₦{totalIncome.toLocaleString("en-NG")}</h2>
        </div>

        <div className="transaction-summary-card">
          <div className="transaction-summary-icon expense">
            <ArrowUpRight size={20} />
          </div>
          <p>Total Expenses</p>
          <h2>₦{totalExpenses.toLocaleString("en-NG")}</h2>
        </div>

        <div className="transaction-summary-card">
          <div className="transaction-summary-icon balance">
            <SlidersHorizontal size={20} />
          </div>
          <p>Total Transactions</p>
          <h2>{totalTransactions}</h2>
        </div>
      </section>

      <section className="dashboard-panel transactions-panel">
        <div className="panel-header">
          <div>
            <h3>All Transactions</h3>
            <p>Review and manage your financial activities</p>
          </div>
        </div>

        <div className="transaction-toolbar">
          <div className="transaction-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
           <select
  className="transaction-filter"
  value={filterType}
  onChange={(e) => setFilterType(e.target.value)}
>
  <option value="all">All Transactions</option>
  <option value="income">Income</option>
  <option value="expense">Expenses</option>
</select>
          
        </div>

        <div className="transactions-table-wrapper">
          <table className="transactions-table">
            <thead>
              <tr>
                <th>TRANSACTION</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>TYPE</th>
                <th>AMOUNT</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
  {transactions.length === 0 ? (
  <tr>
    <td colSpan="6" className="empty-transactions">
      No transactions to display yet.
    </td>
  </tr>
) : (
  filteredTransactions.map((transaction) => (
    <tr key={transaction.id}>
      <td>{transaction.title}</td>
      <td>{transaction.category}</td>
      <td>
        {new Date(transaction.transaction_date).toLocaleDateString("en-NG")}
      </td>
      <td>
        {transaction.type === "income" ? "Income" : "Expense"}
      </td>
      <td className={transaction.type === "income" ? "income" : "expense"}>
        {transaction.type === "income" ? "+" : "-"}
        ₦{transaction.amount.toLocaleString("en-NG")}
      </td>
      <td>
        <button
          className="delete-transaction-btn"
          onClick={() => handleDeleteTransaction(transaction)}
        >
          Delete
        </button>
      </td>
    </tr>
  ))
)}
</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Transactions;
