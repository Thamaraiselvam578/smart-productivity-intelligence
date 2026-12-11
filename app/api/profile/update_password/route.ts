import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs"
import path from "path"
import fs from "fs"
import { sendMail } from "@/utils/mailUtils";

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

    const password: { current_password: string; new_password: string; } = await request.json();
    const session = await getSession()

    const found = await prisma.user.findUnique({
        where: {
            id: Number(session.id),
        },
        select: {
            password: true
        }
    })

    if (!found) {
        response.message = "User not found"
        response.status = 404
        return NextResponse.json(response, { status: 404 });
    }

    const matchPassword = await bcrypt.compare(password.current_password, found.password)

    if (!matchPassword) {
        response.message = "Incorrect password"
        response.status = 400
        return NextResponse.json(response, { status: 400 });
    }

    const isSamePassword = await bcrypt.compare(password.new_password, found.password)

    if (isSamePassword) {
        response.message = "New password cannot be same as old password"
        response.status = 400
        return NextResponse.json(response, { status: 400 });
    }

    const salt = await bcrypt.genSalt()
    const newPassword = await bcrypt.hash(password.new_password, salt)

    try {

        const data = await prisma.user.update({
            where: { id: Number(session.id) },
            data: {
                password: newPassword,
                updated_at: new Date()
            }
        })

        const filePath = path.join(process.cwd(), "email_templates", "password-changed.html")
        let htmlContent = fs.readFileSync(filePath, "utf-8")

        htmlContent = htmlContent.replace("{{LOGO}}", 'cid:logo-id')
            .replace("{{FIRST_NAME}}", data.first_name)
            .replace("{{LAST_NAME}}", data.last_name || "")

        await sendMail({ email: data.office_mail, subject: "Password updated", body: htmlContent })

        response.message = "Password updated successfully";
        response.status = 200;
    } catch (error: any) {
        response.message = "Internal server error";
        response.status = 500;
    }
    return NextResponse.json(response, { status: response.status });
}