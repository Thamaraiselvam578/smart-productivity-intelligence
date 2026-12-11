import { prisma } from "@/prisma";
import { Prisma } from "@prisma/client";
import moment from "moment";
import { z } from "zod";

export const TASK_STATUSES = ["pending", "in_progress", "blocked", "completed"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["low", "medium", "high", "critical"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
    pending: "Pending",
    in_progress: "In Progress",
    blocked: "Blocked",
    completed: "Completed",
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
    low: "Low",
    medium: "Medium",
    high: "High",
    critical: "Critical",
};

export const taskCreateSchema = z.object({
    title: z.string().trim().min(2, "Title must be at least 2 characters").max(200),
    description: z.string().trim().min(2, "Description is required").max(4000),
    project_id: z.coerce.number().int().positive("Project is required"),
    assigned_to_id: z.coerce.number().int().positive("Assignee is required"),
    priority: z.enum(TASK_PRIORITIES).default("medium"),
    status: z.enum(TASK_STATUSES).default("pending"),
    progress_percent: z.coerce.number().int().min(0).max(100).default(0),
    estimated_hours: z.coerce.number().min(0, "Estimated hours cannot be negative").max(2000),
    actual_hours: z.coerce.number().min(0, "Actual hours cannot be negative").max(2000).optional().default(0),
    start_date: z.string().nullable().optional(),
    deadline: z.string().min(1, "Deadline is required"),
    delay_reason: z.string().max(500).optional().default(""),
    blocked_reason: z.string().max(500).optional().default(""),
    dependency_ids: z.array(z.coerce.number().int().positive()).optional().default([]),
});

export const taskUpdateAdminSchema = taskCreateSchema.partial();

export const taskUpdateEmployeeSchema = z.object({
    status: z.enum(TASK_STATUSES).optional(),
    progress_percent: z.coerce.number().int().min(0).max(100).optional(),
    actual_hours: z.coerce.number().min(0).max(2000).optional(),
    delay_reason: z.string().max(500).optional(),
    blocked_reason: z.string().max(500).optional(),
});

export const taskActivitySchema = z.object({
    note: z.string().trim().min(1, "Activity note is required").max(1000),
});

export const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;
export const round1 = (value: number): number => Math.round((value + Number.EPSILON) * 10) / 10;

export function endOfDayUtc(date: Date | string): Date {
    return moment.utc(date).endOf("day").toDate();
}

export interface TaskBottleneck {
    code:
        | "PAST_DEADLINE"
        | "STUCK_IN_PROGRESS"
        | "EXCEEDED_ESTIMATE"
        | "BLOCKED"
        | "LOW_PROGRESS_HIGH_EFFORT";
    label: string;
    severity: "warning" | "error" | "info";
    detail: string;
}

export interface ComputedTaskMetrics {
    estimated_hours: number;
    actual_hours: number;
    reported_hours: number;
    linked_reports_count: number;
    hours_source: "daily_reports" | "manual";
    variance_hours: number;
    variance_percent: number;
    exceeds_estimate: boolean;
    is_past_deadline: boolean;
    is_delayed: boolean;
    is_on_time: boolean;
    delay_hours: number;
    delay_duration_label: string;
    bottlenecks: TaskBottleneck[];
}

export function formatDelayDuration(delayHours: number): string {
    if (delayHours <= 0) return "On track";
    const days = Math.floor(delayHours / 24);
    const hours = Math.round(delayHours % 24);
    if (days > 0 && hours > 0) return `${days}d ${hours}h`;
    if (days > 0) return `${days}d`;
    return `${Math.max(1, hours)}h`;
}

export function computeTaskMetrics(
    task: {
        status: string;
        progress_percent: number;
        estimated_hours: number;
        actual_hours: number;
        deadline: Date | string;
        completed_at: Date | string | null;
        updated_at: Date | string;
        delay_reason?: string | null;
        blocked_reason?: string | null;
    },
    linkedReportSeconds: number,
    linkedReportsCount: number,
    now: Date = new Date()
): ComputedTaskMetrics {
    const estimatedHours = round2(Number(task.estimated_hours || 0));
    const reportedHours = round2(Number(linkedReportSeconds || 0) / 3600);
    // Use linked DailyReport hours whenever present so we never double-count manual hours alongside DailyReports.
    const actualHours = linkedReportsCount > 0 ? reportedHours : round2(Number(task.actual_hours || 0));
    const hoursSource: "daily_reports" | "manual" = linkedReportsCount > 0 ? "daily_reports" : "manual";

    const varianceHours = round2(actualHours - estimatedHours);
    const variancePercent = estimatedHours > 0 ? round1(((actualHours - estimatedHours) / estimatedHours) * 100) : 0;
    const exceedsEstimate = estimatedHours > 0 && actualHours > estimatedHours;

    const deadlineEnd = endOfDayUtc(task.deadline);
    const completedAt = task.completed_at ? new Date(task.completed_at) : null;
    const isCompleted = task.status === "completed";
    const isPastDeadline = !isCompleted && now.getTime() > deadlineEnd.getTime();
    const isCompletedLate = isCompleted && completedAt !== null && completedAt.getTime() > deadlineEnd.getTime();
    const isOnTime = isCompleted && (completedAt === null || completedAt.getTime() <= deadlineEnd.getTime());

    let delayMs = 0;
    if (isPastDeadline) {
        delayMs = now.getTime() - deadlineEnd.getTime();
    } else if (isCompletedLate && completedAt) {
        delayMs = completedAt.getTime() - deadlineEnd.getTime();
    }
    const delayHours = delayMs > 0 ? round1(delayMs / (1000 * 60 * 60)) : 0;
    const delayDurationLabel = formatDelayDuration(delayHours);

    const bottlenecks: TaskBottleneck[] = [];

    if (isPastDeadline) {
        bottlenecks.push({
            code: "PAST_DEADLINE",
            label: "Past Deadline",
            severity: "error",
            detail: `Overdue by ${delayDurationLabel}`,
        });
    }

    if (task.status === "blocked") {
        bottlenecks.push({
            code: "BLOCKED",
            label: "Blocked",
            severity: "error",
            detail: task.blocked_reason?.trim() || "Task marked as blocked",
        });
    }

    const hoursSinceUpdate = (now.getTime() - new Date(task.updated_at).getTime()) / (1000 * 60 * 60);
    if (task.status === "in_progress" && hoursSinceUpdate >= 72 && task.progress_percent < 100) {
        bottlenecks.push({
            code: "STUCK_IN_PROGRESS",
            label: "Stuck in Progress",
            severity: "warning",
            detail: `No progress updates in ${Math.floor(hoursSinceUpdate / 24)}d`,
        });
    }

    if (exceedsEstimate) {
        bottlenecks.push({
            code: "EXCEEDED_ESTIMATE",
            label: "Over Estimated Hours",
            severity: "warning",
            detail: `+${varianceHours}h (${variancePercent > 0 ? "+" : ""}${variancePercent}%) over estimate`,
        });
    }

    if (
        !isCompleted &&
        estimatedHours > 0 &&
        actualHours >= Math.max(2, estimatedHours * 0.6) &&
        task.progress_percent < 40
    ) {
        bottlenecks.push({
            code: "LOW_PROGRESS_HIGH_EFFORT",
            label: "Low Progress vs Effort",
            severity: "info",
            detail: `${actualHours}h logged with ${task.progress_percent}% progress`,
        });
    }

    const isDelayed = isPastDeadline || isCompletedLate || task.status === "blocked" || exceedsEstimate;

    return {
        estimated_hours: estimatedHours,
        actual_hours: actualHours,
        reported_hours: reportedHours,
        linked_reports_count: linkedReportsCount,
        hours_source: hoursSource,
        variance_hours: varianceHours,
        variance_percent: variancePercent,
        exceeds_estimate: exceedsEstimate,
        is_past_deadline: isPastDeadline,
        is_delayed: isDelayed,
        is_on_time: isOnTime,
        delay_hours: delayHours,
        delay_duration_label: delayDurationLabel,
        bottlenecks,
    };
}

export interface AnalyticsQuery {
    session: { id: number; role: string };
    startDate?: string | null;
    endDate?: string | null;
    employeeId?: number | null;
    projectId?: number | null;
    granularity?: "weekly" | "monthly";
}

export async function getProductivityAnalytics(query: AnalyticsQuery) {
    const isAdmin = query.session.role === "admin";
    const scopedEmployeeId = isAdmin ? (query.employeeId && query.employeeId > 0 ? query.employeeId : null) : Number(query.session.id);

    const endMoment = query.endDate && moment(query.endDate).isValid()
        ? moment.utc(query.endDate).endOf("day")
        : moment.utc().endOf("day");
    const startMoment = query.startDate && moment(query.startDate).isValid()
        ? moment.utc(query.startDate).startOf("day")
        : moment.utc(endMoment).subtract(29, "days").startOf("day");

    const startDate = startMoment.toDate();
    const endDate = endMoment.toDate();
    const now = new Date();

    const taskWhere: Prisma.TaskWhereInput = {
        OR: [
            { deadline: { gte: startDate, lte: endDate } },
            { created_at: { gte: startDate, lte: endDate } },
            { completed_at: { gte: startDate, lte: endDate } },
        ],
    };
    if (scopedEmployeeId) {
        taskWhere.assigned_to_id = scopedEmployeeId;
    }
    if (query.projectId && query.projectId > 0) {
        taskWhere.project_id = query.projectId;
    }

    const reportWhere: Prisma.DailyReportWhereInput = {
        report_date: { gte: startDate, lte: endDate },
    };
    if (scopedEmployeeId) {
        reportWhere.user_id = scopedEmployeeId;
    }
    if (query.projectId && query.projectId > 0) {
        reportWhere.project_id = query.projectId;
    }

    const [tasks, periodDailyReports, projects, employees] = await Promise.all([
        prisma.task.findMany({
            where: taskWhere,
            orderBy: { deadline: "asc" },
            include: {
                project: { select: { id: true, project_name: true } },
                assigned_to: {
                    select: { id: true, employee_id: true, first_name: true, last_name: true },
                },
                DailyReports: {
                    select: { id: true, total_worked_seconds: true, report_date: true },
                },
                Dependencies: {
                    include: {
                        depends_on_task: {
                            select: { id: true, title: true, status: true },
                        },
                    },
                },
            },
        }),
        prisma.dailyReport.findMany({
            where: reportWhere,
            select: {
                id: true,
                user_id: true,
                project_id: true,
                task_id: true,
                total_worked_seconds: true,
                report_date: true,
            },
        }),
        prisma.project.findMany({
            orderBy: { project_name: "asc" },
            select: { id: true, project_name: true, project_description: true },
        }),
        isAdmin
            ? prisma.user.findMany({
                  where: { role: "employee" },
                  orderBy: { employee_id: "asc" },
                  select: { id: true, employee_id: true, first_name: true, last_name: true },
              })
            : prisma.user.findMany({
                  where: { id: Number(query.session.id) },
                  select: { id: true, employee_id: true, first_name: true, last_name: true },
              }),
    ]);

    const enrichedTasks = tasks.map((task) => {
        const linkedSeconds = task.DailyReports.reduce((acc, r) => acc + Number(r.total_worked_seconds || 0), 0);
        const metrics = computeTaskMetrics(task, linkedSeconds, task.DailyReports.length, now);
        return { ...task, metrics };
    });

    // Period-level non-double-counted actual hours:
    // Sum all DailyReports in the selected date window + manual task.actual_hours ONLY for tasks with 0 linked DailyReports.
    const dailyReportPeriodHours = periodDailyReports.reduce((acc, r) => acc + Number(r.total_worked_seconds || 0) / 3600, 0);
    const unlinkedManualTaskHours = enrichedTasks
        .filter((t) => t.metrics.linked_reports_count === 0)
        .reduce((acc, t) => acc + t.metrics.actual_hours, 0);
    const totalActualHours = round2(dailyReportPeriodHours + unlinkedManualTaskHours);

    const totalAssignedTasks = enrichedTasks.length;
    const completedTasksList = enrichedTasks.filter((t) => t.status === "completed");
    const completedTasks = completedTasksList.length;
    const pendingTasks = enrichedTasks.filter((t) => t.status === "pending" || t.status === "in_progress" || t.status === "blocked").length;
    const inProgressTasks = enrichedTasks.filter((t) => t.status === "in_progress").length;
    const blockedTasks = enrichedTasks.filter((t) => t.status === "blocked").length;
    const delayedTasks = enrichedTasks.filter((t) => t.metrics.is_past_deadline || (t.status === "completed" && !t.metrics.is_on_time) || t.status === "blocked").length;
    const tasksExceedingEstimate = enrichedTasks.filter((t) => t.metrics.exceeds_estimate).length;
    const totalEstimatedHours = round2(enrichedTasks.reduce((acc, t) => acc + t.metrics.estimated_hours, 0));

    const onTimeCompletedCount = completedTasksList.filter((t) => t.metrics.is_on_time).length;
    const onTimeCompletionRate = completedTasks > 0 ? round1((onTimeCompletedCount / completedTasks) * 100) : 0;

    const varianceHours = round2(totalActualHours - totalEstimatedHours);
    const variancePercent = totalEstimatedHours > 0 ? round1(((totalActualHours - totalEstimatedHours) / totalEstimatedHours) * 100) : 0;

    // Weekly trends (last 8 weeks ending at endDate or within range)
    const weeklyTrends = buildTrendBuckets(enrichedTasks, periodDailyReports, startMoment, endMoment, "weekly");
    const monthlyTrends = buildTrendBuckets(enrichedTasks, periodDailyReports, startMoment, endMoment, "monthly");

    // Completed vs Pending status distribution
    const statusBreakdown = [
        { label: "Completed", status: "completed", count: completedTasks },
        { label: "In Progress", status: "in_progress", count: inProgressTasks },
        { label: "Pending", status: "pending", count: enrichedTasks.filter((t) => t.status === "pending").length },
        { label: "Blocked", status: "blocked", count: blockedTasks },
    ];

    // Project Performance Comparison
    const projectPerformance = projects
        .map((project) => {
            const projectTasks = enrichedTasks.filter((t) => t.project_id === project.id);
            const projectReports = periodDailyReports.filter((r) => r.project_id === project.id);
            const estimated = round2(projectTasks.reduce((s, t) => s + t.metrics.estimated_hours, 0));
            const reportHrs = projectReports.reduce((s, r) => s + Number(r.total_worked_seconds || 0) / 3600, 0);
            const manualHrs = projectTasks
                .filter((t) => t.metrics.linked_reports_count === 0)
                .reduce((s, t) => s + t.metrics.actual_hours, 0);
            const actual = round2(reportHrs + manualHrs);
            const completed = projectTasks.filter((t) => t.status === "completed").length;
            const delayed = projectTasks.filter((t) => t.metrics.is_past_deadline || t.status === "blocked" || t.metrics.exceeds_estimate).length;
            const blocked = projectTasks.filter((t) => t.status === "blocked").length;
            const onTime = projectTasks.filter((t) => t.status === "completed" && t.metrics.is_on_time).length;
            const onTimeRate = completed > 0 ? round1((onTime / completed) * 100) : 0;
            const variance = round2(actual - estimated);
            const variancePct = estimated > 0 ? round1(((actual - estimated) / estimated) * 100) : 0;
            const repeatedDelays = delayed >= 2;

            return {
                project_id: project.id,
                project_name: project.project_name,
                project_description: project.project_description,
                total_tasks: projectTasks.length,
                completed_tasks: completed,
                pending_tasks: projectTasks.length - completed,
                delayed_tasks: delayed,
                blocked_tasks: blocked,
                estimated_hours: estimated,
                actual_hours: actual,
                variance_hours: variance,
                variance_percent: variancePct,
                on_time_rate: onTimeRate,
                repeated_delays: repeatedDelays,
            };
        })
        .filter((p) => p.total_tasks > 0 || p.actual_hours > 0);

    // Employee Workload Comparison
    const employeeWorkload = employees.map((emp) => {
        const empTasks = enrichedTasks.filter((t) => t.assigned_to_id === emp.id);
        const empReports = periodDailyReports.filter((r) => r.user_id === emp.id);
        const estimated = round2(empTasks.reduce((s, t) => s + t.metrics.estimated_hours, 0));
        const reportHrs = empReports.reduce((s, r) => s + Number(r.total_worked_seconds || 0) / 3600, 0);
        const manualHrs = empTasks
            .filter((t) => t.metrics.linked_reports_count === 0)
            .reduce((s, t) => s + t.metrics.actual_hours, 0);
        const actual = round2(reportHrs + manualHrs);
        const completed = empTasks.filter((t) => t.status === "completed").length;
        const pending = empTasks.length - completed;
        const delayed = empTasks.filter((t) => t.metrics.is_past_deadline || t.status === "blocked").length;
        const onTime = empTasks.filter((t) => t.status === "completed" && t.metrics.is_on_time).length;
        const onTimeRate = completed > 0 ? round1((onTime / completed) * 100) : 0;

        const priorityDistribution = {
            low: empTasks.filter((t) => t.priority === "low").length,
            medium: empTasks.filter((t) => t.priority === "medium").length,
            high: empTasks.filter((t) => t.priority === "high").length,
            critical: empTasks.filter((t) => t.priority === "critical").length,
        };

        return {
            user_id: emp.id,
            employee_id: emp.employee_id,
            name: `${emp.first_name} ${emp.last_name || ""}`.trim(),
            assigned_tasks: empTasks.length,
            completed_tasks: completed,
            pending_tasks: pending,
            delayed_tasks: delayed,
            estimated_hours: estimated,
            actual_hours: actual,
            variance_hours: round2(actual - estimated),
            on_time_rate: onTimeRate,
            priority_distribution: priorityDistribution,
        };
    });

    // Delayed Task & Bottleneck Alerts
    const bottleneckAlerts = enrichedTasks
        .filter((t) => t.metrics.bottlenecks.length > 0)
        .map((t) => ({
            task_id: t.id,
            task_title: t.title,
            assigned_employee: `${t.assigned_to.first_name} ${t.assigned_to.last_name || ""}`.trim(),
            employee_code: t.assigned_to.employee_id,
            project_id: t.project_id,
            project_name: t.project.project_name,
            expected_completion_date: t.deadline,
            delay_duration: t.metrics.delay_duration_label,
            delay_hours: t.metrics.delay_hours,
            reason:
                t.status === "blocked"
                    ? t.blocked_reason || t.delay_reason || "Blocked — awaiting resolution"
                    : t.delay_reason || t.blocked_reason || "No delay reason recorded yet",
            status: t.status,
            priority: t.priority,
            progress_percent: t.progress_percent,
            estimated_hours: t.metrics.estimated_hours,
            actual_hours: t.metrics.actual_hours,
            bottlenecks: t.metrics.bottlenecks,
        }))
        .sort((a, b) => b.delay_hours - a.delay_hours || b.bottlenecks.length - a.bottlenecks.length);

    const projectBottlenecks = projectPerformance.filter((p) => p.repeated_delays || p.blocked_tasks > 0);

    return {
        filters: {
            start_date: startMoment.format("YYYY-MM-DD"),
            end_date: endMoment.format("YYYY-MM-DD"),
            granularity: query.granularity || "weekly",
            projects,
            employees,
        },
        kpis: {
            total_assigned_tasks: totalAssignedTasks,
            completed_tasks: completedTasks,
            pending_tasks: pendingTasks,
            in_progress_tasks: inProgressTasks,
            blocked_tasks: blockedTasks,
            delayed_tasks: delayedTasks,
            tasks_exceeding_estimate: tasksExceedingEstimate,
            total_estimated_hours: totalEstimatedHours,
            total_actual_hours: totalActualHours,
            variance_hours: varianceHours,
            variance_percent: variancePercent,
            on_time_completion_rate: onTimeCompletionRate,
        },
        charts: {
            weekly_trends: weeklyTrends,
            monthly_trends: monthlyTrends,
            estimated_vs_actual_projects: projectPerformance.map((p) => ({
                name: p.project_name,
                estimated_hours: p.estimated_hours,
                actual_hours: p.actual_hours,
            })),
            status_breakdown: statusBreakdown,
            employee_workload: employeeWorkload,
            project_performance: projectPerformance,
        },
        alerts: {
            task_bottlenecks: bottleneckAlerts,
            project_bottlenecks: projectBottlenecks,
        },
    };
}

function buildTrendBuckets(
    tasks: Array<{
        deadline: Date;
        status: string;
        completed_at: Date | null;
        updated_at: Date;
        metrics: ComputedTaskMetrics;
    }>,
    dailyReports: Array<{ total_worked_seconds: number; report_date: Date; task_id: number | null }>,
    startMoment: moment.Moment,
    endMoment: moment.Moment,
    mode: "weekly" | "monthly"
) {
    const buckets: Array<{
        label: string;
        start: moment.Moment;
        end: moment.Moment;
        completed_tasks: number;
        assigned_tasks: number;
        estimated_hours: number;
        actual_hours: number;
    }> = [];

    if (mode === "weekly") {
        // Build up to 8 weekly buckets ending at endMoment (or spanning startMoment..endMoment)
        const rangeStart = moment.max(startMoment.clone().startOf("isoWeek"), endMoment.clone().subtract(7, "weeks").startOf("isoWeek"));
        const cursor = rangeStart.clone();
        while (cursor.isSameOrBefore(endMoment)) {
            const bStart = cursor.clone().startOf("isoWeek");
            const bEnd = cursor.clone().endOf("isoWeek");
            buckets.push({
                label: `${bStart.format("DD MMM")}`,
                start: bStart,
                end: bEnd,
                completed_tasks: 0,
                assigned_tasks: 0,
                estimated_hours: 0,
                actual_hours: 0,
            });
            cursor.add(1, "week");
        }
    } else {
        // Monthly buckets: up to 12 months
        const rangeStart = moment.max(startMoment.clone().startOf("month"), endMoment.clone().subtract(11, "months").startOf("month"));
        const cursor = rangeStart.clone();
        while (cursor.isSameOrBefore(endMoment)) {
            const bStart = cursor.clone().startOf("month");
            const bEnd = cursor.clone().endOf("month");
            buckets.push({
                label: bStart.format("MMM YYYY"),
                start: bStart,
                end: bEnd,
                completed_tasks: 0,
                assigned_tasks: 0,
                estimated_hours: 0,
                actual_hours: 0,
            });
            cursor.add(1, "month");
        }
    }

    for (const bucket of buckets) {
        const bStartMs = bucket.start.valueOf();
        const bEndMs = bucket.end.valueOf();

        for (const t of tasks) {
            const refDate = moment.utc(t.deadline).valueOf();
            if (refDate >= bStartMs && refDate <= bEndMs) {
                bucket.assigned_tasks += 1;
                bucket.estimated_hours = round2(bucket.estimated_hours + t.metrics.estimated_hours);
                if (t.metrics.linked_reports_count === 0) {
                    bucket.actual_hours = round2(bucket.actual_hours + t.metrics.actual_hours);
                }
            }
            if (t.status === "completed") {
                const compMs = moment.utc(t.completed_at || t.updated_at).valueOf();
                if (compMs >= bStartMs && compMs <= bEndMs) {
                    bucket.completed_tasks += 1;
                }
            }
        }

        for (const r of dailyReports) {
            const rMs = moment.utc(r.report_date).valueOf();
            if (rMs >= bStartMs && rMs <= bEndMs) {
                bucket.actual_hours = round2(bucket.actual_hours + Number(r.total_worked_seconds || 0) / 3600);
            }
        }
    }

    return buckets.map(({ label, completed_tasks, assigned_tasks, estimated_hours, actual_hours }) => ({
        label,
        completed_tasks,
        assigned_tasks,
        estimated_hours,
        actual_hours,
    }));
}
