import { useState, useRef } from "react";
import { Head, router } from "@inertiajs/react";
import WorkerLayout from "@/Layouts/WorkerLayout";
import StatusBadge from "@/Components/UI/StatusBadge";
import {
    Row, Col, Card, Typography, Space, Button, Descriptions, Tag,
    Table, Divider, Form, Input, Upload, message, Popconfirm,
} from "antd";
import {
    ArrowLeftOutlined, PlayCircleOutlined, CommentOutlined,
    UploadOutlined, FileTextOutlined, SyncOutlined, UserOutlined,
    CheckCircleOutlined,
} from "@ant-design/icons";

const { Text, Paragraph } = Typography;
const { TextArea } = Input;

// ── Start work button ─────────────────────────────────────────────────────────
function StartWorkButton({ orderId }) {
    return (
        <Popconfirm
            title="Start working on this order?"
            description="This will move the order to In Progress status."
            onConfirm={() => {
                router.patch(`/worker/orders/${orderId}/start`, {}, {
                    onSuccess: () => message.success("Order marked as In Progress."),
                    onError: () => message.error("Failed to update order."),
                });
            }}
            okText="Start"
            okButtonProps={{ style: { background: "#2563eb", borderColor: "#2563eb" } }}
        >
            <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                size="large"
                style={{ background: "#2563eb", borderColor: "#2563eb" }}
            >
                Start Work
            </Button>
        </Popconfirm>
    );
}

// ── Deliverable upload form ───────────────────────────────────────────────────
function DeliverableUpload({ orderId }) {
    const [uploading, setUploading] = useState(false);
    const [fileList, setFileList] = useState([]);

    const handleUpload = () => {
        if (fileList.length === 0) {
            message.warning("Please select a file first.");
            return;
        }

        const formData = new FormData();
        formData.append("file", fileList[0].originFileObj);
        formData.append("type", "file");
        // Add CSRF token for Laravel
        formData.append("_method", "POST");

        setUploading(true);

        router.post(`/worker/orders/${orderId}/deliverables`, formData, {
            forceFormData: true,
            onSuccess: () => {
                setFileList([]);
                setUploading(false);
                message.success("Deliverable uploaded successfully.");
            },
            onError: () => {
                setUploading(false);
                message.error("Failed to upload file.");
            },
        });
    };

    return (
        <div>
            <Upload
                fileList={fileList}
                beforeUpload={() => false} // prevent auto-upload
                onChange={({ fileList: fl }) => setFileList(fl.slice(-1))}
                accept="*/*"
                maxCount={1}
            >
                <Button icon={<UploadOutlined />}>Select File</Button>
            </Upload>
            {fileList.length > 0 && (
                <Button
                    type="primary"
                    onClick={handleUpload}
                    loading={uploading}
                    style={{ marginTop: 10, background: "#0f172a", borderColor: "#0f172a" }}
                    icon={<UploadOutlined />}
                >
                    Upload Deliverable
                </Button>
            )}
        </div>
    );
}

