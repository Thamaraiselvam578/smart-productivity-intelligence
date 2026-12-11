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

export async function GET(request: Request) {

    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    const session = await getSession()
    if (!session) {
        return NextResponse.json({ data: {}, message: "Unauthorized", status: 401 }, { status: 401 });
    }

    try {
        const attendance = await prisma.attendance.findFirst({
            where: {
                attendance_date: {
                    equals: new Date(moment().format('YYYY-MM-DD'))
                },
                user_id: Number(session.id)
            }
        });

        response.data.clockin = attendance;
        response.message = "Clockin fetched successfully";
        response.status = 200;

    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}

export async function POST(request: Request) {

    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    try {
        const session = await getSession()
        if (!session) {
            return NextResponse.json({ data: {}, message: "Unauthorized", status: 401 }, { status: 401 });
        }

        const attendance = await prisma.attendance.findFirst({
            where: {
                attendance_date: {
                    equals: new Date(moment().format('YYYY-MM-DD'))
                },
                AND: {
                    user_id: session.id
                }
            }
        });

        if (attendance) {
            if (attendance.out_time) {
                response.message = "Already clocked out";
                response.status = 400;
                return NextResponse.json(response, { status: response.status });
            }
            response.message = "Already clocked in";
            response.status = 400;
            return NextResponse.json(response, { status: response.status });
        }

        const clockin = await prisma.attendance.create({
            data: {
                attendance_date: new Date(moment().format('YYYY-MM-DD')),
                in_time: moment.utc(moment()).format(),
                out_time: null,
                clocked_seconds: 0,
                on_time: moment(moment().format("HH:mm:ss")).isAfter(OFFICE_START_TIME),
                user_id: Number(session.id),
                status: 1
            }
        });

        response.data.clockin = clockin
        response.message = "Clocked In successfully";
        response.status = 200;

    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}
