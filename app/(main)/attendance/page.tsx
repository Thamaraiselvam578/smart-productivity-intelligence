
"use client"

import React, { useEffect, useMemo, useState } from 'react'
import {
    Box, IconButton, Typography, TableContainer, Table, TableHead, TableCell, TableRow, TableBody, Paper, Chip, Divider, TableFooter,
    TablePagination, Button, Grid, Stack, Alert, AlertTitle, TextField, MenuItem, Autocomplete, Menu, ListItemIcon, FormLabel, SxProps, InputAdornment
} from '@mui/material'
import moment from 'moment'
import {
    FileDownloadOutlined, AccessTime, WarningAmberRounded, EditOutlined, MoreVert, Logout, EventRounded, CalendarMonthOutlined, Person2Outlined,
} from '@mui/icons-material';
import Timer from '@/components/timer';
import { axiosInstance } from '@/utils/apiUtils';
import { ErrorMessage, Form, Formik } from 'formik';
import Loader from '@/components/loader';
import MonthPicker from '@/components/month-picker';
import { useAuth } from '@/hooks/use-auth';
import Popup from '@/components/popup';
import ModalBox from '@/components/modal';
import DatePicker from "react-multi-date-picker";
import TimePicker from "react-multi-date-picker/plugins/time_picker";
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import EmptyBox from '@/components/empty';

type ClockIn = {
    id: number,
    user: any,
    attendance_date: Date,
    in_time: Date,
    out_time: Date,
    clocked_seconds: number,
    on_time: Boolean,
    created_at?: Date,
    updated_at?: Date,
    status: number,
    weekend?: Boolean
}

