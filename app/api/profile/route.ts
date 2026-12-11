import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import moment from "moment";
import { NextResponse } from "next/server";

type Response = {
    data: any;
    message: string;
    status: number;
}

export async function GET(req: Request) {
    try {
        const session = await getSession();

        if (!session) {
            throw new Error("Unauthenticated")
        }

        const user = await prisma.user.findUnique({
            where: { id: session.id },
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
                domain: {
                    select: {
                        domain_name: true
                    }
                },
                designation: {
                    select: {
                        designation_name: true
                    }
                },
                created_at: true,
                updated_at: true,
            }
        });

        if (!user) {
            throw new Error("Unauthenticated")
        }

        return NextResponse.json({ data: { user }, message: "Success", status: 200 }, { status: 200 });

    } catch (error) {
        console.error('error: ', error);
        return NextResponse.redirect("/auth");
    }
}

export async function PUT(request: Request) {
    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    const user: any = await request.json();
    const session = await getSession()

    if (Number(user.id) !== Number(session.id)) {
        response.message = "Permission Denied"
        response.status = 403
        return NextResponse.json(response, { status: 403 });
    }

    const found = await prisma.user.findUnique({
        where: { id: Number(user.id) }
    })

    if (!found) {
        response.message = "User not found"
        response.status = 404
        return NextResponse.json(response, { status: 404 });
    }

    if (!moment(user.dob).isValid()) {
        response.message = "User not found"
        response.status = 400
        return NextResponse.json(response, { status: 404 });
    }

    try {

        const data = await prisma.user.update({
            where: { id: Number(user.id) },
            data: {
                first_name: user.first_name,
                last_name: user.last_name,
                avatar: user.avatar,
                personal_mail: user.personal_mail,
                phone_no: user.phone_no,
                dob: user.dob,
                address: user.address,
                updated_at: new Date()
            }
        })

        response.data.users = {};
        response.message = "Profile updated successfully";
        response.status = 200;
    } catch (error: any) {
        response.message = "Internal server error";
        response.status = 500;
    }
    return NextResponse.json(response, { status: response.status });
}