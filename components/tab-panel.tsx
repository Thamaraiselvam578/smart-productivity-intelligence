interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}
export default function TabPanel({ children, value, index, ...other }: TabPanelProps) {
    const isActive = value === index;
    return (
        <div
            role="tabpanel"
            hidden={!isActive}
            id={`tabpanel-${index}`}
            aria-labelledby={`tab-${index}`}
            {...other}
        >
            {isActive && <div>{children}</div>}
        </div>
    );
}
