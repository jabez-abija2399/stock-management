import axios from "axios";
import { productSchema } from '../validation/productSchema';

export const fetchProducts = async () => {
  const response = await axios.get("/api/products");
  return response.data;
};

export const createProduct = async (product: typeof productSchema) => {
  const response = await axios.post("/api/products/create", product);
  return response.data;
};

export const updateProduct = async (product: typeof productSchema) => {
  const response = await axios.put("/api/products/update", product);
  return response.data;
};

export const deleteProduct = async (id: string) => {
  const response = await axios.delete("/api/products/delete", { data: { id } });
  return response.data;
};
