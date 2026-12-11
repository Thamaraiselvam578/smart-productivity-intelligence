"use client"

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import moment from "moment";
import {
    Alert,
    Box,
    Chip,
    Grid,
    LinearProgress,
    Paper,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import DateRangePicker from "@/components/date-range-picker";
import EmptyBox from "@/components/empty";
import { axiosInstance } from "@/utils/apiUtils";
import { tableHeadStyle, tableStyle } from "@/app/(main)/reports/styles";
import type { ProjectPerformanceItem } from "@/components/productivity/types";

const ProjectComparisonChart = dynamic(
    () => import("@/components/productivity/charts").then((m) => m.ProjectComparisonChart),
    { ssr: false }
);
const EstimatedActualBarChart = dynamic(
    () => import("@/components/productivity/charts").then((m) => m.EstimatedActualBarChart),
    { ssr: false }
);

export default function ProjectPerformanceReportPage() {
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState<ProjectPerformanceItem[]>([]);
    const [dateFilter, setDateFilter] = useState({
        start_date: moment().subtract(59, "days").format("YYYY-MM-DD"),
        end_date: moment().format("YYYY-MM-DD"),
        applied_filter: false,
    });

    useEffect(() => {
        let active = true;
        axiosInstance
            .get("/api/productivity/dashboard", {
                params: {
                    start_date: dateFilter.start_date,
                    end_date: dateFilter.end_date,
                },
            })
            .then((res) => {
                if (active) setProjects(res.data.data?.charts?.project_performance || []);
            })
            .catch((err) => {
                console.error("Failed to fetch project analytics:", err);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [dateFilter.end_date, dateFilter.start_date]);

    const repeatedDelayProjects = projects.filter((p) => p.repeated_delays);

    return (
        <Box sx={{ pb: 5 }}>
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={2}
                sx={{ mb: 3 }}
            >
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Project Performance Intelligence
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Compare delivery velocity, effort accuracy, and recurring delay risks across projects
                    </Typography>
                </Box>
                <DateRangePicker
                    value={dateFilter.applied_filter ? [dateFilter.start_date, dateFilter.end_date] : []}
                    onChange={(range) =>
                        setDateFilter({
                            start_date: range.start_date,
                            end_date: range.end_date,
                            applied_filter: Boolean(range.applied_filter),
                        })
                    }
                />
            </Stack>

            {repeatedDelayProjects.length > 0 && (
                <Alert severity="warning" sx={{ mb: 3 }}>
                    <strong>Repeated Delay Bottleneck Detected:</strong>{" "}
                    {repeatedDelayProjects
                        .map((p) => `${p.project_name} (${p.delayed_tasks} delayed/over-budget tasks)`)
                        .join(" • ")}
                </Alert>
            )}

            <Grid container spacing={2.5} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, lg: 6 }}>
                    <Paper sx={{ p: 2, borderRadius: 3 }}>
                        {loading ? (
                            <Skeleton variant="rounded" height={310} />
                        ) : (
                            <ProjectComparisonChart title="Task Completion & Delays by Project" projects={projects} />
                        )}
                    </Paper>
                </Grid>
                <Grid size={{ xs: 12, lg: 6 }}>
                    <Paper sx={{ p: 2, borderRadius: 3 }}>
                        {loading ? (
                            <Skeleton variant="rounded" height={310} />
                        ) : (
                            <EstimatedActualBarChart
                                title="Estimated vs Actual Effort by Project"
                                categories={projects.map((p) => p.project_name)}
                                estimated={projects.map((p) => p.estimated_hours)}
                                actual={projects.map((p) => p.actual_hours)}
                            />
                        )}
                    </Paper>
                </Grid>
            </Grid>

            <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                <Table stickyHeader sx={tableStyle}>
                    <TableHead>
                        <TableRow sx={tableHeadStyle}>
                            <TableCell>Project</TableCell>
                            <TableCell align="center">Total Tasks</TableCell>
                            <TableCell align="center">Completed</TableCell>
                            <TableCell align="center">Pending</TableCell>
                            <TableCell align="center">Delayed / Blocked</TableCell>
                            <TableCell align="center">Estimated vs Actual</TableCell>
                            <TableCell sx={{ minWidth: 150 }}>On-Time Rate</TableCell>
                            <TableCell align="center">Health</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell colSpan={8}>
                                        <Skeleton height={42} />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : projects.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8}>
                                    <EmptyBox title="No Project Activity" text="No project task or daily report activity found in this period." />
                                </TableCell>
                            </TableRow>
                        ) : (
                            projects.map((proj) => (
                                <TableRow key={proj.project_id}>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={600}>
                                            {proj.project_name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {proj.project_description}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="center">{proj.total_tasks}</TableCell>
                                    <TableCell align="center">{proj.completed_tasks}</TableCell>
                                    <TableCell align="center">{proj.pending_tasks}</TableCell>
                                    <TableCell align="center">
                                        {proj.delayed_tasks} / {proj.blocked_tasks}
                                    </TableCell>
                                    <TableCell align="center">
                                        <Typography variant="body2" fontWeight={600}>
                                            {proj.actual_hours}h / {proj.estimated_hours}h
                                        </Typography>
                                        <Typography
                                            variant="caption"
                                            color={proj.variance_hours > 0 ? "error.main" : "success.main"}
                                        >
                                            {proj.variance_hours > 0 ? `+${proj.variance_hours}h` : `${proj.variance_hours}h`} (
                                            {proj.variance_percent > 0 ? `+${proj.variance_percent}%` : `${proj.variance_percent}%`})
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Stack spacing={0.5}>
                                            <Typography variant="caption" fontWeight={600}>
                                                {proj.on_time_rate}%
                                            </Typography>
                                            <LinearProgress
                                                variant="determinate"
                                                value={proj.on_time_rate}
                                                color={proj.on_time_rate >= 80 ? "success" : "warning"}
                                                sx={{ height: 6, borderRadius: 3 }}
                                            />
                                        </Stack>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Chip
                                            size="small"
                                            color={
                                                proj.repeated_delays
                                                    ? "error"
                                                    : proj.delayed_tasks > 0 || proj.blocked_tasks > 0
                                                    ? "warning"
                                                    : "success"
                                            }
                                            label={
                                                proj.repeated_delays
                                                    ? "Repeated Delays"
                                                    : proj.delayed_tasks > 0 || proj.blocked_tasks > 0
                                                    ? "Attention"
                                                    : "Healthy"
                                            }
                                        />
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}
