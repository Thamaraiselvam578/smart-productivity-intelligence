import { KeyboardArrowLeft, KeyboardArrowRight } from '@mui/icons-material'
import { Box, Button, IconButton, Tooltip } from '@mui/material'
import moment from 'moment'
import React, { memo } from 'react'
import DatePicker from 'react-multi-date-picker'

type DateObj = {
    start_date: string,
    end_date: string
}

type Props = {
    onChange: (date: DateObj) => void,
    value: DateObj
}

const YearPicker = ({ onChange, value }: Props) => {

    const handleChangePreviousMonth = () => {
        onChange({
            start_date: moment(value.start_date).subtract(1, "year").startOf("year").format("YYYY-MM-DD"),
            end_date: moment(value.end_date).subtract(1, "year").endOf("year").format("YYYY-MM-DD")
        })
    }

    const handleChangeNextMonth = () => {
        onChange({
            start_date: moment(value.start_date).add(1, "year").startOf("year").format("YYYY-MM-DD"),
            end_date: moment(value.end_date).add(1, "year").endOf("year").format("YYYY-MM-DD")
        })
    }

    return (
        <Box sx={{ display: "flex", alignItems: 'center', gap: 2 }}>
            <Tooltip title="Previous Year" >
                <IconButton size='small'
                    sx={{ bgcolor: "#e2e2e24a", color: "text.secondary", borderRadius: 1.5, border: 1, borderColor: "divider", px: .8 }}
                    onClick={handleChangePreviousMonth}
                >
                    <KeyboardArrowLeft sx={{ fontSize: 15 }} />
                </IconButton>
            </Tooltip>
            <DatePicker
                value={value.start_date}
                onChange={(value) => {
                    if (value) {
                        const date = value.format("YYYY-MM-DD")
                        onChange({
                            start_date: date,
                            end_date: moment(date).endOf("year").format("YYYY-MM-DD")
                        })
                    }
                }}
                onlyYearPicker
                render={(_value, openCalendar) => <Button onClick={openCalendar} variant="text" color="primary">{moment(value?.start_date).format("YYYY")}</Button>}
            />
            <Tooltip title="Next Year" >
                <span style={{ display: "flex" }}>
                    <IconButton size='small'
                        disabled={moment(value.start_date).format("YYYY") === moment().format("YYYY")}
                        onClick={handleChangeNextMonth}
                        sx={{ bgcolor: "#e2e2e24a", color: "text.secondary", borderRadius: 1.5, border: 1, borderColor: "divider", px: .8 }}>
                        <KeyboardArrowRight sx={{ fontSize: 15 }} />
                    </IconButton>
                </span>
            </Tooltip>
        </Box>
    )
}

export default memo(YearPicker)