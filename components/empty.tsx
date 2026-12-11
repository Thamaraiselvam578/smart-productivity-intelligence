import { Box, Paper, Stack, Typography } from '@mui/material'
import React from 'react'
import EmptyIcon from "@/assets/empty.png"
import Image from 'next/image'

type Props = {
    title: string,
    text?: string,
    size?: "small" | "medium" | "large",
    children?: React.ReactNode,
    sx?: any
}

const EmptyBox = (props: Props) => {
    return (
        <Stack sx={{ p: { xs: 1, sm: 2, md: 3, lg: 4, xl: 5 }, m: { xs: 1, sm: 2, md: 3 }, borderRadius: 2, alignItems: "center", justifyContent: "center", ...props.sx, textAlign: "center" }}>
            <Stack sx={{
                height: { xs: 80, sm: 100, md: 120, lg: 140 }, width: { xs: 80, sm: 100, md: 120, lg: 140 },
                borderRadius: "50%", bgcolor: "#9280e93d", alignItems: "center", justifyContent: "center", "& img": { height: "60%", width: "60%" }
            }}>
                <Image draggable="false" src={EmptyIcon} alt="Logo" />
            </Stack>
            <Typography sx={{ fontSize: { xs: "0.8rem", sm: "1rem", md: "1.2rem", lg: "1.4rem" }, fontWeight: 600, mt: 2 }} > {props.title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: 500, mx: "auto", whiteSpace: "pre-line" }}>
                {props.text ? props.text : "Currently, there's no content available. Feel free to add more data to populate your space."}
            </Typography>
            {props.children}
        </Stack>
    )
}

export default EmptyBox