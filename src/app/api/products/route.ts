/**
 * API Route: GET /api/products
 * 
 * Purpose: Fetch all products from the database with pagination and filtering
 * Authentication: Required (protected by middleware)
 * 
 * Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 50, max: 100)
 * - categoryId: Filter by category ID (optional)
 * - supplierId: Filter by supplier ID (optional)
 * - warehouseId: Filter by warehouse ID (optional)
 * 
 * Returns: Array of product objects with pagination metadata
 */

import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    // Extract query parameters from the URL
    const { searchParams } = new URL(req.url);

    // Get page number from query params, default to 1 if not provided
    const page = parseInt(searchParams.get("page") || "1");

    // Get limit from query params, default to 50, max 100 to prevent excessive data transfer
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);

    // Calculate how many records to skip based on the current page
    const skip = (page - 1) * limit;

    // Get optional filter parameters
    const categoryId = searchParams.get("categoryId");
    const supplierId = searchParams.get("supplierId");
    const warehouseId = searchParams.get("warehouseId");

    // Build where clause for filtering
    // This object will only contain properties that have values
    const where: any = {};
    if (categoryId) where.categoryId = categoryId;
    if (supplierId) where.supplierId = supplierId;
    if (warehouseId) where.warehouseId = warehouseId;

    // Fetch products from database with pagination and filtering
    // 'include' fetches related data (category, supplier, warehouse) in one query
    // This prevents N+1 query problems
    const products = await prisma.product.findMany({
      where,                // Apply filters if any
      take: limit,          // Limit results
      skip: skip,           // Skip previous pages
      orderBy: { name: 'asc' },  // Sort A-Z by product name
      include: {
        Category: true,     // Include full category object
        Supplier: true,     // Include full supplier object
        Warehouse: true,    // Include full warehouse object
      },
    });

    // Count total number of products matching the filters
    const total = await prisma.product.count({ where });

    // Calculate total number of pages
    const totalPages = Math.ceil(total / limit);

    // Return products with pagination metadata
    return NextResponse.json({
      data: products,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    // Log error for debugging
    console.error("Error fetching products:", error);

    // Return error response
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
