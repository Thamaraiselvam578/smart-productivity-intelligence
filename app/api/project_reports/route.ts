import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import moment from "moment";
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
    daily_report_closed_ids?: number[]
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

        const start_date = searchParams.get('start_date') || ""
        const end_date = searchParams.get('end_date') || ""
        const employee_id = Number(searchParams.get('user_id')) || 0

        const user_id = session.role === "admin" ? Number(employee_id) : session.id;

        if (!start_date || !end_date) {
            response.message = "Date Range not provided"
            response.status = 400
            return NextResponse.json(response, { status: 400 })
        }


        const project_id = Number(searchParams.get('project_id')) || 0

        const baseQuery = {
            where: {
                report_date: {
                    gte: moment(start_date + " 00:00:00").format(),
                    lte: moment(end_date + " 23:59:59").format(),
                },
                user_id: user_id,
                project: {
                    project_name: { contains: search },
                },
                ...(project_id ? { project_id: project_id } : {}),
            }
        };

        const [reports, count, groups] = await prisma.$transaction([
            prisma.projectReport.findMany({
                ...baseQuery,
                take: Number(limit),
                skip: (Number(page) - 1) * Number(limit),
                orderBy: {
                    created_at: "desc",
                },
                include: {
                    project: {
                        select: {
                            id: true,
                            project_name: true,
                            project_description: true,
                        },
                    },
                },
            }),
            prisma.projectReport.count(baseQuery),
            prisma.projectReport.groupBy({
                by: ["request_type"],
                ...baseQuery,
                take: Number(limit),
                skip: (Number(page) - 1) * Number(limit),
                _sum: {
                    total_worked_seconds: true,
                },
                _count: { id: true },
                orderBy: {
                    request_type: "asc",
                },
            })
        ]);

        response.status = 200
        response.data = {
            project_reports: reports,
            total: count,
            summary: {
                data: groups.map((group: any) => ({
                    request_type: group.request_type,
                    total_worked_seconds: group._sum.total_worked_seconds,
                    count: group._count.id
                })),
                total: groups.reduce((total: number, group: any) => total + group._sum.total_worked_seconds, 0)
            }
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
    const report: ProjectReport = await request.json();

    const response: Response = {
        data: {},
        message: '',
        status: 200,
    };

    const session = await getSession()

    try {
        const data = await prisma.projectReport.create({
            data: {
                project_id: report.project_id,
                module_name: report.module_name,
                report_date: report.report_date,
                request_type: Number(report.request_type),
                request_description: report.request_description,
                report_description: report.report_description,
                total_worked_seconds: Number(report.total_worked_seconds),
                created_at: new Date(),
                updated_at: new Date(),
                user_id: session.id,
            }
        });

        await prisma.dailyReport.updateMany({
            where: {
                id: {
                    in: report.daily_report_closed_ids
                },
            },
            data: {
                used_in_project: true,
                updated_at: new Date()
            }
        })

        response.data = data;
        response.message = 'Project report added successfully';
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
    const available = await prisma.projectReport.findMany({ where: { id: { in: id } }, select: { id: true, user_id: true } })

    if (id.length !== available.length) {
        response.message = 'Report Not Found';
        return NextResponse.json(response, { status: 404 });
    }

    if (available.some(avail => Number(avail.user_id) !== Number(session.id))) {
        response.message = 'Permission Denied';
        return NextResponse.json(response, { status: 403 });
    }

    try {
        await prisma.projectReport.deleteMany({
            where: {
                id: { in: id }
            }
        })
        response.message = 'Reports deleted successfully';
        response.status = 200;
    } catch (error) {
        console.error('error: ', error);
        response.message = 'Internal server error';
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}