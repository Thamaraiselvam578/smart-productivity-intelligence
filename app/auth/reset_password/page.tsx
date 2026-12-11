import React from 'react';
import BrandLogo from '@/components/brand-logo';
import { Box, Typography, Paper, Stack, Button } from '@mui/material';
import { NEXT_APP_URL } from '@/constants';
import ResetPasswordForm from '@/components/reset-password-form';

type Props = {
    searchParams: Promise<{ [key: string]: string | string[] }>
}

const Wrapper = ({ children }: { children: React.ReactNode }) => {
    return <Stack
        sx={{
            p: 2,
            boxSizing: "border-box",
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #f0f4ff 0%, #f8fafc 45%, #fff7ed 100%)',
            alignItems: 'center',
            justifyContent: 'center',
        }}
    >
        <Paper sx={{ width: 1, maxWidth: '420px', margin: 0, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 4, overflow: "hidden" }}>
            <Stack sx={{ px: 3, py: { xs: 4, md: 5 }, textAlign: "center", maxWidth: 360, mx: "auto", gap: 3 }}>
                <Stack alignItems={"center"} gap={1}>
                    <BrandLogo size={40} centered />
                </Stack>
                {children}
            </Stack>
        </Paper>
    </Stack>
}

const ResetPassword = async ({ searchParams }: Props) => {
    const token = (await searchParams).token
    const response: Response = await fetch(`${NEXT_APP_URL}/api/reset_password?token=${token}`)

    if (!response.ok) {
        return (
            <Wrapper>
                <Typography variant="body1" component="h1" fontWeight="bold" align="center">Unable to Reset Password</Typography>
                <Box sx={{ mt: 2, flexGrow: 1 }}>
                    <Typography variant="body1" color="text.secondary">We encountered an issue while trying to activate your account. Unfortunately, we were unable to complete the activation process. Please try again or contact our support team for assistance. We’re here to help you get started!</Typography>
                </Box>
                <Button href='/auth' variant="contained" color="primary">Go Sign In</Button>
            </Wrapper>
        )
    }

    const responseData = await response.json()

    switch (responseData?.code) {
        case "LINK_VALID":
            return (
                <Wrapper>
                    <Typography variant="body1" component="h1" fontWeight="bold" align="center">Reset Password</Typography>
                    <Box sx={{ mt: 2, flexGrow: 1 }}>
                        <ResetPasswordForm user_id={Number(responseData.data.user_id)} />
                    </Box>
                </Wrapper>
            )
        case "INVALID_LINK":
            return (
                <Wrapper>
                    <Typography variant="body1" component="h1" fontWeight="bold" align="center">Invalid Link</Typography>
                    <Box sx={{ mt: 2, flexGrow: 1 }}>
                        <Typography variant="body1" color="text.secondary">
                            Please check the email with subject 'Password Reset' in your registered email inbox and click the reset link!</Typography>
                    </Box>
                    <Button href='/auth' variant="contained" color="primary">Go Sign In</Button>
                </Wrapper>
            )
        case "LINK_EXPIRED":
            return (
                <Wrapper>
                    <Typography variant="body1" component="h1" fontWeight="bold" align="center">Link Expired</Typography>
                    <Box sx={{ mt: 2, flexGrow: 1 }}>
                        <Typography variant="body1" color="text.secondary">As your link is vaild for only one day, it had expired. Click the resend button to get the link again.</Typography>
                    </Box>
                    <Button href='/auth' variant="contained" color="primary">Resend</Button>
                </Wrapper>
            )
        default:
            return (
                <Wrapper>
                    <Typography variant="body1" component="h1" fontWeight="bold" align="center">Unable To Activate Account</Typography>
                    <Box sx={{ mt: 2, flexGrow: 1 }}>
                        <Typography variant="body1" color="text.secondary">We encountered an issue while trying to activate your account. Unfortunately, we were unable to complete the activation process. Please try again or contact our support team for assistance. We’re here to help you get started!</Typography>
                    </Box>
                    <Button href='/auth' variant="contained" color="primary">Go Sign In</Button>
                </Wrapper>
            )
    }
};

export default ResetPassword;
