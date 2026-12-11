import React from 'react';
import Logo from '@/assets/logo.png';
import Logotext from '@/assets/logotext.png';
import Image from 'next/image';
import GitHubSignin from '@/components/git-sign-button';
import SigninForm from '@/components/signin-form';
import { Box, Typography, Paper, Divider, Link, Grid, Stack } from '@mui/material';

type Props = {};

const SigninPage = async (props: Props) => {
    return (
        <Stack
            sx={{
                p: 2,
                boxSizing: "border-box",
                minHeight: '100vh',
                backgroundImage: "url('https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead')",
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <Paper sx={{ width: 1, maxWidth: '1000px', margin: 0, bgcolor: 'white', boxShadow: 3, borderRadius: 2, overflow: "hidden" }}>
                <Grid container >
                    <Grid size={{ xs: 12, sm: 6, lg: 5 }}>
                        <Stack sx={{ px: 2, py: { xs: 3, md: 4, lg: 6, xl: 8 }, textAlign: "center", maxWidth: 350, mx: "auto", gap: 3 }}>
                            <Stack alignItems={"center"} gap={1}>
                                <Image src={Logo} alt="Logo" width={48} />
                                <Image src={Logotext} alt="Logo" width={128} />
                            </Stack>
                            <Typography variant="body1" component="h1" fontWeight="bold" align="center">  Sign In</Typography>
                            <Box sx={{ mt: 4, flexGrow: 1 }}>
                                <SigninForm />
                                <Box sx={{ my: 5 }}>
                                    <Divider sx={{ mb: 2 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 'medium', color: 'text.secondary', }} > Or sign up with github </Typography>
                                    </Divider>
                                </Box>
                                <GitHubSignin />
                            </Box>
                            <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ fontSize: 12 }}>
                                I agree to abide by templatana's{' '}
                                <Link href="#" underline="hover" color="text.primary"> Terms of Service </Link>{' '} and its{' '}
                                <Link href="#" underline="hover" color="text.primary">  Privacy Policy </Link>
                            </Typography>
                        </Stack>
                    </Grid>
                    <Grid size={{ xs: 0, sm: 6, lg: 7 }} >
                        <Box sx={{
                            height: 1,
                            p: 3,
                            boxSizing: "border-box",
                            backgroundColor: "#bae6fd",
                            backgroundImage: "url('https://storage.googleapis.com/devitary-image-host.appspot.com/15848031292911696601-undraw_designer_life_w96d.svg')",
                            backgroundSize: 'contain',
                            backgroundPosition: 'center',
                            backgroundRepeat: 'no-repeat',
                            display: { xs: 'none', lg: 'flex' },
                            borderRadius: '8px 0 0 8px',
                        }}>
                        </Box>
                    </Grid>
                </Grid>
            </Paper>
        </Stack>
    );
};

export default SigninPage;
