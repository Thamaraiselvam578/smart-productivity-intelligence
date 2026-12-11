import * as React from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Divider from '@mui/material/Divider';
import ListItemText from '@mui/material/ListItemText';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';

type Project = {
    id: number,
    project_name: string,
    project_description: string
}

const colors = [
    '#36b78c',
    "#ffbe3a",
    "#3a8db2",
    "#3ac8e1",
    "#54d282",
    "#8b693a",
    "#764bc6",
    "#5A298A",
    "#38CCB3",
    "#ABC6ED",
    "#f5b849",
    "#4918ED",
    "#9a5bc7",
    "#deb8d5",
    "#DDDEB8",
    "#4D6956",
    "#0FA419",
]

type Props = {
    projects: Project[]
}

export default function ProjectList(props: Props) {
    return (
        <List sx={{ width: '100%', bgcolor: 'background.paper', maxHeight: 440, overflow: 'auto' }}>
            {
                props.projects.map((project: Project, index: number) => (
                    <React.Fragment key={index}>
                        <ListItem alignItems="flex-start" key={index}>
                            <ListItemAvatar>
                                <Avatar sx={{ bgcolor: colors[index], height: 30, width: 30, fontSize: 18, fontWeight: 600 }}>{project.project_name[0]}</Avatar>
                            </ListItemAvatar>
                            <ListItemText
                                primary={project.project_name}
                                secondary={
                                    <React.Fragment>
                                        <Typography
                                            component="span"
                                            variant="body2"
                                            sx={{ color: 'text.secondary', display: 'inline', fontSize: 12 }}
                                        >
                                            {project.project_description}
                                        </Typography>
                                    </React.Fragment>
                                }
                            />
                        </ListItem>
                        {index !== (props.projects.length - 1) &&
                            <Divider variant="inset" component="li" />
                        }
                    </React.Fragment>
                ))
            }
        </List>
    )
}
