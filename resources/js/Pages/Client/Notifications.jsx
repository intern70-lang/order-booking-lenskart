import { Head, router } from "@inertiajs/react";
import ClientLayout from "@/Layouts/ClientLayout";
import { Card, List, Button, Typography, Space, Tag, Badge, Empty } from "antd";
import { BellOutlined, CheckOutlined, CheckSquareOutlined } from "@ant-design/icons";

const { Text } = Typography;

const TYPE_COLOR = {
    order: "purple",
    credit: "green",
    revision: "orange",
    system: "default",
};

export default function Notifications({ notifications, unread_count }) {
    const handleMarkRead = (id) => {
        router.patch(`/client/notifications/${id}/read`, {}, { preserveScroll: true });
    };

    const handleMarkAllRead = () => {
        router.patch("/client/notifications/read-all", {}, { preserveScroll: true });
    };

    return (
        <ClientLayout title="Notifications" breadcrumbs={[{ label: "Notifications" }]}>
            <Head title="Notifications" />

            <Card
                title={
                    <Space>
                        <BellOutlined />
                        <Text strong>Notifications</Text>
                        {unread_count > 0 && (
                            <Badge count={unread_count} style={{ backgroundColor: "#6d28d9" }} />
                        )}
                    </Space>
                }
                extra={
                    unread_count > 0 && (
                        <Button icon={<CheckSquareOutlined />} size="small" onClick={handleMarkAllRead}>
                            Mark all read
                        </Button>
                    )
                }
                style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                styles={{ body: { padding: 0 } }}
            >
                {(notifications ?? []).length === 0 ? (
                    <div style={{ padding: 48 }}>
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No notifications yet" />
                    </div>
                ) : (
                    <List
                        dataSource={notifications}
                        renderItem={(n) => (
                            <List.Item
                                style={{
                                    padding: "14px 20px",
                                    background: n.read_at ? "#fff" : "#f8f5ff",
                                    borderBottom: "1px solid #f5f5f5",
                                    alignItems: "flex-start",
                                }}
                                actions={[
                                    !n.read_at && (
                                        <Button
                                            key="mark"
                                            size="small"
                                            icon={<CheckOutlined />}
                                            onClick={() => handleMarkRead(n.id)}
                                        >
                                            Mark read
                                        </Button>
                                    ),
                                ].filter(Boolean)}
                            >
                                <List.Item.Meta
                                    title={
                                        <Space size={8}>
                                            {!n.read_at && (
                                                <span style={{
                                                    width: 7, height: 7, borderRadius: "50%",
                                                    background: "#6d28d9", display: "inline-block",
                                                }} />
                                            )}
                                            <Text strong style={{ fontSize: 13 }}>
                                                {n.title ?? "Notification"}
                                            </Text>
                                            <Tag color={TYPE_COLOR[n.type] ?? "default"} style={{ fontSize: 11 }}>
                                                {n.type ?? "system"}
                                            </Tag>
                                        </Space>
                                    }
                                    description={
                                        <Space direction="vertical" size={2}>
                                            <Text style={{ fontSize: 13, color: "#555" }}>{n.message}</Text>
                                            <Text style={{ fontSize: 11, color: "#aaa" }}>
                                                {n.created_at ? new Date(n.created_at).toLocaleString() : ""}
                                            </Text>
                                        </Space>
                                    }
                                />
                            </List.Item>
                        )}
                    />
                )}
            </Card>
        </ClientLayout>
    );
}
