"use client";

import React from "react";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const COLORS = ["#F59E0B", "#10B981", "#8B5CF6", "#EF4444"];

interface LowStockChartProps {
    data: {
        name: string;
        value: number;
    }[];
}

const LowStockChart = ({ data }: LowStockChartProps) => {
    return (
        <Card className="col-span-1">
            <CardHeader>
                <CardTitle>Low Stock Categories</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[300px] w-full flex justify-center items-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={COLORS[index % COLORS.length]}
                                    />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend layout="vertical" verticalAlign="middle" align="right" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
};

export default LowStockChart;
