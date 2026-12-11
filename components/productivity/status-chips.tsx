"use client"

import React from "react";
import { Chip, Paper, Skeleton, Stack, Typography, alpha, Box } from "@mui/material";
import { WarningAmberRounded, ErrorOutline, InfoOutlined } from "@mui/icons-material";

export const STATUS_OPTIONS = [
    { value: "pending", label: "Pending" },
    { value: "in_progress", label: "In Progress" },
    { value: "blocked", label: "Blocked" },
    { value: "completed", label: "Completed" },
];

export const PRIORITY_OPTIONS = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "critical", label: "Critical" },
];

const STATUS_STYLE: Record<string, { label: string; color: "default" | "info" | "error" | "success" | "warning" }> = {
    pending: { label: "Pending", color: "default" },
    in_progress: { label: "In Progress", color: "info" },
    blocked: { label: "Blocked", color: "error" },
    completed: { label: "Completed", color: "success" },
};

const PRIORITY_STYLE: Record<string, { label: string; color: string; bg: string }> = {
    low: { label: "Low", color: "#2e7d32", bg: "#e8f5e9" },
    medium: { label: "Medium", color: "#0277bd", bg: "#e1f5fe" },
    high: { label: "High", color: "#ed6c02", bg: "#fff3e0" },
    critical: { label: "Critical", color: "#d32f2f", bg: "#ffebee" },
};

export function TaskStatusChip({ status }: { status: string }) {
    const cfg = STATUS_STYLE[status] || { label: status, color: "default" as const };
    return <Chip size="small" label={cfg.label} color={cfg.color} sx={{ fontWeight: 500, fontSize: 11 }} />;
}

export function TaskPriorityChip({ priority }: { priority: string }) {
    const cfg = PRIORITY_STYLE[priority] || { label: priority, color: "#555", bg: "#f5f5f5" };
    return (
        <Chip
            size="small"
            label={cfg.label}
            sx={{
                fontWeight: 600,
                fontSize: 11,
                color: cfg.color,
                bgcolor: cfg.bg,
            }}
        />
    );
}

export function BottleneckChip({
    label,
    severity,
    detail,
}: {
    label: string;
    severity: "warning" | "error" | "info";
    detail?: string;
}) {
    const icon =
        severity === "error" ? (
            <ErrorOutline sx={{ fontSize: 14 }} />
        ) : severity === "warning" ? (
            <WarningAmberRounded sx={{ fontSize: 14 }} />
        ) : (
            <InfoOutlined sx={{ fontSize: 14 }} />
        );

    return (
        <Chip
            size="small"
            icon={icon}
            color={severity}
            variant="outlined"
            label={detail ? `${label}: ${detail}` : label}
            sx={{ fontSize: 11, fontWeight: 500 }}
        />
    );
}

export function KpiCard({
    title,
    value,
    subtitle,
    color,
    icon,
    loading = false,
}: {
    title: string;
    value: string | number;
    subtitle?: string;
    color: string;
    icon: React.ReactNode;
    loading?: boolean;
}) {
    if (loading) {
        return (
            <Paper sx={{ p: 2, borderRadius: 3 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box sx={{ flexGrow: 1 }}>
                        <Skeleton width="50%" height={34} />
                        <Skeleton width="75%" height={20} />
                    </Box>
                    <Skeleton variant="rounded" width={46} height={46} />
                </Stack>
            </Paper>
        );
    }

    return (
        <Paper sx={{ p: 2, borderRadius: 3, height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                <Box>
                    <Typography sx={{ fontSize: { xs: 22, md: 26 }, fontWeight: 700, color: "#111827", lineHeight: 1.2 }}>
                        {value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, mt: 0.5 }}>
                        {title}
                    </Typography>
                    {subtitle && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.3 }}>
                            {subtitle}
                        </Typography>
                    )}
                </Box>
                <Stack
                    sx={{
                        height: 46,
                        width: 46,
                        minWidth: 46,
                        borderRadius: 2,
                        bgcolor: alpha(color, 0.12),
                        alignItems: "center",
                        justifyContent: "center",
                        "& svg": { color },
                    }}
                >
                    {icon}
                </Stack>
            </Stack>
        </Paper>
    );
}
