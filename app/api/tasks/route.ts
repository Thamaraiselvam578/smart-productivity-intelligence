import { getSession } from "@/lib/lib";
import { computeTaskMetrics, taskCreateSchema } from "@/lib/productivity";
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
        const sp = request.nextUrl.searchParams;
        const page = Math.max(1, Number(sp.get("page") || 1));
        const limitParam = sp.get("limit");
        const limit = limitParam !== null ? Number(limitParam) : 10;
        const search = (sp.get("search") || "").trim();
        const status = (sp.get("status") || "").trim();
        const priority = (sp.get("priority") || "").trim();
        const projectId = Number(sp.get("project_id") || 0);
        const assignedToIdParam = Number(sp.get("assigned_to_id") || 0);
        const startDate = sp.get("start_date") || "";
        const endDate = sp.get("end_date") || "";
        const delayedOnly = sp.get("delayed_only") === "1" || sp.get("delayed_only") === "true";
        const sortBy = sp.get("sort_by") || "deadline";
        const sortOrder = sp.get("sort_order") === "desc" ? "desc" : "asc";

        const allowedSortFields = ["deadline", "created_at", "priority", "estimated_hours", "progress_percent", "status", "title"];
        const safeSortField = allowedSortFields.includes(sortBy) ? sortBy : "deadline";

        const isAdmin = session.role === "admin";
        const where: Prisma.TaskWhereInput = {};

        if (!isAdmin) {
            where.assigned_to_id = Number(session.id);
        } else if (assignedToIdParam > 0) {
            where.assigned_to_id = assignedToIdParam;
        }

        if (projectId > 0) where.project_id = projectId;
        if (status) where.status = status;
        if (priority) where.priority = priority;

        if (startDate && endDate && moment(startDate).isValid() && moment(endDate).isValid()) {
            where.deadline = {
                gte: moment.utc(startDate).startOf("day").toDate(),
                lte: moment.utc(endDate).endOf("day").toDate(),
            };
        }

        if (search) {
            where.OR = [
                { title: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
                { project: { project_name: { contains: search, mode: "insensitive" } } },
                { assigned_to: { first_name: { contains: search, mode: "insensitive" } } },
                { assigned_to: { employee_id: { contains: search, mode: "insensitive" } } },
            ];
        }

        const now = new Date();
        const rawTasks = await prisma.task.findMany({
            where,
            orderBy: { [safeSortField]: sortOrder },
            include: {
                project: { select: { id: true, project_name: true } },
                assigned_to: {
                    select: { id: true, employee_id: true, first_name: true, last_name: true, avatar: true },
                },
                created_by: {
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
                _count: {
                    select: { Activities: true, DailyReports: true },
                },
            },
        });

        let enriched = rawTasks.map((task) => {
            const linkedSeconds = task.DailyReports.reduce((sum, r) => sum + Number(r.total_worked_seconds || 0), 0);
            const metrics = computeTaskMetrics(task, linkedSeconds, task.DailyReports.length, now);
            return {
                ...task,
                metrics,
            };
        });

        if (delayedOnly) {
            enriched = enriched.filter((t) => t.metrics.is_past_deadline || t.status === "blocked" || t.metrics.exceeds_estimate);
        }

        const total = enriched.length;
        const paginated = limit > 0 ? enriched.slice((page - 1) * limit, page * limit) : enriched;

        return NextResponse.json(
            {
                data: {
                    tasks: paginated,
                    total,
                    page,
                    limit,
                },
                message: "Tasks fetched successfully",
                status: 200,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("GET /api/tasks error:", error);
        return NextResponse.json({ data: {}, message: "Internal server error", status: 500 }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ data: {}, message: "Unauthorized", status: 401 }, { status: 401 });
    }

    if (session.role !== "admin") {
        return NextResponse.json(
            { data: {}, message: "Only administrators can create and assign tasks", status: 403 },
            { status: 403 }
        );
    }

    try {
        const body = await request.json();
        const parsed = taskCreateSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                {
                    data: { errors: parsed.error.flatten().fieldErrors },
                    message: parsed.error.issues[0]?.message || "Validation failed",
                    status: 400,
                },
                { status: 400 }
            );
        }

        const input = parsed.data;
        const deadlineDate = moment.utc(input.deadline);
        if (!deadlineDate.isValid()) {
            return NextResponse.json({ data: {}, message: "Invalid deadline date", status: 400 }, { status: 400 });
        }

        const startDate = input.start_date && moment.utc(input.start_date).isValid()
            ? moment.utc(input.start_date).startOf("day").toDate()
            : null;

        const [project, assignee] = await Promise.all([
            prisma.project.findUnique({ where: { id: input.project_id }, select: { id: true, project_name: true } }),
            prisma.user.findUnique({
                where: { id: input.assigned_to_id },
                select: { id: true, first_name: true, last_name: true, employee_id: true },
            }),
        ]);

        if (!project) {
            return NextResponse.json({ data: {}, message: "Project not found", status: 404 }, { status: 404 });
        }
        if (!assignee) {
            return NextResponse.json({ data: {}, message: "Assigned employee not found", status: 404 }, { status: 404 });
        }

        const isCompleted = input.status === "completed";
        const progressPercent = isCompleted ? 100 : input.progress_percent;
        const completedAt = isCompleted ? new Date() : null;

        const uniqueDepIds = Array.from(new Set(input.dependency_ids || []));

        const created = await prisma.$transaction(async (tx) => {
            const task = await tx.task.create({
                data: {
                    title: input.title,
                    description: input.description,
                    project_id: input.project_id,
                    assigned_to_id: input.assigned_to_id,
                    created_by_id: Number(session.id),
                    priority: input.priority,
                    status: input.status,
                    progress_percent: progressPercent,
                    estimated_hours: input.estimated_hours,
                    actual_hours: input.actual_hours || 0,
                    start_date: startDate,
                    deadline: deadlineDate.endOf("day").toDate(),
                    completed_at: completedAt,
                    delay_reason: input.delay_reason || "",
                    blocked_reason: input.blocked_reason || "",
                },
            });

            if (uniqueDepIds.length > 0) {
                const validDeps = await tx.task.findMany({
                    where: { id: { in: uniqueDepIds.filter((id) => id !== task.id) } },
                    select: { id: true },
                });
                if (validDeps.length > 0) {
                    await tx.taskDependency.createMany({
                        data: validDeps.map((d) => ({ task_id: task.id, depends_on_task_id: d.id })),
                        skipDuplicates: true,
                    });
                }
            }

            await tx.taskActivity.create({
                data: {
                    task_id: task.id,
                    user_id: Number(session.id),
                    action: "created",
                    new_value: input.status,
                    note: `Task created and assigned to ${assignee.first_name} ${assignee.last_name || ""} (${assignee.employee_id}) for ${project.project_name}.`,
                },
            });

            return task;
        });

        return NextResponse.json(
            { data: { task: created }, message: "Task created successfully", status: 201 },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/tasks error:", error);
        return NextResponse.json({ data: {}, message: "Internal server error", status: 500 }, { status: 500 });
    }
}
