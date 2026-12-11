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


export async function GET(request: NextRequest) {
    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    const session = await getSession()
    if(!session){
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

        const reports = await prisma.dailyReport.findMany({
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
                page_url: true,
                requirement_type: true,
                requirement_given: {
                    select: {
                        first_name: true,
                        last_name: true,
                    }
                },
                requirement_given_date: true,
                total_worked_seconds: true,
                description: true,
                deviation_reason: true,
                status: true,
                completed_percent: true,
                report_date: true
            }
        })

        response.status = 200
        response.message = "Report fetched successfully";
        response.data = reports.map((report: any, index: number) => {
            return {
                ["Si No"]: String(index + 1).padStart(1, "0"),
                ["Project Name"]: report.project.project_name,
                ["Module Name"]: report.module_name,
                ["Report Date"]: moment(report.report_date).format("DD-MM-YYYY"),
                ["Requirement Type"]: requestTypes[report.requirement_type],
                ["Requirement Given By"]: `${report.requirement_given.first_name}${report.requirement_given.last_name ? " " + report.requirement_given.last_name : ""}`,
                ["Requirement Given Date"]: moment(report.requirement_given_date).format("DD-MM-YYYY"),
                ["Total Worked Hours"]: Number(report.total_worked_seconds / 3600).toFixed(2),
                ["Description"]: report.description,
                ["Deviation Reason"]: report.deviation_reason || "",
                ["Page Url"]: report.page_url,
                ["Status"]: report.status === 3 ? "Completed" : report.status === 2 ? "On Hold" : "In Progress",
                ["Completed Percent"]: report.completed_percent || 0,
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
