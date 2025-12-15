"use client";

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { format } from "date-fns";

interface ChartData {
    date: string;
    in: number;
    out: number;
}

interface StockMovementChartProps {
    data: ChartData[];
}

export function StockMovementChart({ data }: StockMovementChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex h-[300px] w-full items-center justify-center rounded-xl border border-dashed text-muted-foreground">
                No data available for chart
            </div>
        );
    }

    return (
        <div className="h-[350px] w-full"> {/* Height matches ResponsiveContainer */}
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <XAxis
                        dataKey="date"
                        stroke="#888888"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#888888"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip
                        contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }}
                        cursor={{ fill: 'transparent' }}
                    />
                    <Legend />
                    <Bar
                        dataKey="in"
                        name="Stock In"
                        fill="#22c55e"
                        radius={[4, 4, 0, 0]}
                        barSize={30}
                    />
                    <Bar
                        dataKey="out"
                        name="Stock Out"
                        fill="#f97316"
                        radius={[4, 4, 0, 0]}
                        barSize={30}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