const EditForm = ({ initialValues, onClose }: { initialValues: ClockIn, onClose: Function }) => {

    const onSubmit = async (values: any) => {
        try {
            const response = await axiosInstance[!!initialValues.id ? "put" : "post"](`/api/attendance${!!initialValues.id ? ("/" + initialValues.id) : ""}`, {
                ...values,
                user_id: values.user.id,
                in_time: moment.utc(moment(values.in_time, "YYYY-MM-DD hh:mm:ss A")).format(),
                out_time: values.out_time ? moment.utc(moment(values.out_time, "YYYY-MM-DD hh:mm:ss A")).format() : null,
            })
            onClose(true)
            toast.success(response.data.message)
        } catch (error: any) {
            console.error('error: ', error);
        }
    }

    return <Formik
        initialValues={{
            ...initialValues,
            in_time: initialValues.in_time ? moment(initialValues.in_time).format("YYYY-MM-DD hh:mm:ss A") : null,
            out_time: initialValues.out_time ? moment(initialValues.out_time).format("YYYY-MM-DD hh:mm:ss A") : null
        }}
        validationSchema={Yup.object().shape({
            in_time: Yup.string().required("In Time is required"),
            out_time: Yup.string().required("Out Time is required").test("out_time", "Out Time must be greater than In Time", (value, context) => {
                const { in_time } = context.parent;
                return moment(moment(value, "YYYY-MM-DD hh:mm:ss A").format("HH:mm:ss"), "HH:mm:ss").isAfter(moment(moment(in_time, "YYYY-MM-DD hh:mm:ss A").format("HH:mm:ss"), "HH:mm:ss"));
            }),
        })}
        onSubmit={onSubmit}
    >
        {
            ({ values, isSubmitting, errors, setFieldValue }) => (
                <Form>
                    <Grid container spacing={2} sx={{ ".MuiFormLabel-asterisk": { color: "error.main" }, "& .MuiFormLabel-root": { fontSize: 13, color: "text.secondary", p: .5, display: "inline-block" }, "input::placeholder, textarea::placeholder": { fontSize: 14 } }}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Box>
                                <FormLabel htmlFor="in_time" sx={{ display: "block" }} required>Attendance Date</FormLabel>
                                <TextField
                                    value={values.attendance_date}
                                    sx={{ fontSize: 13 }}
                                    fullWidth
                                    disabled
                                    slotProps={{
                                        input: {
                                            sx: { fontSize: 13 },
                                            startAdornment: <InputAdornment position='start'><CalendarMonthOutlined fontSize='small' /></InputAdornment>
                                        }
                                    }}
                                    size="small"
                                />
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Box>
                                <FormLabel htmlFor="in_time" sx={{ display: "block" }} required>Employee</FormLabel>
                                <TextField
                                    value={values.user.employee_id}
                                    sx={{ fontSize: 13 }}
                                    fullWidth
                                    disabled
                                    slotProps={{
                                        input: {
                                            sx: { fontSize: 13 },
                                            startAdornment: <InputAdornment position='start'><Person2Outlined fontSize='small' /></InputAdornment>
                                        }
                                    }}
                                    size="small"
                                />
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Box>
                                <FormLabel htmlFor="in_time" required>In Time</FormLabel>
                                <Box>
                                    <DatePicker
                                        disableDayPicker
                                        portal
                                        format="YYYY-MM-DD hh:mm:ss A"
                                        value={values.in_time}
                                        onChange={(value) => {
                                            setFieldValue("in_time", value?.format())
                                        }}
                                        render={(value, openCalendar) => (
                                            <Button
                                                variant='outlined'
                                                startIcon={<AccessTime sx={{ color: !!errors.in_time ? "error.main" : "text.secondary" }} />}
                                                sx={{ justifyContent: "start", borderColor: !!errors.in_time ? "error.main" : "divider", color: !!errors.in_time ? "error.main" : "text.secondary" }}
                                                fullWidth
                                                color={!!errors.in_time ? "error" : "primary"}
                                                onClick={openCalendar}
                                            >
                                                {values.in_time ? moment(values.in_time, "YYYY-MM-DD hh:mm:ss A").format("hh:mm a") : "Pick in-time"}
                                            </Button>
                                        )}
                                        placeholder='Enter in-time'
                                        plugins={[
                                            <TimePicker format="YYYY-MM-DD hh:mm:ss A" hideSeconds />
                                        ]}
                                    />
                                </Box>
                                <Box sx={{ m: .5, "& span": { fontSize: 10, color: "error.main" } }}>
                                    <ErrorMessage name="in_time" component={"span"} />
                                </Box>
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Box>
                                <FormLabel htmlFor="out_time" required>Out Time</FormLabel>
                                <Box>
                                    <DatePicker
                                        disableDayPicker
                                        value={values.out_time}
                                        placeholder='Enter out-time'
                                        portal
                                        format="YYYY-MM-DD hh:mm:ss A"
                                        onChange={(value) => {
                                            setFieldValue("out_time", value?.format())
                                        }}
                                        render={(value, openCalendar) => (
                                            <Button
                                                variant='outlined'
                                                startIcon={<AccessTime sx={{ color: !!errors.out_time ? "error.main" : "text.secondary" }} />}
                                                sx={{ justifyContent: "start", borderColor: !!errors.out_time ? "error.main" : "divider", color: !!errors.out_time ? "error.main" : "text.secondary" }}
                                                fullWidth
                                                onClick={openCalendar}
                                                color={!!errors.out_time ? "error" : "primary"}
                                            >
                                                {values.out_time ? moment(values.out_time, "YYYY-MM-DD hh:mm:ss A").format("hh:mm a") : "Pick out-time"}
                                            </Button>
                                        )}
                                        plugins={[
                                            <TimePicker
                                                hideSeconds
                                                format="YYYY-MM-DD hh:mm:ss A"
                                            />
                                        ]}
                                    />
                                </Box>
                                <Box sx={{ m: .5, "& span": { fontSize: 10, color: "error.main" } }}>
                                    <ErrorMessage name="out_time" component={"span"} />
                                </Box>
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "end", gap: 1 }}>
                                <Button variant="outlined" color="error" disabled={isSubmitting} onClick={() => onClose(false)}>Cancel</Button>
                                <Button variant="contained" color="primary" type='submit' disabled={isSubmitting}>Save</Button>
                            </Box>
                        </Grid>
                    </Grid>
                </Form>
            )
        }
    </Formik>
}

type RowProps = {
    clocked: ClockIn,
    getUpdatedList: () => void,
    user_id: number
}

