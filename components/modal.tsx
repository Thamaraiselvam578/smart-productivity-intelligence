"use client"

import React from 'react';
import { Box, Dialog, Typography, Slide, IconButton, Stack } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close';
import { TransitionProps } from '@mui/material/transitions';

const Transition = React.forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<any, any>;
    },
    ref: React.Ref<unknown>,
) {
    return <Slide direction="up" ref={ref} {...props} />;
});


interface Props {
    children: React.ReactNode;
    open: boolean;
    onClose?: () => void;
    sx?: object;
    title?: string;
    subtitle?: string;
    showCloseButton?: boolean;
    isBottomSheet?: boolean;
}

const ModalBox = ({
    children,
    open = false,
    onClose = () => { },
    sx,
    title,
    subtitle,
    showCloseButton = true,
    isBottomSheet
}: Props) => {
    const dialogStyle = {
        outline: 'none',
        backgroundColor: '#fff',
        borderRadius: 2,
        border: 1,
        borderColor: 'divider',
        boxShadow: '-1px 2px 20px 3px #00000025',
        overflow: 'auto',
        '& *': { boxSizing: 'border-box' },
        '@media (max-width: 600px)': {
            margin: isBottomSheet ? 0 : '20px',
        },
        ...sx,
    };

    const bottomSheetStyle = {
        '.MuiDialog-container': {
            alignItems: { xs: 'end', sm: 'center' },
        },
        '.MuiDialog-paper': {
            borderRadius: { xs: '15px 15px 0 0', sm: 2 },
        },
    };

    return (
        <Dialog
            open={Boolean(open)}
            TransitionComponent={Transition}
            onClose={onClose}
            sx={isBottomSheet ? bottomSheetStyle : {}}
            aria-modal="true"
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: { ...dialogStyle },
                className: 'scroll-bar',
            }}
        >
            <Box>
                {title && (
                    <Stack
                        direction="row"
                        sx={{
                            px: { xs: 1.5, sm: 1.8 },
                            py: { xs: 0.5, sm: 1 },
                            minHeight: 50,
                            borderBottom: 1,
                            borderColor: 'divider',
                            justifyContent: 'end',
                            alignItems: subtitle ? 'start' : 'center',
                            position: 'sticky',
                            top: 0,
                            left: 0,
                            zIndex: 1,
                            bgcolor: 'background.paper',
                        }}
                    >
                        <Box sx={{ flexGrow: 1 }}>
                            <Typography sx={{ fontSize: { xs: 14, sm: 16 }, fontWeight: 600 }} color="#000">
                                {title}
                            </Typography>
                            {subtitle && (
                                <Typography color="text.secondary" sx={{ fontSize: 13 }}>
                                    {subtitle}
                                </Typography>
                            )}
                        </Box>
                        {showCloseButton && (
                            <IconButton onClick={onClose} size="small">
                                <CloseIcon sx={{ fontSize: 22 }} />
                            </IconButton>
                        )}
                    </Stack>
                )}
                <Box className="modal-child" sx={{ '& > div': { p: 1.5 }, bgcolor: 'background.paper', '.MuiInputBase-root': { minHeight: 38 } }}>
                    {children}
                </Box>
            </Box>
        </Dialog>
    );
};

export default ModalBox