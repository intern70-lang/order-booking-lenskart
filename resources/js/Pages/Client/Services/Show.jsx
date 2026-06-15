import { useState, useMemo } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import ClientLayout from "@/Layouts/ClientLayout";
import {
    Row, Col, Card, Button, Tag, Typography, Space, Divider,
    Radio, Form, Input, InputNumber, Select, Checkbox, Alert,
    Steps, message as AntMessage,
} from "antd";
import {
    ArrowLeftOutlined, ClockCircleOutlined, SyncOutlined,
    WalletOutlined, ShoppingCartOutlined, CheckCircleOutlined,
    CreditCardOutlined,
} from "@ant-design/icons";

const { Text, Title, Paragraph } = Typography;
const { TextArea } = Input;

// ── Dynamic form field renderer ───────────────────────────────────────────────
function DynamicField({ field, value, onChange }) {
    const common = {
        style: { width: "100%" },
        placeholder: field.placeholder,
    };

    switch (field.type) {
        case "textarea":
            return <TextArea {...common} rows={3} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
        case "number":
            return (
                <InputNumber
                    {...common}
                    value={value ?? ""}
                    onChange={onChange}
                    min={field.config?.min_value}
                    max={field.config?.max_value}
                />
            );
        case "select":
            return (
                <Select
                    {...common}
                    value={value}
                    onChange={onChange}
                    options={(field.config?.options ?? []).map((o) => ({ value: o, label: o }))}
                />
            );
        case "checkbox":
            return (
                <Checkbox
                    checked={!!value}
                    onChange={(e) => onChange(e.target.checked)}
                >
                    {field.label}
                </Checkbox>
            );
        case "date":
            return <Input {...common} type="date" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
        default:
            return <Input {...common} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
    }
}

