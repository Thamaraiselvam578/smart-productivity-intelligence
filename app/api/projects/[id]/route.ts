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
        data: { projects: [] },
        message: "",
        status: 200
    };

    const session = await getSession();
    if (!session || session.role !== "admin") {
        return NextResponse.json(
            { data: {}, message: !session ? "Unauthorized" : "Permission Denied", status: !session ? 401 : 403 },
            { status: !session ? 401 : 403 }
        );
    }

    try {

        const requestBody: { project_name: string, project_description: string } = await request.json();

        await prisma.project.update({
            where: { id: Number(id) },
            data: requestBody
        })

        const projects = await prisma.project.findMany();
        response.data.projects = projects;
        response.message = "Project updated successfully";
        response.status = 200;
    } catch (error: any) {
        if (error.code === 'P2002') {
            response.message = "Project name already exists";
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
        data: { projects: [] },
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
        await prisma.project.delete({ where: { id: Number(id) } })
        const projects = await prisma.project.findMany();
        response.data.projects = projects;
        response.message = "Projects deleted successfully";
        response.status = 200;
    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}
