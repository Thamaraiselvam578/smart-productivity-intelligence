import { getSession } from "@/lib/lib";
import { getProductivityAnalytics } from "@/lib/productivity";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ data: {}, message: "Unauthorized", status: 401 }, { status: 401 });
    }

    try {
        const sp = request.nextUrl.searchParams;
        const startDate = sp.get("start_date");
        const endDate = sp.get("end_date");
        const employeeId = Number(sp.get("employee_id") || 0) || null;
        const projectId = Number(sp.get("project_id") || 0) || null;
        const granularity = sp.get("granularity") === "monthly" ? "monthly" : "weekly";

        const analytics = await getProductivityAnalytics({
            session: { id: Number(session.id), role: session.role },
            startDate,
            endDate,
            employeeId,
            projectId,
            granularity,
        });

        return NextResponse.json(
            {
                data: analytics,
                message: "Productivity analytics fetched successfully",
                status: 200,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("GET /api/productivity/dashboard error:", error);
        return NextResponse.json({ data: {}, message: "Internal server error", status: 500 }, { status: 500 });
    }
}
