import React from 'react'
import { Box, Typography, Stack, InputAdornment, Paper, TextField, Chip, Avatar, Button, Grid } from '@mui/material'
import { CreateNewFolderOutlined } from '@mui/icons-material';
import { axiosInstance } from '@/utils/apiUtils';
import ModalBox from '@/components/modal';
import { Field, Form, Formik } from 'formik';
import { TextField as FormikTextField } from 'formik-mui';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import Loader from '@/components/loader';
import EmptyBox from '@/components/empty';

type Props = {}

type Project = {
    id?: number;
    created_at?: Date;
    updated_at?: Date;
    project_name: string;
    project_description: string;
}

const ProjectComponent = (props: Props) => {

    const [open, setOpen] = React.useState(false);
    const [projects, setProjects] = React.useState<Project[]>([]);
    const [loading, setLoading] = React.useState(false);
    const [project, setProject] = React.useState<Project>({
        project_name: '',
        project_description: ''
    })

    const getProjects = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get('/api/projects')
            setProjects(response.data.data.projects)
            setLoading(false)
        } catch (error) {
            setLoading(false)
            console.error('error: ', error);
        }
    }

    const handleDeleteProject = async (id: number) => {
        try {
            const response = await axiosInstance.delete(`/api/projects/${id}`)
            toast.success(response.data.message)
            getProjects()
        } catch (error) {
            console.log('error: ', error);
        }
    }

    React.useEffect(() => {
        getProjects()
    }, [])

    return (
        <>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, justifyContent: "space-between", mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }} color="initial">Projects</Typography>
                <Button variant="contained"
                    onClick={e => {
                        setOpen(true); setProject({
                            project_name: '',
                            project_description: ''
                        })
                    }} color="primary" startIcon={<CreateNewFolderOutlined />}>Add New project</Button>
            </Box>
            {
                loading ?
                    <Stack sx={{ height: "55vh", alignItems: "center", justifyContent: "center" }}>
                        <Loader />
                    </Stack> :

                    projects.length > 0 ?
                        <Grid container spacing={2}>
                            {
                                projects.map((project, index) => (
                                    <Grid key={project.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                        <Paper
                                            sx={{
                                                p: 2, borderRadius: "10px",
                                                boxShadow: "0px 0px 6px 0px #0000000a",
                                                border: "1px solid #ebebeb",
                                                justifyContent: "start",
                                                textAlign: "left",
                                                height: 1,
                                                boxSizing: "border-box",
                                                cursor: "pointer"
                                            }}
                                            onClick={() => {
                                                setProject(project)
                                                setOpen(true)
                                            }}
                                        >
                                            <Stack sx={{ gap: 1, alignItems: "start", justifyContent: "space-between", height: 1 }}>
                                                <Stack sx={{ gap: 1, alignItems: "start" }}>
                                                    <Avatar>{project.project_name.split(" ").slice(0, 2).map(e => e.charAt(0)).join("")}</Avatar>
                                                    <Box>
                                                        <Typography gutterBottom variant="h6" component="div">{project.project_name}</Typography>
                                                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{project.project_description}</Typography>
                                                    </Box>
                                                </Stack>
                                                <Box>
                                                    <Button size="small" variant='text' onClick={e => { e.stopPropagation(); handleDeleteProject(project.id || 0) }} color="error">Delete</Button>
                                                </Box>
                                            </Stack>
                                        </Paper>
                                    </Grid>
                                ))
                            }
                        </Grid> :
                        <EmptyBox title='No projects available' sx={{ height: "60vh", boxShadow: "2px 2px 5px 4px #0000000a" }} />
            }
            <ModalBox
                open={open}
                onClose={() => setOpen(false)}
                title={project.id ? "Edit Project" : "Add New Project"}
            >
                <Box sx={{ p: 2 }}>
                    <Formik
                        initialValues={{ ...project }}
                        validationSchema={Yup.object().shape({
                            project_name: Yup.string().required('Project Name is required'),
                            project_description: Yup.string().required('Project Description is required').max(150, "Project Description should be less than 150 characters"),
                        })}
                        onSubmit={async (values) => {
                            try {
                                if (project.id) {
                                    const response = await axiosInstance.put(`/api/projects/${project.id}`, values)
                                    toast.success(response.data.message)
                                } else {
                                    const response = await axiosInstance.post('/api/projects', values)
                                    toast.success(response.data.message)
                                }
                                setOpen(false);
                                getProjects()
                            }
                            catch (error) {
                                console.log('error: ', error);
                            }
                        }}
                    >
                        {
                            () => (
                                <Form>
                                    <Stack spacing={2}>
                                        <Field
                                            fullWidth
                                            required
                                            component={FormikTextField}
                                            id="project_name"
                                            name="project_name"
                                            label="Project Name"
                                        />
                                        <Field
                                            fullWidth
                                            required
                                            component={FormikTextField}
                                            id="project_description"
                                            name="project_description"
                                            multiline
                                            rows={3}
                                            label="Project Description"
                                        />
                                        <Box sx={{ display: "flex", gap: 1, justifyContent: "end" }}>
                                            <Button variant="outlined" color="error" onClick={() => setOpen(false)}>Cancel</Button>
                                            <Button variant="contained" color="primary" type="submit">Save</Button>
                                        </Box>
                                    </Stack>
                                </Form>
                            )
                        }
                    </Formik>
                </Box>
            </ModalBox >
        </>
    )
}

export default ProjectComponent