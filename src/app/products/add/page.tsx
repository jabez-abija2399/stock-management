import { prisma } from "@/lib/db"
import ProductForm from "./ProductForm"

export const dynamic = 'force-dynamic'

const AddProductPage = async () => {
    const categories = await prisma.category.findMany()
    const suppliers = await prisma.supplier.findMany()
    const warehouses = await prisma.warehouse.findMany()
    return (
        <div>
            <h1>Add Product</h1>
            <ProductForm categories={categories} suppliers={suppliers} warehouses={warehouses} />
        </div>
    )
}

export default AddProductPage