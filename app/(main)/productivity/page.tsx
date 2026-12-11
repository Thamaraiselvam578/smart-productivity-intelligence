"use client"

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import moment from "moment";
import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Chip,
    Grid,
    MenuItem,
    Paper,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from "@mui/material";
import {
    AccessTime,
    AssessmentOutlined,
    AssignmentOutlined,
    AssignmentTurnedInOutlined,
    CheckCircleOutline,
    HourglassBottom,
    PendingActions,
    Speed,
    VisibilityOutlined,
    WarningAmberRounded,
} from "@mui/icons-material";
import DateRangePicker from "@/components/date-range-picker";
import EmptyBox from "@/components/empty";
import { axiosInstance } from "@/utils/apiUtils";
import { useAuth } from "@/hooks/use-auth";
import { tableHeadStyle, tableStyle } from "@/app/(main)/reports/styles";
import { BottleneckChip, KpiCard, TaskStatusChip } from "@/components/productivity/status-chips";
import TaskDetailsDialog from "@/components/productivity/task-details-dialog";
import AiInsightsPanel from "@/components/productivity/ai-insights-panel";
import type { DashboardAnalyticsResponse, EmployeeSummaryOption } from "@/components/productivity/types";

const TrendAreaChart = dynamic(
    () => import("@/components/productivity/charts").then((m) => m.TrendAreaChart),
    { ssr: false }
);
const EstimatedActualBarChart = dynamic(
    () => import("@/components/productivity/charts").then((m) => m.EstimatedActualBarChart),
    { ssr: false }
);
const StatusDonutChart = dynamic(
    () => import("@/components/productivity/charts").then((m) => m.StatusDonutChart),
    { ssr: false }
);
const WorkloadComparisonChart = dynamic(
    () => import("@/components/productivity/charts").then((m) => m.WorkloadComparisonChart),
    { ssr: false }
);
const ProjectComparisonChart = dynamic(
    () => import("@/components/productivity/charts").then((m) => m.ProjectComparisonChart),
    { ssr: false }
);

