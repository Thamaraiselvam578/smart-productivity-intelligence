"use client"

import { CalendarMonthOutlined, Close, DeleteOutlined, EditOutlined, FilterAltOutlined, PersonAddAlt1Outlined, SearchOutlined } from '@mui/icons-material'
import {
    Box, IconButton, Typography, Checkbox, TableContainer, Table, TableHead, TableCell, TableRow, TableBody, InputAdornment, Paper, TextField, TableFooter, TablePagination, Button, Drawer, Grid, FormLabel, MenuItem, Stack, Avatar, CircularProgress,
} from '@mui/material'
import React, { useState, useEffect } from 'react'
import { tableStyle, tableHeadStyle } from './styles'
import { ErrorMessage, Field, Form, Formik } from 'formik'
import { TextField as FormikTextField } from 'formik-mui'
import * as Yup from 'yup'
import { axiosInstance } from '@/utils/apiUtils'
import moment from 'moment'
import DatePicker from "react-multi-date-picker";
import type { Value } from "react-multi-date-picker"
import InputIcon from "react-multi-date-picker/components/input_icon"
import toast from 'react-hot-toast'
import Popup from '@/components/popup'
import Loader from '@/components/loader'
import EmptyBox from '@/components/empty'
// import { APP_MEDIA_URL } from '@/constants'

type Props = {}

type Domain = {
    id: number | string;
    domain_name: string;
    created_at?: Date;
    updated_at?: Date;
    error?: Boolean
}

type Designation = {
    id: number | string;
    designation_name: string;
    created_at?: Date;
    updated_at?: Date;
    error?: Boolean
}

type User = {
    id?: number,
    employee_id: string,
    first_name: string,
    last_name?: string | null,
    avatar?: string | null,
    role: string,
    office_mail: string,
    personal_mail?: string | null,
    phone_no: string | null,
    dob?: Value,
    address?: string | null,
    password?: string,
    created_at?: Date,
    updated_at?: Date,
    domain_id?: number | string | null,
    designation_id?: number | string | null,
    domain?: any | null,
    designation?: any | null
}

