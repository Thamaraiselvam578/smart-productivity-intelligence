import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import { NextResponse } from "next/server";

type Designations = {
    id: number;
    designation_name: string;
    created_at: Date;
    updated_at: Date;
}[]

type Designation = {
    id: number | string;
    designation_name: string;
    created_at?: Date;
    updated_at?: Date;
}

type Response = {
    data: any;
    message: string;
    status: number;
}

export async function GET(request: Request) {

    const response: Response = {
        data: { designations: [] },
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

export async function POST(request: Request) {
    const response: Response = {
        data: {},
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
        const designations = await request.json();

        const newDesignations = designations.filter((designation: Designation) => typeof designation.id === "string");
        const updateDesignations = designations.filter((designation: Designation) => typeof designation.id === "number");

        await prisma.designation.deleteMany({
            where: {
                id: {
                    notIn: updateDesignations.map((designation: Designation) => designation.id)
                }
            }
        });

        await prisma.$transaction(
            updateDesignations.map((designation: Designation) => prisma.designation.update({
                where: {
                    id: Number(designation.id)
                },
                data: {
                    designation_name: designation.designation_name
                }
            })),
        );

        await prisma.designation.createMany({
            data: newDesignations.map((designation: Designation) => ({
                designation_name: designation.designation_name
            }))
        });

        const data = await prisma.designation.findMany();
        response.data.designations = data;
        response.message = "Designations updated successfully";
        response.status = 200;
    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}
