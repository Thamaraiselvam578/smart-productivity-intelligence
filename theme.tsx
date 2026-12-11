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
                WebkitBoxOrient: 'vertical',
            })),
        },
    },
    palette: {
        primary: {
            main: '#212060',
            light: '#3b3996',
            dark: '#161542',
        },
        secondary: {
            main: '#f1f5f9',
            contrastText: '#1e293b',
        },
        background: {
            default: '#f8fafc',
            paper: '#ffffff',
        },
        divider: 'rgba(15, 23, 42, 0.08)',
        text: {
            primary: '#0f172a',
            secondary: '#475569',
        },
    },
    shape: {
        borderRadius: 10,
    },
    cssVariables: true,
    typography: {
        fontFamily: 'var(--font-geist-sans)',
        h5: {
            letterSpacing: '-0.02em',
        },
        h6: {
            letterSpacing: '-0.01em',
        },
    },
    components: {
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 8px 24px -6px rgba(15, 23, 42, 0.06)',
                    border: '1px solid rgba(15, 23, 42, 0.06)',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontWeight: 600,
                    boxShadow: 'none',
                    transition: 'all 0.16s ease',
                    '&:hover': {
                        boxShadow: '0 2px 8px rgba(33, 32, 96, 0.14)',
                    },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: '8px',
                },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                root: {
                    borderColor: 'rgba(15, 23, 42, 0.06)',
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    borderRadius: '8px',
                    '& fieldset': {
                        borderColor: '#e2e8f0',
                    },
                    '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        backgroundColor: '#ffffff',
                    },
                    label: { fontSize: '14px' },
                },
            },
        },
    },
});

export default theme;