// ── Comment thread ────────────────────────────────────────────────────────────
function CommentThread({ comments, orderId }) {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const submit = (values) => {
        setLoading(true);
        router.post(`/worker/orders/${orderId}/comments`, values, {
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
                        <div
                            key={c.id}
                            style={{
                                padding: "10px 14px",
                                borderRadius: 8, marginBottom: 8,
                                background: "#f8faff",
                                borderLeft: "3px solid #38bdf8",
                            }}
                        >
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
                <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>
                    No messages yet
                </Text>
            )}

            <Divider style={{ margin: "12px 0" }} />

            <Form form={form} onFinish={submit} layout="vertical">
                <Form.Item
                    name="message"
                    rules={[{ required: true, message: "Message required" }]}
                >
                    <TextArea rows={3} placeholder="Write a message to the client…" />
                </Form.Item>
                <Button htmlType="submit" loading={loading} icon={<CommentOutlined />}>
                    Send Message
                </Button>
            </Form>
        </div>
    );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function OrderShow({
    order, selections, fieldValues, deliverables, comments, revisions,
}) {
    const selectionsColumns = [
        { title: "Step", dataIndex: "step_name", key: "step_name" },
        { title: "Selected Option", dataIndex: "option_label", key: "option_label" },
    ];

    const deliverableColumns = [
        {
            title: "File",
            dataIndex: "original_name",
            key: "original_name",
            render: (v) => <Text strong style={{ fontSize: 13 }}>{v}</Text>,
        },
        {
            title: "Type",
            dataIndex: "type",
            key: "type",
            render: (v) => <Tag>{v}</Tag>,
        },
        {
            title: "Uploaded",
            dataIndex: "created_at",
            key: "created_at",
            render: (d) => (
                <Text style={{ fontSize: 12, color: "#888" }}>
                    {d ? new Date(d).toLocaleDateString() : "—"}
                </Text>
            ),
        },
    ];

    return (
        <WorkerLayout
            title={`Order #${order.id}`}
            breadcrumbs={[
                { label: "Assigned Orders", href: "/worker/orders" },
                { label: `Order #${order.id}` },
            ]}
        >
            <Head title={`Order #${order.id}`} />

            {/* Back + action strip */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <Button
                    type="text"
                    icon={<ArrowLeftOutlined />}
                    onClick={() => router.visit("/worker/orders")}
                >
                    Back
                </Button>

                <Space>
                    {order.can_start && <StartWorkButton orderId={order.id} />}
                    {order.status === "completed" && (
                        <Tag color="green" style={{ fontSize: 13, padding: "4px 12px" }}>
                            <CheckCircleOutlined /> Completed
                        </Tag>
                    )}
                </Space>
            </div>

            <Row gutter={[16, 16]}>
                {/* Order summary */}
                <Col xs={24} md={12}>
                    <Card
                        title={<Space><FileTextOutlined /> Order Details</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                    >
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Order ID">
                                <Text strong>#{order.id}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Status">
                                <StatusBadge status={order.status} />
                            </Descriptions.Item>
                            <Descriptions.Item label="Service">
                                <Text strong>{order.service?.name ?? "—"}</Text>
                            </Descriptions.Item>
                            {order.category && (
                                <Descriptions.Item label="Category">
                                    <Tag>{order.category.name}</Tag>
                                </Descriptions.Item>
                            )}
                            {order.service?.delivery_days && (
                                <Descriptions.Item label="Delivery">
                                    {order.service.delivery_days} days
                                </Descriptions.Item>
                            )}
                            {order.service?.free_revisions > 0 && (
                                <Descriptions.Item label="Free Revisions">
                                    {order.service.free_revisions}
                                </Descriptions.Item>
                            )}
                            <Descriptions.Item label="Placed">
                                {order.created_at ? new Date(order.created_at).toLocaleString() : "—"}
                            </Descriptions.Item>
                            {order.assigned_at && (
                                <Descriptions.Item label="Assigned">
                                    {new Date(order.assigned_at).toLocaleString()}
                                </Descriptions.Item>
                            )}
                            {order.in_progress_at && (
                                <Descriptions.Item label="Started">
                                    {new Date(order.in_progress_at).toLocaleString()}
                                </Descriptions.Item>
                            )}
                            {order.completed_at && (
                                <Descriptions.Item label="Completed">
                                    {new Date(order.completed_at).toLocaleString()}
                                </Descriptions.Item>
                            )}
                        </Descriptions>
                    </Card>
                </Col>

                {/* Client info */}
                <Col xs={24} md={12}>
                    <Card
                        title={<Space><UserOutlined /> Client</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                    >
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Name">
                                <Text strong>{order.client_name ?? "—"}</Text>
                            </Descriptions.Item>
                        </Descriptions>

                        {order.service?.description && (
                            <>
                                <Divider style={{ margin: "12px 0" }} />
                                <Text style={{ fontSize: 12, color: "#888", fontWeight: 500, textTransform: "uppercase" }}>
                                    Service Description
                                </Text>
                                <Paragraph style={{ fontSize: 13, color: "#555", marginTop: 6 }}>
                                    {order.service.description}
                                </Paragraph>
                            </>
                        )}
                    </Card>
                </Col>

                {/* Selected options / configuration */}
                {(selections ?? []).length > 0 && (
                    <Col xs={24}>
                        <Card
                            title={<Space><FileTextOutlined /> Order Configuration</Space>}
                            style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                        >
                            <Table
                                columns={selectionsColumns}
                                dataSource={selections}
                                rowKey={(r) => `${r.step_name}-${r.option_label}`}
                                pagination={false}
                                size="small"
                            />
                        </Card>
                    </Col>
                )}

                {/* Client-submitted field values */}
                {(fieldValues ?? []).length > 0 && (
                    <Col xs={24}>
                        <Card
                            title={<Space><FileTextOutlined /> Client's Order Details</Space>}
                            style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                        >
                            <Table
                                columns={[
                                    {
                                        title: "Field",
                                        dataIndex: "id",
                                        key: "id",
                                        render: (_, row) => (
                                            <Text style={{ color: "#888", fontSize: 12 }}>Field #{row.id}</Text>
                                        ),
                                    },
                                    {
                                        title: "Value",
                                        key: "value",
                                        render: (_, row) => (
                                            <Text style={{ fontSize: 13 }}>
                                                {row.value_text ?? JSON.stringify(row.value_json)}
                                            </Text>
                                        ),
                                    },
                                ]}
                                dataSource={fieldValues}
                                rowKey="id"
                                pagination={false}
                                size="small"
                            />
                        </Card>
                    </Col>
                )}

                {/* Deliverables — only show upload when order is in_progress */}
                <Col xs={24}>
                    <Card
                        title={<Space><UploadOutlined /> Deliverables</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                    >
                        {(deliverables ?? []).length > 0 && (
                            <Table
                                columns={deliverableColumns}
                                dataSource={deliverables}
                                rowKey="id"
                                pagination={false}
                                size="small"
                                style={{ marginBottom: 16 }}
                            />
                        )}

                        {order.can_submit ? (
                            <>
                                {(deliverables ?? []).length > 0 && (
                                    <Divider style={{ margin: "12px 0" }} />
                                )}
                                <Text style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 10 }}>
                                    Upload a deliverable file:
                                </Text>
                                <DeliverableUpload orderId={order.id} />
                            </>
                        ) : (
                            (deliverables ?? []).length === 0 && (
                                <Text type="secondary">No deliverables uploaded yet.</Text>
                            )
                        )}
                    </Card>
                </Col>

                {/* Revisions panel (read-only for worker — just shows what's requested) */}
                {(revisions ?? []).length > 0 && (
                    <Col xs={24} lg={10}>
                        <Card
                            title={<Space><SyncOutlined /> Revision Requests</Space>}
                            style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                        >
                            {revisions.map((r) => (
                                <div
                                    key={r.id}
                                    style={{
                                        padding: "10px 14px", borderRadius: 8, marginBottom: 8,
                                        border: "1px solid #f0f0f0",
                                        background: r.status === "pending" ? "#fffbeb" : "#f9f9f9",
                                    }}
                                >
                                    <Space style={{ marginBottom: 4 }}>
                                        <Tag
                                            color={
                                                r.status === "approved" ? "green"
                                                    : r.status === "rejected" ? "red"
                                                        : "orange"
                                            }
                                        >
                                            {r.status}
                                        </Tag>
                                        <Text style={{ fontSize: 11, color: "#aaa" }}>
                                            {r.created_at ? new Date(r.created_at).toLocaleString() : ""}
                                        </Text>
                                    </Space>
                                    <Paragraph style={{ margin: 0, fontSize: 13 }}>{r.message}</Paragraph>
                                </div>
                            ))}
                        </Card>
                    </Col>
                )}

                {/* Messages */}
                <Col xs={24} lg={(revisions ?? []).length > 0 ? 14 : 24}>
                    <Card
                        title={<Space><CommentOutlined /> Messages</Space>}
                        style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}
                    >
                        <CommentThread comments={comments} orderId={order.id} />
                    </Card>
                </Col>
            </Row>
        </WorkerLayout>
    );
}
