'use client';

import { Pie, PieChart, ResponsiveContainer, Cell, Legend } from "recharts";
import {
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { CardDescription } from "../ui/card";
import { Application } from "@/lib/placeholder-data";

interface ApplicationStatusChartProps {
    applications: Application[];
}

export function ApplicationStatusChart({ applications }: ApplicationStatusChartProps) {
  const data = [
    { name: "In Progress", value: applications.filter((app) => ["draft", "document_collection", "ready_to_submit", "submitted", "under_review", "additional_docs_requested", "interview_scheduled"].includes((app as any).status)).length, fill: "hsl(var(--chart-1))" },
    { name: "Offer", value: applications.filter((app) => ["offer_received", "offer_accepted"].includes((app as any).status)).length, fill: "hsl(var(--chart-3))" },
    { name: "Closed", value: applications.filter((app) => ["rejected", "withdrawn", "offer_declined"].includes((app as any).status)).length, fill: "hsl(var(--chart-4))" },
  ];

  const chartConfig = {
    value: {
      label: "Applications",
    },
    inProgress: {
      label: "In Progress",
      color: "hsl(var(--chart-1))",
    },
    offer: {
      label: "Offer",
      color: "hsl(var(--chart-3))",
    },
    closed: {
        label: "Closed",
        color: "hsl(var(--chart-4))",
      },
  }

  return (
    <>
    <CardDescription>A breakdown of application statuses.</CardDescription>
    <ChartContainer config={chartConfig} className="h-[250px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
            <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                labelLine={false}
                label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                    return (
                        <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                            {`${(percent * 100).toFixed(0)}%`}
                        </text>
                    );
                }}
            >
                {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
            </Pie>
            <Legend />
            <ChartTooltipContent />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
    </>
  );
}
