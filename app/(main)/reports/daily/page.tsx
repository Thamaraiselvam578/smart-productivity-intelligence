
"use client"

import React, { useEffect, useState } from 'react'
import {
    Box, IconButton, Typography, Checkbox, TableContainer, Table, TableHead, TableCell, TableRow, TableBody,
    MenuItem, Stack, InputAdornment, TextField, Chip,
    FormLabel, Divider, Drawer, TableFooter, TablePagination, Button, Grid, Paper, Tooltip, Autocomplete, LinearProgress, CircularProgress,
} from '@mui/material'
import moment from 'moment'
import { PersonAddAlt1Outlined, FileDownloadOutlined, Search, AccessTime, Close, EditOutlined, DeleteOutlined, ExtensionOff, OpenInNew } from '@mui/icons-material';
import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as Yup from 'yup'
import { TextField as FormikTextField, Autocomplete as FormikAutocomplete } from 'formik-mui'
import { axiosInstance } from '@/utils/apiUtils';
import toast from 'react-hot-toast';
import type { Value } from 'react-multi-date-picker';
import MonthPicker from '@/components/month-picker';
import { tableHeadStyle, tableStyle } from '../styles';
import Loader from '@/components/loader';
import EmptyBox from '@/components/empty';
import DateRangePicker from '@/components/date-range-picker';
import DatePicker from 'react-multi-date-picker';
import InputIcon from 'react-multi-date-picker/components/input_icon';
import TimePicker from "react-time-picker";
import 'react-time-picker/dist/TimePicker.css';
import 'react-clock/dist/Clock.css';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DownloadButton from '@/components/download-button';
import { useAuth } from '@/hooks/use-auth';

type Props = {}

type DailyReport = {
    id?: number;
    project?: Project;
    project_id: number | string;
    module_name: string;
    sub_module_name?: string;
    page_url?: string;
    requirement_type: number;
    requirement_given?: any;
    requirement_given_date: Value | Date;
    total_worked_seconds: number;
    description: string;
    deviation_reason?: string;
    development_type?: string;
    status: number;
    completed_percent: number;
    used_in_project?: boolean;
    report_date: Value | Date;
    user?: any;
    user_id?: number;
    task_id?: number | string | null;
    task?: { id: number; title: string; status: string } | null;
    created_at?: Date;
    updated_at?: Date;
    time_spent?: string;
}

type Project = {
    id: number;
    project_name: string;
    project_description: string;
}

const secondsToMinutes = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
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

