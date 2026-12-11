import React, { useEffect } from 'react'
import ReactApexChart from 'react-apexcharts'
import { ApexOptions } from "apexcharts";

type Props = {
    series: any[]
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

const BarChart = (props: Props) => {
    const [state, setState] = React.useState<{
        series: any[],
        options: ApexOptions
    }>({

        series: props.series,
        options: {
            title: {
                text: 'Timesheet',
                align: 'left',
                margin: 10,
                offsetX: 0,
                offsetY: 0,
                floating: false,
                style: {
                    fontSize: '16px',
                    fontWeight: '600',
                    fontFamily: 'inherit',
                    color: '#000'
                },
            },
            chart: {
                type: 'bar',
                height: 350,
                width: '100%',
                stacked: true,
                toolbar: {
                    show: false
                },
                zoom: {
                    enabled: true
                }
            },
            plotOptions: {
                bar: {
                    horizontal: false,
                    borderRadius: 4,
                    borderRadiusApplication: 'end', // 'around', 'end'
                    borderRadiusWhenStacked: 'last', // 'all', 'last'
                    dataLabels: {
                        total: {
                            enabled: true,
                            formatter: function (value: any) {
                                return Number(value) === 0 ? "0" : Number(value).toFixed(1)
                            },
                            style: {
                                fontSize: '13px',
                                fontWeight: 600,
                                fontFamily: "inherit"
                            }
                        },
                    },
                },
            },
            dataLabels: {
                enabled: false,
                style: {
                    fontFamily: 'inherit',
                }
            },
            xaxis: {
                categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
                labels: {
                    style: {
                        fontFamily: 'inherit',
                    }
                },
            },
            yaxis: {
                title: {
                    text: 'Hours',
                    style: {
                        fontWeight: 500
                    }
                },
                labels: {
                    style: {
                        fontFamily: 'inherit',
                    },
                    formatter(val, opts) {
                        return Number(val).toFixed(1)
                    },
                }
            },
            colors: colors,
            legend: {
                position: 'bottom',
                offsetY: 10,
                labels: {
                    useSeriesColors: false,
                },
                fontFamily: 'inherit',
                markers: {
                    size: 8,
                    shape: 'circle',
                    offsetX: -2
                },
            },
            fill: {
                opacity: 1
            },
            tooltip: {
                theme: 'light',
                style: {
                    fontFamily: 'inherit'
                }
            }
        },
    });


    useEffect(() => {
        setState({
            ...state,
            series: props.series
        })
    }, [props.series])

    return (
        <ReactApexChart options={state.options} series={state.series} type="bar" height={500} />
        // <></>
    )
}

export default BarChart