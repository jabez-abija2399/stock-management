import { prisma } from "@/lib/db"
import SupplierForm from "./SupplierForm"

const AddSupplierPage = async () => {
    const categories = await prisma.category.findMany()
    const suppliers = await prisma.supplier.findMany()  
    const warehouses = await prisma.warehouse.findMany()
    return (
        <div>
            <h1>Add Supplier</h1>
            <SupplierForm categories={categories} suppliers={suppliers} warehouses={warehouses} />
        </div>
    )   
} 

export default AddSupplierPage