"use client";

import React from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SupplierActivityChartProps {
    data: {
        name: string;
        transactions: number;
    }[];
}

const SupplierActivityChart = ({ data }: SupplierActivityChartProps) => {
    return (
        <Card className="col-span-1">
            <CardHeader>
                <CardTitle>Supplier Activity</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12 }}
                                interval={0}
                            />
                            <YAxis axisLine={false} tickLine={false} />
                            <Tooltip cursor={{ fill: "transparent" }} />
                            <Legend />
                            <Bar
                                dataKey="transactions"
                                name="Transactions"
                                fill="#1E293B"
                                radius={[4, 4, 0, 0]}
                                barSize={40}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
};

export default SupplierActivityChart;
