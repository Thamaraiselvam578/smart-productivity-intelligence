import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import { NextResponse } from "next/server";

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