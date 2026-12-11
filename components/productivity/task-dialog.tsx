"use client"

import React from "react";
import ModalBox from "@/components/modal";
import {
    Autocomplete,
    Button,
    CircularProgress,
    FormLabel,
    Grid,
    MenuItem,
    Slider,
    Stack,
    TextField,
    Alert,
} from "@mui/material";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import moment from "moment";
import { axiosInstance } from "@/utils/apiUtils";
import toast from "react-hot-toast";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "./status-chips";

export interface TaskOption {
    id: number;
    title: string;
    status: string;
}

export interface ProjectOption {
    id: number;
    project_name: string;
}

export interface EmployeeOption {
    id: number;
    employee_id: string;
    first_name: string;
    last_name?: string | null;
}

export interface TaskRecord {
    id?: number;
    title: string;
    description: string;
    project_id: number | "";
    assigned_to_id: number | "";
    priority: string;
    status: string;
    progress_percent: number;
    estimated_hours: number;
    actual_hours: number;
    start_date?: string | null;
    deadline: string;
    delay_reason?: string;
    blocked_reason?: string;
    Dependencies?: Array<{ depends_on_task: TaskOption }>;
    metrics?: {
        linked_reports_count: number;
        reported_hours: number;
        hours_source: "daily_reports" | "manual";
    };
}

