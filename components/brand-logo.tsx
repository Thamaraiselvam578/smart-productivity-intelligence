"use client"

import React from "react";
import Image from "next/image";
import { Box, Stack, Typography } from "@mui/material";
import Logo from "@/assets/logo.png";

export default function BrandLogo({
    size = 38,
    centered = false,
    showSubtitle = true,
}: {
    size?: number;
    centered?: boolean;
    showSubtitle?: boolean;
}) {
    return (
        <Stack
            direction={centered ? "column" : "row"}
            alignItems="center"
            spacing={centered ? 1 : 1.5}
            sx={{ textAlign: centered ? "center" : "left" }}
        >
            <Box
                sx={{
                    width: size + 8,
                    height: size + 8,
                    borderRadius: 2.5,
                    bgcolor: "rgba(33, 32, 96, 0.06)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    p: 0.75,
                    flexShrink: 0,
                }}
            >
                <Image src={Logo} alt="IntliTracker" width={size} height={size} style={{ objectFit: "contain" }} />
            </Box>
            <Box>
                <Typography
                    sx={{
                        fontWeight: 800,
                        fontSize: centered ? 22 : 18,
                        letterSpacing: "-0.02em",
                        lineHeight: 1.15,
                        color: "primary.main",
                    }}
                >
                    Intli<Box component="span" sx={{ color: "#e67e22" }}>Tracker</Box>
                </Typography>
                {showSubtitle && (
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11, fontWeight: 500, display: "block" }}>
                        Workforce &amp; Productivity
                    </Typography>
                )}
            </Box>
        </Stack>
    );
}