const UserComponent = (props: Props) => {
    const [open, setOpen] = useState<Boolean>(false)
    const [domains, setDomains] = useState<Domain[]>([])
    const [designations, setDesginations] = useState<Designation[]>([])
    const [users, setUsers] = useState<User[]>([])
    const [pageInfo, setPageInfo] = useState<any>({})
    const [page, setPage] = useState(0)
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [search, setSearch] = useState<string>('')
    const [user, setUser] = useState<User>({ ...initials })
    const [showPop, setShowPop] = useState<User | null>(null)
    const [loading, setLoading] = useState(false)

    const getUsers = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get('/api/users', {
                params: {
                    page: page + 1,
                    limit: rowsPerPage,
                    search: search
                }
            })
            setUsers(response.data.data.users)
            setPageInfo({ count: response.data.data.total })
            setLoading(false)
        } catch (error) {
            setLoading(false)
            console.error('error: ', error);
        }
    }
    const getDesignations = async () => {
        try {
            const response = await axiosInstance.get('/api/designations')
            setDesginations(response.data.data.designations)
        } catch (error) {
            console.log('error: ', error);
        }
    }

    const getDomains = async () => {
        try {
            const response = await axiosInstance.get('/api/domains')
            setDomains(response.data.data.domains)
        } catch (error) {
            console.log('error: ', error);
        }
    }

    const deleteUser = async () => {
        try {
            const response = await axiosInstance.delete(`/api/users/${showPop?.id || 0}`)
            setShowPop(null)
            toast.success(response.data.message)
            getUsers()
        } catch (error) {
            console.error('error: ', error);
        }
    }

    useEffect(() => {
        getDomains()
        getDesignations()
    }, [])

    useEffect(() => {
        getUsers()
    }, [page, rowsPerPage, search])

    return (
        <>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <TextField
                    sx={{ "& input::placeholder": { fontSize: 14 } }}
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value)
                        setPage(0)
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position='start'>
                                <SearchOutlined sx={{ fontSize: 18 }} />
                            </InputAdornment>
                        )
                    }}
                    size="small"
                    placeholder="Search"
                />
                <Box sx={{ flexGrow: 1, display: "flex", justifyContent: "end", gap: 1 }}>
                    {/* <Button variant="contained" startIcon={<CalendarMonthOutlined />} color="secondary">Date range</Button> */}
                    <Button
                        variant="contained"
                        startIcon={<PersonAddAlt1Outlined />}
                        color="primary"
                        onClick={() => { setUser(user); setOpen(true); }}
                    >
                        Add user
                    </Button>
                </Box>
            </Box>
            <Box sx={{ mt: 2 }}>
                <TableContainer component={Paper} className='scroll-bar' sx={{ maxHeight: { xs: 'calc(90vh - 205px)', md: 'calc(90vh - 150px)' }, borderRadius: 2 }}>
                    <Table stickyHeader sx={tableStyle}>
                        <TableHead>
                            <TableRow sx={tableHeadStyle}>
                                <TableCell>Employee</TableCell>
                                <TableCell>Domain</TableCell>
                                <TableCell>Designation</TableCell>
                                <TableCell align='center'>DOB</TableCell>
                                <TableCell align='center'>Phone No</TableCell>
                                <TableCell>Office Email</TableCell>
                                <TableCell>Personal Mail</TableCell>
                                <TableCell align='center'>Created At</TableCell>
                                <TableCell align='center'>Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody className="scroll-bar">
                            {
                                loading ?
                                    <TableRow>
                                        <TableCell colSpan={10}>
                                            <Stack sx={{ height: "55vh", alignItems: "center", justifyContent: "center" }}>
                                                <Loader />
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                    :
                                    users.length > 0 ?
                                        users.map((employee, index) => (
                                            <TableRow key={employee.employee_id}>
                                                <TableCell>
                                                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                                        <Avatar src={employee.avatar || ""} sx={{ bgcolor: employee.avatar ? "#ededed" : "primary.main" }}>
                                                            {employee.first_name[0].toUpperCase()}
                                                        </Avatar>
                                                        <Box>
                                                            <Typography variant="body1" color="initial" sx={{ fontSize: 14 }}>{employee.employee_id}</Typography>
                                                            <Typography variant="body1" color="text.secondary" sx={{ fontSize: 13 }}>{employee.first_name + " " + (employee?.last_name || "")}</Typography>
                                                        </Box>
                                                    </Box>
                                                </TableCell>
                                                <TableCell>{employee.domain?.domain_name || "-"}</TableCell>
                                                <TableCell>{employee.designation?.designation_name || "-"}</TableCell>
                                                <TableCell align='center'>{typeof employee.dob === "string" ? moment(employee.dob).format("DD-MM-YYYY") : "-"}</TableCell>
                                                <TableCell align='center'>{employee.phone_no}</TableCell>
                                                <TableCell>{employee.office_mail}</TableCell>
                                                <TableCell>{employee.personal_mail || "-"}</TableCell>
                                                <TableCell align='center'>{moment(employee.created_at).format("DD/MM/YYYY")}</TableCell>
                                                <TableCell align='center'>
                                                    <IconButton
                                                        size='small'
                                                        onClick={e => {
                                                            setUser(e => ({
                                                                ...employee,
                                                                dob: typeof employee.dob === "string" ? moment(employee.dob).format('DD-MM-YYYY') : ""
                                                            }))
                                                            setOpen(true)
                                                        }}
                                                        sx={{ color: "success.main" }}
                                                    >
                                                        <EditOutlined sx={{ fontSize: 20 }} />
                                                    </IconButton>
                                                    <IconButton onClick={() => setShowPop(employee)} size='small' sx={{ color: "error.main", }}>
                                                        <DeleteOutlined sx={{ fontSize: 20 }} />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        )) :
                                        <TableRow>
                                            <TableCell colSpan={10} sx={{ bgcolor: "#fff" }}>
                                                <EmptyBox title='No users available' sx={{ height: 400 }} />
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
            <Popup
                show={Boolean(showPop)}
                title='Delete User ?'
                primaryBtnTxt="Delete"
                secondaryBtnTxt="Cancel"
                variant="error"
                icon={<DeleteOutlined />}
                onPrimaryClick={async () => {
                    await deleteUser()
                }}
                onSecondaryClick={() => { setShowPop(null) }}
            >
                <Box>
                    <Typography variant="body1" color="text.secondary">Are you sure want to delete <span style={{ fontWeight: 600 }}>{showPop?.employee_id}</span>, this will be irreversable. Procced to delete?</Typography>
                </Box>
            </Popup>
            <Drawer
                anchor="right"
                open={Boolean(open)}
                onClose={() => { setOpen(false); setUser({ ...initials }) }}
            >
                <Box sx={{ width: 500 }}>
                    <Formik
                        initialValues={{ ...user }}
                        validationSchema={Yup.object({
                            employee_id: Yup.string().required("Employee is required").max(20, "Employee ID should be less than 20 characters"),
                            first_name: Yup.string().required("First name is required").max(50, "First name should be less than 50 characters"),
                            role: Yup.string().required("Role is required"),
                            office_mail: Yup.string().email("Please provide valid email").required("Office mail is required"),
                            personal_mail: Yup.string().email("Please provide valid email"),
                            phone_no: Yup.string().required("Phone is required").max(20, "Phone should be less than 20 characters"),
                            dob: Yup.string().required("DOB is required"),
                            password: Yup.string().when("id", {
                                is: (value: number) => !Boolean(value),
                                then: () => Yup.string().required('Password is required').min(6, "Password should be more than 6 characters"),
                                otherwise: () => Yup.string().notRequired(),
                            }),
                            domain_id: Yup.number().required("Domain is required"),
                            designation_id: Yup.number().required("Designation is required"),
                        })}
                        onSubmit={async (values, { resetForm }) => {
                            try {
                                const date = typeof values.dob === "string" ? moment.utc(moment(values.dob, "DD-MM-YYYY")).format() : ""

                                const response = await axiosInstance[values.id ? "put" : "post"](`/api/users${values.id ? "/" + values.id : ""}`, { ...values, dob: date })
                                toast.success(response.data.message)
                                setOpen(false)
                                getUsers()
                                setUser({ ...initials })
                            } catch (error) {
                                console.log('error: ', error);
                            }
                        }}
                        enableReinitialize
                    >
                        {
                            ({ values, setFieldValue, isSubmitting }) => (
                                <Form style={{ width: "100%" }}>
                                    <Box sx={{ px: 2, py: 1, borderBottom: 1, borderColor: "divider", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                        <Typography variant="h6" color="initial">{user.id ? "Edit" : "Create New"} User</Typography>
                                        <IconButton size='small' onClick={e => { }}><Close sx={{ fontSize: 18 }} /></IconButton>
                                    </Box>
                                    <Box sx={{ p: 2 }}>
                                        <Grid container spacing={3} sx={{ ".MuiFormLabel-asterisk": { color: "error.main" }, "& .MuiFormLabel-root": { fontSize: 13, color: "text.secondary", p: .5, display: "inline-block" }, "input::placeholder, textarea::placeholder": { fontSize: 14 } }}>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="employee_id" required>Employee ID</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="employee_id"
                                                    placeholder="Employee ID"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="domain_id" required>Domain</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="domain_id"
                                                    placeholder="Select Domain"
                                                    fullWidth
                                                    size="small"
                                                    select
                                                >
                                                    {domains.map((domain, index) => <MenuItem key={index} value={domain.id}>{domain.domain_name}</MenuItem>)}
                                                </Field>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="designation_id" required>Designations</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="designation_id"
                                                    placeholder="Select Designation"
                                                    fullWidth
                                                    size="small"
                                                    select
                                                >
                                                    {designations.map((designation, index) => <MenuItem key={index} value={designation.id}>{designation.designation_name}</MenuItem>)}
                                                </Field>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="role" required>Role</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="role"
                                                    placeholder="Select Role"
                                                    fullWidth
                                                    size="small"
                                                    defaultValue="employee"
                                                    select
                                                >
                                                    <MenuItem value={"employee"}>Employee</MenuItem>
                                                    <MenuItem value={"admin"}>Admin</MenuItem>
                                                </Field>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="first_name" required>Frist name</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="first_name"
                                                    placeholder="Enter first name"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="last_name">Last name</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="last_name"
                                                    placeholder="Enter last name"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            {!values.id &&
                                                <Grid size={{ xs: 12 }}>
                                                    <FormLabel htmlFor="password" required>Password</FormLabel>
                                                    <Field
                                                        component={FormikTextField}
                                                        name="password"
                                                        type="password"
                                                        placeholder="Enter password"
                                                        fullWidth
                                                        size="small"
                                                    />
                                                </Grid>
                                            }
                                            <Grid size={{ xs: 12 }}>
                                                <FormLabel htmlFor="office_mail" required>Office Mail</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="office_mail"
                                                    type="email"
                                                    placeholder="Enter office mail"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12 }}>
                                                <FormLabel htmlFor="personal_mail">Personal Mail</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="personal_mail"
                                                    type="email"
                                                    placeholder="Enter office mail"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="phone_no" required>Phone no</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="phone_no"
                                                    placeholder="Enter phone number"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }} sx={{ ".rmdp-input": { boxSizing: "border-box", height: "40px !important" } }}>
                                                <FormLabel htmlFor="dob" required>DOB</FormLabel>
                                                <DatePicker
                                                    format='DD-MM-YYYY'
                                                    value={user.dob}
                                                    render={<InputIcon />}
                                                    portal
                                                    onChange={(value) => {
                                                        if (value) {
                                                            setFieldValue("dob", value?.format())
                                                        }
                                                    }}
                                                />
                                                <Box sx={{ m: .5, "& span": { fontSize: 10, color: "error.main" } }}>
                                                    <ErrorMessage name="dob" component={"span"} />
                                                </Box>
                                                {/* <Field
                                            component={FormikTextField}
                                            name="dob"
                                            placeholder="Choose Date of birth"
                                            fullWidth
                                            size="small"
                                        /> */}
                                            </Grid>
                                            <Grid size={{ xs: 12 }}>
                                                <FormLabel htmlFor="address">Address</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="address"
                                                    placeholder="Enter Address"
                                                    fullWidth
                                                    multiline
                                                    rows={2}
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12 }}>
                                                <Box sx={{ textAlign: "end" }}>
                                                    <Button type="reset" color='error' disabled={isSubmitting} variant="outlined" onClick={e => { setOpen(false); setUser({ ...initials }) }} sx={{ mr: 1 }}>Cancel</Button>
                                                    <Button type="submit" variant="contained" disabled={isSubmitting} startIcon={isSubmitting ? <CircularProgress size={20} /> : null} >Save</Button>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </Form>
                            )
                        }
                    </Formik>
                </Box>
            </Drawer>
        </>
    )
}

export default UserComponent


const initials = {
    id: 0,
    employee_id: "",
    first_name: "",
    last_name: "",
    avatar: "",
    role: "employee",
    office_mail: "",
    personal_mail: "",
    phone_no: "",
    dob: "",
    address: "",
    password: "",
    domain_id: "",
    designation_id: "",
}