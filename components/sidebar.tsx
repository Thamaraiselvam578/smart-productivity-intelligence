'use client'

import React from 'react'
import { Box, Stack, Typography, Button, Avatar, Divider, alpha } from '@mui/material'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import {
    DomainVerification,
    DescriptionOutlined,
    SettingsOutlined,
    PersonOutlined,
    DashboardOutlined,
    InsightsOutlined,
    AssignmentTurnedInOutlined,
    AssessmentOutlined,
    AccountTreeOutlined,
} from '@mui/icons-material';
import { usePathname } from 'next/navigation';
import ExitToAppOutlinedIcon from '@mui/icons-material/ExitToAppOutlined';
import Link from 'next/link';
import { deleteSession } from '@/lib/lib';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/use-auth';
import BrandLogo from '@/components/brand-logo';

interface Menuitem {
    title: string,
    url: string,
    icon?: React.ReactNode,
    items?: Menuitem[],
    protected?: boolean
}

const menusList: Menuitem[] = [
    {
        title: "Overview",
        url: "",
        items: [
            {
                title: "Dashboard",
                url: "/dashboard",
                icon: <DashboardOutlined sx={{ fontSize: 17 }} />
            },
            {
                title: "Attendance",
                url: "/attendance",
                icon: <CalendarMonthIcon sx={{ fontSize: 17 }} />
            },
        ],
    },
    {
        title: "Reports",
        url: "/reports",
        items: [
            {
                title: "Daily Reports",
                url: "/daily",
                icon: <DomainVerification sx={{ fontSize: 17 }} />
            },
            {
                title: "Project Status",
                url: "/project",
                icon: <DescriptionOutlined sx={{ fontSize: 17 }} />
            },
        ],
    },
    {
        title: "Productivity",
        url: "/productivity",
        items: [
            {
                title: "Intelligence",
                url: "",
                icon: <InsightsOutlined sx={{ fontSize: 17 }} />
            },
            {
                title: "Tasks",
                url: "/tasks",
                icon: <AssignmentTurnedInOutlined sx={{ fontSize: 17 }} />
            },
            {
                title: "Weekly Summary",
                url: "/reports",
                icon: <AssessmentOutlined sx={{ fontSize: 17 }} />
            },
            {
                title: "Project Health",
                url: "/projects",
                icon: <AccountTreeOutlined sx={{ fontSize: 17 }} />
            },
        ],
    },
    {
        title: "Workspace",
        url: "/others",
        items: [
            {
                title: "Account",
                url: "/account",
                icon: <PersonOutlined sx={{ fontSize: 17 }} />
            },
            {
                title: "Settings",
                url: "/settings",
                icon: <SettingsOutlined sx={{ fontSize: 17 }} />,
                protected: true
            },
        ],
    },
]

const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => {
    const { user, admin } = useAuth()
    const pathname = usePathname()

    return (
        <Stack sx={{ height: "100%", bgcolor: "#ffffff", borderRight: 1, borderColor: "divider" }}>
            <Box sx={{ px: 2.5, py: 2.25 }}>
                <Link href="/dashboard" style={{ textDecoration: "none" }} onClick={onNavigate}>
                    <BrandLogo size={34} />
                </Link>
            </Box>

            <Divider />

            <Box className="scroll-bar" sx={{ px: 1.5, py: 2, flexGrow: 1, overflowY: "auto" }}>
                {menusList.map((mainItem) => (
                    (mainItem.protected && !admin) ? null :
                        <Box key={mainItem.title} sx={{ mb: 2.5 }}>
                            <Typography
                                variant="caption"
                                sx={{
                                    fontSize: 11,
                                    fontWeight: 700,
                                    letterSpacing: "0.06em",
                                    textTransform: "uppercase",
                                    color: "text.secondary",
                                    px: 1.25,
                                    mb: 0.8,
                                    display: "block",
                                }}
                            >
                                {mainItem.title}
                            </Typography>
                            {
                                mainItem?.items &&
                                mainItem.items.map((item) => {
                                    if (item.protected && !admin) return null;
                                    const href = mainItem.url + item.url;
                                    const active = item.url === "" ? pathname === mainItem.url : pathname.startsWith(href);
                                    return (
                                        <Button
                                            fullWidth
                                            key={item.title}
                                            LinkComponent={Link}
                                            href={href}
                                            onClick={onNavigate}
                                            startIcon={item.icon}
                                            sx={{
                                                justifyContent: "start",
                                                px: 1.5,
                                                py: 0.85,
                                                mb: 0.4,
                                                borderRadius: 2,
                                                fontSize: 13.5,
                                                fontWeight: active ? 600 : 500,
                                                color: active ? "primary.main" : "text.secondary",
                                                bgcolor: active ? alpha("#212060", 0.08) : "transparent",
                                                borderLeft: active ? "3px solid #212060" : "3px solid transparent",
                                                "&:hover": {
                                                    bgcolor: active ? alpha("#212060", 0.12) : "rgba(15, 23, 42, 0.04)",
                                                    boxShadow: "none",
                                                },
                                            }}
                                        >
                                            {item.title}
                                        </Button>
                                    );
                                })}
                        </Box>
                ))}
            </Box>

            <Divider />

            <Stack sx={{ p: 2, gap: 1.5, bgcolor: "#f8fafc" }}>
                <Stack direction="row" spacing={1.25} alignItems="center">
                    <Avatar
                        sx={{ height: 42, width: 42, border: "2px solid", borderColor: "primary.main", fontSize: 15, bgcolor: "primary.main" }}
                        src={user.avatar ? user.avatar : ""}
                    >
                        {user?.first_name?.[0] || "U"}
                    </Avatar>
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                        <Typography variant="body2" fontWeight={700} noWrap color="text.primary">
                            {user?.first_name} {user?.last_name || ""}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap display="block">
                            {user?.employee_id} • {user?.role}
                        </Typography>
                    </Box>
                </Stack>
                <Button
                    variant="outlined"
                    fullWidth
                    size="small"
                    color="primary"
                    onClick={async () => {
                        await deleteSession()
                        toast.success("Successfully signed out!")
                    }}
                    startIcon={<ExitToAppOutlinedIcon fontSize="small" />}
                    sx={{ bgcolor: "#fff" }}
                >
                    Sign Out
                </Button>
            </Stack>
        </Stack>
    )
}

export default Sidebar
