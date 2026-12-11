import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import { NextRequest, NextResponse } from "next/server";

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
    const searchParams = request.nextUrl.searchParams

    if (!session) {
        response.message = "Unauthorized"
        response.status = 401
        return NextResponse.json(response, { status: response.status });
    }

    const user_id = searchParams.get("user_id") || session.id;

    try {
        const [projects, attendance] = await prisma.$transaction([
            prisma.projectReport.groupBy({
                by: ['project_id'],
                _sum: {
                    total_worked_seconds: true
                },
                _count: {
                    project_id: true
                },
                orderBy: {
                    _count: {
                        project_id: 'desc'
                    }
                },
                where: { user_id: Number(user_id) },
            }),
            prisma.attendance.count({
                where: {
                    user_id: Number(user_id),
                    status: 1
                }
            })
        ])

        const involvedProjects = await prisma.project.findMany({
            where: {
                id: {
                    in: projects.map((project: any) => project.project_id)
                }
            }
        })

        const mergedData = projects.map((project: any, index: number) => {
            return {
                id: involvedProjects[index].id,
                project_name: involvedProjects[index].project_name,
                project_description: involvedProjects[index].project_description,
                total_worked_seconds: project._sum.total_worked_seconds,
            }
        })

        response.data = {
            projects: mergedData,
            total_worked_seconds: projects.reduce((total: number, project: any) => total + project._sum.total_worked_seconds, 0),
            no_of_present: attendance
        }

        response.status = 200
        return NextResponse.json(response);
    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
        console.error('error: ', error);
    }

    return NextResponse.json(response, { status: response.status });
}