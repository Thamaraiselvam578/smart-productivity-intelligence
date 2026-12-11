import * as React from 'react';
import Box from '@mui/material/Box';
import CircularProgress, { circularProgressClasses, CircularProgressProps, } from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography'
import moment from 'moment';

type Props = {
    clockInData: {
        id?: number,
        user?: any,
        attendance_date?: Date,
        in_time?: Date,
        out_time?: Date,
        clocked_seconds?: number,
        on_time?: Boolean,
        status?: number,
        created_at?: Date,
        updated_at?: Date
    } | null,
    size?: "small"
}


const secondsToHms = (givenSeconds: number) => {
    const hours = Math.floor(givenSeconds / 3600)
    const minutes = Math.floor((givenSeconds - (hours * 3600)) / 60)
    const seconds = givenSeconds - (hours * 3600) - (minutes * 60)
    return `${hours < 10 ? '0' + hours : hours}:${minutes < 10 ? '0' + minutes : minutes}:${seconds < 10 ? '0' + seconds : seconds}`
}

export default function Timer({ clockInData, size }: Props) {
    const [progress, setProgress] = React.useState(0);
    const [time, setTime] = React.useState("00:00:00");

    React.useEffect(() => {
        const interval = setInterval(() => {
            if (clockInData?.in_time && !clockInData?.out_time) {
                const clockedSeconds = moment().diff(moment(clockInData.in_time), 'seconds')
                setProgress(((clockedSeconds / 3600) * 100) / 9)
                setTime(secondsToHms(clockedSeconds))
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [clockInData]);

    React.useEffect(() => {
        if (clockInData?.in_time && clockInData?.out_time) {
            const clockedSeconds = moment(clockInData.out_time).diff(moment(clockInData.in_time), 'seconds')
            setProgress(((clockedSeconds / 3600) * 100) / 9)
            setTime(secondsToHms(clockedSeconds))
        }
    }, [clockInData]);

    return (
        <Box sx={{ position: 'relative' }}>
            <CircularProgress
                variant="determinate"
                sx={{ color: "grey.200", }}
                size={200}
                thickness={2}
                value={100}
            />
            <Box
                sx={{
                    position: 'absolute', top: "50%",
                    left: "50%", transform: "translate(-50%, -50%)",
                    textAlign: "center"
                }}>
                <Typography variant="h5" color="initial" sx={{ fontWeight: 600 }}>{time}</Typography>
                <Typography sx={{ fontSize: 12, fontWeight: 500, color: "text.secondary" }}>hours</Typography>
                {
                    (clockInData?.status === 3 || clockInData?.status === 2) ?
                        <Typography sx={{ fontSize: 12 }} color="text.secondary">{clockInData?.status === 3 ? "Leave" : "Absent"}</Typography> :
                        <Typography sx={{ fontSize: 12 }} color="text.secondary">{clockInData?.in_time ? clockInData?.out_time ? "You're clocked-out" : "You're clocked" : "Not clocked-in"}</Typography>
                }
            </Box>
            <CircularProgress
                variant="determinate"
                disableShrink
                sx={{
                    color: 'success.main',
                    animationDuration: '550ms',
                    position: 'absolute',
                    left: 0,
                    [`& .${circularProgressClasses.circle}`]: {
                        strokeLinecap: 'round',
                    },
                }}
                size={200}
                thickness={2}
                value={progress}
            />
        </Box>
    );
}
