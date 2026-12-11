"use client"

import { Box, Button, Typography, Stack, Avatar } from '@mui/material';
import CircularProgress from '@mui/material/CircularProgress';
import { useState } from 'react';
import { useTheme } from '@emotion/react';
import { useRef } from 'react';
import { useEffect } from 'react';
import ModalBox from './modal';


type Props = {
    children: React.ReactNode,
    primaryBtnTxt: string,
    primaryBtnStyles?: any,
    onPrimaryClick: (e: any) => void,
    secondaryBtnTxt: string,
    secondaryBtnStyles?: any,
    onSecondaryClick: (e: any) => void,
    show: boolean,
    title: string,
    variant: 'info' | 'warning' | 'error' | 'success',
    consent?: boolean,
    icon: React.ReactNode
}

const Popup = (props: Props) => {

    const theme = useTheme()
    const [isPrimaryLoading, setIsPrimaryLoading] = useState(false)
    const [isSecondaryLoading, setIsSecondaryLoading] = useState(false)
    // const [disablePrimary, setDisablePrimary] = useState(props.consent)
    const isPrimaryClicked = useRef(false)

    useEffect(() => {
        if (!props.show) {
            isPrimaryClicked.current = false
        }
        setIsPrimaryLoading(false)
        setIsSecondaryLoading(false)
    }, [props.show])
    return (
        <ModalBox
            open={props.show}
            sx={{ border: 0, boxShadow: 0, width: 400, borderRadius: 1.4 }}
        >
            <Box sx={{ p: "15px !important", position: "relative" }}>
                <Avatar sx={{ height: 60, width: 60, bgcolor: `${props.variant}.light`, fontSize: 30, color: `#fff` }}>
                    {props.icon}
                </Avatar>
                <Typography variant='h6' sx={{ fontWeight: "500", my: 1 }}>{props.title}</Typography>
                {props.children}
                <Box sx={{ mt: 5 }}>
                    <Stack gap={1} sx={{ flexDirection: "row-reverse" }} alignItems="center">
                        <Button
                            color={props.variant}
                            sx={{ px: 4, ...props.primaryBtnStyles }}
                            disabled={isPrimaryLoading}
                            variant="contained"
                            fullWidth
                            startIcon={isPrimaryLoading && <CircularProgress sx={{ width: "20px !important", height: "20px !important", verticalAlign: "middle", ml: 1, color: "grey.500" }} />}
                            onClick={(e) => { setIsPrimaryLoading(true); props.onPrimaryClick(e) }}
                        >
                            {props.primaryBtnTxt}
                        </Button>
                        <Button
                            sx={{
                                px: 4,
                                ...props.secondaryBtnStyles
                            }}
                            variant="outlined"
                            fullWidth
                            color={props.variant}
                            startIcon={isSecondaryLoading && <CircularProgress sx={{ width: "20px !important", height: "20px !important", verticalAlign: "middle", ml: 1, color: "grey.500" }} />}
                            disabled={isSecondaryLoading}
                            onClick={(e) => { setIsSecondaryLoading(true); props.onSecondaryClick(e) }}
                        >
                            {props.secondaryBtnTxt}
                        </Button>
                    </Stack>
                </Box>
            </Box>
        </ModalBox >
    )
}

export default Popup