"use client"

import ConfirmPopup from '@/components/confrim-popup'
import { Session } from '@/context/Session'
import { axiosInstance } from '@/utils/apiUtils'
import { CameraAltOutlined, DeleteOutlined, LockOutlined, Visibility, VisibilityOff } from '@mui/icons-material'
import { Box, Typography, Grid, TextField, Button, Stack, Avatar, Divider, Dialog, DialogTitle, DialogContent, DialogContentText, IconButton, InputAdornment, FormLabel, Paper } from '@mui/material'
import { Form, Formik, Field, ErrorMessage } from 'formik'
import Link from 'next/link'
import React, { useContext, useEffect, useState } from 'react'
import * as Yup from 'yup'
import { toast } from 'react-hot-toast'
import { TextField as FormikTextField } from 'formik-mui'
import DatePicker from 'react-multi-date-picker'
import InputIcon from 'react-multi-date-picker/components/input_icon'
import moment from 'moment'
// import { APP_MEDIA_URL, OFFICE_START_TIME } from '@/constants'

type User = {
    id: number,
    employee_id: string,
    first_name: string,
    last_name: string,
    avatar: string,
    role: string,
    office_mail: string,
    personal_mail: string,
    phone_no: string,
    dob: Date | string,
    address: string,
    created_at: Date | string,
    updated_at: Date | string,
    domain: Domain | null,
    designation?: Designation | null
}

type Domain = {
    id: number,
    domain_name: string,
}

type Designation = {
    id: number,
    designation_name: string,
}

