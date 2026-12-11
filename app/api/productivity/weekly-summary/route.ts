import { getSession } from "@/lib/lib";
import { computeTaskMetrics, round1, round2 } from "@/lib/productivity";
import { prisma } from "@/prisma";
import { Prisma } from "@prisma/client";
import moment from "moment";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ data: {}, message: "Unauthorized", status: 401 }, { status: 401 });
    }

    try {
        const isAdmin = session.role === "admin";
        const sp = request.nextUrl.searchParams;
        const isExport = sp.get("export") === "1";

        if (isExport && !isAdmin) {
            return NextResponse.json(
                { data: {}, message: "Only administrators can export weekly team reports", status: 403 },
                { status: 403 }
            );
        }

        const startParam = sp.get("start_date");
        const endParam = sp.get("end_date");
        const employeeIdParam = Number(sp.get("employee_id") || 0);
        const projectIdParam = Number(sp.get("project_id") || 0);

        const weekStart = startParam && moment(startParam).isValid()
            ? moment.utc(startParam).startOf("day")
            : moment.utc().startOf("isoWeek");
        const weekEnd = endParam && moment(endParam).isValid()
            ? moment.utc(endParam).endOf("day")
            : moment.utc(weekStart).endOf("isoWeek");

        const startDate = weekStart.toDate();
        const endDate = weekEnd.toDate();

        const scopedUserId = isAdmin ? (employeeIdParam > 0 ? employeeIdParam : null) : Number(session.id);

        const userWhere: Prisma.UserWhereInput = scopedUserId ? { id: scopedUserId } : { role: "employee" };
        const taskWhere: Prisma.TaskWhereInput = {
            OR: [
                { deadline: { gte: startDate, lte: endDate } },
                { created_at: { gte: startDate, lte: endDate } },
                { completed_at: { gte: startDate, lte: endDate } },
            ],
        };
        if (scopedUserId) taskWhere.assigned_to_id = scopedUserId;
        if (projectIdParam > 0) taskWhere.project_id = projectIdParam;

        const reportWhere: Prisma.DailyReportWhereInput = {
            report_date: { gte: startDate, lte: endDate },
        };
        if (scopedUserId) reportWhere.user_id = scopedUserId;
        if (projectIdParam > 0) reportWhere.project_id = projectIdParam;

        const [employees, tasks, reports, projects] = await Promise.all([
            prisma.user.findMany({
                where: userWhere,
                orderBy: { employee_id: "asc" },
                select: {
                    id: true,
                    employee_id: true,
                    first_name: true,
                    last_name: true,
                    office_mail: true,
                    domain: { select: { domain_name: true } },
                    designation: { select: { designation_name: true } },
                },
            }),
            prisma.task.findMany({
                where: taskWhere,
                include: {
                    project: { select: { id: true, project_name: true } },
                    DailyReports: { select: { id: true, total_worked_seconds: true } },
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
                    project: { select: { project_name: true } },
                },
            }),
            prisma.project.findMany({
                orderBy: { project_name: "asc" },
                select: { id: true, project_name: true },
            }),
        ]);

        const now = new Date();

        const summaries = employees.map((emp) => {
            const empTasks = tasks
                .filter((t) => t.assigned_to_id === emp.id)
                .map((t) => {
                    const linkedSec = t.DailyReports.reduce((s, r) => s + Number(r.total_worked_seconds || 0), 0);
                    return { ...t, metrics: computeTaskMetrics(t, linkedSec, t.DailyReports.length, now) };
                });

            const empReports = reports.filter((r) => r.user_id === emp.id);
            const assignedTasks = empTasks.length;
            const completedTasks = empTasks.filter((t) => t.status === "completed").length;
            const pendingTasks = empTasks.filter((t) => t.status !== "completed").length;
            const delayedTasks = empTasks.filter(
                (t) => t.metrics.is_past_deadline || t.status === "blocked" || (t.status === "completed" && !t.metrics.is_on_time)
            ).length;

            const estimatedHours = round2(empTasks.reduce((s, t) => s + t.metrics.estimated_hours, 0));
            const reportHours = empReports.reduce((s, r) => s + Number(r.total_worked_seconds || 0) / 3600, 0);
            const unlinkedManualHours = empTasks
                .filter((t) => t.metrics.linked_reports_count === 0)
                .reduce((s, t) => s + t.metrics.actual_hours, 0);
            const actualHours = round2(reportHours + unlinkedManualHours);

            const varianceHours = round2(actualHours - estimatedHours);
            const variancePercent = estimatedHours > 0 ? round1(((actualHours - estimatedHours) / estimatedHours) * 100) : 0;

            const onTimeCount = empTasks.filter((t) => t.status === "completed" && t.metrics.is_on_time).length;
            const onTimeCompletionPercent = completedTasks > 0 ? round1((onTimeCount / completedTasks) * 100) : 0;

            const statusDistribution = {
                pending: empTasks.filter((t) => t.status === "pending").length,
                in_progress: empTasks.filter((t) => t.status === "in_progress").length,
                blocked: empTasks.filter((t) => t.status === "blocked").length,
                completed: completedTasks,
            };

            const priorityDistribution = {
                low: empTasks.filter((t) => t.priority === "low").length,
                medium: empTasks.filter((t) => t.priority === "medium").length,
                high: empTasks.filter((t) => t.priority === "high").length,
                critical: empTasks.filter((t) => t.priority === "critical").length,
            };

            const projectMap: Record<string, { project_name: string; tasks: number; hours: number }> = {};
            for (const t of empTasks) {
                const name = t.project.project_name;
                if (!projectMap[name]) projectMap[name] = { project_name: name, tasks: 0, hours: 0 };
                projectMap[name].tasks += 1;
                if (t.metrics.linked_reports_count === 0) {
                    projectMap[name].hours = round2(projectMap[name].hours + t.metrics.actual_hours);
                }
            }
            for (const r of empReports) {
                const name = r.project.project_name;
                if (!projectMap[name]) projectMap[name] = { project_name: name, tasks: 0, hours: 0 };
                projectMap[name].hours = round2(projectMap[name].hours + Number(r.total_worked_seconds || 0) / 3600);
            }

            return {
                user_id: emp.id,
                employee_id: emp.employee_id,
                name: `${emp.first_name} ${emp.last_name || ""}`.trim(),
                domain: emp.domain?.domain_name || "-",
                designation: emp.designation?.designation_name || "-",
                assigned_tasks: assignedTasks,
                completed_tasks: completedTasks,
                pending_tasks: pendingTasks,
                delayed_tasks: delayedTasks,
                estimated_hours: estimatedHours,
                actual_hours: actualHours,
                variance_hours: varianceHours,
                variance_percent: variancePercent,
                on_time_completion_percent: onTimeCompletionPercent,
                status_distribution: statusDistribution,
                priority_distribution: priorityDistribution,
                projects_breakdown: Object.values(projectMap),
            };
        });

        const exportRows = summaries.map((s) => ({
            "Employee ID": s.employee_id,
            "Employee Name": s.name,
            "Domain": s.domain,
            "Designation": s.designation,
            "Week Start": weekStart.format("YYYY-MM-DD"),
            "Week End": weekEnd.format("YYYY-MM-DD"),
            "Assigned Tasks": s.assigned_tasks,
            "Completed Tasks": s.completed_tasks,
            "Pending Tasks": s.pending_tasks,
            "Delayed / Blocked Tasks": s.delayed_tasks,
            "Estimated Hours": s.estimated_hours,
            "Actual Hours": s.actual_hours,
            "Variance (Hours)": s.variance_hours,
            "Variance (%)": s.variance_percent,
            "On-Time Completion (%)": s.on_time_completion_percent,
        }));

        return NextResponse.json(
            {
                data: {
                    period: {
                        start_date: weekStart.format("YYYY-MM-DD"),
                        end_date: weekEnd.format("YYYY-MM-DD"),
                    },
                    summaries,
                    export_rows: isAdmin ? exportRows : [],
                    projects,
                },
                message: "Weekly employee performance summary fetched",
                status: 200,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("GET /api/productivity/weekly-summary error:", error);
        return NextResponse.json({ data: {}, message: "Internal server error", status: 500 }, { status: 500 });
    }
}
