/**
 * API Route: GET /api/categories
 * 
 * Purpose: Fetch all categories from the database with pagination support
 * Authentication: Required (protected by middleware)
 * 
 * Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 50, max: 100)
 * 
 * Returns: Array of category objects with pagination metadata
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
    // Example: page=2, limit=50 → skip=50 (skip first 50 records)
    const skip = (page - 1) * limit;

    // Fetch categories from database with pagination
    // 'take' limits the number of results
    // 'skip' skips the first N results (for pagination)
    // 'orderBy' sorts results alphabetically by name
    const categories = await prisma.category.findMany({
      take: limit,      // Limit results to 'limit' number
      skip: skip,       // Skip previous pages' results
      orderBy: { name: 'asc' },  // Sort A-Z by category name
    });

    // Count total number of categories in database
    // This is needed to calculate total pages
    const total = await prisma.category.count();

    // Calculate total number of pages
    // Example: 125 total categories ÷ 50 per page = 3 pages (rounded up)
    const totalPages = Math.ceil(total / limit);

    // Return categories with pagination metadata
    return NextResponse.json({
      data: categories,        // Array of category objects
      pagination: {
        page,                  // Current page number
        limit,                 // Items per page
        total,                 // Total number of categories
        totalPages,            // Total number of pages
      },
    });
  } catch (error) {
    // Log error to console for debugging (in production, use a proper logger)
    console.error("Error fetching categories:", error);

    // Return error response with 500 status code
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
