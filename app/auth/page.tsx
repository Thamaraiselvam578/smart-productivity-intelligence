import React from 'react';
import BrandLogo from '@/components/brand-logo';
import SigninForm from '@/components/signin-form';
import { Box, Typography, Paper, Grid, Stack, Chip } from '@mui/material';
import { InsightsOutlined, AssignmentTurnedInOutlined, AccessTimeOutlined } from '@mui/icons-material';

const SigninPage = async () => {
    return (
        <Stack
            sx={{
                p: { xs: 2, sm: 3 },
                boxSizing: "border-box",
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #f0f4ff 0%, #f8fafc 45%, #fff7ed 100%)',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <Paper
                sx={{
                    width: 1,
                    maxWidth: '980px',
                    margin: 0,
                    bgcolor: 'background.paper',
                    borderRadius: 4,
                    overflow: "hidden",
                    border: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Grid container>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Stack sx={{ px: { xs: 3, sm: 5 }, py: { xs: 4, md: 6 }, maxWidth: 420, mx: "auto", gap: 3 }}>
                            <Stack alignItems="center" spacing={1}>
                                <BrandLogo size={42} centered />
                            </Stack>
                            <Box sx={{ textAlign: "center" }}>
                                <Typography variant="h5" component="h1" fontWeight={700} color="text.primary">
                                    Welcome back
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    Sign in with your Employee ID to access your workspace
                                </Typography>
                            </Box>
                            <Box sx={{ flexGrow: 1 }}>
                                <SigninForm />
                            </Box>
                            <Typography variant="caption" color="text.secondary" textAlign="center">
                                IntliTracker • Workforce Attendance, Reporting &amp; Productivity Intelligence
                            </Typography>
                        </Stack>
                    </Grid>
                    <Grid size={{ xs: 0, md: 6 }}>
                        <Stack
                            justifyContent="space-between"
                            sx={{
                                height: 1,
                                p: 5,
                                boxSizing: "border-box",
                                background: 'linear-gradient(155deg, #212060 0%, #312e81 60%, #1e1b4b 100%)',
                                color: '#fff',
                                display: { xs: 'none', md: 'flex' },
                            }}
                        >
                            <Box>
                                <Chip
                                    label="Smart Productivity Suite"
                                    size="small"
                                    sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#fff', fontWeight: 600, mb: 2 }}
                                />
                                <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1.2, mb: 1.5 }}>
                                    Track effort, spot bottlenecks, deliver on time.
                                </Typography>
                                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)', lineHeight: 1.6 }}>
                                    Unified attendance clock-in, daily work logs, task progress tracking, and real-time productivity intelligence for teams.
                                </Typography>
                            </Box>

                            <Stack spacing={2} sx={{ mt: 4 }}>
                                {[
                                    {
                                        icon: <AccessTimeOutlined fontSize="small" />,
                                        title: "Attendance & Time Tracking",
                                        desc: "Daily clock-in/out paired with project timesheets",
                                    },
                                    {
                                        icon: <AssignmentTurnedInOutlined fontSize="small" />,
                                        title: "Task & Variance Intelligence",
                                        desc: "Estimated vs actual hours without double-counting",
                                    },
                                    {
                                        icon: <InsightsOutlined fontSize="small" />,
                                        title: "Automated Bottleneck Alerts",
                                        desc: "Weekly summaries, project health & optional AI insights",
                                    },
                                ].map((item) => (
                                    <Stack key={item.title} direction="row" spacing={1.5} alignItems="flex-start">
                                        <Box
                                            sx={{
                                                p: 1,
                                                borderRadius: 2,
                                                bgcolor: 'rgba(255,255,255,0.12)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            {item.icon}
                                        </Box>
                                        <Box>
                                            <Typography variant="subtitle2" fontWeight={700}>
                                                {item.title}
                                            </Typography>
                                            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.72)' }}>
                                                {item.desc}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                ))}
                            </Stack>
                        </Stack>
                    </Grid>
                </Grid>
            </Paper>
        </Stack>
    );
};

export default SigninPage;
