import { Card, Typography, Space } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

const { Text } = Typography;

export default function StatsCard({ title, value, prefix, suffix, change, changeLabel, icon, color = '#0a0a0a', loading = false }) {
    const isPositive = change >= 0;

    return (
        <Card
            loading={loading}
            styles={{ body: { padding: '20px 24px' } }}
            style={{
                border: '1px solid #f0f0f0',
                borderRadius: 10,
                boxShadow: 'none',
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, color: '#888', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {title}
                    </Text>
                    <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 4 }}>
                        {prefix && <Text style={{ fontSize: 15, color: '#666' }}>{prefix}</Text>}
                        <Text style={{ fontSize: 26, fontWeight: 700, color: '#0a0a0a', letterSpacing: '-0.5px', lineHeight: 1 }}>
                            {value}
                        </Text>
                        {suffix && <Text style={{ fontSize: 13, color: '#888' }}>{suffix}</Text>}
                    </div>
                    {change !== undefined && (
                        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span style={{
                                display: 'inline-flex', alignItems: 'center', gap: 2,
                                fontSize: 12, fontWeight: 600,
                                color: isPositive ? '#16a34a' : '#dc2626',
                                background: isPositive ? '#f0fdf4' : '#fef2f2',
                                padding: '2px 6px', borderRadius: 4,
                            }}>
                                {isPositive ? <ArrowUpOutlined style={{ fontSize: 10 }} /> : <ArrowDownOutlined style={{ fontSize: 10 }} />}
                                {Math.abs(change)}%
                            </span>
                            {changeLabel && <Text style={{ fontSize: 12, color: '#aaa' }}>{changeLabel}</Text>}
                        </div>
                    )}
                </div>
                {icon && (
                    <div style={{
                        width: 40, height: 40,
                        background: `${color}10`,
                        borderRadius: 8,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 18, color: color,
                    }}>
                        {icon}
                    </div>
                )}
            </div>
        </Card>
    );
}
