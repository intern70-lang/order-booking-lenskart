import React from 'react';
import { Card, Typography } from 'antd';

const { Text } = Typography;

function buildSeries(data = [], xKey, yKey) {
    if (!Array.isArray(data)) return [];
    return data
        .filter((d) => d && d[xKey] != null)
        .map((d) => ({ x: d[xKey], y: Number(d[yKey] ?? 0) }));
}

function SimpleSvgLineChart({ data = [], xKey = 'date', yKey = 'revenue', height = 220 }) {
    const points = buildSeries(data, xKey, yKey);

    const width = 640;
    const padding = 28;

    const maxY = points.length ? Math.max(...points.map((p) => p.y)) : 0;
    const minY = points.length ? Math.min(...points.map((p) => p.y)) : 0;
    const spanY = maxY - minY || 1;

    const stepX = points.length > 1 ? (width - padding * 2) / (points.length - 1) : 0;

    const yToSvg = (y) => {
        const t = (y - minY) / spanY;
        return padding + (1 - t) * (height - padding * 2);
    };

    const linePath = points
        .map((p, i) => {
            const x = padding + i * stepX;
            const y = yToSvg(p.y);
            return `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
        })
        .join(' ');

    return (
        <div style={{ width: '100%', overflowX: 'auto' }}>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Chart">
                {/* grid */}
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                    const y = padding + (1 - t) * (height - padding * 2);
                    return (
                        <g key={t}>
                            <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#f0f0f0" strokeWidth={1} />
                        </g>
                    );
                })}

                {/* line */}
                {points.length > 0 && (
                    <path d={linePath} fill="none" stroke="#0a0a0a" strokeWidth={2} />
                )}

                {/* points */}
                {points.map((p, i) => {
                    const x = padding + i * stepX;
                    const y = yToSvg(p.y);
                    return (
                        <g key={`${p.x}-${i}`}>
                            <circle cx={x} cy={y} r={3.5} fill="#0a0a0a" />
                        </g>
                    );
                })}

                {/* x labels (every point) */}
                {points.map((p, i) => {
                    const x = padding + i * stepX;
                    const label = String(p.x ?? '');
                    return (
                        <text key={`${p.x}-${i}-t`} x={x} y={height - 10} fontSize={10} textAnchor="middle" fill="#888">
                            {label}
                        </text>
                    );
                })}
            </svg>
        </div>
    );
}

export default function LineChartCard({ title, data, xKey, yKey }) {
    return (
        <Card
            styles={{ body: { padding: 0 }, header: { borderBottom: '1px solid #f5f5f5', minHeight: 48, padding: '0 20px' } }}
            style={{ border: '1px solid #f0f0f0', borderRadius: 10 }}
        >
            <Text style={{ fontSize: 14, fontWeight: 600, padding: '16px 20px 0', display: 'block' }}>{title}</Text>
            <div style={{ padding: '0 16px 16px' }}>
                <SimpleSvgLineChart data={data} xKey={xKey} yKey={yKey} />
            </div>
        </Card>
    );
}

