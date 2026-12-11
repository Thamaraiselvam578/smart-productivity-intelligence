"use client"
import { CalendarMonthOutlined, Close } from '@mui/icons-material';
import { Box, Button, IconButton } from '@mui/material';
import moment from 'moment';
import React, { memo, useState } from 'react'
import toast from 'react-hot-toast';
import DatePicker from 'react-multi-date-picker';

type Props = {
    onChange: (value: any) => void,
    value: any,
    sx?: any,
}

const DateRangePicker = ({ onChange, value }: Props) => {
    const datePickerRef = React.useRef<any>(null);
    const [selectedRange, setSelectedRange] = useState<any[]>([...value]);

    const handleApplyDateRange = () => {
        if (selectedRange.length < 2) {
            return toast.error("Please select start and end date")
        }

        onChange({
            start_date: moment(selectedRange[0]).format("YYYY-MM-DD"),
            end_date: moment(selectedRange[1]).format("YYYY-MM-DD"),
            applied_filter: true
        })

        if (datePickerRef.current) {
            datePickerRef.current?.closeCalendar()
        }
    }

    const handleReset = () => {
        setSelectedRange([])
        onChange({
            start_date: moment().startOf("month").format('YYYY-MM-DD'),
            end_date: moment().endOf("month").format('YYYY-MM-DD'),
            applied_filter: false
        })

        if (datePickerRef.current) {
            datePickerRef.current?.closeCalendar()
        }
    }

    const handleChange = (value: any) => {
        const newRange = []
        if (value[0]) {
            newRange.push(value[0].format())
        }
        if (value[1]) {
            newRange.push(value[1].format())
        }
        setSelectedRange(newRange)
    }

    return (
        <DatePicker
            ref={datePickerRef}
            range
            rangeHover
            format='DD-MMM-YYYY'
            numberOfMonths={2}
            maxDate={new Date()}
            value={selectedRange}
            onChange={handleChange}
            render={(value, openCalender) => (
                <>
                    <Button
                        variant="contained"
                        startIcon={<CalendarMonthOutlined />}
                        color="secondary"
                        onClick={openCalender}
                    >
                        {selectedRange.length ? selectedRange.join("~") : `Date range`}
                    </Button>
                    {
                        !!selectedRange.length && (
                            <IconButton
                                size="small"
                                sx={{ borderRadius: 1.3, bgcolor: 'error.main', "&:hover": { bgcolor: 'error.dark' }, color: 'white', ml: .5, py: 1, px: 1 }}
                                onClick={handleReset}>
                                <Close fontSize='small' />
                            </IconButton>
                        )
                    }
                </>
            )}
        >
            <Box sx={{ textAlign: "end", p: 1 }}>
                <Button
                    variant="outlined"
                    sx={{ mr: 1 }}
                    color="error"
                    onClick={handleReset}
                    size='small'
                >
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleApplyDateRange}
                    size='small'
                >
                    Apply
                </Button>
            </Box>
        </DatePicker>
    )
}

export default memo(DateRangePicker)