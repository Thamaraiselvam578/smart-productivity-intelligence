"use client"

import React, { useState, useRef, useImperativeHandle, useEffect } from 'react'
import { Add, DeleteOutlined, EditOutlined } from '@mui/icons-material'
import { Box, IconButton, Typography, Checkbox, TableContainer, Table, TableHead, TableCell, TableRow, TableBody, Button, Stack, Paper, } from '@mui/material'
import { tableStyle, tableHeadStyle } from './styles'
import toast from 'react-hot-toast'
import { axiosInstance } from '@/utils/apiUtils'
import { generateRandId } from '@/utils/basicUtils'
import Loader from '@/components/loader'
import EmptyBox from '@/components/empty'

type Props = {
    designations?: Designations
}

type Designations = Designation[]

type Designation = {
    id: number | string;
    designation_name: string;
    created_at?: Date;
    updated_at?: Date;
    error?: Boolean
}

type RowProps = {
    index: number,
    designation: Designation,
    error: Boolean, rowRef: any,
    onDelete: (id: string | number) => void
}

const DesignationRow = ({ index, designation, error, rowRef, onDelete }: RowProps) => {
    const [title, setTitle] = useState<string>(designation.designation_name)
    const [isError, setIsError] = useState<Boolean>(error)

    useImperativeHandle(rowRef, () => ({
        getRowData() {
            return { ...designation, designation_name: title }
        }
    }), [title, designation])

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
                    placeholder='Enter Designation Name'
                    onChange={e => {
                        setTitle(e.target.value);
                        setIsError(e.target.value.length === 0)
                    }}
                    onBlur={e => setIsError(e.target.value.length === 0)}
                />
            </TableCell>
            <TableCell align="right">
                <IconButton size='small' onClick={e => onDelete(designation.id)} color='error'>
                    <DeleteOutlined />
                </IconButton>
            </TableCell>
        </TableRow>
    )
}

const DesignationComponent = (props: Props) => {
    const ref = useRef<any[]>([]);
    const [designations, setDesignations] = useState<Designations>(props?.designations || [])
    const [loading, setLoading] = useState(false)

    const vailation = async () => {
        let hadError = false
        let exist = false
        const designations = ref.current.filter(row => row !== null).map(row => row.getRowData())
        const updated = designations.map((designation: Designation) => {
            let error = designation.designation_name.trim().length === 0
            let isExist = designations.some(el => (
                el.id !== designation.id &&
                designation.designation_name !== "" &&
                String(el.designation_name).toLowerCase() === String(designation.designation_name).toLowerCase()
            ))
            exist = exist || isExist
            hadError = hadError || error

            return { ...designation, error: error || isExist, }
        })
        await setDesignations(updated)

        return { updated, error: hadError, exist }
    }

    const handleSubmit = async () => {
        const { error, updated, exist } = await vailation()

        if (!exist && error) {
            toast.error("Please fill the all fields")
            return
        }
        if (exist) {
            toast.error("Designation name must be unique")
            return
        }

        try {
            const response = await axiosInstance.post('/api/designations', updated)
            toast.success(response.data.message)
        } catch (error: any) {
            toast.error(error.message)
            console.log('error: ', error);
        }
    }


    const getDesignations = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get('/api/designations')
            setDesignations(response.data.data.designations)
            setLoading(false)
        } catch (error) {
            setLoading(false)
            console.log('error: ', error);
        }
    }

    useEffect(() => {
        getDesignations()
    }, [])

    return (
        <>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, justifyContent: "space-between", mb: 2 }}>
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }} color="initial">Designations</Typography>
                </Box>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<Add />}
                    onClick={e => {
                        setDesignations(designations => [...designations, { id: generateRandId(10), designation_name: "" }])
                    }}>
                    Add Designation
                </Button>
            </Box>
            <TableContainer component={Paper} className='scroll-bar' sx={{ borderRadius: 2 }}>
                <Table stickyHeader sx={tableStyle}>
                    <TableHead>
                        <TableRow sx={tableHeadStyle}>
                            <TableCell sx={{ width: 40 }}>SI no</TableCell>
                            <TableCell>Designation Name</TableCell>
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
                                designations.length > 0 ?
                                    designations.map((designation, index) => (
                                        <DesignationRow
                                            key={designation.id}
                                            index={index}
                                            rowRef={(el: any) => ref.current[index] = el}
                                            designation={designation}
                                            error={designation?.error || false}
                                            onDelete={(id) => {
                                                setDesignations(designations => designations.filter(designation => designation.id !== id))
                                            }}
                                        />
                                    )) :
                                    <TableRow>
                                        <TableCell colSpan={3} sx={{ bgcolor: "#fff" }}>
                                            <EmptyBox title='No desiginations available' sx={{ height: 400 }} />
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

export default DesignationComponent