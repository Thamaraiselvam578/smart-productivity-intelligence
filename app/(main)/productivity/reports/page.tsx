"use client"

import React, { useEffect, useState } from "react";
import moment from "moment";
import { exportJsonToExcel } from "@/utils/excelExport";
import {
    Autocomplete,
    Box,
    Button,
    Chip,
    LinearProgress,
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
    Typography,
} from "@mui/material";
import { FileDownloadOutlined } from "@mui/icons-material";
import DateRangePicker from "@/components/date-range-picker";
import EmptyBox from "@/components/empty";
import { axiosInstance } from "@/utils/apiUtils";
import { useAuth } from "@/hooks/use-auth";
import { tableHeadStyle, tableStyle } from "@/app/(main)/reports/styles";
import AiInsightsPanel from "@/components/productivity/ai-insights-panel";
import type {
    EmployeeSummaryOption,
    ProjectSummaryOption,
    WeeklyEmployeeSummaryItem,
} from "@/components/productivity/types";
import toast from "react-hot-toast";

export default function WeeklyPerformanceReportsPage() {
    const { admin } = useAuth();
    const [loading, setLoading] = useState(true);
    const [summaries, setSummaries] = useState<WeeklyEmployeeSummaryItem[]>([]);
    const [exportRows, setExportRows] = useState<Array<Record<string, string | number>>>([]);
    const [projects, setProjects] = useState<ProjectSummaryOption[]>([]);
    const [employees, setEmployees] = useState<EmployeeSummaryOption[]>([]);
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeSummaryOption | null>(null);
    const [selectedProject, setSelectedProject] = useState<number>(0);
    const [dateFilter, setDateFilter] = useState({
        start_date: moment().startOf("isoWeek").format("YYYY-MM-DD"),
        end_date: moment().endOf("isoWeek").format("YYYY-MM-DD"),
        applied_filter: false,
    });

    useEffect(() => {
        if (!admin) return;
        let active = true;
        axiosInstance
            .get("/api/users", {
                params: { page: 1, limit: 0, order_by: "employee_id", order: "asc" },
            })
            .then((res) => {
                if (active) setEmployees(res.data.data.users || []);
            })
            .catch((err) => {
                console.error(err);
            });
        return () => {
            active = false;
        };
    }, [admin]);

    useEffect(() => {
        let active = true;
        axiosInstance
            .get("/api/productivity/weekly-summary", {
                params: {
                    start_date: dateFilter.start_date,
                    end_date: dateFilter.end_date,
                    employee_id: admin && selectedEmployee ? selectedEmployee.id : undefined,
                    project_id: selectedProject || undefined,
                },
            })
            .then((res) => {
                if (active) {
                    setSummaries(res.data.data.summaries || []);
                    setExportRows(res.data.data.export_rows || []);
                    setProjects(res.data.data.projects || []);
                }
            })
            .catch((err) => {
                console.error("Failed to fetch weekly summary:", err);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [admin, dateFilter.end_date, dateFilter.start_date, selectedEmployee, selectedProject]);

    const handleExportExcel = async () => {
        if (!admin) return;
        if (!exportRows.length) {
            toast.error("No summary rows to export");
            return;
        }
        await exportJsonToExcel(
            exportRows,
            "Weekly Performance",
            `weekly-productivity-${dateFilter.start_date}-to-${dateFilter.end_date}.xlsx`
        );
        toast.success("Weekly performance report exported");
    };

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
                        Weekly Employee Performance Summary
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Period: {moment(dateFilter.start_date).format("DD MMM YYYY")} — {moment(dateFilter.end_date).format("DD MMM YYYY")}
                    </Typography>
                </Box>
                {admin && (
                    <Button
                        variant="contained"
                        startIcon={<FileDownloadOutlined />}
                        onClick={handleExportExcel}
                        disabled={loading || exportRows.length === 0}
                    >
                        Export to Excel
                    </Button>
                )}
            </Stack>

            <Paper sx={{ p: 2, borderRadius: 3, mb: 3 }}>
                <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ xs: "stretch", md: "center" }} flexWrap="wrap">
                    <Button
                        size="small"
                        variant="outlined"
                        onClick={() =>
                            setDateFilter({
                                start_date: moment().startOf("isoWeek").format("YYYY-MM-DD"),
                                end_date: moment().endOf("isoWeek").format("YYYY-MM-DD"),
                                applied_filter: false,
                            })
                        }
                    >
                        This Week
                    </Button>
                    <Button
                        size="small"
                        variant="outlined"
                        onClick={() =>
                            setDateFilter({
                                start_date: moment().subtract(1, "week").startOf("isoWeek").format("YYYY-MM-DD"),
                                end_date: moment().subtract(1, "week").endOf("isoWeek").format("YYYY-MM-DD"),
                                applied_filter: true,
                            })
                        }
                    >
                        Last Week
                    </Button>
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
                        sx={{ minWidth: 190 }}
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
                            sx={{ minWidth: 240 }}
                            renderInput={(params) => <TextField {...params} label="Employee (All)" />}
                        />
                    )}
                </Stack>
            </Paper>

            <TableContainer component={Paper} sx={{ borderRadius: 2, mb: 3 }}>
                <Table stickyHeader sx={tableStyle}>
                    <TableHead>
                        <TableRow sx={tableHeadStyle}>
                            <TableCell>Employee</TableCell>
                            <TableCell align="center">Assigned</TableCell>
                            <TableCell align="center">Completed</TableCell>
                            <TableCell align="center">Pending</TableCell>
                            <TableCell align="center">Delayed</TableCell>
                            <TableCell align="center">Est. vs Actual Hrs</TableCell>
                            <TableCell sx={{ minWidth: 150 }}>On-Time Rate</TableCell>
                            <TableCell>Workload & Task Distribution</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 4 }).map((_, idx) => (
                                <TableRow key={idx}>
                                    <TableCell colSpan={8}>
                                        <Skeleton height={42} />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : summaries.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8}>
                                    <EmptyBox title="No Summary Records" text="No employee records found for the selected criteria." />
                                </TableCell>
                            </TableRow>
                        ) : (
                            summaries.map((emp) => (
                                <TableRow key={emp.user_id}>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={600}>
                                            {emp.name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {emp.employee_id} • {emp.designation}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Typography fontWeight={600}>{emp.assigned_tasks}</Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Chip size="small" color="success" label={emp.completed_tasks} />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Chip size="small" color="info" label={emp.pending_tasks} />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Chip
                                            size="small"
                                            color={emp.delayed_tasks > 0 ? "error" : "default"}
                                            label={emp.delayed_tasks}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Typography variant="body2" fontWeight={600}>
                                            {emp.actual_hours}h / {emp.estimated_hours}h
                                        </Typography>
                                        <Typography
                                            variant="caption"
                                            color={emp.variance_hours > 0 ? "error.main" : "success.main"}
                                        >
                                            {emp.variance_hours > 0 ? `+${emp.variance_hours}h` : `${emp.variance_hours}h`} (
                                            {emp.variance_percent > 0 ? `+${emp.variance_percent}%` : `${emp.variance_percent}%`})
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Stack spacing={0.5}>
                                            <Typography variant="caption" fontWeight={600}>
                                                {emp.on_time_completion_percent}%
                                            </Typography>
                                            <LinearProgress
                                                variant="determinate"
                                                value={emp.on_time_completion_percent}
                                                color={emp.on_time_completion_percent >= 80 ? "success" : "warning"}
                                                sx={{ height: 6, borderRadius: 3 }}
                                            />
                                        </Stack>
                                    </TableCell>
                                    <TableCell sx={{ maxWidth: 280 }}>
                                        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                            <Chip size="small" variant="outlined" label={`In Progress: ${emp.status_distribution.in_progress}`} sx={{ fontSize: 10 }} />
                                            <Chip size="small" variant="outlined" label={`Blocked: ${emp.status_distribution.blocked}`} sx={{ fontSize: 10 }} />
                                            <Chip size="small" variant="outlined" label={`High/Crit: ${emp.priority_distribution.high + emp.priority_distribution.critical}`} sx={{ fontSize: 10 }} />
                                        </Stack>
                                        {emp.projects_breakdown?.length > 0 && (
                                            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                                                {emp.projects_breakdown.map((p) => `${p.project_name} (${p.hours}h)`).join(", ")}
                                            </Typography>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <AiInsightsPanel
                startDate={dateFilter.start_date}
                endDate={dateFilter.end_date}
                employeeId={admin ? selectedEmployee?.id : undefined}
                projectId={selectedProject || undefined}
            />
        </Box>
    );
}
