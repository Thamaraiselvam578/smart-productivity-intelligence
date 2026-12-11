"use client"

import React, { useState } from "react";
import { AppBar, Box, Container, Drawer, IconButton, Toolbar } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import Sidebar from "@/components/sidebar";
import BrandLogo from "@/components/brand-logo";

const DRAWER_WIDTH = 256;

export default function AppShell({ children }: { children: React.ReactNode }) {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
            {/* Desktop persistent sidebar */}
            <Box
                component="nav"
                sx={{
                    width: { md: DRAWER_WIDTH },
                    flexShrink: { md: 0 },
                    display: { xs: "none", md: "block" },
                    height: "100vh",
                    position: "sticky",
                    top: 0,
                }}
            >
                <Sidebar />
            </Box>

            {/* Mobile slide-over drawer */}
            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={() => setMobileOpen(false)}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: "block", md: "none" },
                    "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box", border: 0 },
                }}
            >
                <Sidebar onNavigate={() => setMobileOpen(false)} />
            </Drawer>

            {/* Main content */}
            <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                <AppBar
                    position="sticky"
                    elevation={0}
                    sx={{
                        display: { xs: "flex", md: "none" },
                        bgcolor: "background.paper",
                        color: "text.primary",
                        borderBottom: 1,
                        borderColor: "divider",
                    }}
                >
                    <Toolbar sx={{ justifyContent: "space-between", px: 2 }}>
                        <BrandLogo size={30} showSubtitle={false} />
                        <IconButton edge="end" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
                            <MenuIcon />
                        </IconButton>
                    </Toolbar>
                </AppBar>

                <Box component="main" sx={{ flexGrow: 1, py: { xs: 2.5, md: 3.5 }, px: { xs: 0, sm: 1 } }}>
                    <Container maxWidth="xl">{children}</Container>
                </Box>
            </Box>
        </Box>
    );
}
