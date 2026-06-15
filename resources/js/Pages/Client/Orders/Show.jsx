import { useState } from "react";
import { Head, router } from "@inertiajs/react";
import ClientLayout from "@/Layouts/ClientLayout";
import StatusBadge from "@/Components/UI/StatusBadge";
import {
    Row, Col, Card, Typography, Space, Button, Descriptions, Tag,
    Table, Divider, Form, Rate, Input, Popconfirm, message,
} from "antd";
import {
    ArrowLeftOutlined, CommentOutlined, SyncOutlined, StarOutlined,
    CheckCircleOutlined, FileTextOutlined, UserOutlined,
} from "@ant-design/icons";

const { Text, Paragraph } = Typography;
const { TextArea } = Input;

function CommentThread({ comments, orderId }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const submit = (values) => {
        setLoading(true);
        router.post(`/client/orders/${orderId}/comments`, values, {
            onSuccess: () => { form.resetFields(); setLoading(false); },
            onError: () => { message.error("Failed to send."); setLoading(false); },
            preserveScroll: true,
        });
    };

    return (
        <div>
            {(comments ?? []).length > 0 ? (
                <div style={{ marginBottom: 16 }}>
                    {comments.map((c) => (
                        <div key={c.id} style={{
                            padding: "10px 14px", borderRadius: 8, marginBottom: 8,
                            background: "#f8faff",
                            borderLeft: "3px solid #818cf8",
                        }}>
                            <Space style={{ marginBottom: 4 }}>
                                <Text strong style={{ fontSize: 13 }}>{c.user?.name ?? "Support"}</Text>
                                <Text style={{ fontSize: 11, color: "#aaa" }}>
                                    {c.created_at ? new Date(c.created_at).toLocaleString() : ""}
                                </Text>
                            </Space>
                            <Paragraph style={{ margin: 0, fontSize: 13 }}>{c.message}</Paragraph>
                        </div>
                    ))}
                </div>
            ) : (
                <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>No messages yet</Text>
            )}

            <Divider style={{ margin: "12px 0" }} />

            <Form form={form} onFinish={submit} layout="vertical">
                <Form.Item name="message" rules={[{ required: true, message: "Message required" }]}>
                    <TextArea rows={3} placeholder="Write a message to the support team…" />
                </Form.Item>
                <Button htmlType="submit" loading={loading} icon={<CommentOutlined />}>
                    Send Message
                </Button>
            </Form>
        </div>
    );
}

function RevisionPanel({ revisions, orderId, canRequest }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const submit = (values) => {
        setLoading(true);
        router.post(`/client/orders/${orderId}/revisions`, values, {
            onSuccess: () => { form.resetFields(); setLoading(false); },
            onError: () => { message.error("Failed to submit revision."); setLoading(false); },
            preserveScroll: true,
        });
    };

    return (
        <div>
            {(revisions ?? []).length > 0 ? (
                <div style={{ marginBottom: 16 }}>
                    {revisions.map((r) => (
                        <div key={r.id} style={{
                            padding: "10px 14px", borderRadius: 8, marginBottom: 8,
                            border: "1px solid #f0f0f0",
                        }}>
                            <Space style={{ marginBottom: 4 }}>
                                <Tag color={r.status === "approved" ? "green" : r.status === "rejected" ? "red" : "orange"}>
                                    {r.status}
                                </Tag>
                                <Text style={{ fontSize: 11, color: "#aaa" }}>
                                    {r.created_at ? new Date(r.created_at).toLocaleString() : ""}
                                </Text>
                            </Space>
                            <Paragraph style={{ margin: 0, fontSize: 13 }}>{r.message}</Paragraph>
                        </div>
                    ))}
                </div>
            ) : (
                <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>No revision requests yet</Text>
            )}

            {canRequest && (
                <>
                    <Divider style={{ margin: "12px 0" }} />
                    <Form form={form} onFinish={submit} layout="vertical">
                        <Form.Item name="message" rules={[{ required: true, message: "Description required" }]}>
                            <TextArea rows={3} placeholder="Describe what changes you need…" />
                        </Form.Item>
                        <Button htmlType="submit" loading={loading} icon={<SyncOutlined />}>
                            Request Revision
                        </Button>
                    </Form>
                </>
            )}
        </div>
    );
}

function ReviewPanel({ review, orderId, canReview }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const submit = (values) => {
        setLoading(true);
        router.post(`/client/orders/${orderId}/review`, values, {
            onSuccess: () => { setLoading(false); },
            onError: () => { message.error("Failed to submit review."); setLoading(false); },
            preserveScroll: true,
        });
    };

    if (review) {
        return (
            <div>
                <Space direction="vertical">
                    <Rate disabled value={review.rating} />
                    <Text style={{ fontSize: 13 }}>{review.review ?? "No review text."}</Text>
                </Space>
            </div>
        );
    }

    if (!canReview) {
        return <Text type="secondary">Reviews can be submitted after order completion.</Text>;
    }

    return (
        <Form form={form} onFinish={submit} layout="vertical">
            <Form.Item name="rating" label="Rating" rules={[{ required: true, message: "Please rate the service" }]}>
                <Rate allowHalf />
            </Form.Item>
            <Form.Item name="review" label="Review (optional)">
                <TextArea rows={3} placeholder="Share your experience…" />
            </Form.Item>
            <Button htmlType="submit" loading={loading} icon={<StarOutlined />} type="primary"
                style={{ background: "#1e1b4b", borderColor: "#1e1b4b" }}>
                Submit Review
            </Button>
        </Form>
    );
}

