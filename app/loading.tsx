"use client"

import React from 'react';
import { Stack } from '@mui/material';
import Loader from '@/components/loader';

const Loading = () => {
    return (
        <Stack sx={{
            height: "95vh",
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
        }}>
            <Loader />
        </Stack>
    );
};

export default Loading;
