import React from 'react'
import Button from '@mui/material/Button'
import GitHubIcon from '@mui/icons-material/GitHub';

type Props = {}

const GithubSignin = async (props: Props) => {
    return (
        <form style={{ width: "100%" }}>
            <Button variant="contained" sx={{ bgcolor: "#2d2d2d", color: "#fff" }} startIcon={<GitHubIcon />} fullWidth color="primary">Sign In with Github</Button>
        </form>
    )
}

export default GithubSignin