export default function ProductivityDashboardPage() {
    const { admin } = useAuth();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<DashboardAnalyticsResponse | null>(null);
    const [dateFilter, setDateFilter] = useState({
        start_date: moment().subtract(29, "days").format("YYYY-MM-DD"),
        end_date: moment().format("YYYY-MM-DD"),
        applied_filter: false,
    });
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeSummaryOption | null>(null);
    const [selectedProject, setSelectedProject] = useState<number>(0);
    const [granularity, setGranularity] = useState<"weekly" | "monthly">("weekly");
    const [detailTaskId, setDetailTaskId] = useState<number | null>(null);

    const fetchDashboard = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axiosInstance.get("/api/productivity/dashboard", {
                params: {
                    start_date: dateFilter.start_date,
                    end_date: dateFilter.end_date,
                    employee_id: admin && selectedEmployee ? selectedEmployee.id : undefined,
                    project_id: selectedProject || undefined,
                    granularity,
                },
            });
            setData(res.data.data);
        } catch (err) {
            console.error("Failed to fetch productivity dashboard:", err);
        } finally {
            setLoading(false);
        }
    }, [admin, dateFilter.end_date, dateFilter.start_date, granularity, selectedEmployee, selectedProject]);

    useEffect(() => {
        let active = true;
        axiosInstance
            .get("/api/productivity/dashboard", {
                params: {
                    start_date: dateFilter.start_date,
                    end_date: dateFilter.end_date,
                    employee_id: admin && selectedEmployee ? selectedEmployee.id : undefined,
                    project_id: selectedProject || undefined,
                    granularity,
                },
            })
            .then((res) => {
                if (active) setData(res.data.data);
            })
            .catch((err) => {
                console.error("Failed to fetch productivity dashboard:", err);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [admin, dateFilter.end_date, dateFilter.start_date, granularity, selectedEmployee, selectedProject]);

    const kpis = data?.kpis;
    const projects = data?.filters?.projects || [];
    const employees = data?.filters?.employees || [];
    const taskBottlenecks = data?.alerts?.task_bottlenecks || [];
    const projectBottlenecks = data?.alerts?.project_bottlenecks || [];

    return (
        <Box sx={{ pb: 5 }}>
            {/* Header */}
            <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", md: "center" }}
                spacing={2}
                sx={{ mb: 3 }}
            >
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Smart Productivity Intelligence
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Real-time task execution, effort variance, bottleneck detection, and performance insights
                    </Typography>
                </Box>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Button component={Link} href="/productivity/tasks" variant="contained" startIcon={<AssignmentTurnedInOutlined />}>
                        Manage Tasks
                    </Button>
                    <Button component={Link} href="/productivity/reports" variant="outlined" startIcon={<AssessmentOutlined />}>
                        Weekly Reports
                    </Button>
                    <Button component={Link} href="/productivity/projects" variant="outlined">
                        Project Health
                    </Button>
                </Stack>
            </Stack>

            {/* Filters */}
            <Paper sx={{ p: 2, borderRadius: 3, mb: 3 }}>
                <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ xs: "stretch", md: "center" }} flexWrap="wrap">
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
                    <TextField
                        select
                        size="small"
                        label="Project"
                        value={selectedProject}
                        onChange={(e) => setSelectedProject(Number(e.target.value))}
                        sx={{ minWidth: 200 }}
                    >
                        <MenuItem value={0}>All Projects</MenuItem>
                        {projects.map((p) => (
                            <MenuItem key={p.id} value={p.id}>
                                {p.project_name}
                            </MenuItem>
                        ))}
                    </TextField>
                    {admin && (
                        <Autocomplete
                            size="small"
                            options={employees}
                            value={selectedEmployee}
                            onChange={(_, val) => setSelectedEmployee(val)}
                            getOptionLabel={(opt) => `${opt.employee_id} - ${opt.first_name} ${opt.last_name || ""}`}
                            sx={{ minWidth: 250 }}
                            renderInput={(params) => <TextField {...params} label="Employee (All)" />}
                        />
                    )}
                    <Box sx={{ flexGrow: 1 }} />
                    <ToggleButtonGroup
                        size="small"
                        exclusive
                        value={granularity}
                        onChange={(_, val) => val && setGranularity(val)}
                    >
                        <ToggleButton value="weekly">Weekly</ToggleButton>
                        <ToggleButton value="monthly">Monthly</ToggleButton>
                    </ToggleButtonGroup>
                </Stack>
            </Paper>

            {/* KPI Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <KpiCard
                        loading={loading}
                        title="Total Assigned Tasks"
                        value={kpis?.total_assigned_tasks ?? 0}
                        subtitle={`${kpis?.in_progress_tasks ?? 0} in progress • ${kpis?.blocked_tasks ?? 0} blocked`}
                        color="#212060"
                        icon={<AssignmentOutlined />}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <KpiCard
                        loading={loading}
                        title="Completed Tasks"
                        value={kpis?.completed_tasks ?? 0}
                        subtitle={`On-time rate: ${kpis?.on_time_completion_rate ?? 0}%`}
                        color="#0FA419"
                        icon={<CheckCircleOutline />}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <KpiCard
                        loading={loading}
                        title="Pending Tasks"
                        value={kpis?.pending_tasks ?? 0}
                        subtitle="Pending, In Progress & Blocked"
                        color="#3a8db2"
                        icon={<PendingActions />}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <KpiCard
                        loading={loading}
                        title="Delayed Tasks"
                        value={kpis?.delayed_tasks ?? 0}
                        subtitle={`${kpis?.tasks_exceeding_estimate ?? 0} exceeding estimate`}
                        color="#d32f2f"
                        icon={<WarningAmberRounded />}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <KpiCard
                        loading={loading}
                        title="Total Estimated Hours"
                        value={`${kpis?.total_estimated_hours ?? 0}h`}
                        subtitle="Planned effort across filtered tasks"
                        color="#764bc6"
                        icon={<HourglassBottom />}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <KpiCard
                        loading={loading}
                        title="Total Actual Hours"
                        value={`${kpis?.total_actual_hours ?? 0}h`}
                        subtitle={`Variance: ${(kpis?.variance_hours ?? 0) > 0 ? "+" : ""}${kpis?.variance_hours ?? 0}h (${(kpis?.variance_percent ?? 0) > 0 ? "+" : ""}${kpis?.variance_percent ?? 0}%)`}
                        color="#ff9800"
                        icon={<AccessTime />}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 12, md: 4 }}>
                    <KpiCard
                        loading={loading}
                        title="On-Time Completion Rate"
                        value={`${kpis?.on_time_completion_rate ?? 0}%`}
                        subtitle="Completed on or before deadline"
                        color="#0FA419"
                        icon={<Speed />}
                    />
                </Grid>
            </Grid>

            {/* Charts */}
            <Grid container spacing={2.5} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, lg: 6 }}>
                    <Paper sx={{ p: 2, borderRadius: 3 }}>
                        {loading ? (
                            <Skeleton variant="rounded" height={300} />
                        ) : (
                            <TrendAreaChart
                                title="Weekly Productivity Trends"
                                data={data?.charts?.weekly_trends || []}
                            />
                        )}
                    </Paper>
                </Grid>
                <Grid size={{ xs: 12, lg: 6 }}>
                    <Paper sx={{ p: 2, borderRadius: 3 }}>
                        {loading ? (
                            <Skeleton variant="rounded" height={300} />
                        ) : (
                            <TrendAreaChart
                                title="Monthly Productivity Trends"
                                data={data?.charts?.monthly_trends || []}
                            />
                        )}
                    </Paper>
                </Grid>
                <Grid size={{ xs: 12, lg: 7 }}>
                    <Paper sx={{ p: 2, borderRadius: 3 }}>
                        {loading ? (
                            <Skeleton variant="rounded" height={310} />
                        ) : (
                            <EstimatedActualBarChart
                                title="Estimated vs Actual Hours (by Project)"
                                categories={(data?.charts?.estimated_vs_actual_projects || []).map((p) => p.name)}
                                estimated={(data?.charts?.estimated_vs_actual_projects || []).map((p) => p.estimated_hours)}
                                actual={(data?.charts?.estimated_vs_actual_projects || []).map((p) => p.actual_hours)}
                            />
                        )}
                    </Paper>
                </Grid>
                <Grid size={{ xs: 12, lg: 5 }}>
                    <Paper sx={{ p: 2, borderRadius: 3 }}>
                        {loading ? (
                            <Skeleton variant="rounded" height={310} />
                        ) : (
                            <StatusDonutChart
                                title="Completed vs Pending Tasks"
                                items={data?.charts?.status_breakdown || []}
                            />
                        )}
                    </Paper>
                </Grid>
                <Grid size={{ xs: 12, lg: 6 }}>
                    <Paper sx={{ p: 2, borderRadius: 3 }}>
                        {loading ? (
                            <Skeleton variant="rounded" height={310} />
                        ) : (
                            <WorkloadComparisonChart
                                title="Employee Workload Comparison"
                                employees={data?.charts?.employee_workload || []}
                            />
                        )}
                    </Paper>
                </Grid>
                <Grid size={{ xs: 12, lg: 6 }}>
                    <Paper sx={{ p: 2, borderRadius: 3 }}>
                        {loading ? (
                            <Skeleton variant="rounded" height={310} />
                        ) : (
                            <ProjectComparisonChart
                                title="Project Performance Comparison"
                                projects={data?.charts?.project_performance || []}
                            />
                        )}
                    </Paper>
                </Grid>
            </Grid>

            {/* Delayed Tasks & Bottleneck Detection */}
            <Paper sx={{ p: 2.5, borderRadius: 3, mb: 3 }}>
                <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} spacing={1} sx={{ mb: 2 }}>
                    <Box>
                        <Typography variant="h6" fontWeight={700}>
                            Delayed Task & Bottleneck Alerts ({taskBottlenecks.length})
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Highlights schedule slippage, blockers, and estimation overruns to help unblock task and project workflows.
                        </Typography>
                    </Box>
                    <Button component={Link} href="/productivity/tasks?delayed_only=1" size="small" variant="outlined">
                        View All in Task Manager
                    </Button>
                </Stack>

                {projectBottlenecks.length > 0 && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                        <strong>Projects with Repeated Delays / Blockers:</strong>{" "}
                        {projectBottlenecks.map((p) => `${p.project_name} (${p.delayed_tasks} delayed, ${p.blocked_tasks} blocked)`).join(" • ")}
                    </Alert>
                )}

                {loading ? (
                    <Skeleton variant="rounded" height={200} />
                ) : taskBottlenecks.length === 0 ? (
                    <EmptyBox title="No Bottlenecks Detected" text="No delayed tasks or workflow bottlenecks detected for the selected period." />
                ) : (
                    <TableContainer sx={{ maxHeight: 380 }}>
                        <Table stickyHeader size="small" sx={tableStyle}>
                            <TableHead>
                                <TableRow sx={tableHeadStyle}>
                                    <TableCell>Task</TableCell>
                                    <TableCell>Assigned Employee</TableCell>
                                    <TableCell>Project</TableCell>
                                    <TableCell>Expected Date</TableCell>
                                    <TableCell>Delay Duration</TableCell>
                                    <TableCell>Reason & Signals</TableCell>
                                    <TableCell align="right">Details</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {taskBottlenecks.map((alert) => (
                                    <TableRow key={alert.task_id}>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={600}>
                                                {alert.task_title}
                                            </Typography>
                                            <Stack direction="row" spacing={0.5} sx={{ mt: 0.5 }}>
                                                <TaskStatusChip status={alert.status} />
                                                <Chip size="small" variant="outlined" label={`${alert.actual_hours}h / ${alert.estimated_hours}h`} sx={{ fontSize: 11 }} />
                                            </Stack>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">{alert.assigned_employee}</Typography>
                                            <Typography variant="caption" color="text.secondary">{alert.employee_code}</Typography>
                                        </TableCell>
                                        <TableCell>{alert.project_name}</TableCell>
                                        <TableCell>{moment.utc(alert.expected_completion_date).format("DD MMM YYYY")}</TableCell>
                                        <TableCell>
                                            <Chip
                                                size="small"
                                                color={alert.delay_hours > 0 ? "error" : "warning"}
                                                label={alert.delay_duration}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ maxWidth: 320 }}>
                                            <Typography variant="body2" sx={{ mb: 0.6 }}>
                                                {alert.reason}
                                            </Typography>
                                            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                                {alert.bottlenecks.map((b, i: number) => (
                                                    <BottleneckChip key={i} label={b.label} severity={b.severity} />
                                                ))}
                                            </Stack>
                                        </TableCell>
                                        <TableCell align="right">
                                            <Button
                                                size="small"
                                                startIcon={<VisibilityOutlined fontSize="small" />}
                                                onClick={() => setDetailTaskId(alert.task_id)}
                                            >
                                                Inspect
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Paper>

            {/* Optional Gemini AI Insights */}
            <AiInsightsPanel
                startDate={dateFilter.start_date}
                endDate={dateFilter.end_date}
                employeeId={admin ? selectedEmployee?.id : undefined}
                projectId={selectedProject || undefined}
            />

            <TaskDetailsDialog
                taskId={detailTaskId}
                open={Boolean(detailTaskId)}
                onClose={() => setDetailTaskId(null)}
                onUpdated={fetchDashboard}
            />
        </Box>
    );
}
