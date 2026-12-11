import React from 'react'
import ReactApexChart from 'react-apexcharts'
import { ApexOptions } from "apexcharts";
type Props = {}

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

const AreaChart = (props: Props) => {
    const [state, setState] = React.useState<{
        series: any[],
        options: ApexOptions
    }>({
        series: [{
            name: 'Ispace',
            data: [44, 55, 41, 34, 22, 43, 47, 23, 41, 53, 34, 63]
        }],
        options: {
            title: {
                text: 'Effective Hours',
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
            dataLabels: {
                enabled: false
            },
            chart: {
                type: "area",
                zoom: {
                    enabled: true
                },
                toolbar: {
                    show: false
                },
            },
            stroke: {
                curve: 'monotoneCubic',
                width: 1,
            },
            colors: ["#0FA419"],
            grid: {
                show: true,
            },
            xaxis: {
                labels: {
                    show: true,
                    style: {
                        fontFamily: 'inherit',
                        fontWeight: 500
                    }
                },
            },
            yaxis: {
                labels: {
                    show: true,
                    style: {
                        fontFamily: 'inherit',
                        fontWeight: 500
                    },
                },
                axisBorder: {
                    show: false
                },
            },
            markers: {
                size: 4,
                colors: '#fff',
                strokeColors: ["#0FA419"],
                strokeWidth: 2,
                shape: "circle",
                offsetX: 0,
                offsetY: 0,
                showNullDataPoints: true,
                hover: {
                    size: 5,
                    sizeOffset: 3
                },
            },
            tooltip: {
                theme: 'light',
                style: {
                    fontFamily: 'inherit'
                }
            }
        },


    });
    return (
        <ReactApexChart options={state.options} series={state.series} type="area" height={300} />
        // <></>
    )
}

export default AreaChart