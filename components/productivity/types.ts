import type { TaskBottleneck } from "@/lib/productivity";

export interface ProjectSummaryOption {
    id: number;
    project_name: string;
    project_description?: string;
}

export interface EmployeeSummaryOption {
    id: number;
    employee_id: string;
    first_name: string;
    last_name?: string | null;
}

export interface TaskMetricsView {
    estimated_hours: number;
    actual_hours: number;
    reported_hours: number;
    linked_reports_count: number;
    hours_source: "daily_reports" | "manual";
    variance_hours: number;
    variance_percent: number;
    exceeds_estimate: boolean;
    is_past_deadline: boolean;
    is_delayed: boolean;
    is_on_time: boolean;
    delay_hours: number;
    delay_duration_label: string;
    bottlenecks: TaskBottleneck[];
}

export interface TaskItem {
    id: number;
    title: string;
    description: string;
    project_id: number;
    assigned_to_id: number;
    priority: string;
    status: string;
    progress_percent: number;
    estimated_hours: number;
    actual_hours: number;
    start_date?: string | null;
    deadline: string;
    completed_at?: string | null;
    delay_reason?: string;
    blocked_reason?: string;
    project?: ProjectSummaryOption;
    assigned_to?: EmployeeSummaryOption;
    Dependencies?: Array<{
        id: number;
        depends_on_task: { id: number; title: string; status: string; deadline?: string };
    }>;
    DailyReports?: Array<{
        id: number;
        module_name: string;
        description: string;
        report_date: string;
        total_worked_seconds: number;
    }>;
    Activities?: Array<{
        id: number;
        action: string;
        field_name?: string | null;
        note?: string | null;
        created_at: string;
        user?: EmployeeSummaryOption;
    }>;
    metrics: TaskMetricsView;
}

export interface BottleneckAlertItem {
    task_id: number;
    task_title: string;
    assigned_employee: string;
    employee_code: string;
    project_id: number;
    project_name: string;
    expected_completion_date: string;
    delay_duration: string;
    delay_hours: number;
    reason: string;
    status: string;
    priority: string;
    progress_percent: number;
    estimated_hours: number;
    actual_hours: number;
    bottlenecks: TaskBottleneck[];
}

export interface ProjectPerformanceItem {
    project_id: number;
    project_name: string;
    project_description?: string;
    total_tasks: number;
    completed_tasks: number;
    pending_tasks: number;
    delayed_tasks: number;
    blocked_tasks: number;
    estimated_hours: number;
    actual_hours: number;
    variance_hours: number;
    variance_percent: number;
    on_time_rate: number;
    repeated_delays: boolean;
}

export interface DashboardAnalyticsResponse {
    filters: {
        start_date: string;
        end_date: string;
        granularity: "weekly" | "monthly";
        projects: ProjectSummaryOption[];
        employees: EmployeeSummaryOption[];
    };
    kpis: {
        total_assigned_tasks: number;
        completed_tasks: number;
        pending_tasks: number;
        in_progress_tasks: number;
        blocked_tasks: number;
        delayed_tasks: number;
        tasks_exceeding_estimate: number;
        total_estimated_hours: number;
        total_actual_hours: number;
        variance_hours: number;
        variance_percent: number;
        on_time_completion_rate: number;
    };
    charts: {
        weekly_trends: Array<{
            label: string;
            completed_tasks: number;
            assigned_tasks: number;
            estimated_hours: number;
            actual_hours: number;
        }>;
        monthly_trends: Array<{
            label: string;
            completed_tasks: number;
            assigned_tasks: number;
            estimated_hours: number;
            actual_hours: number;
        }>;
        estimated_vs_actual_projects: Array<{
            name: string;
            estimated_hours: number;
            actual_hours: number;
        }>;
        status_breakdown: Array<{ label: string; status: string; count: number }>;
        employee_workload: Array<{
            user_id: number;
            employee_id: string;
            name: string;
            assigned_tasks: number;
            completed_tasks: number;
            pending_tasks: number;
            delayed_tasks: number;
            estimated_hours: number;
            actual_hours: number;
            variance_hours: number;
            on_time_rate: number;
        }>;
        project_performance: ProjectPerformanceItem[];
    };
    alerts: {
        task_bottlenecks: BottleneckAlertItem[];
        project_bottlenecks: ProjectPerformanceItem[];
    };
}

export interface WeeklyEmployeeSummaryItem {
    user_id: number;
    employee_id: string;
    name: string;
    domain: string;
    designation: string;
    assigned_tasks: number;
    completed_tasks: number;
    pending_tasks: number;
    delayed_tasks: number;
    estimated_hours: number;
    actual_hours: number;
    variance_hours: number;
    variance_percent: number;
    on_time_completion_percent: number;
    status_distribution: {
        pending: number;
        in_progress: number;
        blocked: number;
        completed: number;
    };
    priority_distribution: {
        low: number;
        medium: number;
        high: number;
        critical: number;
    };
    projects_breakdown: Array<{ project_name: string; tasks: number; hours: number }>;
}
