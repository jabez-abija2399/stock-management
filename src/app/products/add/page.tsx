import { prisma } from "@/lib/db"
import ProductForm from "./ProductForm"

// export const dynamic = 'force-dynamic'
export const revalidate = 60

const AddProductPage = async () => {
    const categories = await prisma.category.findMany()
    const warehouses = await prisma.warehouse.findMany()
    return (
        <div>
            <h1>Add Product</h1>
            <ProductForm categories={categories} warehouses={warehouses} />
        </div>
    )
}

export default AddProductPage