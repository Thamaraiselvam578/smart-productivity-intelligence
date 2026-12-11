"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, InputAdornment, IconButton, Box, Stack, Typography } from "@mui/material";
import { Formik, Field, Form } from "formik";
import { TextField } from "formik-mui";
import * as Yup from "yup";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { axiosInstance } from "@/utils/apiUtils";
import toast from "react-hot-toast";

const ResetPasswordSchema = Yup.object({
    password: Yup.string().min(1, "Password is required.").required("Password is required."),
    confirm_password: Yup.string()
        .required("Confirm password is required")
        .oneOf([Yup.ref('password')], "Passwords doesn't match"),
});

export default function ResetPasswordForm({ user_id }: { user_id: number }) {
    const router = useRouter();
    const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const onSubmit = async (values: { password: string; confirm_password: string }) => {
        try {
            const reponse = await axiosInstance.post("/api/reset_password", {
                password: values.password,
                user_id: user_id
            });
            router.push("/auth");
            toast.success(reponse.data.message);
        } catch (error: any) {
            console.error("Error hashing password:", error);
        }
    };

    return (
        <>
            <Formik
                initialValues={{ password: "", confirm_password: "" }}
                validationSchema={ResetPasswordSchema}
                onSubmit={onSubmit}
            >
                {({ isSubmitting }) => (
                    <Form style={{ width: "100%" }}>
                        <Stack sx={{ gap: 2 }}>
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
                            </Box>
                            <Field
                                name="confirm_password"
                                component={TextField}
                                label="Confirm Password"
                                size="small"
                                type={showConfirmPassword ? "text" : "password"}
                                fullWidth
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                edge="end"
                                            >
                                                {showConfirmPassword ? <Visibility fontSize={"small"} /> : <VisibilityOff fontSize={"small"} />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                            <Button type="submit" variant="contained" color="primary" disabled={isSubmitting} fullWidth> Reset</Button>
                        </Stack>
                    </Form>
                )}
            </Formik>
        </>
    );
}
