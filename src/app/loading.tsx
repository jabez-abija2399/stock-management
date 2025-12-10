/**
 * Global Loading Component
 * 
 * This shows when navigating between any pages
 * Provides visual feedback during page transitions
 */

export default function Loading() {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="flex flex-col items-center gap-4">
                {/* Spinner */}
                <div className="w-12 h-12 border-4 border-gray-200 border-t-primary rounded-full animate-spin" />

                {/* Loading text */}
                <p className="text-muted-foreground">Loading...</p>
            </div>
        </div>
    );
}
