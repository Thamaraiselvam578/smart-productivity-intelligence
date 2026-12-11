import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import moment from "moment";
import { NextRequest, NextResponse } from "next/server";

const requestTypes: any = {
    1: 'New Requirement',
    2: 'Changes',
    3: 'Bug Fixing',
    4: 'Testing',
    5: 'Research and Dev (R & D)',
}
type Response = {
    data: any;
    message: string;
    status: number;
}

type Report = {
    id: number;
    module_name: string;
    report_date: Date;
    request_type: number;
    request_description: string;
    report_description: string;
    total_worked_seconds: number;
    project: {
        project_name: string;
    };
}

export async function GET(request: NextRequest) {
    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    const session = await getSession()
    if (!session) {
        response.message = "Unauthorized";
        return NextResponse.json(response, { status: 401 });
    }

    try {
        const searchParams = request.nextUrl.searchParams

        const start_date = searchParams.get('start_date') || ""
        const end_date = searchParams.get('end_date') || ""

        const user_id = session.id;

        const where: any = {
            user_id: user_id,
            report_date: {
                gte: moment.utc(start_date + " 00:00:00").format(),
                lte: moment.utc(end_date + " 23:59:59").format(),
            }
        };

        const reports = await prisma.projectReport.findMany({
            where,
            orderBy: {
                report_date: "asc",
            },
            select: {
                id: true,
                project: {
                    select: {
                        project_name: true,
                    }
                },
                module_name: true,
                request_type: true,
                request_description: true,
                report_description: true,
                total_worked_seconds: true,
                report_date: true,
            }
        })

        response.status = 200
        response.message = "Report fetched successfully";
        response.data = reports.map((report: Report, index: number) => {
            return {
                ["Si No"]: String(index + 1).padStart(1, "0"),
                ["Project Name"]: report.project.project_name,
                ["Module Name"]: report.module_name,
                ["Report Date"]: moment(report.report_date).format("DD-MM-YYYY"),
                ["Total Worked Hours"]: Number(report.total_worked_seconds / 3600).toFixed(2),
                ["Request Type"]: requestTypes[report.request_type],
                ["Request Description"]: report.request_description,
                ["Report Description"]: report.report_description
            }
        });
        return NextResponse.json(response);

    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
        console.error('error: ', error);
    }

    return NextResponse.json(response, { status: response.status });
}
