import axios from "axios";
import { SupplierInput } from '../validation/supplierSchema';

export const fetchSuppliers = async () => {
  const response = await axios.get("/api/suppliers");
  return response.data; // return data from the response
};

export const createSupplier = async (supplier: SupplierInput) => {
  const response = await axios.post("/api/suppliers/create", supplier);
  return response.data;
};

export const updateSupplier = async (supplier: SupplierInput) => {
  const response = await axios.put("/api/suppliers/update", supplier);
  return response.data;
};

export const deleteSupplier = async (id: string) => {
  const response = await axios.delete("/api/suppliers/delete", { data: { id } });
  return response.data;
};
