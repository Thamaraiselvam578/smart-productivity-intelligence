"use client"

import { Avatar, Box, Paper, Typography, Grid, Stack, alpha, TextField, MenuItem, Button, Autocomplete } from '@mui/material'
import React, { Suspense, memo, useEffect } from 'react'

import dynamic from 'next/dynamic'
import { AccountTree, AssignmentInd, HailOutlined, ImportExport, InsightsOutlined } from '@mui/icons-material'
import Link from 'next/link'
import MonthPicker from '@/components/month-picker'
import moment from 'moment'
import YearPicker from '@/components/year-picker'
import ProjectList from '@/components/project-list'
import { axiosInstance } from '@/utils/apiUtils'
import EmptyBox from '@/components/empty'
import Loader from '@/components/loader'
import { useAuth } from '@/hooks/use-auth'

const Piechart = dynamic(() => import("@/components/pie-chart"), { ssr: false })
const BarChart = dynamic(() => import("@/components/bar-chart"), { ssr: false })
const AreaChart = dynamic(() => import("@/components/area-chart"), { ssr: false })

type Props = {}

interface User {
    id: number,
    first_name: string,
    last_name: string | null,
    employee_id: string
}


// create a models for chat app like whatsapp or telegram user to user message online reply seen recent messageed person etc , i'm going to use socket.io

