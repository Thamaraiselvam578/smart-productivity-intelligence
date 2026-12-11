export interface GeminiProductivityInput {
    period: { start_date: string; end_date: string };
    scope: string;
    kpis: {
        total_assigned_tasks: number;
        completed_tasks: number;
        pending_tasks: number;
        delayed_tasks: number;
        total_estimated_hours: number;
        total_actual_hours: number;
        variance_hours: number;
        variance_percent: number;
        on_time_completion_rate: number;
    };
    project_performance: Array<{
        project_name: string;
        total_tasks: number;
        completed_tasks: number;
        delayed_tasks: number;
        blocked_tasks: number;
        estimated_hours: number;
        actual_hours: number;
        variance_percent: number;
        repeated_delays: boolean;
    }>;
    bottleneck_alerts: Array<{
        task_title: string;
        project_name: string;
        status: string;
        delay_duration: string;
        reason: string;
        estimated_hours: number;
        actual_hours: number;
        progress_percent: number;
        bottleneck_labels: string[];
    }>;
    employee_summaries: Array<{
        display_name: string;
        assigned_tasks: number;
        completed_tasks: number;
        pending_tasks: number;
        delayed_tasks: number;
        estimated_hours: number;
        actual_hours: number;
        on_time_rate: number;
    }>;
}

export interface GeminiInsightsResult {
    available: boolean;
    ai_generated: boolean;
    model?: string;
    message?: string;
    disclaimer: string;
    insights: {
        weekly_summary: string;
        completed_and_pending: string;
        recurring_bottlenecks: string[];
        next_week_priorities: string[];
        hours_variance_analysis: string;
    } | null;
}

const DISCLAIMER =
    "AI-Generated Advisory Insights: Derived strictly from recorded task, daily report, and project database aggregates. Review alongside project context.";

export async function generateProductivityInsights(
    payload: GeminiProductivityInput
): Promise<GeminiInsightsResult> {
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
        return {
            available: false,
            ai_generated: false,
            disclaimer: DISCLAIMER,
            message:
                "Optional Gemini AI integration is disabled (GEMINI_API_KEY is not set). All productivity metrics, charts, and bottleneck alerts continue to operate from live database calculations.",
            insights: null,
        };
    }

    const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

    const prompt = [
        "You are an objective engineering productivity analyst.",
        "Analyze ONLY the JSON statistics below, which are aggregated from a company database.",
        "Strict rules:",
        "1. NEVER fabricate numbers, tasks, dates, or progress.",
        "2. NEVER label or judge individual employees as underperforming; frame delays around task scope, estimation accuracy, blockers, dependencies, and project workload.",
        "3. Return valid JSON matching this exact schema:",
        JSON.stringify({
            weekly_summary: "string (2-3 concise sentences summarizing the period)",
            completed_and_pending: "string (summary of completed vs pending/blocked work)",
            recurring_bottlenecks: ["string (specific bottleneck observed in data)"],
            next_week_priorities: ["string (concrete actionable priority for next week)"],
            hours_variance_analysis: "string (explain estimated vs actual hour differences using exact figures)",
        }),
        "Database-derived analytics JSON:",
        JSON.stringify(payload),
    ].join("\n\n");

    try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            model
        )}:generateContent?key=${encodeURIComponent(apiKey)}`;

        const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.2,
                    responseMimeType: "application/json",
                },
            }),
            signal: AbortSignal.timeout(20000),
        });

        if (!res.ok) {
            const errText = await res.text();
            console.error("Gemini API error:", res.status, errText);
            return {
                available: true,
                ai_generated: false,
                model,
                disclaimer: DISCLAIMER,
                message: `Gemini API returned status ${res.status}. Showing database analytics without AI summary.`,
                insights: null,
            };
        }

        const data = await res.json();
        const rawText: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!rawText) {
            return {
                available: true,
                ai_generated: false,
                model,
                disclaimer: DISCLAIMER,
                message: "Gemini API returned an empty response.",
                insights: null,
            };
        }

        const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
        const parsed = JSON.parse(cleaned);

        return {
            available: true,
            ai_generated: true,
            model,
            disclaimer: DISCLAIMER,
            insights: {
                weekly_summary: String(parsed.weekly_summary || ""),
                completed_and_pending: String(parsed.completed_and_pending || ""),
                recurring_bottlenecks: Array.isArray(parsed.recurring_bottlenecks)
                    ? parsed.recurring_bottlenecks.map(String)
                    : [],
                next_week_priorities: Array.isArray(parsed.next_week_priorities)
                    ? parsed.next_week_priorities.map(String)
                    : [],
                hours_variance_analysis: String(parsed.hours_variance_analysis || ""),
            },
        };
    } catch (error) {
        console.error("Gemini AI insight generation failed:", error);
        return {
            available: true,
            ai_generated: false,
            model,
            disclaimer: DISCLAIMER,
            message: "Unable to reach Gemini AI service right now. Live database analytics remain active.",
            insights: null,
        };
    }
}
