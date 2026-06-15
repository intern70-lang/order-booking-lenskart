import { useState, useCallback } from "react";
import { Head, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import DataTable from "@/Components/UI/DataTable";
import { Input, Tag, Typography, Tooltip, Space } from "antd";
import { AuditOutlined } from "@ant-design/icons";

const { Text } = Typography;

export default function AuditLogs({ logs, filters }) {
    const [search, setSearch] = useState(filters.search ?? "");
    const [eventFilter, setEventFilter] = useState(filters.event ?? "");

    const reload = useCallback((overrides = {}) => {
        router.get("/admin/audit-logs", {
            search,
            event: eventFilter,
            ...overrides,
        }, { preserveState: true, replace: true });
    }, [search, eventFilter]);

    const handleSearch = (val) => {
        setSearch(val);
        reload({ search: val });
    };

    const columns = [
        {
            title: "ID",
            dataIndex: "id",
            key: "id",
            width: 70,
            render: (id) => <Text style={{ fontSize: 12, color: "#bbb" }}>#{id}</Text>,
        },
        {
            title: "Event",
            dataIndex: "event",
            key: "event",
            render: (event) => (
                <Tag style={{ fontSize: 12, fontWeight: 600 }}>{event}</Tag>
            ),
        },
        {
            title: "Entity",
            key: "entity",
            render: (_, row) =>
                row.entity_type ? (
                    <Space size={4}>
                        <Text style={{ fontSize: 13 }}>{row.entity_type}</Text>
                        {row.entity_id && (
                            <Text style={{ fontSize: 12, color: "#999" }}>#{row.entity_id}</Text>
                        )}
                    </Space>
                ) : (
                    <Text style={{ color: "#ccc" }}>—</Text>
                ),
        },
        {
            title: "Actor",
            key: "actor",
            render: (_, row) =>
                row.actor ? (
                    <Text style={{ fontSize: 13 }}>{row.actor.name}</Text>
                ) : (
                    <Text style={{ color: "#999", fontSize: 13 }}>System</Text>
                ),
        },
        {
            title: "Payload",
            dataIndex: "payload",
            key: "payload",
            render: (payload) => {
                if (!payload) return <Text style={{ color: "#ccc" }}>—</Text>;
                const str = JSON.stringify(payload, null, 2);
                return (
                    <Tooltip
                        title={<pre style={{ fontSize: 11, margin: 0, maxWidth: 400, whiteSpace: "pre-wrap" }}>{str}</pre>}
                        overlayStyle={{ maxWidth: 440 }}
                    >
                        <Text
                            style={{
                                fontSize: 12, color: "#888", cursor: "pointer",
                                fontFamily: "monospace", maxWidth: 200,
                                display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                            }}
                        >
                            {str.slice(0, 60)}{str.length > 60 ? "…" : ""}
                        </Text>
                    </Tooltip>
                );
            },
        },
        {
            title: "Date",
            dataIndex: "created_at",
            key: "created_at",
            render: (date) => (
                <Text style={{ fontSize: 12, color: "#888" }}>
                    {date ? new Date(date).toLocaleString() : "—"}
                </Text>
            ),
        },
    ];

    return (
        <AdminLayout
            title="Audit Logs"
            breadcrumbs={[{ label: "Audit Logs" }]}
        >
            <Head title="Audit Logs" />

            <DataTable
                columns={columns}
                dataSource={logs.data ?? []}
                rowKey="id"
                searchPlaceholder="Search event or entity…"
                onSearch={handleSearch}
                pagination={{
                    current: logs.currentPage,
                    pageSize: logs.perPage,
                    total: logs.total,
                    onChange: (page) => reload({ page }),
                }}
                onReload={() => reload()}
            />
        </AdminLayout>
    );
}
