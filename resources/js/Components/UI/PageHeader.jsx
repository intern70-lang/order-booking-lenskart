import { Typography, Space } from 'antd';

const { Text } = Typography;

export default function PageHeader({ title, subtitle, actions }) {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: 24,
        }}>
            <div>
                <Text style={{ fontSize: 20, fontWeight: 600, color: '#0a0a0a', letterSpacing: '-0.4px', display: 'block' }}>
                    {title}
                </Text>
                {subtitle && (
                    <Text style={{ fontSize: 13, color: '#888', marginTop: 2, display: 'block' }}>
                        {subtitle}
                    </Text>
                )}
            </div>
            {actions && (
                <Space>{actions}</Space>
            )}
        </div>
    );
}
