import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import { NextRequest, NextResponse } from "next/server";

type DailyReport = {
    id?: number;
    project: Project;
    project_id: number;
    module_name: string;
    sub_module_name?: string;
    page_url?: string;
    requirement_type: number;
    requirement_given?: any;
    requirement_given_by: number;
    requirement_given_date: Date;
    total_worked_seconds: number;
    description: string;
    deviation_reason?: string;
    development_type?: string;
    status: number;
    completed_percent: number;
    used_in_project: boolean;
    report_date: Date;
    user?: any;
    user_id: number;
    task_id?: number | null;
    created_at?: Date;
    updated_at?: Date;
}

type Project = {
    id: number;
    project_name: string;
    project_description: string;
}

type Response = {
    data: any;
    message: string;
    status: number;
}


export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const report: DailyReport = await request.json()
    const id = (await params).id

    const response: Response = {
        data: {},
        message: '',
        status: 200,
    };

    try {
        const session = await getSession()
        const is_current_user = await prisma.dailyReport.findUnique({ where: { id: Number(id) }, select: { user_id: true } })

        if (!is_current_user) {
            response.message = 'Report not found';
            return NextResponse.json(response, { status: 404 });
        }

        if (Number(is_current_user.user_id) !== Number(session.id)) {
            response.message = 'Permission Denied';
            return NextResponse.json(response, { status: 403 });
        }

        const data = await prisma.dailyReport.update({
            where: { id: Number(id) },
            data: {
                project_id: report.project_id,
                module_name: report.module_name,
                sub_module_name: report?.sub_module_name ? report?.sub_module_name : "",
                page_url: report.page_url,
                requirement_type: Number(report.requirement_type),
                requirement_given_by: Number(report.requirement_given_by),
                requirement_given_date: report.requirement_given_date,
                total_worked_seconds: Number(report.total_worked_seconds),
                description: report.description,
                deviation_reason: report.deviation_reason,
                status: Number(report.status),
                completed_percent: Number(report.completed_percent),
                report_date: report.report_date,
                user_id: session.id,
                task_id: report.task_id ? Number(report.task_id) : null,
                updated_at: new Date()
            }
        })
        response.data = data;
        response.message = 'Daily Report updated successfully';
        response.status = 201;

    } catch (error) {
        response.message = 'Internal server error';
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id

    const session = await getSession()

    const userReport = await prisma.dailyReport.findUnique({ where: { id: Number(id) }, select: { user_id: true } })

    if (!userReport) {
        return NextResponse.json({ message: "Report not found" }, { status: 404 });
    }

    if (Number(session.id) !== Number(userReport.user_id)) {
        return NextResponse.json({ message: "Permission Denied" }, { status: 403 });
    }

    const response: Response = {
        data: {},
        message: '',
        status: 200,
    };

    try {
        await prisma.dailyReport.delete({ where: { id: Number(id) } })
        response.message = 'Report deleted successfully';
        response.status = 200;
    } catch (error) {
        response.message = 'Internal server error';
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}