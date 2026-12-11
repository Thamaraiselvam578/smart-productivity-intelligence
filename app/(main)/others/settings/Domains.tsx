"use client"

import React, { useState, useRef, useImperativeHandle, useEffect, Suspense } from 'react'
import { Add, DeleteOutlined, EditOutlined } from '@mui/icons-material'
import { Box, IconButton, Typography, Checkbox, TableContainer, Table, TableHead, TableCell, TableRow, TableBody, Button, Stack, Paper, } from '@mui/material'
import { tableStyle, tableHeadStyle } from './styles'
import toast from 'react-hot-toast'
import { axiosInstance } from '@/utils/apiUtils'
import { generateRandId } from '@/utils/basicUtils'
import Loader from '@/components/loader'
import EmptyBox from '@/components/empty'

type Props = {
    domains?: Domains
}

type Domains = Domain[]

type Domain = {
    id: number | string;
    domain_name: string;
    created_at?: Date;
    updated_at?: Date;
    error?: Boolean
}

const DomainRow = ({ index, domain, error, rowRef, onDelete }: { index: number, domain: Domain, error: Boolean, rowRef: any, onDelete: (id: string | number) => void }) => {
    const [title, setTitle] = useState<string>(domain.domain_name)
    const [isError, setIsError] = useState<Boolean>(error)

    useImperativeHandle(rowRef, () => ({
        getRowData() {
            return { ...domain, domain_name: title }
        }
    }), [title, domain])

    useEffect(() => {
        setIsError(error)
    }, [error])

    return (
        <TableRow>
            <TableCell sx={{ width: 40 }}>{String(index + 1).padStart(1, "0")}</TableCell>
            <TableCell sx={{
                "& input": {
                    all: "unset",
                    border: 2,
                    px: 1,
                    py: .5,
                    borderRadius: 1,
                    borderColor: isError ? "error.main" : "transparent",
                    "&:hover": {
                        borderColor: isError ? "error.main" : "#77add6"
                    },
                    "&:focus": {
                        borderColor: isError ? "error.main" : "#0a94e1"
                    }
                }
            }}>
                <input
                    type='text'
                    value={title}
                    placeholder='Enter Domain Name'
                    onChange={e => {
                        setTitle(e.target.value);
                        setIsError(e.target.value.length === 0)
                    }}
                    onBlur={e => setIsError(e.target.value.length === 0)}
                />
            </TableCell>
            <TableCell align="right">
                <IconButton size='small' onClick={e => onDelete(domain.id)} color='error'>
                    <DeleteOutlined />
                </IconButton>
            </TableCell>
        </TableRow>
    )
}

const DomainsComponent = (props: Props) => {
    const ref = useRef<any[]>([]);
    const [domains, setDomains] = useState<Domains>(props?.domains || [])
    const [loading, setLoading] = useState(false)

    const vailation = async () => {
        let hadError = false
        let exist = false
        const domains = ref.current.filter(row => row !== null).map(row => row.getRowData())
        const updated = domains.map((domain: Domain) => {
            let error = domain.domain_name.trim().length === 0
            let isExist = domains.some(el => (
                el.id !== domain.id &&
                domain.domain_name !== "" &&
                String(el.domain_name).toLowerCase() === String(domain.domain_name).toLowerCase()
            ))
            exist = exist || isExist
            hadError = hadError || error

            return { ...domain, error: error || isExist, }
        })
        await setDomains(updated)

        return { updated, error: hadError, exist }
    }

    const handleSubmit = async () => {
        const { error, updated, exist } = await vailation()

        if (!exist && error) {
            toast.error("Please fill the all fields")
            return
        }
        if (exist) {
            toast.error("Domain name must be unique")
            return
        }

        try {
            const response = await axiosInstance.post('/api/domains', updated)
            toast.success(response.data.message)
        } catch (error: any) {
            toast.error(error.message)
            console.log('error: ', error);
        }
    }


    const getDomains = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get('/api/domains')
            setDomains(response.data.data.domains)
            setLoading(false)
        } catch (error) {
            setLoading(false)
            console.log('error: ', error);
        }
    }

    useEffect(() => {
        getDomains()
    }, [])

    return (
        <>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, justifyContent: "space-between", mb: 2 }}>
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }} color="initial">Domains</Typography>
                </Box>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<Add />}
                    onClick={e => {
                        setDomains(domains => [...domains, { id: generateRandId(10), domain_name: "" }])
                    }}>
                    Add Domain
                </Button>
            </Box>
            <TableContainer component={Paper} className='scroll-bar' sx={{ borderRadius: 2 }}>
                <Table stickyHeader sx={tableStyle}>
                    <TableHead>
                        <TableRow sx={tableHeadStyle}>
                            <TableCell sx={{ width: 40 }}>SI no</TableCell>
                            <TableCell>Domain Name</TableCell>
                            <TableCell align="right">Action</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody className="scroll-bar">
                        {
                            loading ?
                                <TableRow>
                                    <TableCell colSpan={3}>
                                        <Stack sx={{ height: "60vh", alignItems: "center", justifyContent: "center" }}>
                                            <Loader />
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                                :
                                domains.length > 0 ?
                                    domains.map((domain, index) => (
                                        <DomainRow
                                            key={domain.id}
                                            index={index}
                                            rowRef={(el: any) => ref.current[index] = el}
                                            domain={domain}
                                            error={domain?.error || false}
                                            onDelete={(id) => {
                                                setDomains(domains => domains.filter(domain => domain.id !== id))
                                            }}
                                        />
                                    )) :
                                    <TableRow>
                                        <TableCell colSpan={3} sx={{ bgcolor: "#fff" }}>
                                            <EmptyBox title='No domains available' sx={{ height: 400 }} />
                                        </TableCell>
                                    </TableRow>
                        }
                    </TableBody>
                </Table>
            </TableContainer>
            {
                !loading &&
                <Box sx={{ textAlign: "end", mt: 2 }}>
                    <Button variant="contained" color="primary" onClick={handleSubmit}>Save</Button>
                </Box>
            }
        </>
    )
}

export default DomainsComponent