const DailyReport = (props: Props) => {
    const { admin } = useAuth()
    const [open, setOpen] = React.useState(false);
    const [loading, setLoading] = useState(false);
    const [filterProject, setFilterProject] = useState<Number | null>(null)
    const [projects, setProjects] = useState<Project[]>([])
    const [assignedTasks, setAssignedTasks] = useState<any[]>([])
    const [reports, setReports] = useState<DailyReport[]>([])
    const [report, setReport] = useState<DailyReport>({ ...initials })
    const [searchText, setSerachText] = useState("")
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [pageInfo, setPageInfo] = useState<any>({});
    const [selected, setSelected] = useState<number[]>([])
    const [users, setUsers] = useState<any[]>([])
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

    const getUsers = async () => {
        try {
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

            if (admin && response.data.data.users.length > 0) {
                setFilterUser(response.data.data.users[0])
            }
        } catch (error) {
            setLoading(false)
            console.error('error: ', error);
        }
    }
    const getReports = async () => {
        try {
            if (admin && !filterUser) return
            setLoading(true)
            const response = await axiosInstance.get('/api/daily_reports', {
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
            setReports(response.data.data.daily_reports.map((report: DailyReport) => {
                const { hours, remainingMinutes } = secondsToHrsMins(Number(report.total_worked_seconds))
                return {
                    ...report,
                    time_spent: `${String(hours).padStart(2, "0")}:${String(remainingMinutes).padStart(2, "0")}`
                }
            }))

            setPageInfo({ count: response.data.data.total })
            setLoading(false)
        } catch (error) {
            setLoading(false)
            console.error('error: ', error);
        }
    }

    const onSubmit = async (values: DailyReport) => {
        try {

            const updatedValues = {
                ...values,
                report_date: typeof values.report_date === "string" ? moment.utc(values.report_date, "DD-MM-YYYY").format() : new Date(),
                requirement_given_date: typeof values.requirement_given_date === "string" ? moment.utc(values.requirement_given_date, "DD-MM-YYYY").format() : new Date(),
                total_worked_seconds: moment.duration(values.time_spent + ":00").asSeconds(),
                requirement_given_by: values.requirement_given.id,
                task_id: values.task_id ? Number(values.task_id) : null
            }

            const response = await axiosInstance[values.id ? "put" : "post"](`/api/daily_reports${values.id ? "/" + values.id : ""}`, updatedValues)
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
            const response = await axiosInstance.delete(`/api/daily_reports/${ids.length === 1 ? ids[0] : ""}`, {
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
        axiosInstance.get('/api/tasks', { params: { limit: 0 } })
            .then((res) => setAssignedTasks(res.data?.data?.tasks || []))
            .catch(() => {})
    }, [])

    useEffect(() => {
        getReports()
    }, [searchText, filterProject, page, rowsPerPage, filterDate.end_date, filterDate.start_date, filterUser])

    return (
        <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }} color="initial">Daily Report</Typography>
                <Divider orientation='vertical' flexItem variant='middle' />
                {
                    !filterDate.applied_filter &&
                    <MonthPicker
                        onChange={date => { setFilterDate({ ...date, applied_filter: false }); setPage(0) }}
                        value={filterDate}
                    />
                }
                {!admin &&
                    <Box sx={{ flexGrow: 1, display: "flex", justifyContent: "end", gap: 1 }}>
                        <DownloadButton url={`/api/daily_reports/generate`}>
                            Download Report
                        </DownloadButton>
                        <Button startIcon={<PersonAddAlt1Outlined />} variant="contained" color="primary" onClick={e => setOpen(true)}>Add Report</Button>
                    </Box>
                }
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
                    onChange={(e) => { setSerachText(e.target.value); setPage(0) }}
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
                            color="error"
                            startIcon={deleting ? <CircularProgress size={18} sx={{ color: "text.secondary" }} /> : <DeleteOutlined />}
                            disabled={deleting}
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
                    component={Paper}
                    className='scroll-bar'
                    sx={{ borderRadius: 2 }}>
                    <Table stickyHeader sx={tableStyle}>
                        <TableHead>
                            <TableRow sx={tableHeadStyle}>
                                {!admin &&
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
                                <TableCell>Description</TableCell>
                                <TableCell align='center'>Requirement  Type</TableCell>
                                <TableCell align='center'>Given By</TableCell>
                                <TableCell>Given Date</TableCell>
                                <TableCell>Reported On</TableCell>
                                <TableCell align='center'>Status</TableCell>
                                <TableCell align='center'>Total Time (Hrs)</TableCell>
                                <TableCell align='center'>Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody className="scroll-bar">
                            {
                                loading ?
                                    <TableRow>
                                        <TableCell colSpan={10}>
                                            <Stack sx={{ height: "62vh", alignItems: "center", justifyContent: "center" }}>
                                                <Loader />
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                    :
                                    reports.length > 0 ?
                                        reports.map((report, index) => (
                                            <TableRow key={index}>
                                                {!admin &&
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
                                                <TableCell sx={{ maxWidth: 130, whiteSpace: "pre-line" }}>
                                                    <Typography variant="body2" color="initial">{report.module_name || "-"}</Typography>
                                                    <Typography variant="body2" sx={{ fontSize: 12 }} color="text.secondary">{report?.project?.project_name || "-"}</Typography>
                                                </TableCell>
                                                <TableCell sx={{ maxWidth: 200, whiteSpace: "pre-line" }}>
                                                    <Typography variant="body2" sx={{ maxLines: 4 }}>{report.description}</Typography>
                                                </TableCell>
                                                <TableCell align='center'>{requestTypes[report.requirement_type]}</TableCell>
                                                <TableCell align='center'>{report.requirement_given.first_name} {report.requirement_given.last_name}</TableCell>
                                                <TableCell>{typeof report.requirement_given_date === "string" ? moment(report.requirement_given_date).format("DD-MM-YYYY") : ""}</TableCell>
                                                <TableCell>{typeof report.report_date === "string" ? moment(report.report_date).format("DD-MM-YYYY") : ""}</TableCell>
                                                <TableCell align='center'>
                                                    <Typography sx={{ display: "inline-flex", fontSize: '10px', color: '#fff', lineHeight: '18px', backgroundColor: report.status === 3 ? 'success.main' : report.status === 2 ? "error.main" : "info.main", px: 1, py: .3, borderRadius: '2px' }}>{report.status === 3 ? 'Completed' : report.status === 2 ? "On Hold" : "Inprogress"}</Typography>
                                                </TableCell>
                                                <TableCell align='center'>
                                                    <Chip size='small' icon={<AccessTime sx={{ fontSize: 14 }} />} sx={{ "& span": { fontSize: 11 }, "& svg": { fill: "#119816" } }} label={report.time_spent} variant="outlined" />
                                                </TableCell>
                                                <TableCell align='right'>

                                                    {!admin ?
                                                        <>
                                                            {
                                                                report.status !== 3 &&
                                                                <Tooltip arrow placement='top' title="Continue Report">
                                                                    <IconButton
                                                                        size='small'
                                                                        sx={{ color: "warning.main" }}
                                                                        onClick={e => {
                                                                            setReport({
                                                                                ...report,
                                                                                id: 0,
                                                                                report_date: moment().format("DD-MM-YYYY"),
                                                                                requirement_given_date: typeof report.requirement_given_date === "string" ? moment(report.requirement_given_date).format("DD-MM-YYYY") : moment().format("DD-MM-YYYY"),
                                                                                project_id: report.project?.id || "",
                                                                                time_spent: "00:00",
                                                                                description: "",
                                                                                deviation_reason: "",
                                                                            });
                                                                            setOpen(true)
                                                                        }}
                                                                    >
                                                                        <ContentCopyOutlinedIcon sx={{ fontSize: 20 }} />
                                                                    </IconButton>
                                                                </Tooltip>
                                                            }
                                                            <IconButton
                                                                size='small'
                                                                sx={{ color: "success.main" }}
                                                                onClick={e => {
                                                                    setReport({
                                                                        ...report,
                                                                        report_date: typeof report.report_date === "string" ? moment(report.report_date).format("DD-MM-YYYY") : moment().format("DD-MM-YYYY"),
                                                                        requirement_given_date: typeof report.requirement_given_date === "string" ? moment(report.requirement_given_date).format("DD-MM-YYYY") : moment().format("DD-MM-YYYY"),
                                                                        project_id: report.project?.id || "",
                                                                        task_id: report.task_id || ""
                                                                    });
                                                                    setOpen(true)
                                                                }}
                                                            >
                                                                <EditOutlined sx={{ fontSize: 20 }} />
                                                            </IconButton>
                                                            <IconButton onClick={e => handleDelete([Number(report.id)])} size='small' sx={{ color: "error.main", }}>
                                                                <DeleteOutlined sx={{ fontSize: 20 }} />
                                                            </IconButton>
                                                        </>
                                                        : <IconButton
                                                            onClick={e => {
                                                                setReport({
                                                                    ...report,
                                                                    report_date: typeof report.report_date === "string" ? moment(report.report_date).format("DD-MM-YYYY") : moment().format("DD-MM-YYYY"),
                                                                    requirement_given_date: typeof report.requirement_given_date === "string" ? moment(report.requirement_given_date).format("DD-MM-YYYY") : moment().format("DD-MM-YYYY"),
                                                                    project_id: report.project?.id || ""
                                                                });
                                                                setOpen(true)
                                                            }} size='small' sx={{ color: "primary.main", }}>
                                                            <OpenInNew sx={{ fontSize: 20 }} />
                                                        </IconButton>
                                                    }
                                                </TableCell>
                                            </TableRow>
                                        )) :
                                        <TableRow>
                                            <TableCell colSpan={10} sx={{ bgcolor: "#fff" }}>
                                                <EmptyBox title='No Reports available' sx={{ height: 400 }} />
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
                anchor="right"
                onClose={() => setOpen(false)}
                sx={{ "& .MuiDrawer-paper": { width: { xs: "100%", md: admin ? 500 : 800 } } }}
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
                        {
                            admin ? <Typography sx={{ fontSize: { xs: 14, sm: 16 }, fontWeight: 600 }} color="#000">Report - {filterUser?.employee_id}</Typography> :
                                <Typography sx={{ fontSize: { xs: 14, sm: 16 }, fontWeight: 600 }} color="#000">{report.id ? "Edit" : "Add"} Daily Report</Typography>
                        }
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
                            module_name: Yup.string().required("Module name is required").max(50, "Module name is too long"),
                            sub_module_name: Yup.string().max(50, "Sub module name is too long"),
                            requirement_given: Yup.object().required("Requirement given by is required"),
                            requirement_given_date: Yup.string().required("Requirement date is required"),
                            report_date: Yup.string().required("Report date is required"),
                            requirement_type: Yup.number().required("Requirement type is required"),
                            description: Yup.string().required("Work description is required").max(500, "Work description is too long"),
                            deviation_reason: Yup.string().max(500, "Deviation reason is too long"),
                            completed_percent: Yup.number().required("Completed Percent is required").min(1, "Completed Percent is required").max(100, "Completed Percent is must be lesser than 100%"),
                            status: Yup.number().required("Status is required"),
                            time_spent: Yup.string().required("Total time is required").test("time", "Total time is required", (value) => value !== "00:00"),
                        })
                    }
                    onSubmit={onSubmit}
                >
                    {({ touched, errors, handleChange, setFieldValue, values }) => (
                        <Form>
                            <Box sx={{ p: 2, mt: 2 }}>
                                {
                                    admin ?
                                        <Grid container spacing={3} sx={{ ".MuiFormLabel-asterisk": { color: "error.main" }, "& .MuiFormLabel-root": { fontSize: 13, color: "text.secondary", p: .5, display: "inline-block" }, "input::placeholder, textarea::placeholder": { fontSize: 14 } }}>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="project_id">Project Name</FormLabel>
                                                <Typography variant="body1" color="initial" sx={{ ml: .5 }}>{report.project?.project_name}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="module_name">Project Module</FormLabel>
                                                <Typography variant="body1" color="initial" sx={{ ml: .5 }}>{report.module_name}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="sub_module_name">Sub Module</FormLabel>
                                                <Typography variant="body1" color="initial" sx={{ ml: .5 }}>{report.sub_module_name || "-"}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="requirement_type">Requirement type</FormLabel>
                                                <Typography variant="body1" color="initial" sx={{ ml: .5 }}>{requestTypes[report.requirement_type]}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="requirement_given">Requirement given by</FormLabel>
                                                <Typography variant="body1" color="initial" sx={{ ml: .5 }}>{report.requirement_given?.first_name}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }} sx={{ ".rmdp-container": { width: 1, "& input": { boxSizing: "border-box", height: "40px !important" } } }}>
                                                <FormLabel htmlFor="requirement_given_date">Requirement given on</FormLabel>
                                                <Typography variant="body1" color="initial" sx={{ ml: .5 }}>{typeof values?.report_date === "string" ? moment(values?.report_date, "DD-MM-YYYY").format("DD-MM-YYYY") : moment().format("DD-MM-YYYY")}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }} sx={{ ".rmdp-container": { width: 1, "& input": { boxSizing: "border-box", height: "40px !important" } } }}>
                                                <FormLabel htmlFor="report_date">Reported on</FormLabel>
                                                <Typography variant="body1" color="initial" sx={{ ml: .5 }}>{typeof values?.report_date === "string" ? moment(values?.report_date, "DD-MM-YYYY").format("DD-MM-YYYY") : moment().format("DD-MM-YYYY")}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="time_spent" >Total time (in hrs)</FormLabel>
                                                <Typography variant="body1" color="initial" sx={{ ml: .5, "& span": { fontSize: 11, color: "text.secondary" } }}>{String(values?.time_spent).split(":")[0]} <span>hrs </span>{String(values?.time_spent).split(":")[1]} <span>mins</span></Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12 }}>
                                                <FormLabel htmlFor="description">Description</FormLabel>
                                                <Typography variant="body1" color="initial" sx={{ ml: .5 }}>{values?.description}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12 }}>
                                                <FormLabel htmlFor="deviation_reason">Reason for deviation</FormLabel>
                                                <Typography variant="body1" color="initial" sx={{ ml: .5 }}>{values?.deviation_reason || "-"}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="status" >Status</FormLabel> <br />
                                                <Typography sx={{ display: "inline-flex", fontSize: '13px', color: '#fff', lineHeight: '24px', backgroundColor: values.status === 3 ? 'success.main' : values.status === 2 ? "error.main" : "info.main", px: 2, py: .3, borderRadius: '4px' }}>{values.status === 3 ? 'Completed' : values.status === 2 ? "On Hold" : "Inprogress"}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="completed_percent">Completion Percentage</FormLabel>
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                    <LinearProgress variant="determinate" sx={{ flexGrow: 1, "& .MuiLinearProgress-bar": { borderRadius: "20px" }, height: 8, borderRadius: "20px", mt: .5 }} color="success" value={Number(values.completed_percent)} />
                                                    <Typography variant="body1" color="initial" sx={{ ml: .5, fontSize: 12 }}>{values?.completed_percent}%</Typography>
                                                </Box>
                                            </Grid>
                                            <Grid size={{ xs: 12 }}>
                                                <FormLabel htmlFor="page_url" >Page url</FormLabel>
                                                <Typography variant="body1" color="initial" sx={{ ml: .5 }}>{values?.page_url || "-"}</Typography>
                                            </Grid>
                                            <Grid size={{ xs: 4 }}>
                                                <Button
                                                    variant="outlined"
                                                    color='error'
                                                    onClick={e => {
                                                        setOpen(false)
                                                        setReport({ ...initials })
                                                    }}
                                                >
                                                    Cancel
                                                </Button>
                                            </Grid>
                                            {!admin && <Grid size={{ xs: 8 }}>
                                                {<Box sx={{ display: "flex", alignItems: "center", gap: 1, justifyContent: "end" }}>
                                                    <Button type="submit" variant="contained">Submit</Button>
                                                </Box>}
                                            </Grid>}
                                        </Grid> :
                                        <Grid container spacing={3} sx={{ ".MuiFormLabel-asterisk": { color: "error.main" }, "& .MuiFormLabel-root": { fontSize: 13, color: "text.secondary", p: .5, display: "inline-block" }, "input::placeholder, textarea::placeholder": { fontSize: 14 } }}>
                                            <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                                                <FormLabel htmlFor="project_id" required>Project Name</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="project_id"
                                                    placeholder="Select Project"
                                                    fullWidth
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
                                            <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                                                <FormLabel htmlFor="module_name" required>Project Module</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="module_name"
                                                    placeholder="Module Name"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                                                <FormLabel htmlFor="sub_module_name">Sub Module</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="sub_module_name"
                                                    placeholder="Sub Module Name (Optional)"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, md: 6 }}>
                                                <FormLabel htmlFor="requirement_type" required>Requirement type</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="requirement_type"
                                                    placeholder="Select Request type"
                                                    select
                                                    fullWidth
                                                    size="small"
                                                >
                                                    {
                                                        Object.keys(requestTypes).map((key, index) => (
                                                            <MenuItem value={key} key={index}>{requestTypes[key]}</MenuItem>
                                                        ))
                                                    }
                                                </Field>
                                            </Grid>
                                            <Grid size={{ xs: 6 }}>
                                                <FormLabel htmlFor="requirement_given" required>Requirement given by</FormLabel>
                                                <Field
                                                    name="requirement_given"
                                                    component={FormikAutocomplete}
                                                    options={users}
                                                    disableClearable
                                                    onChange={(e: any, value: { id: number, name: string }) => {
                                                        handleChange({ ...e, target: { ...e.target, name: "requirement_given", value: value } })
                                                    }}
                                                    size="small"
                                                    getOptionLabel={(option: any) => `${option.first_name}${option.last_name ? " " + option.last_name : ""}`}
                                                    style={{ width: "100%" }}
                                                    renderInput={(params: any) => (
                                                        <TextField
                                                            {...params}
                                                            name="requirement_given"
                                                            error={touched['requirement_given'] && !!errors['requirement_given']}
                                                            helperText={(touched['requirement_given'] && !!errors['requirement_given']) && errors['requirement_given']}
                                                            placeholder='Select Requirement given by'
                                                            variant="outlined"
                                                        />
                                                    )}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, md: 6, lg: 4 }} sx={{ ".rmdp-container": { width: 1, "& input": { boxSizing: "border-box", height: "40px !important" } } }}>
                                                <FormLabel htmlFor="requirement_given_date" required>Requirement given on</FormLabel>
                                                <br />
                                                <DatePicker
                                                    format='DD-MM-YYYY'
                                                    render={<InputIcon />}
                                                    portal
                                                    placeholder="Choose Requirement given date"
                                                    maxDate={new Date()}
                                                    value={values.requirement_given_date}
                                                    onChange={(value) => {
                                                        if (value) {
                                                            setFieldValue("requirement_given_date", value ? value?.format() : "")
                                                        }
                                                    }}
                                                />
                                                <Box sx={{ m: .5, "& span": { fontSize: 10, color: "error.main" } }}>
                                                    <ErrorMessage name="requirement_given_date" component={"span"} />
                                                </Box>
                                            </Grid>
                                            <Grid size={{ xs: 12, md: 6, lg: 4 }} sx={{ ".rmdp-container": { width: 1, "& input": { boxSizing: "border-box", height: "40px !important" } } }}>
                                                <FormLabel htmlFor="report_date" required>Reported on</FormLabel>
                                                <br />
                                                <DatePicker
                                                    format='DD-MM-YYYY'
                                                    render={<InputIcon />}
                                                    portal
                                                    placeholder="Choose Reported date"
                                                    maxDate={new Date()}
                                                    value={values.report_date}
                                                    onChange={(value) => {
                                                        if (value) {
                                                            setFieldValue("report_date", value ? value?.format() : "")
                                                        }
                                                    }}
                                                />
                                                <Box sx={{ m: .5, "& span": { fontSize: 10, color: "error.main" } }}>
                                                    <ErrorMessage name="report_date" component={"span"} />
                                                </Box>
                                            </Grid>
                                            <Grid size={{ xs: 6, lg: 4 }}>
                                                <FormLabel htmlFor="time_spent" required>Total time (in hrs)</FormLabel>
                                                <Box sx={{ borderColor: `${(touched.requirement_given && !!errors.requirement_given) ? "error.main" : "#c4c4c4"} !important`, "&:hover, &:focus-within": { borderColor: `#000` }, ...timePickerStyles }}>
                                                    <TimePicker
                                                        clearIcon={false}
                                                        clockIcon={false}
                                                        format='HH:mm'
                                                        disableClock
                                                        maxDetail={"minute"}
                                                        hourPlaceholder='00'
                                                        minutePlaceholder='00'
                                                        onChange={time => {
                                                            if (time) {
                                                                setFieldValue("time_spent", time)
                                                            }
                                                        }}
                                                        value={values.time_spent}
                                                    />
                                                </Box>
                                                <Box sx={{ m: .5, "& span": { fontSize: 10, color: "error.main" } }}>
                                                    <ErrorMessage name="time_spent" component={"span"} />
                                                </Box>
                                            </Grid>
                                            <Grid size={{ xs: 6 }}>
                                                <FormLabel htmlFor="description" required>Description</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="description"
                                                    multiline
                                                    rows={4}
                                                    placeholder="Enter description of requirement and work done"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 6 }}>
                                                <FormLabel htmlFor="deviation_reason">Reason for deviation</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="deviation_reason"
                                                    multiline
                                                    rows={4}
                                                    placeholder="Enter reason for deviation"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 6, md: 4, lg: 3 }}>
                                                <FormLabel htmlFor="status" required>Status</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="status"
                                                    placeholder="Select task status"
                                                    fullWidth
                                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                        setFieldValue("status", e.target.value)
                                                        if (Number(e.target.value) === 3) {
                                                            setFieldValue("completed_percent", 100)
                                                        }
                                                    }}
                                                    size="small"
                                                    select
                                                >
                                                    <MenuItem value={1}>Inprogress</MenuItem>
                                                    <MenuItem value={2}>On Hold</MenuItem>
                                                    <MenuItem value={3}>Completed</MenuItem>
                                                </Field>
                                            </Grid>
                                            <Grid size={{ xs: 6, md: 4, lg: 3 }}>
                                                <FormLabel htmlFor="completed_percent">Completion Percentage</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="completed_percent"
                                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                        setFieldValue("completed_percent", Number(e.target.value).toFixed(0))
                                                    }}
                                                    placeholder="Completion Percentage"
                                                    fullWidth
                                                    slotProps={{
                                                        input: {
                                                            endAdornment: <InputAdornment position="end">
                                                                <Typography variant="body2" color="text.secondary">%</Typography>
                                                            </InputAdornment>,
                                                        },
                                                    }}
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, md: 6 }}>
                                                <FormLabel htmlFor="page_url" >Page url</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="page_url"
                                                    placeholder="Page url (Optional)"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, md: 6 }}>
                                                <FormLabel htmlFor="task_id">Linked Task (Optional)</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="task_id"
                                                    fullWidth
                                                    size="small"
                                                    select
                                                >
                                                    <MenuItem value="">None</MenuItem>
                                                    {assignedTasks
                                                        .filter((t) => !values.project_id || Number(t.project_id) === Number(values.project_id))
                                                        .map((t) => (
                                                            <MenuItem key={t.id} value={t.id}>
                                                                #{t.id} {t.title} ({t.status})
                                                            </MenuItem>
                                                        ))}
                                                </Field>
                                            </Grid>
                                            <Grid size={{ xs: 4 }}>
                                                <Button
                                                    variant="outlined"
                                                    color='error'
                                                    onClick={e => {
                                                        setOpen(false)
                                                        setReport({ ...initials })
                                                    }}
                                                >
                                                    Cancel
                                                </Button>
                                            </Grid>
                                            <Grid size={{ xs: 8 }}>
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, justifyContent: "end" }}>
                                                    {/* <Button type="reset" variant="outlined">Cancel</Button> */}
                                                    <Button type="submit" variant="contained">Submit</Button>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                }
                            </Box>
                        </Form>
                    )}
                </Formik>
            </Drawer>
        </Box >
    )
}

