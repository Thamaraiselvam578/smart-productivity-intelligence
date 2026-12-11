
"use client"

import React, { useEffect, useState } from 'react'
import {
    Box, IconButton, Typography, Checkbox, TableContainer, Table, TableHead, TableCell, TableRow, TableBody,
    MenuItem, Stack, InputAdornment, Paper, TextField, Chip,
    FormLabel, Divider, Drawer, TableFooter, TablePagination, Button, Grid, Avatar, alpha, Autocomplete, CircularProgress
} from '@mui/material'
import moment from 'moment'
import { PersonAddAlt1Outlined, FileDownloadOutlined, Search, AccessTime, Close, EditOutlined, DeleteOutlined } from '@mui/icons-material';
import { Formik, Form, Field, ErrorMessage } from 'formik'
import { TextField as FormikTextField } from 'formik-mui'
import * as Yup from 'yup'
import DatePicker from 'react-multi-date-picker';
import InputIcon from 'react-multi-date-picker/components/input_icon';
import { axiosInstance } from '@/utils/apiUtils';
import Loader from '@/components/loader';
import type { Value } from "react-multi-date-picker"
import toast from 'react-hot-toast';
import { tableHeadStyle, tableStyle } from '../styles';
import EmptyBox from '@/components/empty';
import DateRangePicker from '@/components/date-range-picker';
import MonthPicker from '@/components/month-picker';
import DownloadButton from '@/components/download-button';
import { useAuth } from '@/hooks/use-auth';

type Props = {}
const colors = [
    "#f5b849",
    "#23b7e5",
    "#845adf",
    "#26bf94",
    "#ef4444",
    "#439c9c",
    "#6d4c41",
    "#424242",
    "#c0ca33"
]


type ProjectReport = {
    id?: number;
    project?: Project;
    project_id: number | string;
    module_name: string;
    report_date: Value | Date;
    request_type: number;
    request_description: string;
    report_description: string;
    total_worked_seconds: number;
    created_at?: Date;
    updated_at?: Date;
    user_id?: number;
    user?: any,
    total_hours?: number,
    total_mins?: number,
}


type DailyReport = {
    id: number;
    module_name: string;
    requirement_given?: any;
    requirement_given_date: string;
    total_worked_seconds: number;
    description: string;
    report_date: string;
    time_spent?: string;
    checked: boolean;
    index: number
}


type Project = {
    id: number;
    project_name: string;
    project_description: string;
}

const secondsToMinutes = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return minutes;
}

const minutesToHours = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return { hours, remainingMinutes };
}

const secondsToHrsMins = (seconds: number) => {
    const { hours, remainingMinutes } = minutesToHours(secondsToMinutes(seconds));
    return { hours, remainingMinutes };
}

const requestTypes: any = {
    1: 'New Requirement',
    2: 'Changes',
    3: 'Bug Fixing',
    4: 'Testing',
    5: 'Research and Dev (R & D)',
}

type Chart = {
    request_type: number,
    request_name: string,
    total_worked_seconds: number,
    count: number
}

type Summary = {
    charts?: Chart[],
    total?: number
}

interface User {
    id: number,
    first_name: string,
    last_name: string | null,
    employee_id: string
}

interface DateFilter {
    start_date: string,
    end_date: string,
    applied_filter?: boolean
}

