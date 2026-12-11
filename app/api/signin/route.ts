import { createSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    const { user_id, password }: { user_id: string, password: string } = await request.json();

    const response = {
        data: {},
        error: "",
        message: "",
        status: 200
    };
    
    if (!user_id || !password) {
        response.message = "All fields are required";
        response.status = 400;
        return NextResponse.json(response, { status: response.status });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { employee_id: user_id }
        });

        if (!user) {
            response.message = "Account not created";
            response.status = 400;

        } else {

           

            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                response.message = "Invalid credentials";
                response.status = 400;
            } else {
                await createSession({ id: user.id, role: user.role });
                response.message = "Signin successful";
                response.status = 200;
            }
        }
    } catch (error) {
        console.error("POST /api/signin error:", error);
        response.message = "Error signing in";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}
