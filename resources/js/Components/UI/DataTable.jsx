import { useState } from 'react';
import { Table, Input, Space, Button, Dropdown, Checkbox, Card, Typography } from 'antd';
import {
    SearchOutlined, DownloadOutlined, ReloadOutlined,
    SettingOutlined, FilterOutlined
} from '@ant-design/icons';

const { Text } = Typography;

export default function DataTable({
    columns = [],
    dataSource = [],
    loading = false,
    rowKey = 'id',
    searchPlaceholder = 'Search...',
    onSearch,
    actions,
    filters,
    onExport,
    onReload,
    pagination = {},
    rowSelection,
    title,
    extraHeader,
    scroll,
}) {
    const [hiddenCols, setHiddenCols] = useState([]);

    const toggleCol = (key) => {
        setHiddenCols(prev =>
            prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
        );
    };

    const visibleColumns = columns.filter(c => !hiddenCols.includes(c.key || c.dataIndex));

    const colVisibilityItems = {
        items: columns.filter(c => c.title).map(c => ({
            key: c.key || c.dataIndex,
            label: (
                <Space onClick={() => toggleCol(c.key || c.dataIndex)}>
                    <Checkbox checked={!hiddenCols.includes(c.key || c.dataIndex)} />
                    {c.title}
                </Space>
            ),
        })),
    };

    return (
        <Card
            styles={{ body: { padding: 0 } }}
            style={{ border: '1px solid #f0f0f0', borderRadius: 10 }}
        >
            {/* Toolbar */}
            <div style={{
                padding: '16px 20px',
                borderBottom: '1px solid #f5f5f5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
            }}>
                <Space style={{ flex: 1, maxWidth: 320 }}>
                    {onSearch && (
                        <Input
                            prefix={<SearchOutlined style={{ color: '#bbb', fontSize: 13 }} />}
                            placeholder={searchPlaceholder}
                            onChange={e => onSearch(e.target.value)}
                            style={{ borderRadius: 6, fontSize: 13 }}
                            allowClear
                        />
                    )}
                    {filters}
                </Space>

                <Space size={8}>
                    {extraHeader}
                    {actions}
                    {onExport && (
                        <Button
                            icon={<DownloadOutlined />}
                            onClick={onExport}
                            style={{ borderRadius: 6, fontSize: 13 }}
                        >
                            Export
                        </Button>
                    )}
                    {onReload && (
                        <Button
                            icon={<ReloadOutlined />}
                            onClick={onReload}
                            style={{ borderRadius: 6 }}
                        />
                    )}
                    <Dropdown menu={colVisibilityItems} trigger={['click']} placement="bottomRight">
                        <Button icon={<SettingOutlined />} style={{ borderRadius: 6 }} />
                    </Dropdown>
                </Space>
            </div>

            <Table
                dataSource={dataSource}
                columns={visibleColumns}
                loading={loading}
                rowKey={rowKey}
                rowSelection={rowSelection}
                scroll={scroll || { x: 'max-content' }}
                pagination={{
                    pageSize: 15,
                    showSizeChanger: true,
                    showTotal: (total, range) => (
                        <Text style={{ fontSize: 12, color: '#888' }}>
                            {range[0]}–{range[1]} of {total}
                        </Text>
                    ),
                    ...pagination,
                }}
                style={{ fontSize: 13 }}
                size="middle"
            />
        </Card>
    );
}
