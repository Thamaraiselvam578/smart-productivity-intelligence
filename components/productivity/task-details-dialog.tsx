"use client"

import React, { useCallback, useEffect, useState } from "react";
import ModalBox from "@/components/modal";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Divider,
    Grid,
    LinearProgress,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { AccessTime, CalendarMonthOutlined, History, Send } from "@mui/icons-material";
import { axiosInstance } from "@/utils/apiUtils";
import moment from "moment";
import toast from "react-hot-toast";
import { BottleneckChip, TaskPriorityChip, TaskStatusChip } from "./status-chips";
import type { TaskItem } from "./types";

export default function TaskDetailsDialog({
    taskId,
    open,
    onClose,
    onUpdated,
}: {
    taskId: number | null;
    open: boolean;
    onClose: () => void;
    onUpdated?: () => void;
}) {
    const [loading, setLoading] = useState(false);
    const [task, setTask] = useState<TaskItem | null>(null);
    const [note, setNote] = useState("");
    const [posting, setPosting] = useState(false);

    const fetchTask = useCallback(async () => {
        if (!taskId) return;
        try {
            setLoading(true);
            const res = await axiosInstance.get(`/api/tasks/${taskId}`);
            setTask(res.data.data.task);
        } catch (err) {
            console.error("Failed to fetch task details:", err);
        } finally {
            setLoading(false);
        }
    }, [taskId]);

    useEffect(() => {
        if (!open || !taskId) return;
        let active = true;
        axiosInstance
            .get(`/api/tasks/${taskId}`)
            .then((res) => {
                if (active) setTask(res.data.data.task);
            })
            .catch((err) => {
                console.error("Failed to fetch task details:", err);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [open, taskId]);

    const handleDialogClose = () => {
        setTask(null);
        setNote("");
        onClose();
    };

    const handleAddNote = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!note.trim() || !taskId) return;
        try {
            setPosting(true);
            const res = await axiosInstance.post(`/api/tasks/${taskId}/activity`, { note: note.trim() });
            toast.success(res.data.message || "Note added");
            setNote("");
            fetchTask();
            onUpdated?.();
        } catch (err) {
            console.error(err);
        } finally {
            setPosting(false);
        }
    };

    return (
        <ModalBox
            open={open}
            onClose={handleDialogClose}
            title={task ? `Task #${task.id}: ${task.title}` : "Task Details & Activity"}
            subtitle={task ? `${task.project?.project_name || ""} • Assigned to ${task.assigned_to?.first_name || ""} ${task.assigned_to?.last_name || ""}` : ""}
            sx={{ maxWidth: 820 }}
        >
            <Box>
                {loading || !task ? (
                    <Stack alignItems="center" justifyContent="center" sx={{ py: 6 }}>
                        <CircularProgress size={28} />
                    </Stack>
                ) : (
                    <Stack spacing={2.5}>
                        <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
                            <TaskStatusChip status={task.status} />
                            <TaskPriorityChip priority={task.priority} />
                            <Chip
                                size="small"
                                icon={<CalendarMonthOutlined sx={{ fontSize: 15 }} />}
                                label={`Deadline: ${moment.utc(task.deadline).format("DD MMM YYYY")}`}
                                variant="outlined"
                            />
                            {task.completed_at && (
                                <Chip
                                    size="small"
                                    color="success"
                                    variant="outlined"
                                    label={`Completed: ${moment(task.completed_at).format("DD MMM YYYY")}`}
                                />
                            )}
                            {task.metrics?.delay_hours > 0 && (
                                <Chip
                                    size="small"
                                    color="error"
                                    label={`Delayed: ${task.metrics.delay_duration_label}`}
                                />
                            )}
                        </Stack>

                        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-line" }}>
                            {task.description}
                        </Typography>

                        <Box>
                            <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                                <Typography variant="caption" fontWeight={600}>
                                    Completion Progress
                                </Typography>
                                <Typography variant="caption" fontWeight={600}>
                                    {task.progress_percent}%
                                </Typography>
                            </Stack>
                            <LinearProgress
                                variant="determinate"
                                value={task.progress_percent}
                                sx={{ height: 8, borderRadius: 4 }}
                            />
                        </Box>

                        <Grid container spacing={1.5}>
                            <Grid size={{ xs: 6, sm: 3 }}>
                                <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                                    <Typography variant="caption" color="text.secondary">Estimated Hours</Typography>
                                    <Typography variant="h6" fontWeight={700}>{task.metrics.estimated_hours}h</Typography>
                                </Paper>
                            </Grid>
                            <Grid size={{ xs: 6, sm: 3 }}>
                                <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                                    <Typography variant="caption" color="text.secondary">
                                        Actual Hours ({task.metrics.hours_source === "daily_reports" ? "Daily Reports" : "Manual"})
                                    </Typography>
                                    <Typography variant="h6" fontWeight={700}>{task.metrics.actual_hours}h</Typography>
                                </Paper>
                            </Grid>
                            <Grid size={{ xs: 6, sm: 3 }}>
                                <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                                    <Typography variant="caption" color="text.secondary">Time Variance</Typography>
                                    <Typography
                                        variant="h6"
                                        fontWeight={700}
                                        color={task.metrics.variance_hours > 0 ? "error.main" : "success.main"}
                                    >
                                        {task.metrics.variance_hours > 0 ? `+${task.metrics.variance_hours}h` : `${task.metrics.variance_hours}h`}
                                    </Typography>
                                </Paper>
                            </Grid>
                            <Grid size={{ xs: 6, sm: 3 }}>
                                <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                                    <Typography variant="caption" color="text.secondary">Variance %</Typography>
                                    <Typography
                                        variant="h6"
                                        fontWeight={700}
                                        color={task.metrics.variance_percent > 0 ? "error.main" : "success.main"}
                                    >
                                        {task.metrics.variance_percent > 0 ? `+${task.metrics.variance_percent}%` : `${task.metrics.variance_percent}%`}
                                    </Typography>
                                </Paper>
                            </Grid>
                        </Grid>

                        {task.metrics.bottlenecks?.length > 0 && (
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                {task.metrics.bottlenecks.map((b, i: number) => (
                                    <BottleneckChip key={i} label={b.label} severity={b.severity} detail={b.detail} />
                                ))}
                            </Stack>
                        )}

                        {(task.delay_reason || task.blocked_reason) && (
                            <Alert severity={task.status === "blocked" ? "error" : "warning"}>
                                {task.blocked_reason && (
                                    <Typography variant="body2">
                                        <strong>Blocked Reason:</strong> {task.blocked_reason}
                                    </Typography>
                                )}
                                {task.delay_reason && (
                                    <Typography variant="body2">
                                        <strong>Delay Reason:</strong> {task.delay_reason}
                                    </Typography>
                                )}
                            </Alert>
                        )}

                        {(task.Dependencies?.length ?? 0) > 0 && (
                            <Box>
                                <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 0.8 }}>
                                    Blocking Dependencies
                                </Typography>
                                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                    {task.Dependencies?.map((dep) => (
                                        <Chip
                                            key={dep.id}
                                            size="small"
                                            variant="outlined"
                                            label={`#${dep.depends_on_task.id} ${dep.depends_on_task.title} (${dep.depends_on_task.status})`}
                                        />
                                    ))}
                                </Stack>
                            </Box>
                        )}

                        <Divider />

                        <Box>
                            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1, display: "flex", alignItems: "center", gap: 0.7 }}>
                                <AccessTime fontSize="small" /> Linked Daily Reports ({task.DailyReports?.length || 0})
                            </Typography>
                            {(task.DailyReports?.length ?? 0) > 0 ? (
                                <Stack spacing={1}>
                                    {task.DailyReports?.map((rep) => (
                                        <Paper key={rep.id} variant="outlined" sx={{ p: 1.2, borderRadius: 2 }}>
                                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                <Typography variant="body2" fontWeight={600}>
                                                    {rep.module_name} — {moment.utc(rep.report_date).format("DD MMM YYYY")}
                                                </Typography>
                                                <Chip
                                                    size="small"
                                                    label={`${(Number(rep.total_worked_seconds || 0) / 3600).toFixed(2)}h`}
                                                />
                                            </Stack>
                                            <Typography variant="caption" color="text.secondary">
                                                {rep.description}
                                            </Typography>
                                        </Paper>
                                    ))}
                                </Stack>
                            ) : (
                                <Typography variant="caption" color="text.secondary">
                                    No daily reports linked to this task yet. Link daily reports from the Daily Reports page to calculate actual hours automatically.
                                </Typography>
                            )}
                        </Box>

                        <Divider />

                        <Box>
                            <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1, display: "flex", alignItems: "center", gap: 0.7 }}>
                                <History fontSize="small" /> Activity History ({task.Activities?.length || 0})
                            </Typography>
                            <Box component="form" onSubmit={handleAddNote} sx={{ display: "flex", gap: 1, mb: 1.5 }}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Add a progress note or blocker update..."
                                />
                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={posting || !note.trim()}
                                    startIcon={posting ? <CircularProgress size={16} color="inherit" /> : <Send fontSize="small" />}
                                >
                                    Post
                                </Button>
                            </Box>
                            <Stack spacing={1} sx={{ maxHeight: 240, overflowY: "auto" }}>
                                {task.Activities?.map((act) => (
                                    <Paper key={act.id} variant="outlined" sx={{ p: 1.2, borderRadius: 2 }}>
                                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                                            <Typography variant="caption" fontWeight={600}>
                                                {act.user?.first_name} {act.user?.last_name || ""} ({act.user?.employee_id})
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {moment(act.created_at).format("DD MMM YYYY, hh:mm A")}
                                            </Typography>
                                        </Stack>
                                        <Typography variant="body2" sx={{ mt: 0.3 }}>
                                            {act.note || `${act.action} ${act.field_name || ""}`}
                                        </Typography>
                                    </Paper>
                                ))}
                            </Stack>
                        </Box>
                    </Stack>
                )}
            </Box>
        </ModalBox>
    );
}
