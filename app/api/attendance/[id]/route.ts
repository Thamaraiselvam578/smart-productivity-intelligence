import { OFFICE_START_TIME } from "@/constants";
import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import moment from "moment";
import { NextResponse } from "next/server";

type Response = {
    data: any;
    message: string;
    status: number;
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id;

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

        if (!clocked.in_time || !clocked.out_time) {
            response.message = "Missing values"
            return NextResponse.json(response, { status: 400 });
        }

        const exist = await prisma.attendance.findUnique({
            where: { id: Number(id) },
        })

        if (!exist) {
            response.message = "Clockin not found"
            return NextResponse.json(response, { status: 404 })
        }

        const attendance_date = moment(exist.attendance_date).format("YYYY-MM-DD")
        const inTime = moment(clocked.in_time).format("HH:mm:ss")
        const outTime = moment(clocked.out_time).format("HH:mm:ss")

        const data = await prisma.attendance.update({
            where: { id: Number(id) },
            data: {
                in_time: moment(attendance_date + " " + inTime, "YYYY-MM-DD HH:mm:ss").format(),
                out_time: moment(attendance_date + " " + outTime, "YYYY-MM-DD HH:mm:ss").format(),
                clocked_seconds: moment(clocked.out_time).diff(clocked.in_time, "seconds"),
                on_time: moment(moment(clocked.in_time).format("HH:mm:ss"), "HH:mm:ss").isBefore(moment(OFFICE_START_TIME, "HH:mm:ss")),
                updated_at: new Date(),
                status: 1,
            }
        })

        response.data.clockin = data;
        response.message = "Clock-in updated successfully";
        response.status = 200;
    } catch (error: any) {
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}