import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import { NextResponse } from "next/server";

type User = {
    id: number,
    employee_id: string,
    first_name: string,
    last_name?: string | null,
    avatar?: string | null,
    role: string,
    office_mail: string,
    personal_mail?: string | null,
    phone_no: string,
    dob: Date,
    address?: string | null,
    password?: string,
    created_at: Date,
    updated_at: Date,
    domain_id?: number | null,
    designation_id?: number | null,
    domain?: any | null,
    designation?: any | null
}

type Response = {
    data: any;
    message: string;
    status: number;
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id;
    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    const session = await getSession()

    if (!session || session.role !== "admin") {
        response.data = {}
        response.message = !session ? "Unauthorized" : "Permission Denied"
        return NextResponse.json(response, { status: !session ? 401 : 403 });
    }

    try {
        const data = await prisma.user.findUnique({
            where: { id: Number(id) },
            select: {
                id: true,
                employee_id: true,
                first_name: true,
                last_name: true,
                avatar: true,
                role: true,
                office_mail: true,
                personal_mail: true,
                phone_no: true,
                dob: true,
                address: true,
                domain_id: true,
                designation_id: true
            }
        });
        response.data.user = data;
        response.status = 200;
    } catch (error: any) {
        response.message = error.message;
        response.status = 500;
    }
    return NextResponse.json(response);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id;

    const response: Response = {
        data: { users: [] },
        message: "",
        status: 200
    };

    const session = await getSession()

    if (!session || session.role !== "admin") {
        response.data = {}
        response.message = !session ? "Unauthorized" : "Permission Denied"
        return NextResponse.json(response, { status: !session ? 401 : 403 });
    }

    try {

        const user: User = await request.json();

        const data = await prisma.user.update({
            where: { id: Number(id) },
            data: {
                employee_id: user.employee_id,
                first_name: user.first_name,
                last_name: user.last_name,
                avatar: user.avatar,
                role: user.role,
                office_mail: user.office_mail,
                personal_mail: user.personal_mail,
                phone_no: user.phone_no,
                dob: user.dob,
                address: user.address,
                domain_id: Number(user.domain_id),
                designation_id: Number(user.designation_id),
                updated_at: new Date()
            }
        })

        response.message = "User updated successfully";
        response.status = 200;
    } catch (error: any) {
        if (error.code === 'P2002') {
            response.message = "Employee ID or Email already exists";
            response.status = 400;
            return NextResponse.json(response, { status: response.status });
        }
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id;

    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    const session = await getSession()

    if (!session || session.role !== "admin") {
        response.data = {}
        response.message = !session ? "Unauthorized" : "Permission Denied"
        return NextResponse.json(response, { status: !session ? 401 : 403 });
    }

    try {
        await prisma.user.delete({ where: { id: Number(id) } })
        response.message = "User deleted successfully";
        response.status = 200;
    } catch (error: any) {
        ;
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}
