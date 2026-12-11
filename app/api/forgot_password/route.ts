import { NEXT_APP_URL } from "@/constants";
import { encrypt } from "@/lib/lib";
import { prisma } from "@/prisma";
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

export const POST = async (req: NextRequest) => {
    const response: Response = {
        data: {},
        message: "",
        status: 200,
    }

    const { office_mail } = await req.json()

    if (!office_mail) {
        response.message = "Email not provided"
        response.status = 400
        return NextResponse.json(response, { status: 400 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { office_mail: office_mail }
        })

        if (!user) {
            response.message = "User not found"
            response.status = 404
            return NextResponse.json(response, { status: 404 });
        }

        const token = await encrypt({ id: user.id, office_mail, created_at: new Date() }, "1d")
        const link = `${NEXT_APP_URL}/auth/reset_password?token=${token}`

        const filePath = path.join(process.cwd(), "email_templates", "reset-password.html")

        let htmlContent = fs.readFileSync(filePath, "utf-8")
            .replace('{{EMPLOYEE_ID}}', user.employee_id)
            .replaceAll('{{RESETLINK}}', link)
            .replace('{{LOGO}}', 'cid:logo-id');

        await sendMail({ email: user.office_mail, subject: "Reset Password", body: htmlContent })
        
        await prisma.user.update({
            where: { office_mail },
            data: { verification_token: token, }
        })

        response.message = "Email sent successfully"
        response.status = 200
    } catch (error) {
        response.message = "Internal server error"
        response.status = 500
    }
    return NextResponse.json(response, { status: response.status });
}