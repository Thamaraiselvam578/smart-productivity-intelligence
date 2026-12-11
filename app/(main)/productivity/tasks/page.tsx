"use client"

import React, { useCallback, useEffect, useState } from "react";
import moment from "moment";
import {
    Autocomplete,
    Box,
    Button,
    Chip,
    FormControlLabel,
    IconButton,
    InputAdornment,
    LinearProgress,
    MenuItem,
    Paper,
    Skeleton,
    Stack,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableFooter,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import {
    AddOutlined,
    DeleteOutlined,
    EditOutlined,
    Search,
    VisibilityOutlined,
} from "@mui/icons-material";
import { axiosInstance } from "@/utils/apiUtils";
import { useAuth } from "@/hooks/use-auth";
import EmptyBox from "@/components/empty";
import ConfirmPopup from "@/components/confrim-popup";
import { tableHeadStyle, tableStyle } from "@/app/(main)/reports/styles";
import TaskDialog, { EmployeeOption, ProjectOption, TaskOption, TaskRecord } from "@/components/productivity/task-dialog";
import TaskDetailsDialog from "@/components/productivity/task-details-dialog";
import {
    BottleneckChip,
    PRIORITY_OPTIONS,
    STATUS_OPTIONS,
    TaskPriorityChip,
    TaskStatusChip,
} from "@/components/productivity/status-chips";
import type { TaskItem } from "@/components/productivity/types";
import toast from "react-hot-toast";

export default function TaskManagementPage() {
    const { admin } = useAuth();
    const [loading, setLoading] = useState(true);
    const [tasks, setTasks] = useState<TaskItem[]>([]);
    const [total, setTotal] = useState(0);
    const [projects, setProjects] = useState<ProjectOption[]>([]);
    const [employees, setEmployees] = useState<EmployeeOption[]>([]);
    const [allTaskOptions, setAllTaskOptions] = useState<TaskOption[]>([]);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("");
    const [projectFilter, setProjectFilter] = useState(0);
    const [employeeFilter, setEmployeeFilter] = useState<EmployeeOption | null>(null);
    const [delayedOnly, setDelayedOnly] = useState(() =>
        typeof window !== "undefined" && new URLSearchParams(window.location.search).get("delayed_only") === "1"
    );
    const [sortBy, setSortBy] = useState("deadline");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<TaskRecord | null>(null);
    const [detailTaskId, setDetailTaskId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TaskItem | null>(null);

    const fetchTasks = useCallback(async () => {
        try {
            setLoading(true);
            const res = await axiosInstance.get("/api/tasks", {
                params: {
                    page: page + 1,
                    limit: rowsPerPage,
                    search,
                    status: statusFilter,
                    priority: priorityFilter,
                    project_id: projectFilter || undefined,
                    assigned_to_id: admin && employeeFilter ? employeeFilter.id : undefined,
                    delayed_only: delayedOnly ? "1" : undefined,
                    sort_by: sortBy,
                    sort_order: sortOrder,
                },
            });
            const list: TaskItem[] = res.data.data.tasks || [];
            setTasks(list);
            setTotal(res.data.data.total || 0);
            if (!search && !statusFilter && !priorityFilter && !projectFilter && !delayedOnly) {
                setAllTaskOptions(list.map((t) => ({ id: t.id, title: t.title, status: t.status })));
            }
        } catch (err) {
            console.error("Failed to load tasks:", err);
        } finally {
            setLoading(false);
        }
    }, [admin, delayedOnly, employeeFilter, page, priorityFilter, projectFilter, rowsPerPage, search, sortBy, sortOrder, statusFilter]);

    useEffect(() => {
        let active = true;
        Promise.all([
            axiosInstance.get("/api/projects"),
            admin
                ? axiosInstance.get("/api/users", { params: { page: 1, limit: 0, order_by: "employee_id", order: "asc" } })
                : Promise.resolve({ data: { data: { users: [] } } }),
        ])
            .then(([projRes, userRes]) => {
                if (active) {
                    setProjects(projRes.data.data.projects || []);
                    setEmployees(userRes.data.data.users || []);
                }
            })
            .catch((err) => {
                console.error("Failed to fetch lookups:", err);
            });
        return () => {
            active = false;
        };
    }, [admin]);

    useEffect(() => {
        let active = true;
        axiosInstance
            .get("/api/tasks", {
                params: {
                    page: page + 1,
                    limit: rowsPerPage,
                    search,
                    status: statusFilter,
                    priority: priorityFilter,
                    project_id: projectFilter || undefined,
                    assigned_to_id: admin && employeeFilter ? employeeFilter.id : undefined,
                    delayed_only: delayedOnly ? "1" : undefined,
                    sort_by: sortBy,
                    sort_order: sortOrder,
                },
            })
            .then((res) => {
                if (!active) return;
                const list: TaskItem[] = res.data.data.tasks || [];
                setTasks(list);
                setTotal(res.data.data.total || 0);
                if (!search && !statusFilter && !priorityFilter && !projectFilter && !delayedOnly) {
                    setAllTaskOptions(list.map((t) => ({ id: t.id, title: t.title, status: t.status })));
                }
            })
            .catch((err) => {
                console.error("Failed to load tasks:", err);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [admin, delayedOnly, employeeFilter, page, priorityFilter, projectFilter, rowsPerPage, search, sortBy, sortOrder, statusFilter]);

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            const res = await axiosInstance.delete(`/api/tasks/${deleteTarget.id}`);
            toast.success(res.data.message || "Task deleted");
            setDeleteTarget(null);
            fetchTasks();
        } catch (err) {
            console.error(err);
        }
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
                        Task Management
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {admin
                            ? "Create, assign, and monitor task deadlines, effort estimates, and blockers"
                            : "Track your assigned tasks, update progress, and report blockers or delays"}
                    </Typography>
                </Box>
                {admin && (
                    <Button
                        variant="contained"
                        startIcon={<AddOutlined />}
                        onClick={() => {
                            setEditingTask(null);
                            setDialogOpen(true);
                        }}
                    >
                        Create Task
                    </Button>
                )}
            </Stack>

            <Paper sx={{ p: 2, borderRadius: 3, mb: 2.5 }}>
                <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
                    <TextField
                        size="small"
                        placeholder="Search tasks or projects..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(0);
                        }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search fontSize="small" />
                                </InputAdornment>
                            ),
                        }}
                        sx={{ minWidth: 220 }}
                    />
                    <TextField
                        select
                        size="small"
                        label="Status"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(0);
                        }}
                        sx={{ minWidth: 140 }}
                    >
                        <MenuItem value="">All</MenuItem>
                        {STATUS_OPTIONS.map((o) => (
                            <MenuItem key={o.value} value={o.value}>
                                {o.label}
                            </MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        select
                        size="small"
                        label="Priority"
                        value={priorityFilter}
                        onChange={(e) => {
                            setPriorityFilter(e.target.value);
                            setPage(0);
                        }}
                        sx={{ minWidth: 130 }}
                    >
                        <MenuItem value="">All</MenuItem>
                        {PRIORITY_OPTIONS.map((o) => (
                            <MenuItem key={o.value} value={o.value}>
                                {o.label}
                            </MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        select
                        size="small"
                        label="Project"
                        value={projectFilter}
                        onChange={(e) => {
                            setProjectFilter(Number(e.target.value));
                            setPage(0);
                        }}
                        sx={{ minWidth: 180 }}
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
                            value={employeeFilter}
                            onChange={(_, val) => {
                                setEmployeeFilter(val);
                                setPage(0);
                            }}
                            getOptionLabel={(o) => `${o.employee_id} - ${o.first_name} ${o.last_name || ""}`}
                            sx={{ minWidth: 230 }}
                            renderInput={(params) => <TextField {...params} label="Assignee" />}
                        />
                    )}
                    <TextField
                        select
                        size="small"
                        label="Sort By"
                        value={`${sortBy}:${sortOrder}`}
                        onChange={(e) => {
                            const [field, ord] = e.target.value.split(":");
                            setSortBy(field);
                            setSortOrder(ord === "desc" ? "desc" : "asc");
                        }}
                        sx={{ minWidth: 170 }}
                    >
                        <MenuItem value="deadline:asc">Deadline (Soonest)</MenuItem>
                        <MenuItem value="deadline:desc">Deadline (Latest)</MenuItem>
                        <MenuItem value="created_at:desc">Newest First</MenuItem>
                        <MenuItem value="estimated_hours:desc">Highest Estimate</MenuItem>
                        <MenuItem value="progress_percent:desc">Highest Progress</MenuItem>
                    </TextField>
                    <FormControlLabel
                        control={
                            <Switch
                                size="small"
                                checked={delayedOnly}
                                onChange={(e) => {
                                    setDelayedOnly(e.target.checked);
                                    setPage(0);
                                }}
                            />
                        }
                        label={<Typography variant="body2">Delayed / Bottlenecks Only</Typography>}
                    />
                </Stack>
            </Paper>

            <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                <Table stickyHeader sx={tableStyle}>
                    <TableHead>
                        <TableRow sx={tableHeadStyle}>
                            <TableCell>Task & Project</TableCell>
                            <TableCell>Assignee</TableCell>
                            <TableCell align="center">Priority</TableCell>
                            <TableCell align="center">Status</TableCell>
                            <TableCell sx={{ minWidth: 130 }}>Progress</TableCell>
                            <TableCell>Est. vs Actual</TableCell>
                            <TableCell>Deadline</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell colSpan={8}>
                                        <Skeleton height={40} />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : tasks.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8}>
                                    <EmptyBox title="No Tasks Found" text="No tasks match your current filters." />
                                </TableCell>
                            </TableRow>
                        ) : (
                            tasks.map((task) => (
                                <TableRow key={task.id}>
                                    <TableCell sx={{ maxWidth: 260 }}>
                                        <Typography variant="body2" fontWeight={600}>
                                            {task.title}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            {task.project?.project_name}
                                        </Typography>
                                        {task.metrics?.bottlenecks?.length > 0 && (
                                            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                                                {task.metrics.bottlenecks.slice(0, 2).map((b, idx: number) => (
                                                    <BottleneckChip key={idx} label={b.label} severity={b.severity} />
                                                ))}
                                            </Stack>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">
                                            {task.assigned_to?.first_name} {task.assigned_to?.last_name || ""}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {task.assigned_to?.employee_id}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                        <TaskPriorityChip priority={task.priority} />
                                    </TableCell>
                                    <TableCell align="center">
                                        <TaskStatusChip status={task.status} />
                                    </TableCell>
                                    <TableCell>
                                        <Stack spacing={0.5}>
                                            <Typography variant="caption" fontWeight={600}>
                                                {task.progress_percent}%
                                            </Typography>
                                            <LinearProgress
                                                variant="determinate"
                                                value={task.progress_percent}
                                                sx={{ height: 6, borderRadius: 3 }}
                                            />
                                        </Stack>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={600}>
                                            {task.metrics.actual_hours}h / {task.metrics.estimated_hours}h
                                        </Typography>
                                        <Typography
                                            variant="caption"
                                            color={task.metrics.variance_hours > 0 ? "error.main" : "success.main"}
                                        >
                                            {task.metrics.variance_hours > 0 ? `+${task.metrics.variance_hours}h` : `${task.metrics.variance_hours}h`} (
                                            {task.metrics.variance_percent > 0 ? `+${task.metrics.variance_percent}%` : `${task.metrics.variance_percent}%`})
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">
                                            {moment.utc(task.deadline).format("DD MMM YYYY")}
                                        </Typography>
                                        {task.metrics.delay_hours > 0 && (
                                            <Chip size="small" color="error" label={`Delayed ${task.metrics.delay_duration_label}`} sx={{ mt: 0.4, fontSize: 10 }} />
                                        )}
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Details & Activity History">
                                            <IconButton size="small" color="primary" onClick={() => setDetailTaskId(task.id)}>
                                                <VisibilityOutlined fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title={admin ? "Edit Task" : "Update Progress"}>
                                            <IconButton
                                                size="small"
                                                color="success"
                                                onClick={() => {
                                                    setEditingTask(task);
                                                    setDialogOpen(true);
                                                }}
                                            >
                                                <EditOutlined fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        {admin && (
                                            <Tooltip title="Delete Task">
                                                <IconButton size="small" color="error" onClick={() => setDeleteTarget(task)}>
                                                    <DeleteOutlined fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                    <TableFooter>
                        <TableRow>
                            <TablePagination
                                count={total}
                                page={page}
                                rowsPerPage={rowsPerPage}
                                onPageChange={(_, newPage) => setPage(newPage)}
                                onRowsPerPageChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(0);
                                }}
                                rowsPerPageOptions={[5, 10, 25, 50]}
                            />
                        </TableRow>
                    </TableFooter>
                </Table>
            </TableContainer>

            <TaskDialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                onSaved={fetchTasks}
                task={editingTask}
                isAdmin={admin}
                projects={projects}
                employees={employees}
                allTasks={allTaskOptions}
            />

            <TaskDetailsDialog
                taskId={detailTaskId}
                open={Boolean(detailTaskId)}
                onClose={() => setDetailTaskId(null)}
                onUpdated={fetchTasks}
            />

            <ConfirmPopup
                open={Boolean(deleteTarget)}
                title="Delete Task"
                text={`Are you sure you want to delete "${deleteTarget?.title || ""}"? This will also remove its activity timeline.`}
            >
                <>
                    <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
                    <Button variant="contained" color="error" onClick={handleDelete}>
                        Delete
                    </Button>
                </>
            </ConfirmPopup>
        </Box>
    );
}
