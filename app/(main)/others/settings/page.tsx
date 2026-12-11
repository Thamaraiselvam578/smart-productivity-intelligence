"use client"

import { PersonAddAlt1Outlined } from '@mui/icons-material'
import { Box, Typography, Button, Tabs, Tab } from '@mui/material'
import Link from 'next/link'
import React, { useState } from 'react'
import TabPanel from '@/components/tab-panel'
import DomainComponent from './Domains'
import DesignationComponent from './Designations'
import ProjectComponent from './Projects'
import UserComponent from './Users'

const Settings = () => {
    const [tabValue, setTabValue] = useState(0)

    return (
        <Box sx={{ mt: 5, mb: 2 }}>
            <Box>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }} color="initial">Settings</Typography>
                {/* <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 600 }}>Lorem ipsum dolor sit amet consectetu. </Typography> */}
            </Box>
            <Box sx={{ display: "flex" }}>
                <Box sx={{ p: .8, borderRadius: 1.5, bgcolor: "#e2e2e24a" }}>
                    <Tabs
                        value={tabValue}
                        onChange={(e, newValue) => { setTabValue(newValue) }}
                        variant="scrollable"
                        scrollButtons="auto"
                        aria-label="scrollable auto tabs example"
                        sx={{
                            '& , & .MuiButtonBase-root.MuiTab-root': { minHeight: 25, zIndex: 1, textTransform: "capitalize", py: 1 },
                            "& .Mui-selected": { color: `#fff !important` },
                            "& .MuiTabs-indicator": { height: 1, borderRadius: 1.8 },
                            "&.MuiTabs-root": { py: "0 !important" }
                        }}
                    >
                        <Tab label="Employees" />
                        <Tab label="Domains" />
                        <Tab label="Designations" />
                        <Tab label="Projects" />
                    </Tabs>
                </Box>
            </Box>
            <Box sx={{ mt: 3 }}>
                <TabPanel value={tabValue} index={0}>
                    <UserComponent />
                </TabPanel>
                <TabPanel value={tabValue} index={1}>
                    <DomainComponent />
                </TabPanel>
                <TabPanel value={tabValue} index={2}>
                    <DesignationComponent />
                </TabPanel>
                <TabPanel value={tabValue} index={3}>
                    <ProjectComponent />
                </TabPanel>
            </Box>
        </Box>
    )
}

export default Settings