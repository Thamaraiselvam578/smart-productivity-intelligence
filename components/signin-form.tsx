"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, InputAdornment, IconButton, Box, Stack, Typography, FormControlLabel, CircularProgress, Avatar } from "@mui/material";
import { Formik, Field, Form, ErrorMessage } from "formik";
import { TextField } from "formik-mui";
import * as Yup from "yup";
import { AccountCircleOutlined, LockPerson, Visibility, VisibilityOff } from "@mui/icons-material";
import { axiosInstance } from "@/utils/apiUtils";
import toast from "react-hot-toast";
import ModalBox from "./modal";

// Validation schema using Yup
const SigninSchema = Yup.object({
    user_id: Yup.string().min(1, "Employee ID is required.").required("Employee ID is required."),
    password: Yup.string().min(1, "Password is required.").required("Password is required."),
});

export default function SigninForm() {
    const [showForgetPassword, setIsForgetPassword] = useState<boolean>(false);
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const router = useRouter();

    const onSubmit = async (values: { user_id: string; password: string }) => {
        try {
            const reponse = await axiosInstance.post("api/signin", values);
            router.push("/dashboard");
            toast.success(reponse.data.message);
        } catch (error: any) {
            console.error("Error hashing password:", error);
        }
    };

    return (
        <>
            <Formik
                initialValues={{ user_id: "", password: "" }}
                validationSchema={SigninSchema}
                onSubmit={onSubmit}
            >
                {({ isSubmitting }) => (
                    <Form style={{ width: "100%" }}>
                        <Stack sx={{ gap: 2 }}>
                            <Box>
                                <Field
                                    name="user_id"
                                    component={TextField}
                                    label="Employee ID"
                                    fullWidth
                                    size="small"
                                />
                            </Box>
                            <Box>
                                <Field
                                    name="password"
                                    component={TextField}
                                    label="Password"
                                    size="small"
                                    type={showPassword ? "text" : "password"}
                                    fullWidth
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    edge="end"
                                                >
                                                    {showPassword ? <Visibility fontSize={"small"} /> : <VisibilityOff fontSize={"small"} />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                                <Box sx={{ textAlign: "end", mt: .3 }}>
                                    <Typography onClick={() => setIsForgetPassword(true)} variant="body1" color="initial" sx={{ fontSize: 12, cursor: "pointer", textAlign: 'right' }}>Forgot Password ?</Typography>
                                </Box>
                            </Box>
                            <Button type="submit" variant="contained" color="primary" disabled={isSubmitting} fullWidth> Sign In</Button>
                        </Stack>
                    </Form>
                )}
            </Formik>
            <ModalBox
                open={showForgetPassword}
                sx={{ border: 0, boxShadow: 0, width: 400, borderRadius: 1.4 }}
            >
                <Box sx={{ p: "20px !important" }}>
                    <Formik
                        initialValues={{
                            "email": "",
                        }}
                        validationSchema={
                            Yup.object({
                                email: Yup.string().email("Invalid email address")
                                    .required('Email is required'),
                            })
                        }
                        onSubmit={async (values) => {
                            try {
                                const response = await axiosInstance.post('/api/forgot_password', {
                                    office_mail: values.email
                                })
                                toast.success(response.data.message)
                                setIsForgetPassword(false)
                            } catch (error) {
                                console.log('error: ', error);
                            }
                        }}
                        enableReinitialize={true}

                    >
                        {({ isSubmitting, }) => (
                            <Form style={{ width: '100%' }}>
                                <Box sx={{ mb: 3 }}>
                                    <Avatar sx={{ height: 60, width: 60, bgcolor: "primary.light", fontSize: 30 }}>
                                        <LockPerson sx={{ fontSize: 40 }} />
                                    </Avatar>
                                </Box>
                                <Box>
                                    <Typography sx={{ fontSize: { xs: "14px", md: '16px' }, fontWeight: "500", mt: 2 }}>Forgot Password</Typography>
                                    <Typography sx={{ fontSize: { xs: "14px" }, fontWeight: "500", marginTop: "6px" }} color='text.secondary' >Verification mail will be sent to your account to reset your password.</Typography>
                                </Box>
                                <Box>
                                    <Field
                                        component={TextField}
                                        fullWidth
                                        sx={{ mt: 2.5 }}
                                        size="small"
                                        name="email"
                                        label="Email *"
                                        InputProps={{
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <AccountCircleOutlined sx={{ color: "#93939396", mr: 1.5, fontSize: 20 }} />
                                                </InputAdornment>
                                            ),
                                        }}

                                    />
                                </Box>
                                <Box sx={{ mt: 5 }}>
                                    <Stack gap={1} direction={"row"} alignItems="center">
                                        <Button sx={{ px: 4 }} fullWidth disabled={isSubmitting} variant="outlined" onClick={() => { setIsForgetPassword(false) }}>Cancel</Button>
                                        <Button color={"primary"} fullWidth disabled={isSubmitting} startIcon={isSubmitting && <CircularProgress sx={{ width: "20px !important", height: "20px !important", verticalAlign: "middle", ml: 1, color: "grey.500" }} />} type="submit" sx={{ px: 4 }} variant="contained">Send</Button>
                                    </Stack>
                                </Box>
                            </Form>
                        )}
                    </Formik>
                </Box>
            </ModalBox>
        </>
    );
}
