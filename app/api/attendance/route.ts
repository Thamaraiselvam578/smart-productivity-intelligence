import { OFFICE_START_TIME } from "@/constants";
import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import moment from "moment";
import { NextRequest, NextResponse } from "next/server";

type Response = {
    data: any,
    message: string,
    status: number
}
export async function GET(req: NextRequest) {
    const response: Response = {
        data: {},
        message: "",
        status: 200
    }
    const session = await getSession()

    if (!session) {
        response.message = "Unauthorized"
        response.status = 401
        return NextResponse.json(response, { status: 401 });
    }

    try {
        const searchParams = req.nextUrl.searchParams

        const start_date = searchParams.get('start_date') || ""
        const end_date = searchParams.get('end_date') || ""
        const employee_id = searchParams.get('employee_id') || ""

        if (!start_date || !end_date) {
            response.message = "Date Range not provided"
            response.status = 400
            return NextResponse.json(response, { status: 400 })
        }

        const data = await prisma.attendance.findMany({
            where: {
                user_id: Boolean(Number(employee_id)) ? Number(employee_id) : Number(session.id),
                attendance_date: {
                    gte: new Date(start_date),
                    lte: new Date(end_date)
                }
            },
            include: {
                user: {
                    select: {
                        id: true,
                        employee_id: true,
                        first_name: true,
                        last_name: true
                    }
                }
            }
        })
        response.data.attendance_list = data
        response.message = "Attendance fetched successfully"
        response.status = 200

    } catch (error) {
        response.message = "Internal server error"
        response.status = 500
        console.error('error: ', error);
    }

    return NextResponse.json(response, { status: response.status })
}

export async function POST(request: Request) {
    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    const session = await getSession()

    if (session.role !== "admin") {
        response.message = "Permission Denied"
        response.status = 403
        return NextResponse.json(response, { status: 403 });
    }

    try {
        const clocked = await request.json();

        if (!clocked.in_time || !clocked.out_time || !clocked.attendance_date || !clocked.user_id) {
            response.message = `${!clocked.in_time ? "In Time " : ""} ${!clocked.out_time ? "Out Time " : ""} ${!clocked.attendance_date ? "Date " : ""} ${!clocked.user_id ? "User ID " : ""} not provided`;
            return NextResponse.json(response, { status: 400 });
        }

        if (!moment(clocked.attendance_date, "YYYY-MM-DD").isValid()) {
            response.message = "Invalid date";
            response.status = 400
            return NextResponse.json(response, { status: 400 });
        }

        const attendance_date = moment(clocked.attendance_date).format("YYYY-MM-DD")
        const inTime = moment(clocked.in_time).format("HH:mm:ss")
        const outTime = moment(clocked.out_time).format("HH:mm:ss")

        const clockin = await prisma.attendance.create({
            data: {
                user_id: clocked.user_id,
                attendance_date: new Date(clocked.attendance_date),
                in_time: moment(attendance_date + " " + inTime, "YYYY-MM-DD HH:mm:ss").format(),
                out_time: moment(attendance_date + " " + outTime, "YYYY-MM-DD HH:mm:ss").format(),
                clocked_seconds: moment(clocked.out_time).diff(clocked.in_time, "seconds"),
                on_time: moment(moment(clocked.in_time).format("HH:mm:ss"), "HH:mm:ss").isBefore(moment(OFFICE_START_TIME, "HH:mm:ss")),
                status: 1
            }
        });

        response.data.clockin = clockin
        response.message = "Clocked In successfully";
        response.status = 200;
    } catch (error: any) {
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}