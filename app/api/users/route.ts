import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import fs from 'fs';
import path from 'path';
import { sendMail } from "@/utils/mailUtils";
import { NEXT_APP_URL } from "@/constants";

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
    password: string,
    created_at: Date,
    updated_at: Date,
    domain_id?: number | null,
    designation_id?: number | null,
    domain?: any | null,
    designation?: any | null
}

type Response = {
    data: any;
    error: string;
    message: string;
    status: number;
}


export async function GET(request: NextRequest) {
    const response: Response = {
        data: { users: [], total: 0 },
        error: "",
        message: "",
        status: 200
    };

    const session = await getSession()
    if (!session) {
        return NextResponse.json({ data: {}, error: "Unauthorized", message: "Unauthorized", status: 401 }, { status: 401 });
    }
    if (session.role !== "admin") {
        return NextResponse.json({ data: {}, error: "Permission Denied", message: "Permission Denied", status: 403 }, { status: 403 });
    }

    try {
        const searchParams = request.nextUrl.searchParams;
        const page = searchParams.get('page') || 1
        const limit = searchParams.get('limit') || 5
        const search = searchParams.get('search') || ""
        const orderBy = searchParams.get('order_by') || "created_at",
            order = searchParams.get('order') || "desc"

        if (orderBy !== "created_at" && orderBy !== "employee_id" && orderBy !== "first_name") {
            response.data = {}
            response.message = "Invalid order_by"
            return NextResponse.json(response, { status: 400 });
        }

        const query = {
            where: {
                OR: [
                    { employee_id: { contains: search } },
                    { first_name: { contains: search } },
                ],
                AND: { role: "employee" },
            }
        }

        const [users, total] = await prisma.$transaction([
            prisma.user.findMany({
                ...query,
                ...(Number(limit) !== 0 ? {
                    take: Number(limit),
                    skip: (Number(page) - 1) * Number(limit),
                } : {}),
                orderBy: {
                    [orderBy]: order
                },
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
                    created_at: true,
                    updated_at: true,
                    domain: true,
                    designation: true
                }
            }),
            prisma.user.count(query)
        ]);

        response.data.users = users
        response.data.total = total;
        response.message = "Users fetched successfully";
        response.error = "";
        response.status = 200;
    } catch (error) {
        response.message = "Internal server error";
        response.error = "Internal server error";
        response.status = 500;
        console.error('error: ', error);
    }

    return NextResponse.json(response, { status: response.status });
}

export async function POST(request: Request) {
    const user: User = await request.json();

    let response: Response = {
        data: { users: [] },
        error: '',
        message: '',
        status: 200,
    };

    const session = await getSession()

    if (!session || session.role !== "admin") {
        response.data = {}
        response.message = !session ? "Unauthorized" : "Permission Denied"
        return NextResponse.json(response, { status: !session ? 401 : 403 });
    }

    try {
        const exist = await prisma.user.findFirst({
            where: {
                OR: [
                    { employee_id: user.employee_id },
                    { office_mail: user.office_mail },
                    { phone_no: user.phone_no },
                ]
            },
            select: {
                employee_id: true,
                phone_no: true,
                office_mail: true
            }
        });

        if (exist) {
            if (exist.employee_id === user.employee_id) {
                response.message = 'Emplyee ID already exists';
            }
            else if (exist.office_mail === user.office_mail) {
                response.message = 'Office mail already takken by others';
            }
            else if (exist.phone_no === user.phone_no) {
                response.message = 'Phone number already takken by others';
            }

            response.status = 400;
            return NextResponse.json(response, { status: response.status });
        }

        const parseUser = {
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
            password: user.password,
            domain_id: Number(user.domain_id),
            designation_id: Number(user.designation_id)
        }

        const salt = await bcrypt.genSalt()
        const password = await bcrypt.hash(user.password, salt)

        parseUser.password = password

        await prisma.user.create({
            data: { ...parseUser }
        });

        const filePath = path.join(process.cwd(), 'email_templates', 'user-creation.html');
        let htmlContent = fs.readFileSync(filePath, 'utf8')

        htmlContent = htmlContent
            .replace('{{FIRST_NAME}}', user.first_name)
            .replace('{{LAST_NAME}}', user.last_name || "")
            .replace('{{EMPLOYEE_ID}}', user.employee_id)
            .replace('{{PASSWORD}}', user.password)
            .replaceAll('{{LOGIN_URL}}', NEXT_APP_URL + "/auth")
            .replace('{{LOGO}}', 'cid:logo-id');

        await sendMail({ email: user.office_mail, body: htmlContent, subject: "Account Created" });

        response.message = 'User created successfully';
        response.status = 201;

    } catch (error: any) {
        response.message = 'Internal server error';
        response.status = 500;
    }
    return NextResponse.json(response, { status: response.status });
}