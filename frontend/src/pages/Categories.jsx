
import { useEffect, useState } from "react";
import { Plus, Utensils, Car, House, Smartphone, Briefcase, Wallet } from "lucide-react";
import {
  getCategories,
  createCategory,
   deleteCategory
} from "../services/categories";

function Categories() {
 const [categories, setCategories] = useState([]);
 useEffect(() => {
  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  };

  loadCategories();
}, []);

  const [activeTab, setActiveTab] = useState("all");
const [showModal, setShowModal] = useState(false);
const [newCategoryName, setNewCategoryName] = useState("");
const [newCategoryType, setNewCategoryType] = useState("expense");


  const filteredCategories = categories.filter((category) =>
    activeTab === "all" || category.type === activeTab
  );

  const handleAddCategory = async (e) => {
  e.preventDefault();

  if (!newCategoryName.trim()) {
    alert("Please enter a category name.");
    return;
  }

  const newCategory = {
    name: newCategoryName.trim(),
    type: newCategoryType,
  };

  try {
    await createCategory(newCategory);

    const updatedCategories = await getCategories();
    setCategories(updatedCategories);

    setNewCategoryName("");
    setNewCategoryType("expense");
    setShowModal(false);
  } catch (error) {
    console.error("Failed to create category:", error);

    if (error.response?.status === 409) {
      alert("This category already exists.");
    } else {
      alert("Could not save category. Please try again.");
    }
  }
};

const handleDeleteCategory = async (categoryId) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this category?"
  );

  if (!confirmed) return;

  try {
    await deleteCategory(categoryId);

    setCategories((prev) =>
      prev.filter((category) => category.id !== categoryId)
    );
  } catch (error) {
    console.error("Failed to delete category:", error);
    alert("Could not delete category. Please try again.");
  }
};


  return (
    <div className="page-container">
       <div className="page-header">
    <h1>Categories</h1>
    <p>Manage how your income and expenses are organized.</p>
  </div>

  <div className="create-action-btn">
    <button
  className="create-action-btn"
  onClick={() => setShowModal(true)}
>
  <Plus size={16} />
  Add Category
</button>

{showModal && (
  <div className="modal-overlay">
    <div className="transaction-modal">
      <div className="modal-header">
        <div>
          <h2>Add Category</h2>
          <p>Create a new income or expense category.</p>
        </div>

        <button
          type="button"
          className="modal-close"
          onClick={() => setShowModal(false)}
        >
          ×
        </button>
      </div>

      <form onSubmit={handleAddCategory}>
        <div className="form-group">
          <label>Category Name</label>
          <input
            type="text"
            placeholder="e.g. Shopping"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Category Type</label>
          <select
            value={newCategoryType}
            onChange={(e) => setNewCategoryType(e.target.value)}
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => setShowModal(false)}
          >
            Cancel
          </button>

          <button type="submit" className="primary-btn">
            Save Category
          </button>
        </div>
      </form>
    </div>
  </div>
)}

      </div>

      <div className="category-tabs">
        <button
  className={activeTab === "all" ? "active" : ""}
  onClick={() => setActiveTab("all")}
>
  All Categories
</button>

<button
  className={activeTab === "income" ? "active" : ""}
  onClick={() => setActiveTab("income")}
>
  Income
</button>

<button
  className={activeTab === "expense" ? "active" : ""}
  onClick={() => setActiveTab("expense")}
>
  Expenses
</button>
      </div>

      <div className="categories-grid">
        {filteredCategories.map((category) => (
          <div className="category-card" key={category.id}>
            <div className="category-icon">
              <Wallet size={22} />
            </div>

            <div className="category-details">
  <h3>{category.name}</h3>
  <span className={`category-type ${category.type}`}>
    {category.type}
  </span>
</div>

<button
  className="delete-category-btn"
  onClick={() => handleDeleteCategory(category.id)}
>
  Delete
</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Categories;
