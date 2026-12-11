import { getSession } from "@/lib/lib"
import { prisma } from "@/prisma"
import moment from "moment"
import { NextRequest, NextResponse } from "next/server"


export const GET = async (request: NextRequest) => {

    try {
        const searchParams = request.nextUrl.searchParams
        const start_date = searchParams.get('start_date')
        const end_date = searchParams.get('end_date')
        const year = searchParams.get('year') ? Number(searchParams.get('year')) === 1 : false

        const session = await getSession()

        if (!session) {
            return NextResponse.json({ message: 'Unauthorized', status: 401 })
        }

        const user_id = searchParams.get('user_id') || session.id

        if (!moment(start_date).isValid() || !moment(end_date).isValid()) {
            return NextResponse.json({ message: 'Invalid start and end date', status: 400 })
        }

        if (!year) {

            const group = await prisma.projectReport.groupBy({
                by: ['project_id'],
                _sum: {
                    total_worked_seconds: true
                },
                where: {
                    report_date: {
                        gte: moment.utc(start_date + " 00:00:00").format(),
                        lte: moment.utc(end_date + " 23:59:59").format(),
                    },
                    user_id: Number(user_id)
                },
                orderBy: {
                    _count: {
                        project_id: 'asc',
                    }
                },
            })

            const projects = await prisma.project.findMany({
                where: {
                    id: { in: group.map((item: any) => item.project_id) }
                }
            })

            const transFormData = group.map((item: any) => {
                const project = projects.find((project: any) => project.id === item.project_id)
                return {
                    project_name: project ? project.project_name : '',
                    hours: item._sum.total_worked_seconds / 3600
                }
            })

            return NextResponse.json({ data: { projects: transFormData }, message: 'Success', status: 200 })
        } else {

            const reports = await prisma.projectReport.findMany({
                where: {
                    report_date: {
                        gte: moment.utc(start_date + " 00:00:00").format(),
                        lte: moment.utc(end_date + " 23:59:59").format(),
                    },
                    user_id: Number(user_id)
                },
                orderBy: {
                    report_date: 'asc',
                },
                include: {
                    project: true
                },
            });

            let data: any = {}

            reports.forEach((report) => {
                const hours = Number(report.total_worked_seconds / 3600)
                if (!data[report.project_id]) {
                    let months = [...Array.from({ length: 12 }).map((_, index) => 0)]
                    months[moment(report.report_date).month()] = Number(hours)
                    data[report.project_id] = {
                        name: report.project.project_name,
                        data: months
                    }
                } else {
                    const prev = data[report.project_id].data[moment(report.report_date).month()]
                    data[report.project_id].data[moment(report.report_date).month()] = Number(prev + hours)
                }
            })

            return NextResponse.json({ data: { projects: Object.values(data).map((item: any) => item) }, message: 'Success', status: 200 })
        }

    } catch (error) {
        console.error('error: ', error);
        return NextResponse.json({ message: 'Internal server error', status: 500 })
    }
}