const RowComponent = ({ clocked, getUpdatedList, user_id }: RowProps) => {
    const { admin } = useAuth()
    const [menuOpen, setMenuOpen] = useState<null | HTMLElement>(null)
    const [modalOpen, setModalOpen] = useState(false)
    const [loading, setLoading] = useState<number>(0)
    const [showPop, setShowPop] = useState<boolean | number>(false)

    const openModal = () => {
        setModalOpen(true)
        setMenuOpen(null)
    }

    const markAsAbsent = async () => {
        try {
            if (!admin) return
            setLoading(1)
            const response = await axiosInstance[clocked.id === 0 ? "post" : "put"](`/api/attendance/${clocked.id}/update_status`, {
                status: 2,
                attendance_date: clocked.attendance_date,
                user_id: clocked.user.id
            })
            getUpdatedList()
            setShowPop(false)
            toast.success(response.data.message)
            setLoading(0)
        } catch (error) {
            setLoading(0)
            console.error(error);
        }
    }

    const markAsLeave = async () => {
        try {
            setLoading(2)
            const response = await axiosInstance[clocked.id === 0 ? "post" : "put"](`/api/attendance/${clocked.id}/update_status`, {
                status: 3,
                attendance_date: clocked.attendance_date,
                user_id: clocked.user.id
            })
            getUpdatedList()
            setShowPop(false)
            toast.success(response.data.message)
            setLoading(0)
        } catch (error) {
            setLoading(0)
            console.error(error);
        }
    }

    const allowForUpdate = (status: number) => {
        if (!!clocked.out_time) {
            setShowPop(status)
        } else {
            status === 2 ? markAsAbsent() : markAsLeave()
        }
        setMenuOpen(null)
    }

    return (
        <TableRow sx={{ "&:last-child td, &:last-child th": { border: 0 }, "& td": { background: clocked.weekend ? "#faebeb7a !important" : "inherit" } }}>
            {admin && <TableCell>{clocked.user.employee_id}</TableCell>}
            <TableCell sx={{ color: clocked.weekend ? "error.main" : "text.primary" }}>{moment(clocked.attendance_date).format("ddd, MMM Do YYYY")}</TableCell>
            <TableCell align='center'>{clocked.in_time ? moment(clocked.in_time).format("hh:mm A") : "-"}</TableCell>
            <TableCell align='center'>{clocked.out_time ? moment(clocked.out_time).format("hh:mm A") : "-"}</TableCell>
            <TableCell>
                <Chip size='small' icon={<AccessTime sx={{ fontSize: 14 }} />} sx={{ "& span": { fontSize: 11 }, "& svg": { fill: "#119816" } }} label={`${String(Math.floor(clocked.clocked_seconds / 3600)).padStart(2, "0")}:${String(Math.floor((clocked.clocked_seconds % 3600) / 60)).padStart(2, "0")} hrs`} variant="outlined" />
            </TableCell>
            <TableCell align='center' sx={{ color: (clocked.weekend || clocked.status === 2) ? "error.main" : clocked.status === 1 ? "success.main" : clocked.status === 3 ? "Leave" : "text.secondary" }}>
                {
                    clocked.weekend ? "Weekend" :
                        clocked.status === 1 ? "Present" : clocked.status === 2 ? "Absent" : clocked.status === 3 ? "Leave" : "-"
                }
            </TableCell>
            <TableCell align='center'>
                {
                    !clocked.in_time ? `${clocked.weekend ? "" : "-"}` :
                        <Typography variant="body2"
                            sx={{
                                fontSize: 10,
                                color: "#fff",
                                fontWeight: 600,
                                bgcolor: clocked.on_time ? "success.main" : "error.main",
                                borderRadius: 1, px: .5,
                                display: "inline-block"
                            }}>
                            {clocked.on_time ? "Ontime" : "Late"}
                        </Typography>
                }
                {
                    clocked.weekend &&
                    <Typography variant="body2"
                        sx={{
                            fontSize: 10,
                            color: "#fff",
                            fontWeight: 600,
                            bgcolor: "warning.main",
                            borderRadius: 1, px: .5,
                            display: "inline-block"
                        }}>
                        Weekend
                    </Typography>
                }
            </TableCell>
            <TableCell align='right'>
                <IconButton onClick={e => setMenuOpen(e.currentTarget)} size='small'>
                    <MoreVert sx={{ fontSize: 20 }} />
                </IconButton>
                <Menu
                    anchorEl={menuOpen}
                    open={Boolean(menuOpen)}
                    onClose={() => setMenuOpen(null)}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                    {admin && <MenuItem onClick={openModal}>
                        <ListItemIcon>
                            <EditOutlined fontSize="small" />
                        </ListItemIcon>
                        Edit
                    </MenuItem>}
                    {admin &&
                        <MenuItem disabled={loading === 1} onClick={() => allowForUpdate(2)}>
                            <ListItemIcon>
                                <EventRounded fontSize="small" />
                            </ListItemIcon>
                            Mark as Absent
                        </MenuItem>
                    }
                    <MenuItem disabled={loading === 2} onClick={() => allowForUpdate(3)} sx={{ color: "error.main" }}>
                        <ListItemIcon>
                            <Logout sx={{ color: "error.main" }} fontSize="small" />
                        </ListItemIcon>
                        Mark as leave
                    </MenuItem>
                </Menu>
                <ModalBox
                    open={modalOpen}
                    onClose={() => setModalOpen(false)}
                    title={"Update Attendance"}
                >
                    <Box>
                        {
                            modalOpen &&
                            <EditForm
                                onClose={(submitted: Boolean) => {
                                    setModalOpen(false)
                                    if (submitted) {
                                        getUpdatedList()
                                    }
                                }}
                                initialValues={clocked}
                            />
                        }
                    </Box>
                </ModalBox>
                <Popup
                    show={Boolean(showPop)}
                    title='Warning'
                    primaryBtnTxt="Proceed"
                    secondaryBtnTxt="Cancel"
                    variant="warning"
                    icon={<WarningAmberRounded />}
                    onPrimaryClick={async (loading) => {
                        if (showPop === 2) {
                            await markAsAbsent()
                        }
                        if (showPop === 3) {
                            await markAsLeave()
                        }
                    }}
                    onSecondaryClick={() => { setShowPop(false) }}
                >
                    <Box>
                        <Typography variant="body2" color="text.secondary">Clocked data will be gone if you make changes, this will be irreversable. Proceed?</Typography>
                    </Box>
                </Popup>
            </TableCell>
        </TableRow>
    )
}

