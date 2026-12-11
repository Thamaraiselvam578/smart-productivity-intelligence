import { Prisma } from "@prisma/client";
import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import { NextResponse } from "next/server";

type Response = {
    data: any;
    message: string;
    status: number;
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id;

    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    try {

        const session = await getSession()

        if (!session || session.role !== "admin") {
            response.message = !session ? "Unauthorized" : "Permission Denied"
            response.status = !session ? 401 : 403
            return NextResponse.json(response, { status: response.status });
        }


        const { designation_name }: { designation_name: string } = await request.json();
        await prisma.designation.update({
            where: {
                id: Number(id)
            },
            data: {
                designation_name: designation_name
            }
        })

        const designations = await prisma.designation.findMany();
        response.data.designations = designations;
        response.message = "Designation updated successfully";
        response.status = 200;
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2002') {
                response.message = "Designation name already exists";
                response.status = 400;
                return NextResponse.json(response, { status: response.status });
            }
        }
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const response: Response = {
        data: { designations: [] },
        message: "",
        status: 200
    };

    const session = await getSession()

    if (!session || session.role !== "admin") {
        response.data = {}
        response.message = !session ? "Unauthorized" : "Permission Denied"
        response.status = !session ? 401 : 403
        return NextResponse.json(response, { status: response.status });
    }

    try {
        const designations = await prisma.designation.findMany();
        response.data.designations = designations;
        response.message = "Designations fetched successfully";
        response.status = 200;
    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}
