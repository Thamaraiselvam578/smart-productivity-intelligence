'use client'

import React from 'react'
import { Box, Stack, Typography, Button, Avatar } from '@mui/material'
import Logo from '@/assets/logo.png';
import Logotext from '@/assets/logotext.png';
import Image from 'next/image';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { DomainVerification, DescriptionOutlined, SettingsOutlined, PersonOutlined, DashboardOutlined, InsightsOutlined, AssignmentTurnedInOutlined, AssessmentOutlined, AccountTreeOutlined } from '@mui/icons-material';
import { usePathname } from 'next/navigation';
import ExitToAppOutlinedIcon from '@mui/icons-material/ExitToAppOutlined';
import Link from 'next/link';
import { deleteSession } from '@/lib/lib';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/use-auth';
// import { APP_MEDIA_URL } from '@/constants';

type Props = {
    session?: any
}

interface Menuitem {
    title: string,
    url: string,
    icon?: React.ReactNode,
    items?: Menuitem[],
    protected?: boolean
}

const menusList: Menuitem[] = [
    {
        title: "Getting Started",
        url: "",
        items: [
            {
                title: "Dashboard",
                url: "/dashboard",
                icon: <DashboardOutlined sx={{ fontSize: 14 }} />
            },
            {
                title: "Attendance",
                url: "/attendance",
                icon: <CalendarMonthIcon sx={{ fontSize: 14 }} />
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
                icon: <DomainVerification sx={{ fontSize: 14 }} />
            },
            {
                title: "Project Status",
                url: "/project",
                icon: <DescriptionOutlined sx={{ fontSize: 14 }} />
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
                icon: <InsightsOutlined sx={{ fontSize: 14 }} />
            },
            {
                title: "Tasks",
                url: "/tasks",
                icon: <AssignmentTurnedInOutlined sx={{ fontSize: 14 }} />
            },
            {
                title: "Weekly Summary",
                url: "/reports",
                icon: <AssessmentOutlined sx={{ fontSize: 14 }} />
            },
            {
                title: "Project Health",
                url: "/projects",
                icon: <AccountTreeOutlined sx={{ fontSize: 14 }} />
            },
        ],
    },
    {
        title: "Others",
        url: "/others",
        items: [
            {
                title: "Account",
                url: "/account",
                icon: <PersonOutlined sx={{ fontSize: 14 }} />
            },
            {
                title: "Settings",
                url: "/settings",
                icon: <SettingsOutlined sx={{ fontSize: 14 }} />,
                protected: true
            },
        ],
    },
]

const Sidebar = ({ }: Props) => {
    const { user, admin } = useAuth()
    const pathname = usePathname()

    return (
        <Stack sx={{ height: "100vh", bgcolor: "#fafafa", borderRight: 1, borderColor: "divider" }}>
            <Stack alignItems={"center"} gap={1} sx={{ p: { xs: 1, sm: 2, md: 3 } }}>
                <Image src={Logo} alt="Logo" width={48} />
                <Image src={Logotext} alt="Logo" width={128} />
            </Stack>
            <Box sx={{ mt: 2, p: 1.2, flexGrow: 1, maxHeight: "calc(100% - 344px)", overflowY: "auto" }}>
                {menusList.map((mainItem) => (
                    (mainItem.protected && !admin) ? null :
                        <Box key={mainItem.title} sx={{ mb: 4 }}>
                            <Typography variant="body2" sx={{ fontSize: 12, ml: .5, mb: 1.2 }} color="text.secondary">{mainItem.title}</Typography>
                            {
                                mainItem?.items &&
                                mainItem.items.map((item) => (
                                    (item.protected && !admin) ? null :
                                        <Button
                                            fullWidth
                                            key={item.title}
                                            LinkComponent={Link}
                                            href={mainItem.url + item.url}
                                            startIcon={item.icon}
                                            sx={{ boxShadow: 0, bgcolor: (item.url === "" ? pathname === mainItem.url : pathname.startsWith(mainItem.url + item.url)) ? "#2120600a" : "", justifyContent: "start", py: .4, mb: 1, fontWeight: 400, color: "text.secondary" }}
                                            className="py-1"
                                        >
                                            {item.title}
                                        </Button>
                                ))}
                        </Box>
                ))}
            </Box>
            <Stack sx={{ p: 1, alignItems: "center", gap: .5 }}>
                <Avatar sx={{ my: 2, height: 55, width: 55 }} src={user.avatar ? user.avatar : ""} />
                {/* <Avatar sx={{ my: 2, height: 55, width: 55 }} src={user.avatar ? APP_MEDIA_URL + user.avatar : ""} /> */}
                <Typography variant="body1" color="text.secondary">{user?.employee_id}</Typography>
                <Typography variant="body2" sx={{ fontSize: 12, mb: 2 }} color="text.secondary">{user?.office_mail}</Typography>
                <Button variant="contained"
                    fullWidth
                    color="primary"
                    onClick={async () => {
                        await deleteSession()
                        toast.success("Successfully signed out!")
                    }}
                    startIcon={<ExitToAppOutlinedIcon />}>
                    Signout
                </Button>
            </Stack>
        </Stack>
    )
}

export default Sidebar