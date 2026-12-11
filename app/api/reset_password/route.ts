import { decrypt } from "@/lib/lib";
import { prisma } from "@/prisma";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import path from "path"
import fs from "fs"
import { sendMail } from "@/utils/mailUtils";

interface Response {
    data: any,
    message: string,
    status: number,
    code?: string
}

export const GET = async (req: NextRequest) => {
    const response: Response = {
        data: {},
        message: "",
        status: 200
    }

    const searchParams = req.nextUrl.searchParams
    const token = searchParams.get('token') || ''

    if (!token) {
        response.message = "Token not provided"
        response.status = 200
        response.code = "INVALID_LINK"
        return NextResponse.json(response, { status: 200 });
    }

    const parsedToken = await decrypt(token)

    if (!parsedToken) {
        response.message = "Invalid token"
        response.status = 200
        response.code = "INVALID_LINK"
        return NextResponse.json(response, { status: 200 });
    }

    if (parsedToken === "TOKEN_EXPIRED") {
        response.message = "Link expired"
        response.status = 200
        response.code = "LINK_EXPIRED"
        return NextResponse.json(response, { status: 200 });
    }

    try {
        const user = await prisma.user.findFirst({
            where: { id: parsedToken.id }
        })

        if (!user) {
            response.message = "User not found"
            response.status = 200
            response.code = "LINK_VALID_USER_DEACTIVATED"
            return NextResponse.json(response, { status: response.status });
        }

        response.message = "Success"
        response.status = 200
        response.code = "LINK_VALID"
        response.data = {
            user_id: user.id
        }

    } catch (error) {
        response.message = "Internal server error"
        response.status = 500
        response.code = "ERROR"
        return NextResponse.json(response, { status: 500 });
    }
    return NextResponse.json(response, { status: response.status });
}

export const POST = async (req: NextRequest) => {
    const response: Response = {
        data: {},
        message: "",
        status: 200
    }

    try {
        const { user_id, password }: { user_id: string, password: string } = await req.json()
        if (!user_id || !password) {
            response.message = `${!user_id ? "User ID " : ""} ${!password ? "Password " : ""} required`
            response.status = 400
            return NextResponse.json(response, { status: response.status });
        }

        const user = await prisma.user.findUnique({
            where: { id: Number(user_id) }
        })

        if (!user) {
            response.message = "User not found"
            response.status = 404
            return NextResponse.json(response, { status: response.status });
        }

        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(password, salt);

        await prisma.user.update({
            where: { id: Number(user_id) },
            data: { password: hashedPassword, verification_token: "" }
        })

        const filePath = path.join(process.cwd(), "email_templates", "password-changed.html")
        let htmlContent = fs.readFileSync(filePath, "utf-8")

        htmlContent = htmlContent.replace("{{LOGO}}", 'cid:logo-id')
            .replace("{{FIRST_NAME}}", user.first_name)
            .replace("{{LAST_NAME}}", user.last_name || "")

        await sendMail({ email: user.office_mail, subject: "Password updated", body: htmlContent })

        response.message = "Password reset successfully"
        response.status = 200

    }
    catch (error) {
        response.message = "Internal server error"
        response.status = 500
    }
    return NextResponse.json(response, { status: response.status });
} 