// ── Step option picker ────────────────────────────────────────────────────────
function StepPicker({ step, selected, onChange }) {
    return (
        <Card
            size="small"
            title={
                <Space>
                    <Text strong style={{ fontSize: 13 }}>{step.name}</Text>
                    {step.is_required && <Tag color="red" style={{ fontSize: 10 }}>Required</Tag>}
                </Space>
            }
            style={{ border: "1px solid #f0f0f0", borderRadius: 8, marginBottom: 12 }}
        >
            {step.description && (
                <Text style={{ fontSize: 12, color: "#888", display: "block", marginBottom: 10 }}>
                    {step.description}
                </Text>
            )}
            <Radio.Group
                value={selected}
                onChange={(e) => onChange(step.id, e.target.value)}
                style={{ width: "100%" }}
            >
                <Space direction="vertical" style={{ width: "100%" }}>
                    {step.options.map((opt) => (
                        <Radio
                            key={opt.id}
                            value={opt.id}
                            style={{
                                width: "100%",
                                padding: "8px 12px",
                                borderRadius: 6,
                                border: selected === opt.id ? "1.5px solid #6d28d9" : "1px solid #f0f0f0",
                                background: selected === opt.id ? "#faf5ff" : "#fff",
                                margin: 0,
                            }}
                        >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <div>
                                    <Text strong style={{ fontSize: 13 }}>{opt.label}</Text>
                                    {opt.description && (
                                        <Text style={{ fontSize: 11, color: "#888", display: "block" }}>
                                            {opt.description}
                                        </Text>
                                    )}
                                </div>
                                {opt.credit_cost > 0 && (
                                    <Tag color="purple" style={{ marginLeft: 8, flexShrink: 0 }}>
                                        +{opt.credit_cost.toLocaleString()} cr
                                    </Tag>
                                )}
                            </div>
                        </Radio>
                    ))}
                </Space>
            </Radio.Group>
        </Card>
    );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ServiceShow({ service, steps, formFields }) {
    const { props } = usePage();
    const clientCredits = props.client_credits ?? 0;
    const flashSuccess = props.flash?.success;
    const flashError = props.flash?.error;

    // selectedOptions: { [stepId]: optionId }
    const [selectedOptions, setSelectedOptions] = useState(() => {
        const defaults = {};
        (steps ?? []).forEach((step) => {
            const defaultOpt = step.options.find((o) => o.is_default) ?? step.options[0];
            if (defaultOpt) defaults[step.id] = defaultOpt.id;
        });
        return defaults;
    });

    const [fieldValues, setFieldValues] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    // Live credit calculation
    const totalCredits = useMemo(() => {
        let total = service.base_credit_cost ?? 0;
        (steps ?? []).forEach((step) => {
            const selOpt = selectedOptions[step.id];
            if (selOpt) {
                const opt = step.options.find((o) => o.id === selOpt);
                if (opt) total += opt.credit_cost;
            }
        });
        return total;
    }, [selectedOptions, service.base_credit_cost, steps]);

    const hasEnoughCredits = clientCredits >= totalCredits;

    const handleOptionChange = (stepId, optionId) => {
        setSelectedOptions((prev) => ({ ...prev, [stepId]: optionId }));
    };

    const handleFieldChange = (fieldId, value) => {
        setFieldValues((prev) => ({ ...prev, [fieldId]: value }));
    };

    const handleSubmit = () => {
        // Validate required form fields
        const missingRequired = (formFields ?? []).filter(
            (f) => f.required && !fieldValues[f.id]
        );
        if (missingRequired.length > 0) {
            AntMessage.error(`Please fill in required fields: ${missingRequired.map((f) => f.label).join(", ")}`);
            return;
        }

        if (!hasEnoughCredits) {
            AntMessage.error("Insufficient credits. Please top up your wallet.");
            return;
        }

        setSubmitting(true);

        // Build field_values keyed by dynamic_field_id
        const fvPayload = {};
        Object.entries(fieldValues).forEach(([id, val]) => {
            fvPayload[id] = val;
        });

        router.post("/client/orders", {
            service_id: service.id,
            selected_options: selectedOptions,
            field_values: fvPayload,
        }, {
            onSuccess: () => { setSubmitting(false); },
            onError: () => { setSubmitting(false); AntMessage.error("Order failed. Try again."); },
        });
    };

    const stepsNav = [
        { title: "Options", icon: <CreditCardOutlined /> },
        ...(formFields?.length > 0 ? [{ title: "Details", icon: <CheckCircleOutlined /> }] : []),
        { title: "Checkout", icon: <ShoppingCartOutlined /> },
    ];

    const checkoutStep = formFields?.length > 0 ? 2 : 1;

    return (
        <ClientLayout
            title={service.name}
            breadcrumbs={[
                { label: "Browse Services", href: "/client/services" },
                { label: service.name },
            ]}
        >
            <Head title={service.name} />

            {flashSuccess && (
                <Alert type="success" message={flashSuccess} showIcon closable style={{ marginBottom: 16 }} />
            )}
            {flashError && (
                <Alert type="error" message={flashError} showIcon closable style={{ marginBottom: 16 }} />
            )}

            <div style={{ marginBottom: 16 }}>
                <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => router.visit("/client/services")}>
                    Back to services
                </Button>
            </div>

            <Row gutter={[24, 24]}>
                {/* Left: service info + step wizard */}
                <Col xs={24} lg={15}>
                    {/* Service overview */}
                    <Card style={{ border: "1px solid #f0f0f0", borderRadius: 10, marginBottom: 16 }}>
                        {service.service_image && (
                            <img
                                src={service.service_image}
                                alt={service.name}
                                style={{ width: "100%", height: 200, objectFit: "cover", borderRadius: 8, marginBottom: 16 }}
                            />
                        )}
                        <Space size={8} style={{ marginBottom: 10 }}>
                            {service.category && <Tag color="purple">{service.category.name}</Tag>}
                            {service.delivery_days && (
                                <Tag icon={<ClockCircleOutlined />}>{service.delivery_days} day delivery</Tag>
                            )}
                            {service.free_revisions > 0 && (
                                <Tag icon={<SyncOutlined />}>{service.free_revisions} free revisions</Tag>
                            )}
                        </Space>
                        <Title level={4} style={{ margin: "0 0 8px" }}>{service.name}</Title>
                        {service.description && (
                            <Paragraph style={{ color: "#666", fontSize: 14 }}>{service.description}</Paragraph>
                        )}
                    </Card>

                    {/* Step nav */}
                    {stepsNav.length > 1 && (
                        <Card style={{ border: "1px solid #f0f0f0", borderRadius: 10, marginBottom: 16 }}
                            styles={{ body: { padding: "16px 24px" } }}>
                            <Steps
                                current={currentStep}
                                items={stepsNav}
                                size="small"
                                onChange={setCurrentStep}
                            />
                        </Card>
                    )}

                    {/* Step 0: Service options */}
                    {currentStep === 0 && (
                        <div>
                            {(steps ?? []).length > 0 ? (
                                steps.map((step) => (
                                    <StepPicker
                                        key={step.id}
                                        step={step}
                                        selected={selectedOptions[step.id]}
                                        onChange={handleOptionChange}
                                    />
                                ))
                            ) : (
                                <Card style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                                    <Text style={{ color: "#888" }}>
                                        This service has no configurable options. Proceed to checkout.
                                    </Text>
                                </Card>
                            )}

                            <div style={{ marginTop: 16, textAlign: "right" }}>
                                <Button
                                    type="primary"
                                    style={{ background: "#1e1b4b", borderColor: "#1e1b4b" }}
                                    onClick={() => setCurrentStep(formFields?.length > 0 ? 1 : checkoutStep)}
                                >
                                    {formFields?.length > 0 ? "Next: Details →" : "Review & Checkout →"}
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Step 1: Dynamic form (if fields exist) */}
                    {currentStep === 1 && formFields?.length > 0 && (
                        <Card style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                            <Title level={5} style={{ marginBottom: 16 }}>Order Details</Title>
                            <Form layout="vertical">
                                {formFields.sort((a, b) => a.sort_order - b.sort_order).map((field) => (
                                    <Form.Item
                                        key={field.id}
                                        label={
                                            <Space size={4}>
                                                <Text style={{ fontWeight: 500 }}>{field.label}</Text>
                                                {field.required && <Text style={{ color: "#ef4444" }}>*</Text>}
                                            </Space>
                                        }
                                        help={field.help_text}
                                    >
                                        <DynamicField
                                            field={field}
                                            value={fieldValues[field.id]}
                                            onChange={(val) => handleFieldChange(field.id, val)}
                                        />
                                    </Form.Item>
                                ))}
                            </Form>
                            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
                                <Button onClick={() => setCurrentStep(0)}>← Back</Button>
                                <Button
                                    type="primary"
                                    style={{ background: "#1e1b4b", borderColor: "#1e1b4b" }}
                                    onClick={() => setCurrentStep(checkoutStep)}
                                >
                                    Review & Checkout →
                                </Button>
                            </div>
                        </Card>
                    )}

                    {/* Checkout step */}
                    {currentStep === checkoutStep && (
                        <Card style={{ border: "1px solid #f0f0f0", borderRadius: 10 }}>
                            <Title level={5} style={{ marginBottom: 16 }}>Order Summary</Title>

                            {/* Base cost */}
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                <Text style={{ fontSize: 13 }}>Base cost ({service.name})</Text>
                                <Text style={{ fontWeight: 600 }}>
                                    {(service.base_credit_cost ?? 0).toLocaleString()} cr
                                </Text>
                            </div>

                            {/* Selected options */}
                            {(steps ?? []).map((step) => {
                                const selOpt = selectedOptions[step.id];
                                if (!selOpt) return null;
                                const opt = step.options.find((o) => o.id === selOpt);
                                if (!opt || opt.credit_cost === 0) return null;
                                return (
                                    <div key={step.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                        <Text style={{ fontSize: 13, color: "#666" }}>
                                            {step.name}: {opt.label}
                                        </Text>
                                        <Text style={{ fontWeight: 600, color: "#6d28d9" }}>
                                            +{opt.credit_cost.toLocaleString()} cr
                                        </Text>
                                    </div>
                                );
                            })}

                            <Divider style={{ margin: "12px 0" }} />
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <Text strong style={{ fontSize: 15 }}>Total</Text>
                                <Text strong style={{ fontSize: 18, color: "#6d28d9" }}>
                                    {totalCredits.toLocaleString()} credits
                                </Text>
                            </div>

                            {/* Balance check */}
                            <div style={{
                                marginTop: 12, padding: "10px 14px", borderRadius: 8,
                                background: hasEnoughCredits ? "#f0fdf4" : "#fef2f2",
                                border: `1px solid ${hasEnoughCredits ? "#86efac" : "#fca5a5"}`,
                            }}>
                                <Space>
                                    <WalletOutlined style={{ color: hasEnoughCredits ? "#16a34a" : "#dc2626" }} />
                                    <Text style={{ fontSize: 13, color: hasEnoughCredits ? "#16a34a" : "#dc2626" }}>
                                        Your balance: {clientCredits.toLocaleString()} credits
                                        {hasEnoughCredits
                                            ? ` (${(clientCredits - totalCredits).toLocaleString()} remaining after order)`
                                            : ` — need ${(totalCredits - clientCredits).toLocaleString()} more credits`}
                                    </Text>
                                </Space>
                            </div>

                            {!hasEnoughCredits && (
                                <Alert
                                    type="warning"
                                    message="Insufficient credits. Contact admin to top up your wallet."
                                    style={{ marginTop: 12 }}
                                    showIcon
                                />
                            )}

                            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
                                <Button onClick={() => setCurrentStep(formFields?.length > 0 ? 1 : 0)}>
                                    ← Back
                                </Button>
                                <Button
                                    type="primary"
                                    size="large"
                                    loading={submitting}
                                    disabled={!hasEnoughCredits}
                                    icon={<ShoppingCartOutlined />}
                                    style={{
                                        background: hasEnoughCredits ? "#1e1b4b" : undefined,
                                        borderColor: hasEnoughCredits ? "#1e1b4b" : undefined,
                                    }}
                                    onClick={handleSubmit}
                                >
                                    Place Order — {totalCredits.toLocaleString()} Credits
                                </Button>
                            </div>
                        </Card>
                    )}
                </Col>

                {/* Right: sticky pricing sidebar */}
                <Col xs={24} lg={9}>
                    <div style={{ position: "sticky", top: 80 }}>
                        <Card
                            style={{ border: "2px solid #ede9fe", borderRadius: 10, background: "#faf5ff" }}
                            styles={{ body: { padding: "20px 24px" } }}
                        >
                            <Text style={{ fontSize: 12, color: "#7c3aed", fontWeight: 500, textTransform: "uppercase" }}>
                                Price Estimate
                            </Text>

                            <div style={{ marginTop: 10, marginBottom: 16 }}>
                                <Text style={{ fontSize: 32, fontWeight: 800, color: "#6d28d9" }}>
                                    {totalCredits.toLocaleString()}
                                </Text>
                                <Text style={{ fontSize: 14, color: "#a78bfa", marginLeft: 6 }}>credits</Text>
                            </div>

                            {/* Breakdown */}
                            <div style={{ fontSize: 12, color: "#666" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                    <span>Base price</span>
                                    <span style={{ fontWeight: 600 }}>
                                        {(service.base_credit_cost ?? 0).toLocaleString()} cr
                                    </span>
                                </div>
                                {(steps ?? []).map((step) => {
                                    const selOpt = selectedOptions[step.id];
                                    if (!selOpt) return null;
                                    const opt = step.options.find((o) => o.id === selOpt);
                                    if (!opt || opt.credit_cost === 0) return null;
                                    return (
                                        <div key={step.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                            <span>{opt.label}</span>
                                            <span style={{ fontWeight: 600, color: "#7c3aed" }}>
                                                +{opt.credit_cost.toLocaleString()} cr
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            <Divider style={{ margin: "12px 0" }} />

                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                                <Text style={{ fontSize: 11, color: "#888" }}>Your balance</Text>
                                <Text style={{
                                    fontSize: 13, fontWeight: 700,
                                    color: hasEnoughCredits ? "#16a34a" : "#dc2626",
                                }}>
                                    {clientCredits.toLocaleString()} cr
                                </Text>
                            </div>

                            {service.delivery_days && (
                                <div style={{ marginBottom: 6 }}>
                                    <Tag icon={<ClockCircleOutlined />} style={{ width: "100%", textAlign: "center", padding: "4px 0" }}>
                                        {service.delivery_days}-day delivery
                                    </Tag>
                                </div>
                            )}
                            {service.free_revisions > 0 && (
                                <Tag icon={<SyncOutlined />} style={{ width: "100%", textAlign: "center", padding: "4px 0" }}>
                                    {service.free_revisions} free revisions included
                                </Tag>
                            )}
                        </Card>
                    </div>
                </Col>
            </Row>
        </ClientLayout>
    );
}