const Account = () => {
    const { session, updateSession } = useContext(Session)
    const [passwordModal, setPasswordModal] = useState<boolean>(false)
    const [showPop, setShowPop] = useState<boolean>(false)
    const [user, setUser] = useState<User>({ ...session });
    const [showPasswords, setShowPasswords] = useState<number[]>([]);

    useEffect(() => {
        setUser({ ...session })
    }, [session])

    useEffect(() => {
        setShowPasswords([])
    }, [passwordModal])

    const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e?.target?.files?.[0]) {
            return
        }
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);
        try {
            const response = await axiosInstance.post("/api/profile/upload_profile", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            toast.success(response.data.message);
            updateSession()
        } catch (error) {
            console.error('error: ', error);
        }
    }

    return (
        <Box sx={{ mt: 5, mb: 2 }}>
            <Box sx={{ ml: 2 }}>
                <Typography variant="body1" sx={{ maxWidth: 800, mt: 1, "& span": { color: "#232261", textTransform: "capitalize", fontSize: 20, fontWeight: 600 } }} color="text.secondary"><span>Hello {user.first_name} ! </span> <br />Your details matter. Make sure everything is current and accurate.</Typography>
            </Box>
            <Box >
                <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 7 }}>
                        <Box sx={{ px: 2, py: { xs: 2, sm: 3, md: 4 }, borderRadius: 2 }}>
                            <Formik
                                initialValues={{ ...user }}
                                validationSchema={Yup.object().shape({
                                    first_name: Yup.string().required('First name is required').max(50, 'First name must be at most 50 characters long'),
                                    last_name: Yup.string().max(50, 'Last name must be at most 50 characters long'),
                                    office_mail: Yup.string().required('Office mail is required'),
                                    phone_no: Yup.string().required('Phone number is required').max(15, 'Phone number must be at most 15 characters long'),
                                    dob: Yup.date().required('Date of birth is required'),
                                    address: Yup.string().max(150, 'Address must be at most 100 characters long'),
                                })}
                                onSubmit={async (values) => {
                                    try {
                                        const response = await axiosInstance.put(`/api/profile`, {
                                            id: values.id,
                                            first_name: values.first_name,
                                            last_name: values.last_name,
                                            avatar: values.avatar,
                                            office_mail: values.office_mail,
                                            personal_mail: values.personal_mail,
                                            phone_no: values.phone_no,
                                            dob: moment.utc(values.dob).format(),
                                            address: values.address,
                                        })
                                        toast.success(response.data.message)
                                        updateSession()
                                    } catch (error) {
                                        console.error(error)
                                    }
                                }}
                                enableReinitialize
                            >
                                {({ isSubmitting, values, setFieldValue }) => (
                                    <Form>
                                        <Grid container spacing={2} sx={{ ".MuiFormLabel-asterisk": { color: "error.main" }, "& .MuiFormLabel-root": { fontSize: 13, color: "text.secondary", p: .5, display: "inline-block" }, "input::placeholder, textarea::placeholder": { fontSize: 14 } }}>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="first_name" required>First name</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="first_name"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="last_name">Last name</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    size="small"
                                                    name="last_name"
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="employee_id" required>Employee ID</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="employee_id"
                                                    size="small"
                                                    disabled
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="domain.domain_name" required>Domain</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="domain.domain_name"
                                                    size="small"
                                                    fullWidth
                                                    disabled
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="designation.designation_name" required>Designation</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="designation.designation_name"
                                                    size="small"
                                                    fullWidth
                                                    disabled
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 6 }}>
                                                <FormLabel htmlFor="office_mail" required>Office Email</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="office_mail"
                                                    size="small"
                                                    disabled
                                                    type="email"
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 6 }}>
                                                <FormLabel htmlFor="personal_mail">Personal Email</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="personal_mail"
                                                    type="email"
                                                    fullWidth
                                                    size="small"
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="phone_no">Phone No</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="phone_no"
                                                    size="small"
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <FormLabel htmlFor="dob" required>Date of birth</FormLabel>
                                                <DatePicker
                                                    format='DD-MM-YYYY'
                                                    value={moment(values.dob, "YYYY-MM-DD").format("DD-MM-YYYY")}
                                                    render={<InputIcon />}
                                                    portal
                                                    onChange={(value) => {
                                                        setFieldValue("dob", value ? value?.format("YYYY-MM-DD") : "")
                                                    }}
                                                />
                                                <Box sx={{ m: .5, "& span": { fontSize: 10, color: "error.main" } }}>
                                                    <ErrorMessage name="dob" component={"span"} />
                                                </Box>
                                            </Grid>
                                            <Grid size={{ xs: 12 }}>
                                                <FormLabel htmlFor="address">Address</FormLabel>
                                                <Field
                                                    component={FormikTextField}
                                                    name="address"
                                                    multiline
                                                    size="small"
                                                    rows={2}
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <Button variant="contained" disabled={isSubmitting} color="primary" type='submit'>Save Profile</Button>
                                            </Grid>
                                        </Grid>
                                    </Form>
                                )}
                            </Formik>
                        </Box>
                    </Grid>
                    <Grid size={{ xs: 12, md: 5 }}>
                        <Stack component={Paper}
                            sx={{
                                overflow: "hidden", borderRadius: "10px",
                                boxShadow: "0px 0px 6px 0px #0000000a",
                                border: "1px solid #ebebeb",
                                justifyContent: "start",
                                textAlign: "left",
                                boxSizing: "border-box",
                                pb: 3,
                            }}>
                            <Box sx={{ p: 3, background: "url(https://images.unsplash.com/vector-1738290704915-612277470265)", backgroundSize: "cover" }}>
                                <Box sx={{ height: 100 }} />
                            </Box>
                            <Box sx={{ p: 2, position: "relative" }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexGrow: 1 }}>
                                        {/* <img src={APP_MEDIA_URL + user.avatar || ""} alt="" /> */}
                                        {/* <Avatar src={APP_MEDIA_URL + user.avatar || ""} sx={{ border: 2, borderColor: "#fff", height: 45, width: 45 }} /> */}
                                        <Avatar src={user.avatar || ""} sx={{ border: 2, borderColor: "#fff", height: 45, width: 45 }} />
                                        <Box>
                                            <Typography variant="body1" color="text.primary" sx={{ textTrasform: "capitalize" }}>{user.first_name} {user.last_name || ""}</Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ textTrasform: "capitalize" }}>{user.office_mail}</Typography>
                                        </Box>
                                    </Box>
                                    <Button component="label" variant="outlined" sx={{ whiteSpace: "nowrap" }} startIcon={<CameraAltOutlined />} size='small' color="primary">
                                        Change Avatar
                                        <input type="file" hidden accept="image/*" onChange={e => handleAvatar(e)} />
                                    </Button>
                                </Box>
                                <Divider sx={{ mb: 6, mt: 2 }} />
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: { xs: "wrap", md: "nowrap" } }}>
                                    <Box sx={{ flexGrow: 1 }}>
                                        <Typography variant="body1" color="text.primary">Password settings</Typography>
                                        <Typography variant="body2" color="text.secondary">Here is an above button to change password.</Typography>
                                    </Box>
                                    <Button variant="contained" onClick={e => setPasswordModal(true)} startIcon={<LockOutlined />} sx={{ whiteSpace: "nowrap" }} size='small' color="success">Change Password</Button>
                                </Box>
                                <Divider sx={{ my: 2 }} />
                                <Box sx={{ display: "flex", alignItems: "end", gap: 1, flexWrap: { xs: "wrap", md: "nowrap" } }}>
                                    <Box sx={{ flexGrow: 1 }}>
                                        <Typography variant="body1" color="text.primary">Delete Account</Typography>
                                        <Typography variant="body2" color="text.secondary">Want to delete account.</Typography>
                                    </Box>
                                    <Button variant="contained" onClick={e => { setShowPop(true) }} color="error" startIcon={<DeleteOutlined />} sx={{ whiteSpace: "nowrap" }} size='small'>Delete Account</Button>
                                </Box>
                            </Box>
                        </Stack>
                    </Grid>
                </Grid>
            </Box>
            <Dialog
                open={passwordModal}
                PaperProps={{
                    sx: { width: { xs: "90%", sm: 400, md: 600 } }
                }}
            >
                <DialogTitle sx={{ pb: 0 }}>Update Password</DialogTitle>
                <DialogContent>
                    <DialogContentText>Use current password to create new password. Forgot password? <Link href={"#"} style={{ color: "#fff" }}>Resset here.</Link></DialogContentText>
                    <Box sx={{ mt: 2 }}>
                        <Formik
                            initialValues={{
                                current_password: "",
                                new_password: "",
                                confirm_password: ""
                            }}
                            validationSchema={
                                Yup.object({
                                    current_password: Yup.string()
                                        .required('Current password is required'),
                                    new_password: Yup.string()
                                        .required("New password is required")
                                        .min(6, "Must be at least 6 characters"),
                                    confirm_password: Yup.string()
                                        .required("Confirm password is required")
                                        .oneOf([Yup.ref('new_password')], "Passwords doesn't match"),
                                })
                            }
                            onSubmit={async (values) => {
                                try {
                                    const response = await axiosInstance.put("/api/profile/update_password", values);
                                    setPasswordModal(false);
                                    toast.success(response.data.message);
                                } catch (error) {
                                    console.error('error: ', error);
                                }
                            }}
                        >
                            {
                                ({ isSubmitting }) => (
                                    <Form>
                                        <Grid container spacing={2}>
                                            <Grid size={{ xs: 12, md: 6 }}>
                                                <Field
                                                    component={FormikTextField}
                                                    label="Current password"
                                                    name="current_password"
                                                    type={showPasswords.includes(1) ? 'text' : 'password'}
                                                    required
                                                    fullWidth
                                                    InputProps={{
                                                        endAdornment: (
                                                            <InputAdornment position="end">
                                                                <IconButton
                                                                    onClick={() => {
                                                                        !showPasswords.includes(1) ?
                                                                            setShowPasswords([...showPasswords, 1]) :
                                                                            setShowPasswords(showPasswords.filter(el => el !== 1))
                                                                    }}
                                                                    edge="end"
                                                                >
                                                                    {showPasswords.includes(1) ? <Visibility fontSize={"small"} /> : <VisibilityOff fontSize={"small"} />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        ),
                                                    }}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, md: 6 }}>
                                                <Field
                                                    component={FormikTextField}
                                                    label="New password"
                                                    name="new_password"
                                                    type={showPasswords.includes(2) ? 'text' : 'password'}
                                                    required
                                                    fullWidth
                                                    InputProps={{
                                                        endAdornment: (
                                                            <InputAdornment position="end">
                                                                <IconButton
                                                                    onClick={() => {
                                                                        !showPasswords.includes(2) ?
                                                                            setShowPasswords([...showPasswords, 2]) :
                                                                            setShowPasswords(showPasswords.filter(el => el !== 2))
                                                                    }}
                                                                    edge="end"
                                                                >
                                                                    {showPasswords.includes(2) ? <Visibility fontSize={"small"} /> : <VisibilityOff fontSize={"small"} />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        ),
                                                    }}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12, md: 6 }}>
                                                <Field
                                                    component={FormikTextField}
                                                    label="Confrim new password"
                                                    name="confirm_password"
                                                    type={showPasswords.includes(3) ? 'text' : 'password'}
                                                    required
                                                    fullWidth
                                                    InputProps={{
                                                        endAdornment: (
                                                            <InputAdornment position="end">
                                                                <IconButton
                                                                    onClick={() => {
                                                                        !showPasswords.includes(3) ?
                                                                            setShowPasswords([...showPasswords, 3]) :
                                                                            setShowPasswords(showPasswords.filter(el => el !== 3))
                                                                    }}
                                                                    edge="end"
                                                                >
                                                                    {showPasswords.includes(3) ? <Visibility fontSize={"small"} /> : <VisibilityOff fontSize={"small"} />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        ),
                                                    }}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12 }}>
                                                <Box sx={{ textAlign: "right", alignContent: "end" }}>
                                                    <Button variant="outlined" disabled={isSubmitting} onClick={e => setPasswordModal(false)} type='reset' color="error" sx={{ mr: 1 }}>Cancel</Button>
                                                    <Button variant="contained" disabled={isSubmitting} type='submit' color="primary">Update</Button>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Form>
                                )
                            }
                        </Formik>
                    </Box>
                </DialogContent>
            </Dialog>

            <ConfirmPopup
                open={showPop}
                title='Confirm Delete Account?'
                text={`Are you sure want delete account. All the content of will be deleted permenently. You're can undo this process, are you sure about this.`}
            >
                <Box sx={{ textAlign: "right" }}>
                    <form action="" style={{ width: "100%" }}>
                        <TextField
                            label={`Please type "CONFIRM"`}
                            variant='standard'
                            fullWidth
                            sx={{ mb: 2 }}
                        />
                        <Button variant="outlined" onClick={e => setShowPop(false)} type='reset' color="error" sx={{ mr: 1 }}>Cancel</Button>
                        <Button variant="contained" onClick={e => setShowPop(false)} type='submit' color="error">Procced</Button>
                    </form>
                </Box>
            </ConfirmPopup>
        </Box>
    )
}

export default Account