const Card = memo((props: { title: string, icon: React.ReactNode, color: string, value: string | number, pre_text: string }) => {
    return (
        <Paper sx={{ p: 2.5, borderRadius: 3, transition: "transform 0.16s ease, box-shadow 0.16s ease", "&:hover": { transform: "translateY(-2px)" } }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box>
                    <Typography color="text.primary" sx={{ fontSize: { xs: 22, sm: 26, md: 28 }, fontWeight: 700, "& span": { fontSize: 12, fontWeight: 500, color: "text.secondary" } }}>{props.value} <span>{props.pre_text}</span></Typography>
                    <Typography color="text.secondary" sx={{ textTransform: "capitalize", fontSize: 13, fontWeight: 500, mt: 0.3 }}>{props.title}</Typography>
                </Box>
                <Stack sx={{
                    height: 48,
                    width: 48,
                    borderRadius: 2.5,
                    bgcolor: alpha(props.color, 0.1),
                    boxSizing: "border-box", alignItems: "center", justifyContent: "center",
                    "& svg": { color: props.color }
                }}>
                    {props.icon}
                </Stack>
            </Box>
        </Paper>
    )
})

const Dashboard = (props: Props) => {
    const { admin } = useAuth()
    const [filterMonth, setFilterMonth] = React.useState({
        start_date: moment().startOf("month").format("YYYY-MM-DD"),
        end_date: moment().endOf("month").format("YYYY-MM-DD")
    })
    const [filterYear, setFilterYear] = React.useState({
        start_date: moment().startOf("year").format("YYYY-MM-DD"),
        end_date: moment().endOf("year").format("YYYY-MM-DD")
    })

    const [yearSeries, setYearSeries] = React.useState([])
    const [monthSeries, setMonthSeries] = React.useState<{ project_name: string, hours: number }[]>([])

    const [users, setUsers] = React.useState<User[]>([])
    const [filterUser, setFilterUser] = React.useState<User | null>(null)

    const [projects, setProjects] = React.useState([])
    const [cards, setCards] = React.useState([
        {
            title: "Total Present Days",
            icon: <HailOutlined />,
            color: "#4CAF50",
            value: 0,
            pre_text: "days"
        },
        {
            title: "Total Worked Hours",
            icon: <AssignmentInd />,
            color: "#F44336",
            value: 0,
            pre_text: "hours"
        },
        {
            title: "Total Involved Projects",
            icon: <AccountTree />,
            color: "#FFC107",
            value: 0,
            pre_text: ""
        },
    ])

    const getCards = async () => {
        try {
            const response = await axiosInstance.get("/api/user_summary", {
                params: {
                    ...(!filterUser ? {} : { user_id: filterUser.id })
                }
            })
            setProjects(response.data.data.projects)
            setCards(cards => {
                cards[0].value = response.data.data.no_of_present
                cards[1].value = Math.trunc((response.data.data.total_worked_seconds / 3600) * 100) / 100
                cards[2].value = response.data.data.projects.length
                return [...cards]
            })
        } catch (error) {
            console.error('error: ', error);
        }
    }

    const getTimeMonthSheet = async () => {
        try {
            const response = await axiosInstance.get("/api/project_time_sheet", {
                params: {
                    ...filterMonth,
                    ...(!filterUser ? {} : { user_id: filterUser.id })
                }
            })
            setMonthSeries(response.data.data.projects)
        } catch (error) {
            console.error('error: ', error);
        }
    }
    const getTimeYearSheet = async () => {
        try {
            const response = await axiosInstance.get("/api/project_time_sheet", {
                params: {
                    ...filterYear,
                    year: 1,
                    ...(!filterUser ? {} : { user_id: filterUser.id })
                }
            })
            setYearSeries(response.data.data.projects)
        } catch (error) {
            console.error('error: ', error);
        }
    }

    const getUsers = async () => {
        try {
            if (!admin) return
            const response = await axiosInstance.get('/api/users', {
                params: {
                    page: 1,
                    limit: 0,
                    order_by: "employee_id",
                    order: "asc"
                }
            })
            setUsers(response.data.data.users.map((user: any) => {
                return {
                    id: user.id,
                    first_name: user.first_name,
                    last_name: user.last_name || "",
                    employee_id: user.employee_id
                }
            }))

            if (response.data.data.users.length > 0) {
                setFilterUser(response.data.data.users[0])
            }
        } catch (error) {
            console.error('error: ', error);
        }
    }

    useEffect(() => {
        getTimeMonthSheet()
    }, [filterMonth, filterUser])

    useEffect(() => {
        getTimeYearSheet()
    }, [filterYear, filterUser])

    useEffect(() => {
        getCards()
    }, [filterUser])

    useEffect(() => {
        getUsers()
    }, [])

    return (
        <Box>
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                spacing={2}
                sx={{ mb: 3 }}
            >
                <Box>
                    <Typography variant="h5" color="text.primary" sx={{ fontWeight: 700 }}>
                        Workspace Overview
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Attendance, project timesheets, and quick navigation across IntliTracker
                    </Typography>
                </Box>
                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                    {admin && (
                        <Autocomplete
                            value={filterUser}
                            onChange={(event: any, newValue: User | null) => {
                                setFilterUser(newValue);
                            }}
                            options={users}
                            getOptionLabel={(option: User) => option.employee_id + " - " + option.first_name + " " + (option.last_name || "")}
                            sx={{ width: { xs: 240, sm: 280 } }}
                            renderInput={(params) => <TextField
                                {...params}
                                size='small'
                                label="Select Employee"
                            />}
                        />
                    )}
                    <Button
                        component={Link}
                        href="/productivity"
                        variant="contained"
                        startIcon={<InsightsOutlined />}
                    >
                        Productivity Intelligence
                    </Button>
                </Stack>
            </Stack>
            <Grid container spacing={3} sx={{ fontFamily: "var(--font-geist-sans)" }}>
                <Grid size={{ xs: 12, md: 8 }}>
                    <Stack sx={{ gap: 3 }}>
                        <Box>
                            <Grid container spacing={3}>
                                {
                                    cards.map((card) => (
                                        <Grid key={card.title} size={{ xs: 12, md: 6, xl: 4 }}>
                                            <Card {...card} />
                                        </Grid>
                                    ))
                                }
                            </Grid>
                        </Box>
                        <Paper sx={{ p: 2.5, borderRadius: 3, position: "relative" }}>
                            <Box sx={{ position: "absolute", top: 20, right: 35, zIndex: 1 }}>
                                <YearPicker
                                    value={filterYear}
                                    onChange={setFilterYear}
                                />
                            </Box>
                            <Box sx={{ minHeight: 400 }}>
                                <BarChart series={yearSeries} />
                            </Box>
                        </Paper>
                        <Paper sx={{ p: 2.5, borderRadius: 3, minHeight: 300 }} >
                            <AreaChart />
                        </Paper>
                    </Stack>
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Stack sx={{ gap: 3 }}>
                        <Paper sx={{ borderRadius: 3, position: "relative" }}>
                            <Box sx={{ position: "absolute", top: 20, right: 35, zIndex: 1 }}>
                                <MonthPicker
                                    value={filterMonth}
                                    onChange={setFilterMonth}
                                />
                            </Box>
                            <Box sx={{ p: 3, minHeight: 300 }}>
                                <Piechart
                                    series={monthSeries}
                                />
                            </Box>
                            <Box sx={{ px: 3, py: 2, borderTop: 1, borderColor: "divider", textAlign: "center" }}>
                                <Typography variant="body1" color="primary.main" sx={{ fontSize: 14, "& span": { color: "text.secondary", fontWeight: 600 } }}>Total Hours : <span>{Number(monthSeries.reduce((a, b) => a + b.hours, 0)).toFixed(2)} hrs</span></Typography>
                            </Box>
                        </Paper>
                        <Paper sx={{ p: 2.5, borderRadius: 3, position: "relative" }}>
                            <Box>
                                <Typography variant="body1" color="initial" sx={{ fontWeight: 600 }}>Projects List</Typography>
                            </Box>
                            {
                                projects.length > 0 ?
                                    <ProjectList projects={projects} />
                                    :
                                    <EmptyBox title='No projects found' />
                            }
                        </Paper>
                    </Stack>
                </Grid>
            </Grid>
        </Box>
    )
}

export default Dashboard