import { getSession } from "@/lib/lib";
import { taskActivitySchema } from "@/lib/productivity";
import { prisma } from "@/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ data: {}, message: "Unauthorized", status: 401 }, { status: 401 });
    }

    const id = Number((await params).id);
    if (!id || Number.isNaN(id)) {
        return NextResponse.json({ data: {}, message: "Invalid task ID", status: 400 }, { status: 400 });
    }

    try {
        const task = await prisma.task.findUnique({ where: { id }, select: { id: true, assigned_to_id: true } });
        if (!task) {
            return NextResponse.json({ data: {}, message: "Task not found", status: 404 }, { status: 404 });
        }

        if (session.role !== "admin" && Number(task.assigned_to_id) !== Number(session.id)) {
            return NextResponse.json({ data: {}, message: "Permission denied", status: 403 }, { status: 403 });
        }

        const body = await request.json();
        const parsed = taskActivitySchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { data: {}, message: parsed.error.issues[0]?.message || "Invalid note", status: 400 },
                { status: 400 }
            );
        }

        const activity = await prisma.taskActivity.create({
            data: {
                task_id: id,
                user_id: Number(session.id),
                action: "comment",
                note: parsed.data.note,
            },
            include: {
                user: {
                    select: { id: true, employee_id: true, first_name: true, last_name: true, role: true },
                },
            },
        });

        return NextResponse.json(
            { data: { activity }, message: "Activity note added", status: 201 },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/tasks/[id]/activity error:", error);
        return NextResponse.json({ data: {}, message: "Internal server error", status: 500 }, { status: 500 });
    }
}
