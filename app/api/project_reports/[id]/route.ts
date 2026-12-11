import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import { NextRequest, NextResponse } from "next/server";



type ProjectReport = {
    id?: number;
    project?: Project;
    project_id: number;
    module_name: string;
    report_date: Date;
    request_type: number;
    request_description: string;
    report_description: string;
    total_worked_seconds: number;
    created_at?: Date;
    updated_at?: Date;
    user_id: number;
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
    const project: ProjectReport = await request.json()
    const id = (await params).id

    const response: Response = {
        data: {},
        message: '',
        status: 200,
    };

    try {
        const session = await getSession()
        const is_current_user = await prisma.projectReport.findUnique({ where: { id: Number(id) }, select: { user_id: true } })

        if (!is_current_user) {
            response.message = 'Report not found';
            return NextResponse.json(response, { status: 404 });
        }

        if (Number(is_current_user.user_id) !== Number(session.id)) {
            response.message = 'Permission Denied';
            return NextResponse.json(response, { status: 403 });
        }

        const data = await prisma.projectReport.update({
            where: { id: Number(id) },
            data: {
                project_id: Number(project.project_id),
                module_name: project.module_name,
                report_date: project.report_date,
                request_type: Number(project.request_type),
                request_description: project.request_description,
                report_description: project.report_description,
                total_worked_seconds: Number(project.total_worked_seconds),
                updated_at: new Date(),
            }
        })
        response.data = data;
        response.message = 'Report updated successfully';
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

    const userReport = await prisma.projectReport.findUnique({ where: { id: Number(id) }, select: { user_id: true } })

    if (!userReport) {
        return NextResponse.json({ message: "Report not found" }, { status: 404 });
    }

    if (session.role !== "admin" || Number(session.id) !== Number(userReport.user_id)) {
        return NextResponse.json({ message: "Permission Denied" }, { status: 403 });
    }

    const response: Response = {
        data: {},
        message: '',
        status: 200,
    };

    try {
        await prisma.projectReport.delete({ where: { id: Number(id) } })
        response.message = 'Report deleted successfully';
        response.status = 200;
    } catch (error) {
        response.message = 'Internal server error';
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}