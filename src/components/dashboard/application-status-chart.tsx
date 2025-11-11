"use client";

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { applications } from "@/lib/placeholder-data";
import {
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { CardDescription } from "../ui/card";

export function ApplicationStatusChart() {
  const data = [
    { name: "In Progress", value: applications.filter((app) => ["Draft", "Document Collection", "Ready to Submit", "Under Review", "Additional Documents Requested", "Interview Scheduled", "In Progress"].includes(app.status)).length, fill: "var(--color-inProgress)" },
    { name: "Submitted", value: applications.filter((app) => app.status === "Submitted").length, fill: "var(--color-submitted)" },
    { name: "Offer", value: applications.filter((app) => ["Offer Received", "Offer Accepted"].includes(app.status)).length, fill: "var(--color-accepted)" },
    { name: "Closed", value: applications.filter((app) => ["Rejected", "Withdrawn", "Offer Declined"].includes(app.status)).length, fill: "var(--color-rejected)" },
  ];

  const chartConfig = {
    value: {
      label: "Applications",
    },
    inProgress: {
      label: "In Progress",
      color: "hsl(var(--chart-1))",
    },
    submitted: {
      label: "Submitted",
      color: "hsl(var(--chart-2))",
    },
    accepted: {
      label: "Offer",
      color: "hsl(var(--chart-3))",
    },
    rejected: {
        label: "Closed",
        color: "hsl(var(--chart-4))",
      },
  }

  return (
    <>
    <CardDescription>A breakdown of application statuses.</CardDescription>
    <ChartContainer config={chartConfig} className="h-[250px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 10 }}>
          <XAxis type="number" hide />
          <YAxis
            dataKey="name"
            type="category"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            width={80}
          />
          <Tooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
          <Bar dataKey="value" radius={5} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
    </>
  );
}
