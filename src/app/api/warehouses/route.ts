/**
 * API Route: GET /api/products
 * 
 * Purpose: Fetch all products from the database with pagination and filtering
 * Authentication: Required (protected by middleware)
 * 
 * Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 50, max: 100)
 * 
 * Returns: Array of warehouse objects with pagination metadata
 */

import { denyUnless } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const denied = await denyUnless("VIEWER");
    if (denied) return denied;

    // Extract query parameters from the URL
    const { searchParams } = new URL(req.url);

    // Get page number from query params, default to 1 if not provided
    const page = parseInt(searchParams.get("page") || "1");

    // Get limit from query params, default to 50, max 100 to prevent excessive data transfer
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);

    // Calculate how many records to skip based on the current page
    const skip = (page - 1) * limit;

    // Build where clause for filtering
    const where: any = {};
    

    // Fetch warehouses from database with pagination and filtering
    const warehouses = await prisma.warehouse.findMany({
      where,                // Apply filters if any
      take: limit,          // Limit results
      skip: skip,           // Skip previous pages
      orderBy: { name: 'asc' },  // Sort A-Z by customer name
    });

    // Count total number of warehouses matching the filters
    const total = await prisma.warehouse.count({ where });

    // Calculate total number of pages
    const totalPages = Math.ceil(total / limit);

    // Return warehouses with pagination metadata
    return NextResponse.json({
      data: warehouses,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    // Log error for debugging
    console.error("Error fetching warehouses:", error);

    // Return error response
    return NextResponse.json(
      { error: "Failed to fetch warehouses" },
      { status: 500 }
    );
  }
}
