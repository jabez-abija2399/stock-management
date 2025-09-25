import { prisma } from "@/lib/db"
import { DataTable } from "./data-table"
import { columns } from "./columns"

export default async function ProductsPage() {
  const products = await prisma.product.findMany()
  return <DataTable columns={columns} data={products} />
}