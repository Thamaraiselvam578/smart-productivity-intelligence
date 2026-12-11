import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const folder = process.env.MEDIA_UPLOAD_BASE_URL as string

export const GET = async (request: NextRequest, { params }: { params: Promise<{ slug: string[] }> }) => {
    const slug = (await params).slug.join("/")
    const filePath = `${folder}/${slug}`

    try {

        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) return NextResponse.json({ message: "Not found", status: 404 })
        const mimeType = path.extname(filePath).slice(1) || 'application/octet-stream';

        if (stat.isFile()) {
            const fileStream = fs.createReadStream(filePath);
            const readableStream = new ReadableStream({
                pull: async (controller: any) => {
                    const chunk = await new Promise((resolve, reject) => {
                        fileStream.once('readable', () => {
                            const chunk = fileStream.read();
                            if (chunk === null) {
                                controller.close();
                            } else {
                                resolve(chunk);
                            }
                        });
                    });
                    controller.enqueue(chunk);
                }
            });
            return new NextResponse(readableStream, { headers: { 'Content-Type': mimeType }, status: 200 });
        }
    } catch (error) {
        console.error('error: ', "Not found");
    }

    return new NextResponse("", { headers: { 'Content-Type': "application/json" }, status: 200 });
}