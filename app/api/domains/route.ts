import { getSession } from "@/lib/lib";
import { prisma } from "@/prisma";
import { NextResponse } from "next/server";

type Domain = {
    id: number | string;
    domain_name: string;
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
        data: { domains: [] },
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
        response.status = 200;
    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}

export async function POST(request: Request) {
    const response: Response = {
        data: { domains: [] },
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
        const domains = await request.json();

        const newDomains = domains.filter((domain: Domain) => typeof domain.id === "string");
        const updateDomains = domains.filter((domain: Domain) => typeof domain.id === "number");

        await prisma.domain.deleteMany({
            where: {
                id: {
                    notIn: updateDomains.map((domain: Domain) => domain.id)
                }
            }
        });

        await prisma.$transaction(
            updateDomains.map((domain: Domain) => prisma.domain.update({
                where: {
                    id: Number(domain.id)
                },
                data: {
                    domain_name: domain.domain_name
                }
            })),
        );

        await prisma.domain.createMany({
            data: newDomains.map((domain: Domain) => ({
                domain_name: domain.domain_name
            }))
        });

        const data = await prisma.domain.findMany();
        response.data.domains = data;
        response.message = "Domains updated successfully";
        response.status = 200;
    } catch (error) {
        response.message = "Internal server error";
        response.status = 500;
    }

    return NextResponse.json(response, { status: response.status });
}