export default DailyReport

const initials = {
    id: 0,
    project_id: "",
    module_name: "",
    sub_module_name: "",
    page_url: "",
    requirement_type: 1,
    requirement_given: null,
    requirement_given_date: moment().format("DD-MM-YYYY"),
    total_worked_seconds: 0,
    description: "",
    deviation_reason: "",
    development_type: "",
    status: 1,
    completed_percent: 0,
    report_date: moment().format("DD-MM-YYYY"),
    time_spent: "00:00",
    task_id: "",
}

const timePickerStyles = {
    px: 1,
    display: "flex",
    alignItems: "center",
    borderRadius: 1,
    border: 1,
    maxWidth: 332,
    mb: 1,
    "& .react-time-picker__inputGroup span, & .react-time-picker__inputGroup input": { fontFamily: `var(--font-geist-sans) !important`, fontSize: "13px !important" },
    "& .react-time-picker__inputGroup": { minWidth: 0 },
    "& .react-time-picker__button": { display: "none" },
    "& .react-time-picker__wrapper": { height: '38px', border: "0px !important", "& input, & span": { fontSize: 13, fontWeight: 500, outline: "none" } },
    ".react-time-picker__inputGroup__input": { minWidth: 17 },
    "& .react-time-picker__inputGroup__divider": { mr: .5 },
    "& .react-time-picker__inputGroup__minute": { minWidth: { xs: "0", md: `calc(350px - 30px)` } }
}