import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import moment from "moment";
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


export async function GET(request: NextRequest) {
    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    const session = await getSession()

    try {
        const searchParams = request.nextUrl.searchParams
        const page = searchParams.get('page') || 1
        const limit = searchParams.get('limit') || 5
        const search = searchParams.get('search') || ""
        const request_type = searchParams.get('request_type') || ""
        const status = searchParams.get('status') || ""
        const start_date = searchParams.get('start_date') || ""
        const end_date = searchParams.get('end_date') || ""
        const project_id = Number(searchParams.get('project_id')) || 0
        const employee_id = Number(searchParams.get('user_id')) || 0
        // const used_in_project = searchParams.get('used_in_project') ? Number(searchParams.get('used_in_project')) === 1 : false
        const used_in_project = searchParams.get('used_in_project')
        const withoutLimit = searchParams.get('limit') ? Number(searchParams.get('limit')) === 0 : false


        const user_id = session.role === "admin" ? Number(employee_id) : session.id;

        const where: any = { user_id: user_id };

        if (start_date && end_date) {
            where.report_date = {
                gte: moment.utc(start_date + " 00:00:00").format(),
                lte: moment.utc(end_date + " 23:59:59").format(),
            }
        }

        if (project_id) where.project_id = project_id

        if (search) {
            where.OR = [
                { project: { project_name: { contains: search }, }, },
                { module_name: { contains: search }, },
            ];
        }

        if (status) where.status = Number(status)
        if (request_type) where.requirement_type = Number(request_type)
        if (used_in_project !== null) where.used_in_project = Number(used_in_project) === 1

        const [reports, count] = await prisma.$transaction([
            prisma.dailyReport.findMany({
                where: where,
                ...(withoutLimit ? {} : {
                    take: Number(limit),
                    skip: (Number(page) - 1) * Number(limit),
                }),
                orderBy: {
                    created_at: "desc",
                },
                include: {
                    requirement_given: {
                        select: {
                            id: true,
                            first_name: true,
                            last_name: true,
                        }
                    },
                    project: {
                        select: {
                            id: true,
                            project_name: true,
                            project_description: true,
                        },
                    },
                    task: {
                        select: {
                            id: true,
                            title: true,
                            status: true,
                        },
                    },
                },
            }),
            prisma.dailyReport.count({ where })]);

        response.status = 200
        response.data = {
            daily_reports: reports,
            total: count
        };
        return NextResponse.json(response);
    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
        console.error('error: ', error);
    }

    return NextResponse.json(response, { status: response.status });
}

export async function POST(request: Request) {
    const report: DailyReport = await request.json();

    const response: Response = {
        data: {},
        message: '',
        status: 200,
    };

    const session = await getSession()

    try {
        const linkedTaskId = report.task_id ? Number(report.task_id) : null;
        if (linkedTaskId) {
            const linkedTask = await prisma.task.findUnique({
                where: { id: linkedTaskId },
                select: { id: true, assigned_to_id: true },
            });
            if (!linkedTask) {
                return NextResponse.json({ data: {}, message: "Linked task not found", status: 404 }, { status: 404 });
            }
            if (session.role !== "admin" && Number(linkedTask.assigned_to_id) !== Number(session.id)) {
                return NextResponse.json({ data: {}, message: "Permission denied for linked task", status: 403 }, { status: 403 });
            }
        }

        const data = await prisma.dailyReport.create({
            data: {
                project_id: report.project_id,
                module_name: report.module_name,
                sub_module_name: report?.sub_module_name ? report?.sub_module_name : "",
                page_url: report.page_url,
                requirement_type: Number(report.requirement_type),
                requirement_given_by: Number(report.requirement_given_by),
                requirement_given_date: report.requirement_given_date,
                total_worked_seconds: report.total_worked_seconds,
                description: report.description,
                deviation_reason: report.deviation_reason,
                status: Number(report.status),
                completed_percent: Number(report.completed_percent),
                report_date: report.report_date,
                user_id: session.id,
                task_id: linkedTaskId,
                created_at: new Date(),
                updated_at: new Date(),
            }
        });

        if (linkedTaskId) {
            const hoursLogged = Math.round((Number(report.total_worked_seconds || 0) / 3600) * 100) / 100;
            await prisma.taskActivity.create({
                data: {
                    task_id: linkedTaskId,
                    user_id: Number(session.id),
                    action: "report_linked",
                    new_value: `${hoursLogged}h`,
                    note: `Daily report logged (${hoursLogged}h) on module "${report.module_name}".`,
                },
            });
        }

        response.data = data;
        response.message = 'Daily report added successfully';
        response.status = 201;

    } catch (error) {
        response.message = 'Internal server error';
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}

export const DELETE = async (request: NextRequest) => {
    const response: Response = {
        data: {},
        message: '',
        status: 200,
    };

    const searchParams = request.nextUrl.searchParams
    const ids = searchParams.get('ids')
    const id = ids ? ids?.split(',').map(Number) : []

    const session = await getSession()
    const available = await prisma.dailyReport.findMany({ where: { id: { in: id } }, select: { id: true, user_id: true } })

    if (id.length !== available.length) {
        response.message = 'Report Not Found';
        return NextResponse.json(response, { status: 404 });
    }

    if (available.some((avail: any) => Number(avail.user_id) !== Number(session.id))) {
        response.message = 'Permission Denied';
        return NextResponse.json(response, { status: 403 });
    }

    try {
        await prisma.dailyReport.deleteMany({
            where: {
                id: { in: id }
            }
        })
        response.message = 'Reports deleted successfully';
        response.status = 200;
    } catch (error) {
        response.message = 'Internal server error';
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}