export default function OrderShow({
    order, selections, fieldValues, deliverables,
    comments, revisions, review,
}) {
    const canRequestRevision =
        order.status === "in_progress" || order.status === "completed";

    const selectionsColumns = [
        { title: "Option", dataIndex: "step_name", key: "step_name" },
        { title: "Selected", dataIndex: "option_label", key: "option_label" },
        {
            title: "Credits",
            dataIndex: "credit_cost",
            key: "credit_cost",
            render: (v) => <Text style={{ fontWeight: 600, color: "#6d28d9" }}>{(v ?? 0).toLocaleString()}</Text>,
        },
    ];

    return (
        <ClientLayout
            title={`Order #${order.id}`}
            breadcrumbs={[
                { label: "My Orders", href: "/client/orders" },
                { label: `Order #${order.id}` },
            ]}
        >
            <Head title={`Order #${order.id}`} />

            <div style={{ marginBottom: 16 }}>
                <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => router.visit("/client/orders")}>
                    Back to orders
                </Button>
            </div>

            <Row gutter={[16, 16]}>
                {/* Order status + service info */}
                <Col xs={24} md={12}>
                    <Card title={<Space><FileTextOutlined /> Order Details</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Order ID">
                                <Text strong>#{order.id}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Status">
                                <StatusBadge status={order.status} />
                            </Descriptions.Item>
                            <Descriptions.Item label="Credits Used">
                                <Text strong style={{ color: "#6d28d9", fontSize: 15 }}>
                                    {(order.credits_used ?? 0).toLocaleString()}
                                </Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Service">
                                <Text strong>{order.service?.name ?? "—"}</Text>
                            </Descriptions.Item>
                            {order.category && (
                                <Descriptions.Item label="Category">
                                    <Tag>{order.category.name}</Tag>
                                </Descriptions.Item>
                            )}
                            <Descriptions.Item label="Placed">
                                {order.created_at ? new Date(order.created_at).toLocaleString() : "—"}
                            </Descriptions.Item>
                            {order.completed_at && (
                                <Descriptions.Item label="Completed">
                                    {new Date(order.completed_at).toLocaleString()}
                                </Descriptions.Item>
                            )}
                        </Descriptions>
                    </Card>
                </Col>

                {/* Worker info */}
                <Col xs={24} md={12}>
                    <Card title={<Space><UserOutlined /> Assigned Worker</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                        {order.assigned_worker ? (
                            <Descriptions column={1} size="small">
                                <Descriptions.Item label="Name">
                                    <Text strong>{order.assigned_worker.name}</Text>
                                </Descriptions.Item>
                            </Descriptions>
                        ) : (
                            <Text type="secondary">
                                Not yet assigned. We'll assign a worker shortly after your order is reviewed.
                            </Text>
                        )}
                    </Card>
                </Col>

                {/* Pricing breakdown */}
                {(selections ?? []).length > 0 && (
                    <Col xs={24}>
                        <Card title={<Space><FileTextOutlined /> Pricing Breakdown</Space>}
                            style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                            <Table
                                columns={selectionsColumns}
                                dataSource={selections}
                                rowKey={(r) => `${r.step_name}-${r.option_label}`}
                                pagination={false}
                                size="small"
                                footer={() => (
                                    <Space style={{ float: "right" }}>
                                        <Text strong>Total:</Text>
                                        <Text strong style={{ fontSize: 15, color: "#6d28d9" }}>
                                            {(order.credits_used ?? 0).toLocaleString()} credits
                                        </Text>
                                    </Space>
                                )}
                            />
                        </Card>
                    </Col>
                )}

                {/* Deliverables */}
                {(deliverables ?? []).length > 0 && (
                    <Col xs={24}>
                        <Card title={<Space><CheckCircleOutlined /> Deliverables</Space>}
                            style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                            <Table
                                columns={[
                                    { title: "File", dataIndex: "original_name", key: "original_name" },
                                    { title: "Type", dataIndex: "type", key: "type" },
                                    {
                                        title: "Date",
                                        dataIndex: "created_at",
                                        key: "created_at",
                                        render: (d) => d ? new Date(d).toLocaleDateString() : "—",
                                    },
                                ]}
                                dataSource={deliverables}
                                rowKey="id"
                                pagination={false}
                                size="small"
                            />
                        </Card>
                    </Col>
                )}

                {/* Messages */}
                <Col xs={24} lg={14}>
                    <Card title={<Space><CommentOutlined /> Messages</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                        <CommentThread comments={comments} orderId={order.id} />
                    </Card>
                </Col>

                {/* Revisions */}
                <Col xs={24} lg={10}>
                    <Card title={<Space><SyncOutlined /> Revisions</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                        <RevisionPanel
                            revisions={revisions}
                            orderId={order.id}
                            canRequest={canRequestRevision}
                        />
                    </Card>
                </Col>

                {/* Review */}
                <Col xs={24}>
                    <Card title={<Space><StarOutlined /> Review</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                        <ReviewPanel
                            review={review}
                            orderId={order.id}
                            canReview={order.can_review}
                        />
                    </Card>
                </Col>
            </Row>
        </ClientLayout>
    );
}
