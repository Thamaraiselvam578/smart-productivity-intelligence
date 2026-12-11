import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import moment from "moment";
import { NextRequest, NextResponse } from "next/server";

type Response = {
    data: any;
    message: string;
    status: number;
}

export const POST = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const response: Response = {
        data: {},
        message: "",
        status: 200
    }

    const { status, user_id, attendance_date } = await req.json();

    if (!status || !user_id || !attendance_date) {
        response.message = `${!status ? "Status " : ""} ${!user_id ? "User ID " : ""} ${!attendance_date ? "Attendance Date " : ""} not provided`;
        response.status = 400
        return NextResponse.json(response, { status: response.status });
    }

    const session = await getSession()

    if (session.role !== "admin" && Number(status) === 2) {
        response.message = "Permission Denied";
        response.status = 403
        return NextResponse.json(response, { status: 403 });
    }

    if (!moment(attendance_date, "YYYY-MM-DD").isValid()) {
        response.message = "Invalid date";
        response.status = 400
        return NextResponse.json(response, { status: 400 });
    }

    try {
        response.data = await prisma.attendance.create({
            data: {
                status: Number(status),
                user_id: Number(user_id),
                attendance_date: new Date(attendance_date),
                in_time: null,
                out_time: null,
                clocked_seconds: 0,
                on_time: false,
                updated_at: new Date()
            }
        })
        response.status = 200
        response.message = "Clock-in status updated successfully";
    } catch (error) {
        if (error instanceof Error) {
            response.message = error.message;
            response.status = 400
        } else {
            response.message = "Internal Server Error";
            response.status = 500
        }
    }

    return NextResponse.json(response, { status: response.status });
}

export const PUT = async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const id = (await params).id;
    const response: Response = {
        data: {},
        message: "",
        status: 200
    }
    const { status } = await req.json();

    if (!status) {
        response.message = "Status not provided";
        response.status = 400
        return NextResponse.json(response, { status: response.status });
    }

    const session = await getSession()

    if (session.role !== "admin" && Number(status) === 2) {
        response.message = "Permission Denied";
        response.status = 403
        return NextResponse.json(response, { status: 403 });
    }

    try {
        const data = await prisma.attendance.update({
            where: { id: Number(id) },
            data: {
                status: Number(status),
                in_time: null,
                out_time: null,
                clocked_seconds: 0,
                on_time: false,
                updated_at: new Date()
            }
        })
        response.data = data;
        response.message = "Clock-in status updated successfully";

    } catch (error) {
        if (error instanceof Error) {
            response.message = error.message;
            response.status = 400
        } else {
            response.message = "Internal Server Error";
            response.status = 500
        }
    }
    return NextResponse.json(response, { status: response.status });
}