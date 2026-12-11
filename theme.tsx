'use client';
import { createTheme } from '@mui/material/styles';
import { handleBreakpoints } from '@mui/system';

const theme = createTheme({
    unstable_sxConfig: {
        size: { style: (props) => handleBreakpoints(props, props.size, (size) => ({ height: size, width: size })) },
        maxLines: {
            style: (props) => handleBreakpoints(props, props.maxLines, (maxLines) => ({
                display: '-webkit-box',
                WebkitLineClamp: maxLines,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                WebkitBoxOrient: 'vertical'
            }))
        },
    },
    palette: {
        primary: {
            main: '#212060',
        },
        secondary: {
            main: '#eeeeee',
        },
        text: {
            secondary: "#3c3c3cf0"
        }
    },
    cssVariables: true,
    typography: {
        fontFamily: 'var(--font-geist-sans)',
    },
    components: {
        MuiPaper: {
            styleOverrides: {
                root: {
                    boxShadow: "0 0 2px 0 rgba(145 158 171 / 0.2),0 12px 24px -4px rgba(145 158 171 / 0.12) !important",
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: "6px",
                    textTransform: 'none',
                    boxShadow: '1px 1px 4px 0 #0000000f',
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    borderRadius: '6px',
                    borderColor: "#e5e5e5",
                    "& MuiInputBase-root": {
                        borderRadius: '6px',
                    },
                    "& fieldset": {
                        borderColor: "#e4e4e4",
                    },
                    '& .MuiOutlinedInput-root': {
                        borderRadius: '6px',
                        borderColor: "#e5e5e5"
                    },
                    "label": { fontSize: "14px" },
                },
            },
        }
    },
});

export default theme;