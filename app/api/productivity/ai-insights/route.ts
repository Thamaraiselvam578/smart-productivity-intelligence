import { generateProductivityInsights } from "@/lib/gemini";
import { getSession } from "@/lib/lib";
import { getProductivityAnalytics } from "@/lib/productivity";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ data: {}, message: "Unauthorized", status: 401 }, { status: 401 });
    }

    try {
        const body = await request.json().catch(() => ({}));
        const startDate = typeof body.start_date === "string" ? body.start_date : null;
        const endDate = typeof body.end_date === "string" ? body.end_date : null;
        const employeeId = Number(body.employee_id || 0) || null;
        const projectId = Number(body.project_id || 0) || null;

        // Recompute metrics strictly on the server from PostgreSQL to prevent prompt tampering.
        const analytics = await getProductivityAnalytics({
            session: { id: Number(session.id), role: session.role },
            startDate,
            endDate,
            employeeId,
            projectId,
            granularity: "weekly",
        });

        const isAdmin = session.role === "admin";
        const result = await generateProductivityInsights({
            period: {
                start_date: analytics.filters.start_date,
                end_date: analytics.filters.end_date,
            },
            scope: isAdmin
                ? employeeId
                    ? "Selected employee scope (admin view)"
                    : "Organization / team scope"
                : "Personal employee scope",
            kpis: {
                total_assigned_tasks: analytics.kpis.total_assigned_tasks,
                completed_tasks: analytics.kpis.completed_tasks,
                pending_tasks: analytics.kpis.pending_tasks,
                delayed_tasks: analytics.kpis.delayed_tasks,
                total_estimated_hours: analytics.kpis.total_estimated_hours,
                total_actual_hours: analytics.kpis.total_actual_hours,
                variance_hours: analytics.kpis.variance_hours,
                variance_percent: analytics.kpis.variance_percent,
                on_time_completion_rate: analytics.kpis.on_time_completion_rate,
            },
            project_performance: analytics.charts.project_performance.slice(0, 15).map((p) => ({
                project_name: p.project_name,
                total_tasks: p.total_tasks,
                completed_tasks: p.completed_tasks,
                delayed_tasks: p.delayed_tasks,
                blocked_tasks: p.blocked_tasks,
                estimated_hours: p.estimated_hours,
                actual_hours: p.actual_hours,
                variance_percent: p.variance_percent,
                repeated_delays: p.repeated_delays,
            })),
            bottleneck_alerts: analytics.alerts.task_bottlenecks.slice(0, 15).map((b) => ({
                task_title: b.task_title,
                project_name: b.project_name,
                status: b.status,
                delay_duration: b.delay_duration,
                reason: b.reason,
                estimated_hours: b.estimated_hours,
                actual_hours: b.actual_hours,
                progress_percent: b.progress_percent,
                bottleneck_labels: b.bottlenecks.map((item) => item.label),
            })),
            employee_summaries: analytics.charts.employee_workload.slice(0, 20).map((e) => ({
                // Send only non-sensitive display identifier (employee_id code, not email/phone/DOB)
                display_name: `${e.employee_id} (${e.name.split(" ")[0]})`,
                assigned_tasks: e.assigned_tasks,
                completed_tasks: e.completed_tasks,
                pending_tasks: e.pending_tasks,
                delayed_tasks: e.delayed_tasks,
                estimated_hours: e.estimated_hours,
                actual_hours: e.actual_hours,
                on_time_rate: e.on_time_rate,
            })),
        });

        return NextResponse.json(
            {
                data: result,
                message: result.ai_generated ? "AI productivity insights generated" : result.message || "AI insights unavailable",
                status: 200,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("POST /api/productivity/ai-insights error:", error);
        return NextResponse.json({ data: {}, message: "Internal server error", status: 500 }, { status: 500 });
    }
}
