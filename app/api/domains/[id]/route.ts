import { Prisma } from "@prisma/client";
import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import { NextResponse } from "next/server";

type Domains = {
    id: number;
    domain_name: string;
    created_at: Date;
    updated_at: Date;
}[]

type Response = {
    data: any;
    error: string;
    message: string;
    status: number;
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id;

    const response: Response = {
        data: { domains: [] },
        error: "",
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

        const { domain_name }: { domain_name: string } = await request.json();

        const data = await prisma.domain.update({
            where: {
                id: Number(id)
            },
            data: {
                domain_name: domain_name
            }
        })

        const domains = await prisma.domain.findMany();
        response.data.domains = domains;
        response.message = "Domain updated successfully";
        response.error = "";
        response.status = 200;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2002') {
                response.message = "Domain name already exists";
                response.error = "Domain name already exists";
                response.status = 400;
                return NextResponse.json(response, { status: response.status });
            }
        }
        response.message = "Internal server error";
        response.error = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id;

    const response: Response = {
        data: { domains: [] },
        error: "",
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
        const domains = await prisma.domain.findMany();
        response.data.domains = domains;
        response.message = "Domains fetched successfully";
        response.error = "";
        response.status = 200;
    } catch (error) {
        response.message = "Internal server error";
        response.error = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}
