import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import moment from "moment";
import { NextResponse } from "next/server";

type Response = {
    data: any;
    message: string;
    status: number;
}

export async function PUT(request: Request) {

    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    const session = await getSession()
    try {
        const attendance = await prisma.attendance.findFirst({
            where: {
                attendance_date: {
                    equals: new Date(moment().format('YYYY-MM-DD'))
                },
                user_id: session.id,
                out_time: null
            }
        });

        if (!attendance) {
            response.message = "Already clocked out";
            response.status = 400;
            return NextResponse.json(response, { status: response.status });
        }

        if (attendance.status === 3 || attendance.status === 2) {
            response.message = "You are not allowed to clock-in or clock-out"
            response.status = 400;
            return NextResponse.json(response, { status: response.status });
        }

        const clockout = await prisma.attendance.update({
            where: { id: attendance.id },
            data: {
                out_time: moment.utc(moment()).format(),
                clocked_seconds: moment().diff(attendance.in_time, "seconds"),
            }
        });

        response.data.clockout = clockout;
        response.message = "Clocked out successfully";
        response.status = 200;

    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}