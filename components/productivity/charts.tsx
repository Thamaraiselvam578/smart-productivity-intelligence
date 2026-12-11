"use client"

import React from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { Box, Typography } from "@mui/material";

export interface TrendPoint {
    label: string;
    completed_tasks: number;
    assigned_tasks: number;
    estimated_hours: number;
    actual_hours: number;
}

export function TrendAreaChart({
    title,
    data,
}: {
    title: string;
    data: TrendPoint[];
}) {
    if (!data || data.length === 0) {
        return <EmptyChartState title={title} />;
    }

    const options: ApexOptions = {
        chart: { type: "area", toolbar: { show: false }, fontFamily: "inherit" },
        title: { text: title, style: { fontSize: "15px", fontWeight: 600, color: "#111827" } },
        stroke: { curve: "smooth", width: 2 },
        colors: ["#212060", "#0FA419", "#ffbe3a"],
        dataLabels: { enabled: false },
        xaxis: { categories: data.map((d) => d.label) },
        yaxis: { title: { text: "Tasks / Hours" } },
        legend: { position: "bottom" },
        tooltip: { shared: true },
        fill: { type: "gradient", gradient: { opacityFrom: 0.35, opacityTo: 0.05 } },
    };

    const series = [
        { name: "Completed Tasks", data: data.map((d) => d.completed_tasks) },
        { name: "Actual Hours", data: data.map((d) => d.actual_hours) },
        { name: "Estimated Hours", data: data.map((d) => d.estimated_hours) },
    ];

    return <ReactApexChart options={options} series={series} type="area" height={300} />;
}

export function EstimatedActualBarChart({
    title,
    categories,
    estimated,
    actual,
}: {
    title: string;
    categories: string[];
    estimated: number[];
    actual: number[];
}) {
    if (!categories || categories.length === 0) {
        return <EmptyChartState title={title} />;
    }

    const options: ApexOptions = {
        chart: { type: "bar", toolbar: { show: false }, fontFamily: "inherit" },
        title: { text: title, style: { fontSize: "15px", fontWeight: 600, color: "#111827" } },
        plotOptions: { bar: { horizontal: false, columnWidth: "52%", borderRadius: 4 } },
        colors: ["#3a8db2", "#212060"],
        dataLabels: { enabled: false },
        xaxis: { categories },
        yaxis: { title: { text: "Hours" } },
        legend: { position: "bottom" },
    };

    const series = [
        { name: "Estimated Hours", data: estimated },
        { name: "Actual Hours", data: actual },
    ];

    return <ReactApexChart options={options} series={series} type="bar" height={310} />;
}

export function StatusDonutChart({
    title,
    items,
}: {
    title: string;
    items: Array<{ label: string; count: number }>;
}) {
    const total = items.reduce((s, i) => s + i.count, 0);
    if (total === 0) {
        return <EmptyChartState title={title} />;
    }

    const options: ApexOptions = {
        chart: { type: "donut", fontFamily: "inherit" },
        title: { text: title, style: { fontSize: "15px", fontWeight: 600, color: "#111827" } },
        labels: items.map((i) => i.label),
        colors: ["#0FA419", "#3a8db2", "#9e9e9e", "#d32f2f"],
        legend: { position: "bottom" },
        plotOptions: {
            pie: {
                donut: {
                    size: "62%",
                    labels: {
                        show: true,
                        total: {
                            show: true,
                            label: "Total Tasks",
                        },
                    },
                },
            },
        },
    };

    const series = items.map((i) => i.count);

    return <ReactApexChart options={options} series={series} type="donut" height={310} />;
}

export function WorkloadComparisonChart({
    title,
    employees,
}: {
    title: string;
    employees: Array<{ name: string; completed_tasks: number; pending_tasks: number; delayed_tasks: number }>;
}) {
    if (!employees || employees.length === 0) {
        return <EmptyChartState title={title} />;
    }

    const options: ApexOptions = {
        chart: { type: "bar", stacked: true, toolbar: { show: false }, fontFamily: "inherit" },
        title: { text: title, style: { fontSize: "15px", fontWeight: 600, color: "#111827" } },
        plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: "50%" } },
        colors: ["#0FA419", "#3a8db2", "#d32f2f"],
        xaxis: { categories: employees.map((e) => e.name) },
        yaxis: { title: { text: "Tasks" } },
        legend: { position: "bottom" },
    };

    const series = [
        { name: "Completed", data: employees.map((e) => e.completed_tasks) },
        { name: "Pending / Active", data: employees.map((e) => Math.max(0, e.pending_tasks - e.delayed_tasks)) },
        { name: "Delayed / Blocked", data: employees.map((e) => e.delayed_tasks) },
    ];

    return <ReactApexChart options={options} series={series} type="bar" height={310} />;
}

export function ProjectComparisonChart({
    title,
    projects,
}: {
    title: string;
    projects: Array<{ project_name: string; completed_tasks: number; pending_tasks: number; delayed_tasks: number; on_time_rate: number }>;
}) {
    if (!projects || projects.length === 0) {
        return <EmptyChartState title={title} />;
    }

    const options: ApexOptions = {
        chart: { type: "bar", toolbar: { show: false }, fontFamily: "inherit" },
        title: { text: title, style: { fontSize: "15px", fontWeight: 600, color: "#111827" } },
        plotOptions: { bar: { horizontal: false, columnWidth: "55%", borderRadius: 4 } },
        colors: ["#0FA419", "#ffbe3a", "#d32f2f"],
        xaxis: { categories: projects.map((p) => p.project_name) },
        yaxis: { title: { text: "Tasks" } },
        legend: { position: "bottom" },
    };

    const series = [
        { name: "Completed", data: projects.map((p) => p.completed_tasks) },
        { name: "Pending", data: projects.map((p) => p.pending_tasks) },
        { name: "Delayed / Over-Estimate", data: projects.map((p) => p.delayed_tasks) },
    ];

    return <ReactApexChart options={options} series={series} type="bar" height={310} />;
}

function EmptyChartState({ title }: { title: string }) {
    return (
        <Box sx={{ height: 280, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", px: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                {title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
                No recorded tasks or hours found for the selected filters.
            </Typography>
        </Box>
    );
}