const Attendance = () => {
    const { admin, user } = useAuth()
    const [loaded, setLoaded] = useState(false)
    const [clockInData, setClockInData] = useState<ClockIn | null>(null)
    const [page, setPage] = React.useState(0);
    const [showPop, setShowPop] = useState(false)
    const [rowsPerPage, setRowsPerPage] = React.useState(10);
    const [loading, setLoading] = useState(false)
    const [clockinList, setClockinList] = useState<ClockIn[]>([])
    const [employeeList, setEmployeeList] = useState<any[]>([])
    const [filterEmployee, setFilterEmployee] = useState<any | null>(null)
    const [filterDate, setFilterDate] = useState<any>({
        start_date: moment().startOf("month").format('YYYY-MM-DD'),
        end_date: moment().endOf("month").format('YYYY-MM-DD'),
        applied_filter: false
    })

    const clockIn = async () => {
        try {
            const response = await axiosInstance.post('/api/attendance/clockin')
            setClockInData(response.data.data.clockin)
        } catch (error) {
            console.error('error: ', error);
        }
    }

    const getEmployeeList = async () => {
        try {
            if (!admin) return
            const response = await axiosInstance.get('/api/users', {
                params: {
                    page: 1,
                    limit: 100
                }
            })
            setEmployeeList(response.data.data.users)
            if (response.data.data.users.length > 0) {
                setFilterEmployee(response.data.data.users[0])
            }
        } catch (error) {
            console.error('error: ', error);
        }
    }

    const getClockInData = async () => {
        try {
            if (admin) return
            const response = await axiosInstance.get('/api/attendance/clockin')
            if (response.data.data.clockin && moment().format("MM") === moment(response.data.data.clockin.attendance_date).format("MM")) {
                getAttendance()
                setPage(0)
                setRowsPerPage(10)
            }
            setClockInData(response.data.data.clockin)
            setLoaded(true)
        } catch (error) {
            setLoaded(true)
            console.error('error: ', error);
        }
    }

    const checkClockOutValidation = async () => {
        try {
            if (clockInData?.in_time && moment().diff(clockInData?.in_time, "hours") === 0) {
                setShowPop(true)
            } else {
                clockOut()
            }
        } catch (error) {
            console.error('error: ', error);
        }
    }

    const clockOut = async () => {
        try {
            const response = await axiosInstance.put('/api/attendance/clockout')
            setClockInData(response.data.data.clockout)
            setShowPop(false)
            if (moment().format("MM") === moment(filterDate.start_date).format("MM")) {
                getAttendance()
                setPage(0)
                setRowsPerPage(10)
            }
        } catch (error) {
            setShowPop(false)
            console.error('error: ', error);
        }
    }

    const getAttendance = async () => {
        try {
            if (admin && !filterEmployee) {
                setClockinList([])
                return
            }
            setLoading(true)
            const dateObject: any = {}

            Array.from({ length: moment(filterDate.start_date).daysInMonth() }, (_, index) => {
                const date = moment(filterDate.start_date).startOf('month').add(index, 'days').format('YYYY-MM-DD')
                dateObject[date] = {
                    id: 0,
                    user: {
                        id: filterEmployee ? filterEmployee.id : user.id,
                        employee_id: filterEmployee ? filterEmployee.employee_id : user.employee_id
                    },
                    attendance_date: date,
                    in_time: null,
                    out_time: null,
                    clocked_seconds: 0,
                    on_time: false,
                    weekend: moment(date).format('dddd') === 'Sunday'
                }
            })

            const response = await axiosInstance.get('/api/attendance', {
                params: {
                    start_date: filterDate.start_date,
                    end_date: filterDate.end_date,
                    employee_id: filterEmployee ? filterEmployee.id : 0
                }
            })

            response.data.data.attendance_list.map((item: any) => {
                dateObject[moment(item.attendance_date).format("YYYY-MM-DD")] = {
                    ...item,
                    attendance_date: moment(item.attendance_date).format("YYYY-MM-DD"),
                    weekend: moment(item.attendance_date).format('dddd') === 'Sunday'
                }
            })

            setClockinList(prev => Object.values(dateObject))
            setLoading(false)
        } catch (error) {
            setLoading(false)
            console.error('error: ', error);
        }
    }

    const visibleRows = useMemo(() => rowsPerPage > 0 ? clockinList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage) : clockinList, [clockinList, page, rowsPerPage]);
    console.log('visibleRows: ', visibleRows);

    useEffect(() => {
        getClockInData()
        getEmployeeList()
    }, [])

    useEffect(() => {
        getAttendance()
    }, [filterDate, filterEmployee])

    return (
        <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }} color="initial">Attendance</Typography>
                <Divider orientation='vertical' flexItem variant='middle' />
                <MonthPicker
                    onChange={date => { setFilterDate(date); setPage(0) }}
                    value={filterDate}
                />
                <Box sx={{ flexGrow: 1, display: "flex", justifyContent: "end", gap: 1 }}>
                    {
                        admin &&
                        <Autocomplete
                            value={filterEmployee}
                            onChange={(event: any, newValue: any) => {
                                setFilterEmployee(newValue);
                                setPage(0)
                            }}
                            options={employeeList}
                            getOptionLabel={(option: any) => option.employee_id}
                            sx={{ width: 300 }}
                            renderInput={(params) => <TextField
                                {...params}
                                size='small'
                                label="Employee"
                            />}
                        />
                    }
                    <Button startIcon={<FileDownloadOutlined />} variant="outlined" color="primary">Download Report</Button>
                    {/* <Button variant="contained" startIcon={<CalendarMonthOutlined />} color="secondary">Date range</Button> */}
                </Box>
            </Box>
            <Box sx={{ mb: 3 }}>
                <Grid container spacing={3}>
                    {
                        !admin &&
                        <Grid size={{ xs: 12, md: 4, lg: 3 }}>
                            <Paper sx={{ p: 2, borderRadius: 3, minHeight: 100, mt: 2, border: 1, borderColor: "divider" }}>
                                <Stack sx={{ alignItems: "center", justifyContent: "end", gap: 1 }}>
                                    <Box sx={{ my: 4 }}>
                                        <Timer clockInData={clockInData} />
                                    </Box>
                                    {
                                        (!!clockInData?.in_time && !!clockInData?.out_time || (clockInData?.status === 3 || clockInData?.status === 2)) ? <>
                                            <Button variant="contained" color="primary" disabled>{(clockInData?.status === 3 || clockInData?.status === 2) ? `Today marked as ${clockInData?.status === 2 ? "absent" : "leave"}` : "You clocked out today"}</Button>
                                        </> :
                                            <Formik
                                                initialValues={{}}
                                                onSubmit={() => !clockInData?.attendance_date ? clockIn() : checkClockOutValidation()}
                                            >
                                                {
                                                    ({ isSubmitting }) => (
                                                        <Form style={{ width: "100%" }}>
                                                            {
                                                                !clockInData?.attendance_date ?
                                                                    <Button variant="contained" disabled={isSubmitting || !loaded} type={"submit"} fullWidth color="success">Clock In</Button> :
                                                                    <Button variant="contained" disabled={isSubmitting || !loaded} type={"submit"} fullWidth color="warning">Clock Out</Button>
                                                            }
                                                        </Form>
                                                    )
                                                }
                                            </Formik>
                                    }
                                </Stack>
                            </Paper>
                            {
                                !!clockInData?.in_time ?
                                    <>
                                        <Alert severity="success" color="success" sx={{ "& .MuiAlert-message": { pb: 4, position: 'relative' }, mt: 2 }}>
                                            <AlertTitle>{clockInData?.in_time ? moment(clockInData?.in_time).format("hh:mm:ss A") : ""}</AlertTitle>
                                            You have clocked in dont't forgot to clock out before leaving office.
                                            <Typography variant="body2" sx={{ fontSize: 10, color: "#fff", fontWeight: 600, position: 'absolute', bottom: 5, right: 5, bgcolor: clockInData.on_time ? "success.main" : "error.main", borderRadius: 1, px: .5 }} color="inherit">{clockInData.on_time ? "On time" : "Late"}</Typography>
                                        </Alert>
                                        {
                                            !!clockInData?.out_time ?
                                                <Alert severity="success" color="success" sx={{ "& .MuiAlert-message": { pb: 4, position: 'relative' }, mt: 2 }}>
                                                    <AlertTitle>{clockInData?.out_time ? moment(clockInData?.out_time).format("hh:mm:ss A") : ""}</AlertTitle>
                                                    You have clocked out. Thanks for working with us.
                                                </Alert>
                                                :
                                                <Alert severity="info" color="warning" sx={{ "& .MuiAlert-message": { pb: 4, position: 'relative' }, mt: 2 }}>
                                                    <AlertTitle>Clock-out</AlertTitle>
                                                    You have clocked in dont't forgot to clock out before leaving office.
                                                    <Typography variant="body2" sx={{ fontSize: 10, fontWeight: 600, position: 'absolute', bottom: 5, right: 5 }} color="inherit">Office Ends at: 06:30 pm</Typography>
                                                </Alert>
                                        }
                                    </>
                                    :
                                    <>
                                        {
                                            (clockInData?.status === 3 || clockInData?.status === 2) ?
                                                <Alert severity="error" color="error" sx={{ "& .MuiAlert-message": { pb: 4, position: 'relative' }, mt: 2 }}>
                                                    <AlertTitle>{clockInData?.status === 3 ? "Leave Day Alert" : "Absent Day Notice"}</AlertTitle>
                                                    {clockInData?.status === 3 ? "You are currently on leave today. Clock-in is disabled for approved leave days." :
                                                        "Today has been marked as an absent day by the admin. You are not allowed to clock in."}
                                                </Alert> :
                                                <Alert severity="error" color="error" sx={{ "& .MuiAlert-message": { pb: 4, position: 'relative' }, mt: 2 }}>
                                                    <AlertTitle>Not Clocked</AlertTitle>
                                                    You haven't clocked today yet, dont't forget to clock in.
                                                    <Typography variant="body2" sx={{ fontSize: 10, fontWeight: 600, position: 'absolute', bottom: 5, right: 5 }} color="inherit">Office Starts at: 09:30 am</Typography>
                                                </Alert>
                                        }
                                    </>
                            }
                        </Grid>
                    }
                    <Grid size={{ xs: 12, md: !admin ? 8 : 12, lg: !admin ? 9 : 12 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        </Box>
                        <Box sx={{ mt: 2 }}>
                            <TableContainer className='scroll-bar' sx={{ border: 1, borderColor: "secondary.main", borderRadius: 2, maxHeight: "calc(90vh - 40px)", boxShadow: "0 0 2px 0 rgba(145 158 171 / 0.2),0 12px 24px -4px rgba(145 158 171 / 0.12)" }}>
                                <Table stickyHeader sx={tableStyle}>
                                    <TableHead>
                                        <TableRow sx={tableHeadStyle}>
                                            {admin && <TableCell>Employee ID</TableCell>}
                                            <TableCell>Attendance Date</TableCell>
                                            <TableCell align='center'>In Time</TableCell>
                                            <TableCell align='center'>Out Time</TableCell>
                                            <TableCell>Worked Hours</TableCell>
                                            <TableCell align='center'>Present</TableCell>
                                            <TableCell align='center'>On Time</TableCell>
                                            <TableCell align='right'>Action</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody className="scroll-bar">
                                        {
                                            loading ? (
                                                <TableRow>
                                                    <TableCell align='center' colSpan={admin ? 8 : 7} sx={{ py: 4 }}>
                                                        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                                                            <Loader />
                                                        </Box>
                                                    </TableCell>
                                                </TableRow>
                                            ) :
                                                clockinList.length > 0 ?
                                                    visibleRows.map((clocked: ClockIn, index: number) => (
                                                        <RowComponent
                                                            key={index}
                                                            getUpdatedList={getAttendance}
                                                            clocked={clocked}
                                                            user_id={filterEmployee?.id || 0}
                                                        />
                                                    )) :
                                                    <TableRow>
                                                        <TableCell colSpan={admin ? 8 : 7}>
                                                            <EmptyBox
                                                                sx={{ height: "50vh" }}
                                                                title='No Clock-in available'
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                        }
                                    </TableBody>
                                    <TableFooter>
                                        <TableRow>
                                            <TablePagination
                                                page={page}
                                                showLastButton
                                                showFirstButton
                                                count={clockinList.length}
                                                sx={{ p: 0, borderBottom: 0, borderTop: "1px dotted #9b9b9b30", bgcolor: "#fff" }}
                                                rowsPerPage={rowsPerPage}
                                                rowsPerPageOptions={[10, 30]}
                                                onRowsPerPageChange={(e) => {
                                                    setRowsPerPage(parseInt(e.target.value, 10))
                                                    setPage(0)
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
                    </Grid>
                </Grid>
                <Popup
                    show={Boolean(showPop)}
                    title='Clock Out'
                    primaryBtnTxt="Proceed"
                    secondaryBtnTxt="Cancel"
                    variant="warning"
                    icon={<WarningAmberRounded />}
                    onPrimaryClick={async (loading) => {
                        await clockOut()
                    }}
                    onSecondaryClick={() => { setShowPop(false) }}
                >
                    <Box>
                        <Typography variant="body2" color="text.secondary">Are you sure want to clock out you had miminum 1 hour? Once you clock out, this will be irreversable. Procced?</Typography>
                    </Box>
                </Popup>
            </Box>
        </Box>
    )
}

export default Attendance

const tableStyle = {
    '& thead th': {
        position: "sticky",
        top: 0
    },
    '& tfoot td': {
        position: "sticky",
        bottom: 0
    },
    '& tbody tr:hover': {
        backgroundColor: "#e2e2e24a",
    },
    '& tbody tr td': {
        marginBottom: "4px",
        borderBottom: "1px dotted #9b9b9b30"
    },
    '& tbody tr td:first-of-type': {
        position: 'relative'
    },
}

const tableHeadStyle = {
    '& th': {
        border: 0,
        fontWeight: 600,
        color: '#000',
        backgroundColor: 'grey.100',
        alignContent: "center",
        zIndex: 1000
    }
}

const timePickerStyles: SxProps = {
    px: 1,
    display: "flex",
    alignItems: "center",
    borderRadius: 1,
    border: 1,
    maxWidth: 332,
    mb: 1,
    "& .react-time-picker__inputGroup__hour": {
        border: 0
    },
    "& .react-time-picker__clear-button": {
        display: "none !important"
    },
    "& .react-time-picker__inputGroup": {
        display: "flex",
        alignItems: "center",
        "& input": {
            border: 0,
            fontFamily: "var(--font-geist-sans)",
            '&::-webkit-outer-spin-button': { WebkitAppearance: 'none', m: 0 },
            '&::-webkit-inner-spin-button': { WebkitAppearance: 'none', m: 0 },
        },
        "& .react-time-picker__inputGroup__divider": {
            fontFamily: "var(--font-geist-sans)",
            fontWeight: 500,
            display: "inline-block"
        },
        "& .react-time-picker__inputGroup__minute": {
            width: "100% !important"
        },
        "& .react-time-picker__inputGroup__hour": {
            minWidth: "38px !important",
            width: 35
        },
    },
}