import { NextRequest, NextResponse } from "next/server"
// import path from "path"
// import fs from "fs"
import { getSession } from "@/lib/lib"
import { prisma } from "@/prisma"
import mime from "mime"
import axios from "axios"

type Response = {
    data: any,
    message: string,
    status: number
}

const folder = process.env.MEDIA_UPLOAD_BASE_URL as string

export const POST = async (request: NextRequest) => {
    const response: Response = {
        data: {},
        message: "",
        status: 200
    };

    try {
        const session = await getSession()

        if (!session) {
            response.message = "Unauthorized";
            response.status = 401;
            return NextResponse.json(response, { status: response.status });
        }

        const data = await request.formData()
        const image = data.get('file') as File

        if (!image) {
            response.message = "No file uploaded";
            response.status = 400;
            return NextResponse.json(response, { status: response.status });
        }

        const user = await prisma.user.findUnique({
            where: { id: Number(session.id) }
        })

        if (!user) {
            response.message = "User not found";
            response.status = 404;
            return NextResponse.json(response, { status: response.status });
        }

        const BASE_URL = process.env.SUPABASE_PROJECT_BASE_URL
        const BUCKET = process.env.SUPABASE_STORAGE_BUCKET
        const folderName = `${BUCKET}/${user.employee_id.toUpperCase()}`
        const fileName = "profile.jpg"

        // const fileResponse = await axios.post(`${BASE_URL}/storage/v1/object/${folderName}/${fileName}`, {body: image}, {
        //     headers: {
        //         'Content-Type': image.type,
        //         'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        //         'x-upsert': 'true',
        //     }
        // })

        let fileData = null
        const url = `${BASE_URL}/storage/v1/object/${folderName}/${fileName}`
        

        const fileResponse = await fetch(url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`,
                "Content-Type": image.type,
                "x-upsert": "true",
            },
            body: image,
        });

        if (fileResponse.ok) {
            fileData = await fileResponse.json();
        }

        // const buffer = Buffer.from(await image.arrayBuffer());

        // if (!image) {
        //     response.message = "No file uploaded";
        //     response.status = 400;
        //     return NextResponse.json(response, { status: response.status });
        // }

        // const user = await prisma.user.findUnique({
        //     where: { id: Number(session.id) }
        // })

        // if (!user) {
        //     response.message = "User not found";
        //     response.status = 404;
        //     return NextResponse.json(response, { status: response.status });
        // }
        // const timestamp = Date.now();
        // const folders = fs.readdirSync(folder)
        // const userFolder = folders.find((file) => file === user.employee_id)
        // const folderName = `${folder}/${user.employee_id}`
        // const fileUrl = `${folderName}/profile-pic-${timestamp}.${mime.getExtension(image.type)}`

        // if (!userFolder) {
        //     fs.mkdirSync(folderName)
        // }
        // fs.writeFileSync(fileUrl, buffer)

        await prisma.user.update({
            where: { id: Number(session.id) },
            data: { avatar: `${BASE_URL}/storage/v1/object/${folderName}/${fileName}` }
        })
        response.message = "File uploaded successfully";
        response.status = 200;

    } catch (error) {
        if (error instanceof Error) {
            response.message = error.message;
            response.status = 500
            return NextResponse.json(response, { status: response.status });
        }
        response.message = "Internal server error";
        response.status = 500
    }
    return NextResponse.json(response, { status: response.status });
}  