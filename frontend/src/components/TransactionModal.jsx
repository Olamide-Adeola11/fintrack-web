
import { X } from "lucide-react";
import { useState } from "react";

function TransactionModal({ onClose, onSave }) {
  const [type, setType] = useState("income");
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
const [amount, setAmount] = useState("");
const [date, setDate] = useState(
  new Date().toISOString().split("T")[0]
);
const [description, setDescription] = useState("");
  const categories = {
  income: [
    "Salary",
    "Freelance",
    "Business",
    "Investments",
    "Other Income"
  ],
  expense: [
    "Food & Dining",
    "Transport",
    "Utilities",
    "Data & Airtime",
    "Entertainment",
    "Shopping",
    "Healthcare",
    "Other Expenses"
  ]
};

const handleSubmit = (e) => {
  e.preventDefault();

  if (!title.trim()) {
    alert("Please enter a transaction title.");
    return;
  }

  if (!amount || Number(amount) <= 0) {
    alert("Please enter a valid amount.");
    return;
  }

  if (!category) {
    alert("Please select a category.");
    return;
  }

  if (!date) {
    alert("Please select a transaction date.");
    return;
  }

  const transaction = {
    title: title.trim(),
    amount: Number(amount),
    type,
    category,
    transaction_date: new Date(`${date}T00:00:00`).toISOString(),
    description: description.trim() || null
  };

onSave(transaction);
onClose();
};

  return (
    <div className="modal-overlay">
      <div className="transaction-modal">
        <div className="modal-header">
          <div>
            <p className="page-eyebrow">MONEY MANAGEMENT</p>
            <h2>Add Transaction</h2>
          </div>

          <button className="modal-close-button" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form className="transaction-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Transaction Type</label>
           <div className="transaction-type-options">
  <button
    type="button"
    className={`type-option ${type === "income" ? "active-income" : ""}`}
    onClick={() => {
  setType("income");
  setCategory("");
}}
  >
    Income
  </button>

  <button
    type="button"
    className={`type-option ${type === "expense" ? "active-expense" : ""}`}
    onClick={() => {
  setType("expense");
  setCategory("");
}}
  >
    Expense
  </button>
</div>
          </div>

          <div className="form-group">
            <label>Transaction Title</label>
            <input type="text" placeholder="e.g. Monthly Salary"
             value={title}
              onChange={(e) => setTitle(e.target.value)}
             />
          </div>

          <div className="form-group">
            <label>Amount (₦)</label>
            <input type="number" placeholder="Enter amount" min="0" 
             step= "0.01"
             value={amount}
              onChange={(e) => setAmount(e.target.value)}
             />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
             <select  value={category}
  onChange={(e) => setCategory(e.target.value)}
>
  <option value="" disabled>
    Select category
  </option>

  {categories[type].map((category) => (
    <option key={category} value={category}>
      {category}
    </option>
  ))}
</select>
            </div>

            <div className="form-group">
              <label>Date</label>
              <input type="date"
               value={date}
                onChange={(e) => setDate(e.target.value)}
               />
            </div>
          </div>

          <div className="form-group">
            <label>Description (Optional)</label>
            <textarea
              placeholder="Add a note about this transaction..."
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="add-transaction-button">
              Save Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TransactionModal;
