"use client"

import React, { useState } from "react";
import {
    Alert,
    Button,
    Chip,
    CircularProgress,
    Divider,
    Grid,
    List,
    ListItem,
    ListItemText,
    Paper,
    Stack,
    Typography,
} from "@mui/material";
import { AutoAwesome } from "@mui/icons-material";
import { axiosInstance } from "@/utils/apiUtils";
import type { GeminiInsightsResult } from "@/lib/gemini";

export default function AiInsightsPanel({
    startDate,
    endDate,
    employeeId,
    projectId,
}: {
    startDate: string;
    endDate: string;
    employeeId?: number | null;
    projectId?: number | null;
}) {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<GeminiInsightsResult | null>(null);

    const handleGenerate = async () => {
        try {
            setLoading(true);
            const res = await axiosInstance.post("/api/productivity/ai-insights", {
                start_date: startDate,
                end_date: endDate,
                employee_id: employeeId || undefined,
                project_id: projectId || undefined,
            });
            setResult(res.data.data);
        } catch (err) {
            console.error("Failed to generate AI insights:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Paper sx={{ p: 2.5, borderRadius: 3 }}>
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={1.5}
                sx={{ mb: 1.5 }}
            >
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <AutoAwesome color="primary" />
                    <Typography variant="h6" fontWeight={600}>
                        Gemini Productivity Insights
                    </Typography>
                    <Chip size="small" label="Optional AI Advisory" color="primary" variant="outlined" />
                    {result?.ai_generated && result?.model && (
                        <Chip size="small" label={`AI Generated (${result.model})`} color="success" />
                    )}
                </Stack>
                <Button
                    variant="contained"
                    size="small"
                    onClick={handleGenerate}
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <AutoAwesome fontSize="small" />}
                >
                    {loading ? "Analyzing Database Metrics..." : result ? "Refresh AI Summary" : "Generate AI Insights"}
                </Button>
            </Stack>

            {!result && (
                <Typography variant="body2" color="text.secondary">
                    Generate an optional AI-assisted summary of weekly work, completed vs pending progress, recurring project bottlenecks, next-week priorities, and estimated vs actual hour variances based strictly on your live database metrics.
                </Typography>
            )}

            {result && (
                <Stack spacing={2} sx={{ mt: 1.5 }}>
                    <Alert severity={result.ai_generated ? "info" : "warning"}>
                        {result.ai_generated ? result.disclaimer : result.message || result.disclaimer}
                    </Alert>

                    {result.insights && (
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: "100%" }}>
                                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                        Executive Weekly Summary (AI-Generated)
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                                        {result.insights.weekly_summary}
                                    </Typography>
                                    <Divider sx={{ my: 1 }} />
                                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                        Completed vs Pending Work
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {result.insights.completed_and_pending}
                                    </Typography>
                                </Paper>
                            </Grid>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: "100%" }}>
                                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                        Estimated vs Actual Hours Analysis (AI-Generated)
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {result.insights.hours_variance_analysis}
                                    </Typography>
                                </Paper>
                            </Grid>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: "100%" }}>
                                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                        Recurring Project Bottlenecks
                                    </Typography>
                                    <List dense disablePadding>
                                        {result.insights.recurring_bottlenecks.map((item: string, idx: number) => (
                                            <ListItem key={idx} disableGutters>
                                                <ListItemText primary={`• ${item}`} primaryTypographyProps={{ variant: "body2", color: "text.secondary" }} />
                                            </ListItem>
                                        ))}
                                    </List>
                                </Paper>
                            </Grid>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: "100%" }}>
                                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                        Suggested Next-Week Priorities
                                    </Typography>
                                    <List dense disablePadding>
                                        {result.insights.next_week_priorities.map((item: string, idx: number) => (
                                            <ListItem key={idx} disableGutters>
                                                <ListItemText primary={`${idx + 1}. ${item}`} primaryTypographyProps={{ variant: "body2", color: "text.secondary" }} />
                                            </ListItem>
                                        ))}
                                    </List>
                                </Paper>
                            </Grid>
                        </Grid>
                    )}
                </Stack>
            )}
        </Paper>
    );
}
