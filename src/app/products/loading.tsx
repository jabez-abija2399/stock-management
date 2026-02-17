export default function Loading() {
    return (
        <div className="flex flex-col gap-6 p-4 animate-pulse">
            {/* Header skeleton */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-200 to-violet-200 dark:from-indigo-900/40 dark:to-violet-900/40" />
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <div className="h-7 w-32 bg-muted rounded-md" />
                            <div className="h-5 w-20 bg-muted rounded-full" />
                        </div>
                        <div className="h-4 w-56 bg-muted rounded-md" />
                    </div>
                </div>
                <div className="h-10 w-36 bg-gradient-to-r from-indigo-200 to-violet-200 dark:from-indigo-900/40 dark:to-violet-900/40 rounded-md" />
            </div>

            {/* Filters skeleton */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <div className="h-10 w-full sm:w-96 bg-muted rounded-md" />
                <div className="flex gap-2">
                    <div className="h-10 w-32 bg-muted rounded-md" />
                    <div className="h-10 w-32 bg-muted rounded-md" />
                </div>
            </div>

            {/* Table skeleton */}
            <div className="border rounded-lg overflow-hidden">
                <div className="bg-muted/50 h-11 border-b" />
                {[...Array(6)].map((_, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-4 px-4 h-16 border-b last:border-b-0"
                        style={{ opacity: 1 - i * 0.12 }}
                    >
                        <div className="h-4 w-4 bg-muted rounded" />
                        <div className="h-10 w-10 bg-muted rounded-md" />
                        <div className="space-y-2 flex-1">
                            <div className="h-4 w-32 bg-muted rounded" />
                            <div className="h-3 w-20 bg-muted rounded" />
                        </div>
                        <div className="h-4 w-20 bg-muted rounded" />
                        <div className="h-5 w-24 bg-muted rounded-full" />
                        <div className="h-4 w-24 bg-muted rounded" />
                        <div className="h-8 w-16 bg-muted rounded" />
                    </div>
                ))}
            </div>
        </div>
    );
}