const ProjectReport = (props: Props) => {
    const { admin } = useAuth()
    const [open, setOpen] = React.useState(false);
    const [loading, setLoading] = useState(false);
    const [filterProject, setFilterProject] = useState<Number | null>(null)
    const [projects, setProjects] = useState<Project[]>([])
    const [reports, setReports] = useState<ProjectReport[]>([])
    const [report, setReport] = useState<ProjectReport>({ ...initials })
    const [dailyReports, setDailyReports] = useState<DailyReport[]>([])
    const [searchText, setSerachText] = useState("")
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [pageInfo, setPageInfo] = useState<any>({});
    const [summary, setSummary] = useState<Summary>({ charts: charts })
    const [selected, setSelected] = useState<number[]>([])
    const [users, setUsers] = useState<User[]>([])
    const [filterUser, setFilterUser] = useState<User | null>(null)
    const [deleting, setDeleting] = useState(false)
    const [filterDate, setFilterDate] = useState<DateFilter>({
        start_date: moment().startOf("month").format('YYYY-MM-DD'),
        end_date: moment().endOf("month").format('YYYY-MM-DD'),
        applied_filter: false
    })

    const getProjects = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get('/api/projects')
            setProjects(response.data.data.projects)
            setLoading(false)
        } catch (error) {
            setLoading(false)
            console.error('error: ', error);
        }
    }

    const getReports = async () => {
        try {
            if (admin && !filterUser) return
            setLoading(true)
            const response = await axiosInstance.get('/api/project_reports', {
                params: {
                    page: page + 1,
                    limit: rowsPerPage,
                    search: searchText,
                    project_id: filterProject,
                    start_date: filterDate?.start_date,
                    end_date: filterDate?.end_date,
                    ...(filterUser ? { user_id: filterUser.id } : {})
                }
            })
            setReports(response.data.data.project_reports.map((report: ProjectReport) => {
                const { hours, remainingMinutes } = secondsToHrsMins(Number(report.total_worked_seconds))
                return {
                    ...report,
                    total_hours: hours,
                    total_mins: remainingMinutes,
                }
            }))

            const { data, total } = response.data.data.summary

            const charts: Chart[] = []

            Object.keys(requestTypes).forEach((key: any) => {
                const findData = data.find((el: any) => el.request_type === Number(key))

                charts.push({
                    request_type: Number(key),
                    request_name: requestTypes[key],
                    total_worked_seconds: findData ? Math.floor(Number(findData.total_worked_seconds) / 60) : 0,
                    count: findData ? findData.count : 0
                })
            })
            setSummary({ charts: charts, total })
            setPageInfo({ count: response.data.data.total })
            setLoading(false)
        } catch (error) {
            setLoading(false)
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

    const getCompletedDailyReports = async (projectId: number, requestType: number) => {
        if (!projectId || !requestType || report.id) return 0
        try {
            const response = await axiosInstance.get('/api/daily_reports', {
                params: {
                    page: 1,
                    limit: 0,
                    project_id: projectId,
                    request_type: requestType,
                    used_in_project: 0
                }
            })
            setDailyReports(response.data.data.daily_reports.map((report: DailyReport, ind: number) => {
                const { hours, remainingMinutes } = secondsToHrsMins(Number(report.total_worked_seconds))
                return {
                    id: report.id,
                    module_name: report.module_name,
                    requirement_given: report.requirement_given,
                    requirement_given_date: report.requirement_given_date,
                    total_worked_seconds: Number(report.total_worked_seconds),
                    description: report.description,
                    report_date: report.report_date,
                    time_spent: `${String(hours).padStart(2, "0")}:${String(remainingMinutes).padStart(2, "0")}`,
                    checked: true,
                    index: ind
                }
            }))
            return response.data.data.daily_reports.reduce((acc: number, val: any) => acc + val.total_worked_seconds, 0)

        } catch (error) {
            console.error('error: ', error);
            return 0
        }
    }

    const onSubmit = async (values: ProjectReport) => {
        try {

            const date = typeof values.report_date === "string" ?
                moment.utc(moment(values.report_date, "DD-MM-YYYY")).format() :
                moment.utc(moment()).format()

            const response = await axiosInstance[values.id ? "put" : "post"](`/api/project_reports${values.id ? "/" + values.id : ""}`, {
                ...values,
                report_date: date,
                total_worked_seconds: ((Number(values.total_hours) * 3600) + (Number(values.total_mins) * 60)),
                daily_report_closed_ids: dailyReports.filter((el: DailyReport) => el.checked).map((report: DailyReport) => report.id)
            })
            toast.success(response.data.message)
            handleClose()
            getReports()

        } catch (error) {
            console.error('error: ', error);
        }
    }

    const handleDelete = async (ids: number[]) => {
        try {
            setDeleting(true)
            const response = await axiosInstance.delete(`/api/project_reports/${ids.length === 1 ? ids[0] : ""}`, {
                params: {
                    ids: ids.toString()
                }
            })
            toast.success(response.data.message)
            setSelected(selected.filter(_id => !ids.includes(_id)))
            setDeleting(false)
            getReports()
        } catch (error) {
            setDeleting(false)
            console.error('error: ', error);
        }
    }

    const handleClose = () => {
        setOpen(false)
        setReport({ ...initials })
    }

    useEffect(() => {
        getProjects()
        getUsers()
    }, [])

    useEffect(() => {
        setDailyReports([])
    }, [open])

    useEffect(() => {
        getReports()
    }, [searchText, filterProject, page, rowsPerPage, filterDate.end_date, filterDate.start_date, filterUser])

    return (
        <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }} color="initial">Project Report</Typography>
                <Divider orientation='vertical' flexItem variant='middle' />
                {
                    !filterDate.applied_filter &&
                    <MonthPicker
                        onChange={date => {
                            setFilterDate({ ...date, applied_filter: false })
                            setPage(0)
                        }}
                        value={filterDate}
                    />
                }
                {!admin && <Box sx={{ flexGrow: 1, display: "flex", justifyContent: "end", gap: 1 }}>
                    <DownloadButton url='/api/project_reports/generate'>Download Report</DownloadButton>
                    <Button startIcon={<PersonAddAlt1Outlined />} variant="contained" color="primary" onClick={e => setOpen(true)}>Add Report</Button>
                </Box>}
            </Box>
            <Box sx={{ mt: 2 }}>
                <Grid container spacing={3}>
                    {summary.charts &&
                        summary.charts.map((card, index) => (
                            <Grid key={card.request_name} size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 2.4 }}>
                                <Paper
                                    sx={{
                                        p: 2,
                                        borderRadius: "10px",
                                        // border: "1px solid #ebebeb",
                                        justifyContent: "start",
                                        textAlign: "left",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 2,
                                        justifiContent: "space-between"
                                    }}>
                                    <Stack sx={{ gap: 1, alignItems: "start", flexGrow: 1 }}>
                                        <Typography gutterBottom variant="h5" sx={{ fontWeight: 600, "& span": { fontSize: 14, fontWeight: 400, color: "text.secondary" } }}>{card.total_worked_seconds} <span> mins</span></Typography>
                                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{card.request_name}</Typography>
                                    </Stack>
                                    <Avatar sx={{ borderRadius: 2, bgcolor: alpha(colors[index], .2), color: colors[index] }}>{card.count}</Avatar>
                                </Paper>
                            </Grid>
                        ))
                    }
                </Grid>
            </Box>
            <Box sx={{ mt: 5, display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                <TextField
                    sx={{ "& input::placeholder": { fontSize: 14 } }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <Search sx={{ fontSize: 18 }} />
                            </InputAdornment>
                        )
                    }}
                    value={searchText}
                    onChange={(e) => {
                        setSerachText(e.target.value)
                        setPage(0)
                    }}
                    size="small"
                    placeholder="Search"
                />
                <Box sx={{ flexGrow: 1, display: "flex", justifyContent: "end", gap: 1, flexWrap: "wrap" }}>
                    {
                        admin &&
                        <Autocomplete
                            value={filterUser}
                            onChange={(event: any, newValue: User | null) => {
                                setFilterUser(newValue);
                                setPage(0)
                            }}
                            options={users}
                            getOptionLabel={(option: User) => option.employee_id + " - " + option.first_name + " " + (option.last_name || "")}
                            sx={{ width: 300 }}
                            renderInput={(params) => <TextField
                                {...params}
                                size='small'
                                label="Employee"
                            />}
                        />
                    }
                    {!!selected.length &&
                        <Button
                            variant="outlined"
                            startIcon={deleting ? <CircularProgress size={18} sx={{ color: "text.secondary" }} /> : <DeleteOutlined />}
                            disabled={deleting}
                            color="error"
                            onClick={async () => {
                                await handleDelete(selected)
                                setSelected([])
                            }}
                        >
                            Delete Selected ({selected.length})
                        </Button>
                    }
                    <TextField
                        sx={{ "& input::placeholder": { fontSize: 14 }, minWidth: 240 }}
                        size="small"
                        label="Project"
                        select
                        value={filterProject !== null ? filterProject : ""}
                        onChange={e => { setFilterProject(Number(e.target.value)); setPage(0) }}
                    >
                        <MenuItem value={0}>{"Show All"}</MenuItem>
                        {
                            projects.map((project: Project) => (
                                <MenuItem key={project.id} value={project.id}>{project.project_name}</MenuItem>
                            ))
                        }
                    </TextField>
                    <DateRangePicker
                        onChange={(e) => { setFilterDate({ ...e }); setPage(0) }}
                        value={filterDate.applied_filter ? [filterDate.start_date, filterDate.end_date] : []}
                    />
                </Box>
            </Box>
            <Box sx={{ mt: 2 }}>
                <TableContainer
                    className='scroll-bar'
                    component={Paper}
                    sx={{ maxHeight: { xs: 'calc(90vh - 205px)', md: 'calc(90vh - 120px)' }, borderRadius: 2 }}
                >
                    <Table stickyHeader sx={tableStyle}>
                        <TableHead>
                            <TableRow sx={tableHeadStyle}>
                                {
                                    !admin &&
                                    <TableCell padding='checkbox'>
                                        <Checkbox
                                            checked={reports.every(report => selected.includes(Number(report.id))) && selected.length > 0}
                                            onChange={(e) => {
                                                const checked = reports.every(report => selected.includes(Number(report.id)))
                                                checked ?
                                                    setSelected(selected => selected.filter(el => !reports.some(report => report.id === el))) :
                                                    setSelected(selected => [...selected, ...reports.map(report => Number(report.id))])
                                            }}
                                            sx={{ "& .MuiSvgIcon-root": { fill: "#fff" } }}
                                            size='small'
                                        />
                                    </TableCell>
                                }
                                <TableCell>Module Name</TableCell>
                                <TableCell align='center'>Req.Type</TableCell>
                                <TableCell>Req.Description</TableCell>
                                <TableCell>Report.Description</TableCell>
                                <TableCell align="center">Report Date</TableCell>
                                <TableCell align="center">Total Time (Hrs)</TableCell>
                                {!admin && <TableCell align="center">Action</TableCell>}
                            </TableRow>
                        </TableHead>
                        <TableBody className="scroll-bar">
                            {
                                loading ?
                                    <TableRow>
                                        <TableCell colSpan={!admin ? 10 : 8}>
                                            <Stack sx={{ height: "52vh", alignItems: "center", justifyContent: "center" }}>
                                                <Loader />
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                    :
                                    reports.length > 0 ?
                                        reports.map((report, index) => (
                                            <TableRow key={index}>
                                                {
                                                    !admin &&
                                                    <TableCell padding='checkbox'>
                                                        <Checkbox
                                                            checked={selected.includes(Number(report.id))}
                                                            onChange={(e) => {
                                                                (e.target.checked) ?
                                                                    setSelected([...selected, Number(report.id)]) :
                                                                    setSelected(selected.filter(id => id !== Number(report.id)))
                                                            }}
                                                            size='small'
                                                        />
                                                    </TableCell>
                                                }
                                                <TableCell sx={{ whiteSpace: "pre-line" }}>
                                                    <Typography variant="body2" color="initial">{report.module_name || "-"}</Typography>
                                                    <Typography variant="body2" sx={{ fontSize: 12 }} color="text.secondary">{report?.project?.project_name || "-"}</Typography>
                                                </TableCell>
                                                <TableCell align='center'>
                                                    <Typography component={"span"}
                                                        sx={{
                                                            whiteSpace: "nowrap",
                                                            fontSize: 12, py: .5, px: 1,
                                                            borderRadius: 1,
                                                            bgcolor: "success.main",
                                                            color: "#fff"
                                                        }}
                                                    >
                                                        {requestTypes[report.request_type]}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell sx={{ maxWidth: 200 }}>
                                                    <Typography variant="body1" sx={{ maxLines: 4 }}>{report.request_description}</Typography>
                                                </TableCell>
                                                <TableCell sx={{ maxWidth: 200 }}>
                                                    <Typography variant="body1" sx={{ maxLines: 4 }}>{report.report_description}</Typography>
                                                </TableCell>
                                                <TableCell align="center">{typeof report.report_date === "string" && moment(report.report_date).format("DD-MM-YYYY")}</TableCell>
                                                <TableCell align="center">
                                                    <Chip
                                                        size='small'
                                                        icon={<AccessTime sx={{ fontSize: 14 }} />}
                                                        sx={{ "& span": { fontSize: 11 }, "& svg": { fill: "#119816" } }}
                                                        label={`${String(report.total_hours).padStart(2, "0")}:${String(report.total_mins).padStart(2, "0")} hrs`}
                                                        variant="outlined"
                                                    />
                                                </TableCell>
                                                {!admin &&
                                                    <TableCell align="center">
                                                        <IconButton
                                                            onClick={e => {
                                                                setReport({
                                                                    ...report,
                                                                    report_date: typeof report.report_date === "string" ? moment(report.report_date).format("DD-MM-YYYY") : report.report_date
                                                                });
                                                                setOpen(true)
                                                            }}
                                                            size='small'
                                                            sx={{ color: "success.main" }}
                                                        >
                                                            <EditOutlined sx={{ fontSize: 20 }} />
                                                        </IconButton>
                                                        <IconButton onClick={e => handleDelete([Number(report.id)])} size='small' sx={{ color: "error.main", }}>
                                                            <DeleteOutlined sx={{ fontSize: 20 }} />
                                                        </IconButton>
                                                    </TableCell>
                                                }
                                            </TableRow>
                                        )) : <TableRow>
                                            <TableCell colSpan={!admin ? 10 : 8} sx={{ bgcolor: "#fff" }}>
                                                <EmptyBox title='No Reports available' sx={{ height: 350 }} />
                                            </TableCell>
                                        </TableRow>
                            }
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TablePagination
                                    page={page}
                                    showLastButton
                                    disabled={reports.length === 0}
                                    showFirstButton
                                    count={pageInfo.count || 0}
                                    sx={{ p: 0, borderBottom: 0, borderTop: "1px dotted #9b9b9b30", bgcolor: "#fff" }}
                                    rowsPerPage={rowsPerPage}
                                    rowsPerPageOptions={[10, 25, 50]}
                                    onRowsPerPageChange={(e) => {
                                        setPage(0)
                                        setRowsPerPage(Number(e.target.value))
                                    }}
                                    onPageChange={(e, page) => {
                                        setPage(page)
                                    }}
                                />
                            </TableRow>
                        </TableFooter>
                    </Table>
                </TableContainer>
            </Box>
            <Drawer
                open={open}
                anchor='right'
                onClose={() => setOpen(false)}
                sx={{ "& .MuiDrawer-paper": { width: { xs: "100%", md: 800 }, boxSizing: "border-box" } }}
            >
                <Stack
                    direction="row"
                    sx={{
                        px: { xs: 1.5, sm: 1.8 },
                        py: { xs: 0.5, sm: 1 },
                        minHeight: 50,
                        borderBottom: 1,
                        borderColor: 'divider',
                        justifyContent: 'end',
                        alignItems: 'center',
                        position: 'sticky',
                        top: 0,
                        left: 0,
                        zIndex: 1,
                        bgcolor: 'background.paper'
                    }}
                >
                    <Box sx={{ flexGrow: 1 }}>
                        <Typography sx={{ fontSize: { xs: 14, sm: 16 }, fontWeight: 600 }} color="#000">{report.id ? "Update" : "Add"} Project Report</Typography>
                    </Box>
                    <IconButton onClick={() => setOpen(false)} size="small">
                        <Close sx={{ fontSize: 22 }} />
                    </IconButton>
                </Stack>
                <Formik
                    initialValues={{ ...report }}
                    validationSchema={
                        Yup.object({
                            project_id: Yup.number().required("Project is required"),
                            module_name: Yup.string().required("Module name is required").max(100, "Module name is too long"),
                            report_date: Yup.string().required("Report date is required"),
                            request_type: Yup.number().required("Request type is required"),
                            request_description: Yup.string().required("Request description is required").max(250, "Request description is too long"),
                            report_description: Yup.string().required("Report description required").max(250, "Report description is too long"),
                            total_hours: Yup.number().required("Worked hrs is required"),
                            page_url: Yup.string().max(250, "Page url is too long"),
                            total_mins: Yup.number().test("total_mins", "Provide worked minutes", (value, ctx) => {
                                const { total_hours } = ctx.parent;
                                if (total_hours !== 0) return true
                                return Number(value) !== 0
                            }),
                        })
                    }
                    onSubmit={onSubmit}
                    enableReinitialize
                >
                    {({ isSubmitting, values, setFieldValue, handleChange }) => (
                        <Form>
                            <Box sx={{ p: 2, mt: 2 }}>
                                <Grid container spacing={2} sx={{ ".MuiFormLabel-asterisk": { color: "error.main" }, "& .MuiFormLabel-root": { fontSize: 13, color: "text.secondary", p: .5, display: "inline-block" }, "input::placeholder, textarea::placeholder": { fontSize: 14 } }}>
                                    <Grid size={{ xs: 12, md: 6 }}>
                                        <FormLabel htmlFor="project_id" required>Project Name</FormLabel>
                                        <Field
                                            component={FormikTextField}
                                            name="project_id"
                                            placeholder="Select Project"
                                            fullWidth
                                            onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
                                                handleChange(e)
                                                const total = await getCompletedDailyReports(Number(e.target.value), Number(values.request_type))
                                                const { remainingMinutes, hours } = secondsToHrsMins(total)
                                                setFieldValue("total_hours", hours)
                                                setFieldValue("total_mins", remainingMinutes)
                                            }}
                                            size="small"
                                            select
                                        >
                                            {
                                                projects.length > 0 ?
                                                    projects.map((project, index) => (
                                                        <MenuItem value={project.id} key={index}>{project.project_name}</MenuItem>
                                                    )) :
                                                    <MenuItem value={0} disableRipple>No Project Availeble</MenuItem>
                                            }
                                        </Field>
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 6 }}>
                                        <FormLabel htmlFor="module_name" required>Project Module</FormLabel>
                                        <Field
                                            component={FormikTextField}
                                            name="module_name"
                                            placeholder="Module Name"
                                            fullWidth
                                            size="small"
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 6 }} sx={{ ".rmdp-container": { width: 1, "& input": { boxSizing: "border-box", height: "40px !important" } } }}>
                                        <FormLabel htmlFor="requirement_date" required>Report Date</FormLabel>
                                        <br />
                                        <DatePicker
                                            format='DD-MM-YYYY'
                                            render={<InputIcon />}
                                            portal
                                            maxDate={new Date()}
                                            value={values.report_date}
                                            onChange={(value) => {
                                                setFieldValue("report_date", value ? value?.format() : "")
                                            }}
                                        />
                                        <Box sx={{ m: .5, "& span": { fontSize: 10, color: "error.main" } }}>
                                            <ErrorMessage name="report_date" component={"span"} />
                                        </Box>
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 6 }}>
                                        <FormLabel htmlFor="request_type" required>Request type</FormLabel>
                                        <Field
                                            component={FormikTextField}
                                            name="request_type"
                                            placeholder="Select Request type"
                                            select
                                            fullWidth
                                            onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
                                                handleChange(e)
                                                const total = await getCompletedDailyReports(Number(values.project_id), Number(e.target.value))
                                                const { remainingMinutes, hours } = secondsToHrsMins(total)
                                                setFieldValue("total_hours", hours)
                                                setFieldValue("total_mins", remainingMinutes)
                                            }}
                                            size="small"
                                        >
                                            {
                                                Object.keys(requestTypes).map((key, index) => (
                                                    <MenuItem value={key} key={index}>{requestTypes[key]}</MenuItem>
                                                ))
                                            }
                                        </Field>
                                    </Grid>
                                    <Grid size={{ xs: 12 }}>
                                        <FormLabel htmlFor="request_description" required>Request</FormLabel>
                                        <Field
                                            component={FormikTextField}
                                            name="request_description"
                                            placeholder="Enter Request Description"
                                            fullWidth
                                            multiline
                                            rows={4}
                                            size="small"
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12 }}>
                                        <FormLabel htmlFor="report_description" required>Description</FormLabel>
                                        <Field
                                            component={FormikTextField}
                                            name="report_description"
                                            placeholder="Enter Worked Description"
                                            fullWidth
                                            multiline
                                            rows={4}
                                            size="small"
                                        />
                                    </Grid>
                                    {
                                        dailyReports.length > 0 &&
                                        <Grid size={{ xs: 12 }}>
                                            <TableContainer sx={{ borderRadius: 2, border: 1, borderColor: "divider", boxShadow: "none" }}>
                                                <Table>
                                                    <TableHead sx={{ "& th": { backgroundColor: "background.default", fontSize: 12, p: 1, bgcolor: "#f5f5f5" } }}>
                                                        <TableRow>
                                                            <TableCell>
                                                                <Checkbox
                                                                    size='small'
                                                                    checked={!dailyReports.some(el => !el.checked)}
                                                                    onChange={() => {
                                                                        const isChecked = !dailyReports.some(el => !el.checked)
                                                                        let total = 0
                                                                        setDailyReports(dailyReports.map(el => {
                                                                            total += Number(el.total_worked_seconds)
                                                                            return { ...el, checked: !isChecked }
                                                                        }))
                                                                        setFieldValue("total_hours", isChecked ? 0 : Math.floor(total / 3600).toFixed(0))
                                                                        setFieldValue("total_mins", isChecked ? 0 : Math.floor((total % 3600) / 60).toFixed(0))
                                                                    }}
                                                                />
                                                            </TableCell>
                                                            <TableCell>Module Name</TableCell>
                                                            <TableCell>Description</TableCell>
                                                            <TableCell>Req.Date</TableCell>
                                                            <TableCell>Rep.Date</TableCell>
                                                            <TableCell>Time Spent</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody sx={{ "& td": { fontSize: 12, p: 1 } }}>
                                                        {
                                                            dailyReports.map((dailyReport, index) => (
                                                                <TableRow sx={{ "&:last-child td": { borderBottom: "0 !important" } }} key={dailyReport.id}>
                                                                    <TableCell padding='checkbox'>
                                                                        <Checkbox
                                                                            size='small'
                                                                            checked={dailyReport.checked}
                                                                            onChange={() => {
                                                                                const updated = [...dailyReports]
                                                                                updated[index].checked = !updated[index].checked
                                                                                const total = updated.filter(el => el.checked).reduce((acc, el) => acc + Number(el.total_worked_seconds), 0)
                                                                                const { remainingMinutes, hours } = secondsToHrsMins(total)
                                                                                setFieldValue("total_hours", hours)
                                                                                setFieldValue("total_mins", remainingMinutes)
                                                                                setDailyReports([...updated])
                                                                            }}
                                                                        />
                                                                    </TableCell>
                                                                    <TableCell>{dailyReport.module_name}</TableCell>
                                                                    <TableCell sx={{ maxWidth: 200, whiteSpace: "pre-line", fontSize: 12 }}>{dailyReport.description}</TableCell>
                                                                    <TableCell>{moment(dailyReport.requirement_given_date).format("DD-MM-YYYY")}</TableCell>
                                                                    <TableCell>{moment(dailyReport.report_date).format("DD-MM-YYYY")}</TableCell>
                                                                    <TableCell>{dailyReport.time_spent} Hrs</TableCell>
                                                                </TableRow>
                                                            ))
                                                        }
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </Grid>
                                    }
                                    <Grid size={{ xs: 12 }}>
                                        <FormLabel htmlFor="total_hours" required>Worked Hours</FormLabel>
                                        <Box sx={{
                                            display: "flex", gap: 1, alignItems: "center", "& input": {
                                                '&::-webkit-outer-spin-button': { WebkitAppearance: 'none', m: 0 },
                                                '&::-webkit-inner-spin-button': { WebkitAppearance: 'none', m: 0 },
                                                '&[type=number]': { MozAppearance: 'textfield' }
                                            }
                                        }}>
                                            <Field
                                                component={FormikTextField}
                                                name="total_hours"
                                                placeholder="Enter hours"
                                                sx={{ width: 180 }}
                                                inputProps={{ min: 0, max: 720 }}
                                                slotProps={{
                                                    input: {
                                                        endAdornment: <InputAdornment position="end">
                                                            <Typography variant="body2" color="text.secondary">hrs</Typography>
                                                        </InputAdornment>,
                                                    },
                                                }}
                                                type="number"
                                                size="small"
                                                onBlur={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                    setFieldValue("total_hours", Number(e.target.value).toFixed(0))
                                                }}
                                            />
                                            <Field
                                                component={FormikTextField}
                                                name="total_mins"
                                                inputProps={{ min: 0, max: 60 }}
                                                sx={{ width: 180 }}
                                                placeholder="Enter mins"
                                                fullWidth
                                                onBlur={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                    setFieldValue("total_mins", Number(e.target.value).toFixed(0))
                                                }}
                                                slotProps={{
                                                    input: {
                                                        endAdornment: <InputAdornment position="end">
                                                            <Typography variant="body2" color="text.secondary">mins</Typography>
                                                        </InputAdornment>,
                                                    },
                                                }}
                                                type="number"
                                                size="small"
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid size={{ xs: 12 }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, justifyContent: "end" }}>
                                            <Button variant="outlined" color='error' onClick={handleClose} >Cancel</Button>
                                            <Button type="submit" variant="contained" disabled={isSubmitting}>Submit</Button>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                        </Form>
                    )}
                </Formik>
            </Drawer>
        </Box>
    )
}

export default ProjectReport

const initials = {
    id: 0,
    project_id: "",
    module_name: "",
    report_date: new Date(),
    request_type: 1,
    request_description: "",
    report_description: "",
    total_worked_seconds: 0,
    total_hours: 0,
    total_mins: 0,
}

const charts = Object.keys(requestTypes).map((key: any) => {
    return {
        request_type: 1,
        request_name: requestTypes[key],
        total_worked_seconds: 0,
        count: 0
    }
})