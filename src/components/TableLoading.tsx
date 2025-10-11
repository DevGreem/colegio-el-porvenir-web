interface TableLoadingProps {
    columns: number;
    rows?: number;
    caption?: string;
    className?: string;
}

export default function TableLoading({
    columns,
    rows = 5,
    caption,
    className = '',
}: TableLoadingProps) {
    return (
        <div className={`animate-pulse ${className}`} aria-busy="true" aria-live="polite">
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                <table className="min-w-full divide-y divide-gray-200">
                    {caption ? <caption className="sr-only">{caption}</caption> : null}
                    <thead className="bg-gray-100">
                        <tr>
                            {Array.from({ length: columns }).map((_, index) => (
                                <th key={index} className="px-6 py-3">
                                    <div className="h-4 w-24 rounded bg-gray-200" />
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {Array.from({ length: rows }).map((_, rowIndex) => (
                            <tr key={rowIndex}>
                                {Array.from({ length: columns }).map((__, colIndex) => (
                                    <td key={`${rowIndex}-${colIndex}`} className="px-6 py-4">
                                        <div className="h-3 w-full rounded bg-gray-200" />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
