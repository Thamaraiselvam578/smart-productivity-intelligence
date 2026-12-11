"use client"
import { Button, CircularProgress, SxProps } from '@mui/material'
import React, { useState } from 'react'
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { FileDownloadOutlined } from '@mui/icons-material';
import { axiosInstance } from '@/utils/apiUtils';
import * as XLSX from 'xlsx';
import moment from 'moment';

type Props = {
    children?: React.ReactNode,
    url: string,
    sx?: SxProps,
    params?: any,
    color?: "primary" | "secondary" | "error" | "warning" | "success",
    variant?: "contained" | "outlined" | "text"
}

const DownloadButton = ({ children, url, params, sx, variant, color }: Props) => {
    const [loading, setLoading] = React.useState(false)
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };

    const download = async (value: string) => {
        setLoading(true)
        const dateRange: { start_date: string, end_date: string } = {
            start_date: moment().subtract(6, "months").startOf("month").format("YYYY-MM-DD"),
            end_date: moment().format("YYYY-MM-DD")
        }

        if (value === "LAST_3_MONTHS") {
            dateRange.start_date = moment().subtract(3, "months").startOf("month").format("YYYY-MM-DD")
            dateRange.end_date = moment().endOf("month").format("YYYY-MM-DD")
        }

        if (value === "CURRENT_YEAR") {
            dateRange.start_date = moment().startOf("year").format("YYYY-MM-DD")
            dateRange.end_date = moment().endOf("year").format("YYYY-MM-DD")
        }

        try {
            const response = await axiosInstance.get(url, {
                params: { ...dateRange, params }
            })
            const worksheet = XLSX.utils.json_to_sheet(response.data.data);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Report01');
            XLSX.writeFile(workbook, 'report.xlsx');
            setLoading(false)
        } catch (error) {
            setLoading(false)
            console.error('error: ', error);
        }
    }

    return (
        <>
            <Button
                onClick={handleClick}
                variant={variant || "outlined"}
                color={color || "primary"}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} sx={{ color: "text.secondary" }} /> : <FileDownloadOutlined />}
                sx={{ ...sx }}
            >
                {children}
            </Button>
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
            >
                <MenuItem onClick={() => { download("LAST_3_MONTHS"); setAnchorEl(null) }}>Last 3 months</MenuItem>
                <MenuItem onClick={() => { download("LAST_3_MONTHS"); setAnchorEl(null) }}>Last 6 months</MenuItem>
                <MenuItem onClick={() => { download("CURRENT_YEAR"); setAnchorEl(null) }}>Current Year</MenuItem>
            </Menu>
        </>
    )
}

export default DownloadButton