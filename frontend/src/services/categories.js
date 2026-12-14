import api from "./api";

// GET - Retrieve all categories
export const getCategories = async () => {
  const response = await api.get("/api/categories/");
  return response.data;
};

// POST - Create a category
export const createCategory = async (categoryData) => {
  const response = await api.post(
    "/api/categories/",
    categoryData
  );
  return response.data;
};

// DELETE - Remove a category
export const deleteCategory = async (categoryId) => {
  const response = await api.delete(
    `/api/categories/${categoryId}`
  );
  return response.data;
};