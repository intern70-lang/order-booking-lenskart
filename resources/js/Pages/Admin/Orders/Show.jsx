import { useMemo, useState } from "react";
import { Head, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import StatusBadge from "@/Components/UI/StatusBadge";
import {
    Card, Row, Col, Tag, Table, Typography, Space, Button,
    Descriptions, Select, message, Input, Divider, Popconfirm, Form,
} from "antd";
import {
    ArrowLeftOutlined, UserOutlined, ShopOutlined,
    FileTextOutlined, CheckCircleOutlined, CommentOutlined,
    SyncOutlined, CheckOutlined, CloseOutlined,
} from "@ant-design/icons";

const { Text, Paragraph } = Typography;
const { TextArea } = Input;

// ── Workflow action button strip ──────────────────────────────────────────────
function WorkflowActions({ order }) {
    const status = order.status;

    const handleAction = (url) => {
        router.patch(url, {}, {
            onSuccess: () => message.success("Order updated."),
            onError: () => message.error("Failed to update order."),
        });
    };

    return (
        <Space wrap>
            {status === "assigned" && (
                <Button
                    icon={<SyncOutlined />}
                    onClick={() => handleAction(`/admin/orders/${order.id}/in-progress`)}
                >
                    Mark In Progress
                </Button>
            )}
            {(status === "in_progress" || status === "assigned") && (
                <Button
                    type="primary"
                    icon={<CheckOutlined />}
                    onClick={() => handleAction(`/admin/orders/${order.id}/complete`)}
                    style={{ background: "#16a34a", borderColor: "#16a34a" }}
                >
                    Mark Complete
                </Button>
            )}
            {status !== "cancelled" && status !== "completed" && (
                <Popconfirm
                    title="Cancel this order?"
                    description="This action cannot be undone."
                    onConfirm={() => handleAction(`/admin/orders/${order.id}/cancel`)}
                    okText="Cancel Order"
                    okButtonProps={{ danger: true }}
                >
                    <Button danger icon={<CloseOutlined />}>Cancel Order</Button>
                </Popconfirm>
            )}
        </Space>
    );
}

// ── Comment form ──────────────────────────────────────────────────────────────
function CommentForm({ orderId }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const submit = (values) => {
        setLoading(true);
        router.post(`/admin/orders/${orderId}/comments`, values, {
            onSuccess: () => { form.resetFields(); setLoading(false); },
            onError: () => { message.error("Failed to post comment."); setLoading(false); },
            preserveScroll: true,
        });
    };

    return (
        <Form form={form} onFinish={submit} layout="vertical">
            <Form.Item name="message" rules={[{ required: true, message: "Message required" }]}>
                <TextArea rows={3} placeholder="Write a comment…" />
            </Form.Item>
            <Form.Item name="is_internal" valuePropName="checked" initialValue={true}>
                <label style={{ fontSize: 13, color: "#666", display: "flex", alignItems: "center", gap: 6 }}>
                    <input type="checkbox" defaultChecked style={{ marginRight: 4 }} />
                    Internal note (admin only)
                </label>
            </Form.Item>
            <Button htmlType="submit" loading={loading} icon={<CommentOutlined />}>Post Comment</Button>
        </Form>
    );
}

// ── Revision form ─────────────────────────────────────────────────────────────
function RevisionForm({ orderId }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const submit = (values) => {
        setLoading(true);
        router.post(`/admin/orders/${orderId}/revisions`, values, {
            onSuccess: () => { form.resetFields(); setLoading(false); },
            onError: () => { message.error("Failed to create revision."); setLoading(false); },
            preserveScroll: true,
        });
    };

    return (
        <Form form={form} onFinish={submit} layout="vertical">
            <Form.Item name="message" rules={[{ required: true, message: "Message required" }]}>
                <TextArea rows={3} placeholder="Describe the revision needed…" />
            </Form.Item>
            <Button htmlType="submit" loading={loading} icon={<SyncOutlined />}>Request Revision</Button>
        </Form>
    );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function OrderShow({
    order, selections, fieldValues, deliverables,
    comments, revisions, review, workers,
}) {
    const fieldValueColumns = useMemo(() => [
        {
            title: "Field",
            dataIndex: "field_label",
            key: "field_label",
            render: (label) => <Text strong>{label}</Text>,
        },
        {
            title: "Value",
            dataIndex: "field_value",
            key: "field_value",
        },
    ], []);

    const deliverableColumns = useMemo(() => [
        {
            title: "Title",
            dataIndex: "title",
            key: "title",
            render: (title, row) => (
                <div>
                    <Text strong>{title}</Text>
                    {row.file_type && <Tag style={{ marginLeft: 8 }}>{row.file_type}</Tag>}
                </div>
            ),
        },
        {
            title: "Description",
            dataIndex: "description",
            key: "description",
            render: (desc) => <Text type="secondary">{desc || "—"}</Text>,
        },
        {
            title: "Date",
            dataIndex: "created_at",
            key: "created_at",
            render: (date) => date ? new Date(date).toLocaleDateString() : "—",
        },
    ], []);

    const selectionsColumns = useMemo(() => [
        { title: "Step", dataIndex: "step_name", key: "step_name" },
        { title: "Option", dataIndex: "option_label", key: "option_label" },
        {
            title: "Credits",
            dataIndex: "credit_cost",
            key: "credit_cost",
            render: (v) => <Text style={{ fontWeight: 600, color: "#2563eb" }}>{v ?? 0}</Text>,
        },
    ], []);

    const handleAssignWorker = (workerId) => {
        router.post(`/admin/orders/${order.id}/assign`, { worker_id: workerId }, {
            onSuccess: () => message.success("Worker assigned."),
            onError: () => message.error("Failed to assign worker."),
        });
    };

    const handleRevisionAction = (id, action) => {
        router.patch(`/admin/revisions/${id}/${action}`, {}, {
            onSuccess: () => message.success(`Revision ${action}d.`),
            onError: () => message.error(`Failed to ${action} revision.`),
            preserveScroll: true,
        });
    };

    const handleDeleteComment = (id) => {
        router.delete(`/admin/order-comments/${id}`, {
            onSuccess: () => message.success("Comment deleted."),
            onError: () => message.error("Failed to delete comment."),
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout
            title={
                <Space>
                    <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => router.visit("/admin/orders")} />
                    <Text style={{ fontSize: 20, fontWeight: 600 }}>Order #{order.id}</Text>
                    <StatusBadge status={order.status} />
                </Space>
            }
            breadcrumbs={[
                { label: "Orders", href: "/admin/orders" },
                { label: `Order #${order.id}` },
            ]}
        >
            <Head title={`Order #${order.id}`} />

            {/* Workflow actions */}
            <div style={{ marginBottom: 20 }}>
                <WorkflowActions order={order} />
            </div>

            <Row gutter={[16, 16]}>
                {/* Order overview */}
                <Col xs={24} md={12}>
                    <Card title={<Space><ShopOutlined /> Order Overview</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Order ID">
                                <Text strong>#{order.id}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Credits Used">
                                <Text strong style={{ color: "#2563eb", fontSize: 16 }}>
                                    {(order.credits_used ?? 0).toLocaleString()}
                                </Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Created">
                                {order.created_at ? new Date(order.created_at).toLocaleString() : "—"}
                            </Descriptions.Item>
                            {order.assigned_at && (
                                <Descriptions.Item label="Assigned">
                                    {new Date(order.assigned_at).toLocaleString()}
                                </Descriptions.Item>
                            )}
                            {order.in_progress_at && (
                                <Descriptions.Item label="In Progress">
                                    {new Date(order.in_progress_at).toLocaleString()}
                                </Descriptions.Item>
                            )}
                            {order.completed_at && (
                                <Descriptions.Item label="Completed">
                                    {new Date(order.completed_at).toLocaleString()}
                                </Descriptions.Item>
                            )}
                            {order.cancelled_at && (
                                <Descriptions.Item label="Cancelled">
                                    {new Date(order.cancelled_at).toLocaleString()}
                                </Descriptions.Item>
                            )}
                            {order.internal_notes && (
                                <Descriptions.Item label="Notes">
                                    <Text type="secondary">{order.internal_notes}</Text>
                                </Descriptions.Item>
                            )}
                        </Descriptions>
                    </Card>
                </Col>

                {/* Service details */}
                <Col xs={24} md={12}>
                    <Card title={<Space><FileTextOutlined /> Service</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Service">
                                <Text strong>{order.service?.name ?? "—"}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Category">
                                <Tag>{order.category?.name ?? "—"}</Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Base Credit Cost">
                                <Text style={{ color: "#2563eb", fontWeight: 600 }}>
                                    {(order.service?.base_credit_cost ?? 0).toLocaleString()}
                                </Text>
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>

                {/* Client */}
                <Col xs={24} md={12}>
                    <Card
                        title={<Space><UserOutlined /> Client</Space>}
                        extra={
                            order.client?.id && (
                                <Button type="link" size="small"
                                    onClick={() => router.visit(`/admin/clients/${order.client.id}`)}>
                                    View Client
                                </Button>
                            )
                        }
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                    >
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Name">
                                <Text strong>{order.client?.name ?? "—"}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Email">
                                <Text type="secondary">{order.client?.email ?? "—"}</Text>
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>

                {/* Worker assignment */}
                <Col xs={24} md={12}>
                    <Card title={<Space><UserOutlined /> Assigned Worker</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                        {order.assigned_worker ? (
                            <Descriptions column={1} size="small">
                                <Descriptions.Item label="Name">
                                    <Text strong>{order.assigned_worker.name}</Text>
                                </Descriptions.Item>
                                <Descriptions.Item label="Email">
                                    <Text type="secondary">{order.assigned_worker.email ?? "—"}</Text>
                                </Descriptions.Item>
                                <Descriptions.Item label="Phone">
                                    <Text type="secondary">{order.assigned_worker.phone ?? "—"}</Text>
                                </Descriptions.Item>
                            </Descriptions>
                        ) : (
                            <Space direction="vertical" style={{ width: "100%" }}>
                                <Text type="secondary">No worker assigned yet</Text>
                                <Select
                                    placeholder="Assign a worker…"
                                    style={{ width: "100%" }}
                                    onChange={handleAssignWorker}
                                    options={(workers ?? []).map((w) => ({
                                        value: w.id,
                                        label: w.user?.name ?? "Unknown",
                                    }))}
                                />
                            </Space>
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
                                        <Text style={{ fontWeight: 600 }}>Total:</Text>
                                        <Text style={{ fontWeight: 700, fontSize: 15, color: "#2563eb" }}>
                                            {(order.credits_used ?? 0).toLocaleString()} credits
                                        </Text>
                                    </Space>
                                )}
                            />
                        </Card>
                    </Col>
                )}

                {/* Form field values */}
                <Col xs={24}>
                    <Card title={<Space><FileTextOutlined /> Form Values</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                        {(fieldValues ?? []).length > 0 ? (
                            <Table
                                columns={fieldValueColumns}
                                dataSource={fieldValues}
                                rowKey="id"
                                pagination={false}
                                size="small"
                            />
                        ) : (
                            <Text type="secondary">No form values submitted</Text>
                        )}
                    </Card>
                </Col>

                {/* Deliverables */}
                <Col xs={24}>
                    <Card title={<Space><CheckCircleOutlined /> Deliverables</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                        {(deliverables ?? []).length > 0 ? (
                            <Table
                                columns={deliverableColumns}
                                dataSource={deliverables}
                                rowKey="id"
                                pagination={false}
                                size="small"
                            />
                        ) : (
                            <Text type="secondary">No deliverables yet</Text>
                        )}
                    </Card>
                </Col>

                {/* Comments */}
                <Col xs={24} lg={14}>
                    <Card title={<Space><CommentOutlined /> Comments</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                        {(comments ?? []).length > 0 ? (
                            <div style={{ marginBottom: 16 }}>
                                {comments.map((c) => (
                                    <div key={c.id} style={{
                                        padding: "10px 14px",
                                        background: c.is_internal ? "#fffbeb" : "#f8faff",
                                        borderRadius: 8, marginBottom: 8,
                                        borderLeft: `3px solid ${c.is_internal ? "#f59e0b" : "#2563eb"}`,
                                    }}>
                                        <Space style={{ marginBottom: 4 }}>
                                            <Text strong style={{ fontSize: 13 }}>
                                                {c.user?.name ?? "Admin"}
                                            </Text>
                                            {c.is_internal && <Tag color="orange" style={{ fontSize: 11 }}>Internal</Tag>}
                                            <Text style={{ fontSize: 11, color: "#aaa" }}>
                                                {c.created_at ? new Date(c.created_at).toLocaleString() : ""}
                                            </Text>
                                        </Space>
                                        <Paragraph style={{ margin: 0, fontSize: 13 }}>{c.message}</Paragraph>
                                        <div style={{ textAlign: "right" }}>
                                            <Popconfirm title="Delete comment?" onConfirm={() => handleDeleteComment(c.id)}
                                                okText="Delete" okButtonProps={{ danger: true }}>
                                                <Button type="link" danger size="small" style={{ fontSize: 12 }}>Delete</Button>
                                            </Popconfirm>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>No comments yet</Text>
                        )}
                        <Divider style={{ margin: "12px 0" }} />
                        <CommentForm orderId={order.id} />
                    </Card>
                </Col>

                {/* Revisions */}
                <Col xs={24} lg={10}>
                    <Card title={<Space><SyncOutlined /> Revisions</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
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
                                        {r.status === "pending" && (
                                            <Space style={{ marginTop: 8 }}>
                                                <Button size="small" type="primary" icon={<CheckOutlined />}
                                                    onClick={() => handleRevisionAction(r.id, "approve")}
                                                    style={{ background: "#16a34a", borderColor: "#16a34a" }}>
                                                    Approve
                                                </Button>
                                                <Button size="small" danger icon={<CloseOutlined />}
                                                    onClick={() => handleRevisionAction(r.id, "reject")}>
                                                    Reject
                                                </Button>
                                            </Space>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>No revisions yet</Text>
                        )}
                        {order.status !== "cancelled" && order.status !== "completed" && (
                            <>
                                <Divider style={{ margin: "12px 0" }} />
                                <RevisionForm orderId={order.id} />
                            </>
                        )}
                    </Card>
                </Col>

                {/* Review (if exists) */}
                {review && (
                    <Col xs={24}>
                        <Card title={<Space><CheckCircleOutlined /> Review</Space>}
                            style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                            <Descriptions column={2} size="small">
                                <Descriptions.Item label="Rating">
                                    <Text strong>{review.rating} / 5</Text>
                                </Descriptions.Item>
                                <Descriptions.Item label="Review">
                                    <Text>{review.review ?? "—"}</Text>
                                </Descriptions.Item>
                            </Descriptions>
                        </Card>
                    </Col>
                )}
            </Row>
        </AdminLayout>
    );
}
