import { getSession } from "@/lib/lib";
import { computeTaskMetrics, taskUpdateAdminSchema, taskUpdateEmployeeSchema } from "@/lib/productivity";
import { prisma } from "@/prisma";
import { Prisma } from "@prisma/client";
import moment from "moment";
import { NextRequest, NextResponse } from "next/server";
import type { z } from "zod";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ data: {}, message: "Unauthorized", status: 401 }, { status: 401 });
    }

    const id = Number((await params).id);
    if (!id || Number.isNaN(id)) {
        return NextResponse.json({ data: {}, message: "Invalid task ID", status: 400 }, { status: 400 });
    }

    try {
        const task = await prisma.task.findUnique({
            where: { id },
            include: {
                project: { select: { id: true, project_name: true, project_description: true } },
                assigned_to: {
                    select: { id: true, employee_id: true, first_name: true, last_name: true, avatar: true },
                },
                created_by: {
                    select: { id: true, employee_id: true, first_name: true, last_name: true },
                },
                DailyReports: {
                    orderBy: { report_date: "desc" },
                    select: {
                        id: true,
                        module_name: true,
                        description: true,
                        report_date: true,
                        total_worked_seconds: true,
                        completed_percent: true,
                        status: true,
                        deviation_reason: true,
                        User: {
                            select: { id: true, employee_id: true, first_name: true, last_name: true },
                        },
                    },
                },
                Activities: {
                    orderBy: { created_at: "desc" },
                    include: {
                        user: {
                            select: { id: true, employee_id: true, first_name: true, last_name: true, role: true },
                        },
                    },
                },
                Dependencies: {
                    include: {
                        depends_on_task: {
                            select: { id: true, title: true, status: true, deadline: true },
                        },
                    },
                },
                Dependents: {
                    include: {
                        task: {
                            select: { id: true, title: true, status: true },
                        },
                    },
                },
            },
        });

        if (!task) {
            return NextResponse.json({ data: {}, message: "Task not found", status: 404 }, { status: 404 });
        }

        if (session.role !== "admin" && Number(task.assigned_to_id) !== Number(session.id)) {
            return NextResponse.json({ data: {}, message: "Permission denied", status: 403 }, { status: 403 });
        }

        const linkedSeconds = task.DailyReports.reduce((sum, r) => sum + Number(r.total_worked_seconds || 0), 0);
        const metrics = computeTaskMetrics(task, linkedSeconds, task.DailyReports.length);

        return NextResponse.json(
            { data: { task: { ...task, metrics } }, message: "Task fetched successfully", status: 200 },
            { status: 200 }
        );
    } catch (error) {
        console.error("GET /api/tasks/[id] error:", error);
        return NextResponse.json({ data: {}, message: "Internal server error", status: 500 }, { status: 500 });
    }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ data: {}, message: "Unauthorized", status: 401 }, { status: 401 });
    }

    const id = Number((await params).id);
    if (!id || Number.isNaN(id)) {
        return NextResponse.json({ data: {}, message: "Invalid task ID", status: 400 }, { status: 400 });
    }

    try {
        const existing = await prisma.task.findUnique({ where: { id } });
        if (!existing) {
            return NextResponse.json({ data: {}, message: "Task not found", status: 404 }, { status: 404 });
        }

        const isAdmin = session.role === "admin";
        if (!isAdmin && Number(existing.assigned_to_id) !== Number(session.id)) {
            return NextResponse.json(
                { data: {}, message: "You do not have permission to modify this task", status: 403 },
                { status: 403 }
            );
        }

        const body = await request.json();

        // Employees can only update progress, status, actual_hours, delay_reason, blocked_reason.
        if (!isAdmin) {
            const forbiddenFields = ["title", "description", "project_id", "assigned_to_id", "priority", "estimated_hours", "deadline", "start_date", "dependency_ids"];
            const attemptedRestricted = forbiddenFields.some((field) => field in body);
            if (attemptedRestricted) {
                return NextResponse.json(
                    { data: {}, message: "Employees can only update status, progress, actual hours, and delay/blocked reasons", status: 403 },
                    { status: 403 }
                );
            }
        }

        const parsed = isAdmin ? taskUpdateAdminSchema.safeParse(body) : taskUpdateEmployeeSchema.safeParse(body);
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

        const input: z.infer<typeof taskUpdateAdminSchema> = parsed.data;
        const updateData: Prisma.TaskUncheckedUpdateInput = {};
        const activities: Array<{
            action: string;
            field_name?: string;
            old_value?: string;
            new_value?: string;
            note?: string;
        }> = [];

        if (isAdmin) {
            if (input.title !== undefined && input.title !== existing.title) {
                updateData.title = input.title;
                activities.push({ action: "updated", field_name: "title", old_value: existing.title, new_value: input.title, note: `Title updated` });
            }
            if (input.description !== undefined && input.description !== existing.description) {
                updateData.description = input.description;
                activities.push({ action: "updated", field_name: "description", note: `Description updated` });
            }
            if (input.project_id !== undefined && Number(input.project_id) !== existing.project_id) {
                updateData.project_id = Number(input.project_id);
                activities.push({ action: "updated", field_name: "project_id", old_value: String(existing.project_id), new_value: String(input.project_id), note: `Project reassigned` });
            }
            if (input.assigned_to_id !== undefined && Number(input.assigned_to_id) !== existing.assigned_to_id) {
                updateData.assigned_to_id = Number(input.assigned_to_id);
                activities.push({ action: "reassigned", field_name: "assigned_to_id", old_value: String(existing.assigned_to_id), new_value: String(input.assigned_to_id), note: `Task reassigned to another employee` });
            }
            if (input.priority !== undefined && input.priority !== existing.priority) {
                updateData.priority = input.priority;
                activities.push({ action: "updated", field_name: "priority", old_value: existing.priority, new_value: input.priority, note: `Priority changed from ${existing.priority} to ${input.priority}` });
            }
            if (input.estimated_hours !== undefined && Number(input.estimated_hours) !== existing.estimated_hours) {
                updateData.estimated_hours = Number(input.estimated_hours);
                activities.push({ action: "updated", field_name: "estimated_hours", old_value: String(existing.estimated_hours), new_value: String(input.estimated_hours), note: `Estimated hours changed from ${existing.estimated_hours}h to ${input.estimated_hours}h` });
            }
            if (input.start_date !== undefined) {
                updateData.start_date = input.start_date && moment.utc(input.start_date).isValid() ? moment.utc(input.start_date).startOf("day").toDate() : null;
            }
            if (input.deadline !== undefined) {
                const newDeadline = moment.utc(input.deadline);
                if (!newDeadline.isValid()) {
                    return NextResponse.json({ data: {}, message: "Invalid deadline date", status: 400 }, { status: 400 });
                }
                const newDeadlineDate = newDeadline.endOf("day").toDate();
                if (moment.utc(newDeadlineDate).format("YYYY-MM-DD") !== moment.utc(existing.deadline).format("YYYY-MM-DD")) {
                    updateData.deadline = newDeadlineDate;
                    activities.push({
                        action: "updated",
                        field_name: "deadline",
                        old_value: moment.utc(existing.deadline).format("YYYY-MM-DD"),
                        new_value: moment.utc(newDeadlineDate).format("YYYY-MM-DD"),
                        note: `Deadline updated to ${moment.utc(newDeadlineDate).format("DD MMM YYYY")}`,
                    });
                }
            }
        }

        if (input.status !== undefined && input.status !== existing.status) {
            updateData.status = input.status;
            if (input.status === "completed") {
                updateData.completed_at = new Date();
                updateData.progress_percent = 100;
            } else if (existing.status === "completed") {
                updateData.completed_at = null;
            }
            activities.push({
                action: "status_changed",
                field_name: "status",
                old_value: existing.status,
                new_value: input.status,
                note: `Status changed from ${existing.status} to ${input.status}`,
            });
        }

        if (input.progress_percent !== undefined && Number(input.progress_percent) !== existing.progress_percent && updateData.progress_percent === undefined) {
            updateData.progress_percent = Number(input.progress_percent);
            activities.push({
                action: "progress_updated",
                field_name: "progress_percent",
                old_value: `${existing.progress_percent}%`,
                new_value: `${input.progress_percent}%`,
                note: `Progress updated from ${existing.progress_percent}% to ${input.progress_percent}%`,
            });
        }

        if (input.actual_hours !== undefined && Number(input.actual_hours) !== existing.actual_hours) {
            updateData.actual_hours = Number(input.actual_hours);
            activities.push({
                action: "updated",
                field_name: "actual_hours",
                old_value: `${existing.actual_hours}h`,
                new_value: `${input.actual_hours}h`,
                note: `Actual hours updated to ${input.actual_hours}h`,
            });
        }

        if (input.delay_reason !== undefined && input.delay_reason !== (existing.delay_reason || "")) {
            updateData.delay_reason = input.delay_reason;
            activities.push({
                action: "updated",
                field_name: "delay_reason",
                new_value: input.delay_reason,
                note: input.delay_reason ? `Delay reason recorded: ${input.delay_reason}` : "Delay reason cleared",
            });
        }

        if (input.blocked_reason !== undefined && input.blocked_reason !== (existing.blocked_reason || "")) {
            updateData.blocked_reason = input.blocked_reason;
            activities.push({
                action: "updated",
                field_name: "blocked_reason",
                new_value: input.blocked_reason,
                note: input.blocked_reason ? `Blocked reason recorded: ${input.blocked_reason}` : "Blocked reason cleared",
            });
        }

        const updated = await prisma.$transaction(async (tx) => {
            const task = Object.keys(updateData).length > 0
                ? await tx.task.update({ where: { id }, data: updateData })
                : existing;

            if (isAdmin && Array.isArray(input.dependency_ids)) {
                await tx.taskDependency.deleteMany({ where: { task_id: id } });
                const depIds = Array.from(new Set(input.dependency_ids as number[])).filter((d) => d !== id);
                if (depIds.length > 0) {
                    const validDeps = await tx.task.findMany({ where: { id: { in: depIds } }, select: { id: true } });
                    if (validDeps.length > 0) {
                        await tx.taskDependency.createMany({
                            data: validDeps.map((d) => ({ task_id: id, depends_on_task_id: d.id })),
                            skipDuplicates: true,
                        });
                    }
                }
            }

            if (activities.length > 0) {
                await tx.taskActivity.createMany({
                    data: activities.map((act) => ({
                        task_id: id,
                        user_id: Number(session.id),
                        action: act.action,
                        field_name: act.field_name || null,
                        old_value: act.old_value || null,
                        new_value: act.new_value || null,
                        note: act.note || null,
                    })),
                });
            }

            return task;
        });

        return NextResponse.json(
            { data: { task: updated }, message: "Task updated successfully", status: 200 },
            { status: 200 }
        );
    } catch (error) {
        console.error("PUT /api/tasks/[id] error:", error);
        return NextResponse.json({ data: {}, message: "Internal server error", status: 500 }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ data: {}, message: "Unauthorized", status: 401 }, { status: 401 });
    }

    if (session.role !== "admin") {
        return NextResponse.json({ data: {}, message: "Only administrators can delete tasks", status: 403 }, { status: 403 });
    }

    const id = Number((await params).id);
    if (!id || Number.isNaN(id)) {
        return NextResponse.json({ data: {}, message: "Invalid task ID", status: 400 }, { status: 400 });
    }

    try {
        const existing = await prisma.task.findUnique({ where: { id }, select: { id: true } });
        if (!existing) {
            return NextResponse.json({ data: {}, message: "Task not found", status: 404 }, { status: 404 });
        }

        await prisma.task.delete({ where: { id } });
        return NextResponse.json({ data: {}, message: "Task deleted successfully", status: 200 }, { status: 200 });
    } catch (error) {
        console.error("DELETE /api/tasks/[id] error:", error);
        return NextResponse.json({ data: {}, message: "Internal server error", status: 500 }, { status: 500 });
    }
}
