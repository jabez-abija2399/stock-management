/**
 * Products Page Loading State
 * 
 * This shows while the products page is loading data
 * Provides visual feedback to user (better UX)
 */

export default function Loading() {
    return (
        <div className="flex flex-col gap-4 p-4">
            {/* Header skeleton */}
            <div className="flex items-center justify-between">
                <div className="h-8 w-32 bg-gray-200 animate-pulse rounded" />
                <div className="h-10 w-32 bg-gray-200 animate-pulse rounded" />
            </div>

            {/* Filters skeleton */}
            <div className="flex items-center gap-4">
                <div className="h-10 w-64 bg-gray-200 animate-pulse rounded" />
                <div className="h-10 w-32 bg-gray-200 animate-pulse rounded" />
                <div className="h-10 w-32 bg-gray-200 animate-pulse rounded" />
                <div className="h-10 w-32 bg-gray-200 animate-pulse rounded" />
            </div>

            {/* Table skeleton */}
            <div className="border rounded-lg p-4 space-y-4">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                        <div className="h-12 flex-1 bg-gray-200 animate-pulse rounded" />
                    </div>
                ))}
            </div>
        </div>
    );
}
