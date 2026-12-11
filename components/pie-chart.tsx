import React, { memo } from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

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

const PieChart = memo(({ series }: { series: any }) => {
    const [state, setState] = React.useState<{
        series: any[],
        options: ApexOptions
    }>({
        series: series.map((item: any) => item.hours),
        options: {
            title: {
                text: 'Projects',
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
            labels: series.map((item: any) => item.project_name),
            chart: {
                type: 'polarArea',
            },
            colors: colors,
            dataLabels: {
                enabled: false,
            },
            legend: {
                position: 'right',
                offsetY: 20,
                fontFamily: 'inherit',
                fontWeight: 500
            },
            yaxis: {
                labels: {
                    show: false,
                    formatter: function (val) {
                        return Number(val).toFixed(1) + " hrs"
                    }
                },
            },
            tooltip: {
                style: {
                    fontFamily: 'inherit'
                },
                custom: function ({ seriesIndex, w }: any) {
                    return (
                        '<div class="arrow_box" style="padding:6px 10px">' +
                        '<span> ' + w.globals.labels[seriesIndex] + ' : </span>' +
                        '<span style="font-weight: 600">' + Number(w.globals.series[seriesIndex]).toFixed(1) + ' Hrs</span>' +
                        '</div>'
                    )
                }
            }
        }
    });

    React.useEffect(() => {
        setState({
            series: series.length > 0 ? series.map((item: any) => item.hours) : [0],
            options: {
                ...state.options,
                labels: series.length > 0 ? series.map((item: any) => item.project_name) : ['No Data'],
            }
        })
    }, [series])

    return (
        <div>
            <ReactApexChart options={state.options} series={state.series} type="polarArea" height={300} />
        </div>
    );
})

export default PieChart