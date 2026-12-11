
export const tableStyle = {
    '& thead th': {
        position: "sticky",
        top: 0
    },
    '& tfoot td': {
        position: "sticky",
        bottom: 0
    },
    '& tbody tr:hover': {
        backgroundColor: "#e2e2e24a",
    },
    '& tbody tr td': {
        marginBottom: "4px",
        borderBottom: "1px dotted #9b9b9b30"
    },
    "& tbody tr:nth-of-type(even) td": {
        bgcolor: "#f5f5f57a"
    },
    '& tbody tr td:first-of-type': {
        position: 'relative'
    },
    '& tbody tr td:first-of-type:before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '2px',
        bgcolor: 'primary.main',
        height: 0,
        transition: '.4s',
    },
    '& tbody tr td:first-of-type:has(input:checked):before': {
        height: "100%",
    },
    '& tbody tr:has(input:checked)': {
        backgroundColor: "#e2e2e24a",
    },
}

export const tableHeadStyle = {
    '& th': {
        border: 0,
        fontWeight: 600,
        color: '#fff',
        backgroundColor: 'primary.main',
        alignContent: "center",
        zIndex: 1000
    }
}