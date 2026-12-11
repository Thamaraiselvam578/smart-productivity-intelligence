import { Prisma } from "@prisma/client";
import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import { NextResponse } from "next/server";

type Project = {
    id: number;
    created_at?: Date;
    updated_at?: Date;
    project_name: string;
    project_description?: string;
}

type Response = {
    data: any;
    message: string;
    status: number;
}

export async function GET() {
    const response: Response = {
        data: { projects: [] },
        message: "",
        status: 200
    };

    const session = await getSession();
    if (!session) {
        return NextResponse.json({ data: {}, message: "Unauthorized", status: 401 }, { status: 401 });
    }

    try {
        const data = await prisma.project.findMany()
        response.data.projects = data;
        response.message = "Project fetched successfully";
        response.status = 200;
    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}

export async function POST(request: Request) {
    const session = await getSession();
    if (!session || session.role !== "admin") {
        return NextResponse.json(
            { data: {}, message: !session ? "Unauthorized" : "Permission Denied", status: !session ? 401 : 403 },
            { status: !session ? 401 : 403 }
        );
    }

    const { project_name, project_description }: { project_name: string, project_description: string } = await request.json();

    let response: Response = {
        data: { projects: [] },
        message: '',
        status: 200,
    };
    
    try {
        const existingProject = await prisma.project.findUnique({
            where: { project_name },
        });

        if (existingProject) {
            response.message = 'Project name already exists';
            response.status = 400;
            return NextResponse.json(response, { status: response.status });
        }

        const project = await prisma.project.create({
            data: { project_name, project_description },
            select: {
                id: true,
                created_at: true,
                updated_at: true,
                project_name: true,
                project_description: true
            }
        });

        response.data.projects = [project];
        response.message = 'Project created successfully';
        response.status = 201;

    } catch (error) {
        response.message = 'Internal server error';
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}