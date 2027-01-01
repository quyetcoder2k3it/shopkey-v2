import '@arclux/arc-ui/chart';
import React, { useEffect, useRef } from 'react';

export interface ArcChartSeries {
    label: string;
    data: number[];
}

interface ArcChartElement extends HTMLElement {
    type: 'line' | 'area' | 'bar' | 'donut';
    series: ArcChartSeries[];
    labels: string[];
    height: number;
    valueFormat: 'number' | 'percent' | 'currency';
    currency: string;
    hideLegend: boolean;
    hideAxis: boolean;
    stacked: boolean;
}

export function ArcChartWrapper({
    type = 'bar',
    series,
    labels,
    height = 240,
    valueFormat = 'number',
    currency = 'VND',
    hideLegend = false,
}: {
    type?: 'line' | 'area' | 'bar' | 'donut';
    series: ArcChartSeries[];
    labels: string[];
    height?: number;
    valueFormat?: 'number' | 'percent' | 'currency';
    currency?: string;
    hideLegend?: boolean;
}) {
    const ref = useRef<ArcChartElement | null>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        el.type = type;
        el.series = series;
        el.labels = labels;
        el.height = height;
        el.valueFormat = valueFormat;
        el.currency = currency;
        el.hideLegend = hideLegend;
    }, [type, series, labels, height, valueFormat, currency, hideLegend]);

    return React.createElement('arc-chart', { ref });
}