export default function TaskDialog({
    open,
    onClose,
    onSaved,
    task,
    isAdmin,
    projects,
    employees,
    allTasks,
}: {
    open: boolean;
    onClose: () => void;
    onSaved: () => void;
    task: TaskRecord | null;
    isAdmin: boolean;
    projects: ProjectOption[];
    employees: EmployeeOption[];
    allTasks: TaskOption[];
}) {
    const isEdit = Boolean(task?.id);
    const hasLinkedReports = Boolean(task?.metrics && task.metrics.linked_reports_count > 0);

    const initialValues = {
        title: task?.title || "",
        description: task?.description || "",
        project_id: task?.project_id || "",
        assigned_to_id: task?.assigned_to_id || "",
        priority: task?.priority || "medium",
        status: task?.status || "pending",
        progress_percent: task?.progress_percent ?? 0,
        estimated_hours: task?.estimated_hours ?? 4,
        actual_hours: task?.actual_hours ?? 0,
        start_date: task?.start_date ? moment.utc(task.start_date).format("YYYY-MM-DD") : moment().format("YYYY-MM-DD"),
        deadline: task?.deadline ? moment.utc(task.deadline).format("YYYY-MM-DD") : moment().add(3, "days").format("YYYY-MM-DD"),
        delay_reason: task?.delay_reason || "",
        blocked_reason: task?.blocked_reason || "",
        dependency_ids: task?.Dependencies ? task.Dependencies.map((d) => d.depends_on_task.id) : [],
    };

    const validationSchema = isAdmin
        ? Yup.object({
              title: Yup.string().trim().min(2, "Title is required").max(200).required("Title is required"),
              description: Yup.string().trim().min(2, "Description is required").required("Description is required"),
              project_id: Yup.number().typeError("Project is required").required("Project is required"),
              assigned_to_id: Yup.number().typeError("Assignee is required").required("Assignee is required"),
              estimated_hours: Yup.number().min(0, "Cannot be negative").required("Estimated hours required"),
              actual_hours: Yup.number().min(0, "Cannot be negative"),
              deadline: Yup.string().required("Deadline is required"),
          })
        : Yup.object({
              status: Yup.string().required("Status is required"),
              progress_percent: Yup.number().min(0).max(100).required(),
              actual_hours: Yup.number().min(0, "Cannot be negative"),
              blocked_reason: Yup.string().when("status", {
                  is: "blocked",
                  then: (schema) => schema.trim().min(3, "Please describe what is blocking this task").required("Blocked reason is required"),
                  otherwise: (schema) => schema.optional(),
              }),
          });

    const handleSubmit = async (values: typeof initialValues) => {
        try {
            if (isEdit && task?.id) {
                const payload = isAdmin
                    ? values
                    : {
                          status: values.status,
                          progress_percent: values.progress_percent,
                          ...(hasLinkedReports ? {} : { actual_hours: Number(values.actual_hours || 0) }),
                          delay_reason: values.delay_reason,
                          blocked_reason: values.blocked_reason,
                      };
                const res = await axiosInstance.put(`/api/tasks/${task.id}`, payload);
                toast.success(res.data.message || "Task updated");
            } else {
                const res = await axiosInstance.post("/api/tasks", values);
                toast.success(res.data.message || "Task created");
            }
            onSaved();
            onClose();
        } catch (err) {
            console.error("Failed to save task:", err);
        }
    };

    const availableDependencies = allTasks.filter((t) => t.id !== task?.id);

    return (
        <ModalBox
            open={open}
            onClose={onClose}
            title={isEdit ? (isAdmin ? "Edit Task" : "Update Task Progress") : "Create & Assign Task"}
            subtitle={isAdmin ? "Assign tasks to employees and projects with effort estimates" : "Update your progress, status, or delay/blocked reasons"}
            sx={{ maxWidth: 680 }}
        >
            <Formik
                enableReinitialize
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
            >
                {({ values, errors, touched, handleChange, setFieldValue, isSubmitting }) => (
                    <Form>
                        <Grid container spacing={2}>
                            {isAdmin ? (
                                <>
                                    <Grid size={{ xs: 12 }}>
                                        <FormLabel required sx={{ fontSize: 13 }}>Task Title</FormLabel>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            name="title"
                                            value={values.title}
                                            onChange={handleChange}
                                            error={Boolean(touched.title && errors.title)}
                                            helperText={touched.title && errors.title}
                                            placeholder="e.g., Implement OAuth token refresh"
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12 }}>
                                        <FormLabel required sx={{ fontSize: 13 }}>Description</FormLabel>
                                        <TextField
                                            fullWidth
                                            multiline
                                            minRows={2}
                                            maxRows={4}
                                            size="small"
                                            name="description"
                                            value={values.description}
                                            onChange={handleChange}
                                            error={Boolean(touched.description && errors.description)}
                                            helperText={touched.description && errors.description}
                                            placeholder="Define scope, deliverables, and acceptance notes"
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <FormLabel required sx={{ fontSize: 13 }}>Project</FormLabel>
                                        <TextField
                                            select
                                            fullWidth
                                            size="small"
                                            name="project_id"
                                            value={values.project_id}
                                            onChange={handleChange}
                                            error={Boolean(touched.project_id && errors.project_id)}
                                            helperText={touched.project_id && errors.project_id}
                                        >
                                            {projects.map((p) => (
                                                <MenuItem key={p.id} value={p.id}>
                                                    {p.project_name}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <FormLabel required sx={{ fontSize: 13 }}>Assign To</FormLabel>
                                        <TextField
                                            select
                                            fullWidth
                                            size="small"
                                            name="assigned_to_id"
                                            value={values.assigned_to_id}
                                            onChange={handleChange}
                                            error={Boolean(touched.assigned_to_id && errors.assigned_to_id)}
                                            helperText={touched.assigned_to_id && errors.assigned_to_id}
                                        >
                                            {employees.map((e) => (
                                                <MenuItem key={e.id} value={e.id}>
                                                    {e.employee_id} - {e.first_name} {e.last_name || ""}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <FormLabel sx={{ fontSize: 13 }}>Priority</FormLabel>
                                        <TextField
                                            select
                                            fullWidth
                                            size="small"
                                            name="priority"
                                            value={values.priority}
                                            onChange={handleChange}
                                        >
                                            {PRIORITY_OPTIONS.map((opt) => (
                                                <MenuItem key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <FormLabel sx={{ fontSize: 13 }}>Start Date</FormLabel>
                                        <TextField
                                            fullWidth
                                            type="date"
                                            size="small"
                                            name="start_date"
                                            value={values.start_date}
                                            onChange={handleChange}
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <FormLabel required sx={{ fontSize: 13 }}>Deadline</FormLabel>
                                        <TextField
                                            fullWidth
                                            type="date"
                                            size="small"
                                            name="deadline"
                                            value={values.deadline}
                                            onChange={handleChange}
                                            error={Boolean(touched.deadline && errors.deadline)}
                                            helperText={touched.deadline && errors.deadline}
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <FormLabel required sx={{ fontSize: 13 }}>Estimated Hours</FormLabel>
                                        <TextField
                                            fullWidth
                                            type="number"
                                            size="small"
                                            name="estimated_hours"
                                            inputProps={{ min: 0, step: 0.5 }}
                                            value={values.estimated_hours}
                                            onChange={handleChange}
                                            error={Boolean(touched.estimated_hours && errors.estimated_hours)}
                                            helperText={touched.estimated_hours && errors.estimated_hours}
                                        />
                                    </Grid>
                                </>
                            ) : (
                                <Grid size={{ xs: 12 }}>
                                    <Alert severity="info" sx={{ py: 0.5 }}>
                                        <strong>{values.title}</strong> — Deadline: {moment(values.deadline).format("DD MMM YYYY")} (Est. {values.estimated_hours}h)
                                    </Alert>
                                </Grid>
                            )}

                            <Grid size={{ xs: 12, sm: isAdmin ? 4 : 6 }}>
                                <FormLabel sx={{ fontSize: 13 }}>Status</FormLabel>
                                <TextField
                                    select
                                    fullWidth
                                    size="small"
                                    name="status"
                                    value={values.status}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setFieldValue("status", val);
                                        if (val === "completed") setFieldValue("progress_percent", 100);
                                    }}
                                >
                                    {STATUS_OPTIONS.map((opt) => (
                                        <MenuItem key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid size={{ xs: 12, sm: isAdmin ? 4 : 6 }}>
                                <FormLabel sx={{ fontSize: 13 }}>
                                    Actual Hours {hasLinkedReports ? "(From Daily Reports)" : "(Manual)"}
                                </FormLabel>
                                <TextField
                                    fullWidth
                                    type="number"
                                    size="small"
                                    name="actual_hours"
                                    disabled={hasLinkedReports}
                                    inputProps={{ min: 0, step: 0.25 }}
                                    value={hasLinkedReports ? task?.metrics?.reported_hours : values.actual_hours}
                                    onChange={handleChange}
                                    helperText={
                                        hasLinkedReports
                                            ? `Computed from ${task?.metrics?.linked_reports_count} linked daily report(s) to avoid double-counting`
                                            : "Used until Daily Reports are linked to this task"
                                    }
                                />
                            </Grid>

                            <Grid size={{ xs: 12 }}>
                                <FormLabel sx={{ fontSize: 13 }}>Progress: {values.progress_percent}%</FormLabel>
                                <Slider
                                    value={Number(values.progress_percent)}
                                    onChange={(_, val) => setFieldValue("progress_percent", Number(val))}
                                    valueLabelDisplay="auto"
                                    step={5}
                                    marks
                                    min={0}
                                    max={100}
                                    disabled={values.status === "completed"}
                                />
                            </Grid>

                            {isAdmin && availableDependencies.length > 0 && (
                                <Grid size={{ xs: 12 }}>
                                    <FormLabel sx={{ fontSize: 13 }}>Blocked By / Dependencies (Optional)</FormLabel>
                                    <Autocomplete
                                        multiple
                                        size="small"
                                        options={availableDependencies}
                                        value={availableDependencies.filter((t) => values.dependency_ids.includes(t.id))}
                                        getOptionLabel={(opt) => `#${opt.id} ${opt.title} (${opt.status})`}
                                        onChange={(_, selected) =>
                                            setFieldValue(
                                                "dependency_ids",
                                                selected.map((s) => s.id)
                                            )
                                        }
                                        renderInput={(params) => <TextField {...params} placeholder="Select blocking tasks" />}
                                    />
                                </Grid>
                            )}

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <FormLabel sx={{ fontSize: 13 }}>Delay Reason (if delayed)</FormLabel>
                                <TextField
                                    fullWidth
                                    multiline
                                    minRows={2}
                                    size="small"
                                    name="delay_reason"
                                    value={values.delay_reason}
                                    onChange={handleChange}
                                    placeholder="Scope change, waiting on API, dependency delay..."
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <FormLabel required={values.status === "blocked"} sx={{ fontSize: 13 }}>
                                    Blocked Reason
                                </FormLabel>
                                <TextField
                                    fullWidth
                                    multiline
                                    minRows={2}
                                    size="small"
                                    name="blocked_reason"
                                    value={values.blocked_reason}
                                    onChange={handleChange}
                                    error={Boolean(touched.blocked_reason && errors.blocked_reason)}
                                    helperText={touched.blocked_reason && errors.blocked_reason}
                                    placeholder="Describe technical or external blocker"
                                />
                            </Grid>

                            <Grid size={{ xs: 12 }}>
                                <Stack direction="row" justifyContent="flex-end" spacing={1.5} sx={{ pt: 1 }}>
                                    <Button variant="outlined" color="error" onClick={onClose} disabled={isSubmitting}>
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        disabled={isSubmitting}
                                        startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : null}
                                    >
                                        {isEdit ? "Save Changes" : "Create Task"}
                                    </Button>
                                </Stack>
                            </Grid>
                        </Grid>
                    </Form>
                )}
            </Formik>
        </ModalBox>
    );
}
