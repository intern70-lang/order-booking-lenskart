import React, { useState, useEffect, useCallback } from 'react';
import { Row, Col, Card, Typography, Space, Button, Form, Input, Switch, Select, Divider } from 'antd';
import { PlusOutlined, DragOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const { Text } = Typography;

const FIELD_TYPES = [
  { type: 'text', label: 'Short Text' },
  { type: 'textarea', label: 'Long Text' },
  { type: 'number', label: 'Number' },
  { type: 'decimal', label: 'Decimal' },
  { type: 'email', label: 'Email' },
  { type: 'phone', label: 'Phone' },
  { type: 'date', label: 'Date' },
  { type: 'datetime', label: 'Date & Time' },
  { type: 'dropdown', label: 'Dropdown' },
  { type: 'multi_select', label: 'Multi-Select' },
  { type: 'radio_group', label: 'Radio Group' },
  { type: 'checkbox_group', label: 'Checkbox Group' },
  { type: 'switch', label: 'Toggle Switch' },
  { type: 'image_upload', label: 'Image Upload' },
  { type: 'file_upload', label: 'File Upload' },
  { type: 'url', label: 'URL Link' },
  { type: 'color_picker', label: 'Color Picker' },
  { type: 'tags', label: 'Tags' },
];

function SortableItem({ id, field, selected, onSelect, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    padding: '12px',
    marginBottom: '8px',
    background: selected ? '#fafafa' : '#fff',
    border: `1px solid ${selected ? '#1890ff' : '#f0f0f0'}`,
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  };

  return (
    <div ref={setNodeRef} style={style} onClick={() => onSelect(field)}>
      <Space>
        <span {...attributes} {...listeners} style={{ cursor: 'grab', color: '#ccc' }}>
          <DragOutlined />
        </span>
        <div>
          <Text strong style={{ display: 'block', fontSize: 14 }}>{field.label || 'Unnamed Field'}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>{field.type} • {field.key}</Text>
        </div>
      </Space>
      <Button type="text" danger icon={<DeleteOutlined />} onClick={(e) => { e.stopPropagation(); onDelete(field.id); }} />
    </div>
  );
}

// Inline labelled switch to avoid the Form.Item multi-child warning
function LabelledSwitch({ value, onChange, label }) {
  return (
    <Space>
      <Switch checked={value} onChange={onChange} />
      <Text>{label}</Text>
    </Space>
  );
}

export default function DynamicFormBuilder({ initialFields = [], onSave, processing }) {
  const [fields, setFields] = useState([]);
  const [selectedFieldId, setSelectedFieldId] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    const mapped = initialFields.map(f => ({ ...f, id: f.id ? String(f.id) : `temp_${Math.random()}` }));
    setFields(mapped);
  }, [initialFields]);

  const selectedField = fields.find(f => f.id === selectedFieldId);

  useEffect(() => {
    if (selectedField) {
      form.setFieldsValue({
        ...selectedField,
        // Join options with newlines for display
        optionsText: (selectedField.config?.options || []).join('\n'),
      });
    } else {
      form.resetFields();
    }
  }, [selectedField, form]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const suggestFieldType = (label) => {
    const l = label.toLowerCase();
    if (l.includes('email')) return 'email';
    if (l.includes('phone') || l.includes('mobile')) return 'phone';
    if (l.includes('date') || l.includes('when')) return 'date';
    if (l.includes('time')) return 'datetime';
    if (l.includes('price') || l.includes('cost') || l.includes('amount')) return 'decimal';
    if (l.includes('image') || l.includes('photo') || l.includes('picture')) return 'image_upload';
    if (l.includes('file') || l.includes('document')) return 'file_upload';
    if (l.includes('url') || l.includes('website') || l.includes('link')) return 'url';
    if (l.includes('color')) return 'color_picker';
    if (l.includes('description') || l.includes('notes') || l.includes('message')) return 'textarea';
    if (l.includes('is ') || l.includes('has ') || l.includes('enable')) return 'switch';
    return null;
  };

  const handleAddField = (type) => {
    const newField = {
      id: `temp_${Date.now()}`,
      key: `field_${Date.now()}`,
      type: type,
      label: `New ${type} Field`,
      placeholder: '',
      required: false,
      visible: true,
      config: {},
    };
    setFields(prev => [...prev, newField]);
    setSelectedFieldId(newField.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setFields((items) => {
        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleDeleteField = (id) => {
    setFields(prev => prev.filter(f => f.id !== id));
    if (selectedFieldId === id) setSelectedFieldId(null);
  };

  const handleConfigChange = useCallback((changedValues, allValues) => {
    if (!selectedFieldId) return;

    setFields(prev => prev.map(f => {
      if (f.id !== selectedFieldId) return f;

      let updated = { ...f, ...allValues };

      // Smart suggestion engine on label change
      if (changedValues.label && f.type === 'text') {
        const suggestion = suggestFieldType(changedValues.label);
        if (suggestion) {
          updated.type = suggestion;
          form.setFieldsValue({ type: suggestion });
        }
      }

      // Handle options textarea — keep raw text as-is during editing,
      // only split on newlines to produce the config.options array
      if ('optionsText' in allValues) {
        // Split by newline, but DON'T filter(Boolean) so partial lines stay intact
        updated.config = {
          ...updated.config,
          options: (allValues.optionsText || '').split('\n').map(s => s.trimEnd()),
        };
      }

      // Auto-generate key from label for new fields
      if (changedValues.label && f.id.startsWith('temp_')) {
        updated.key = changedValues.label.toLowerCase().replace(/[^a-z0-9]/g, '_');
        form.setFieldsValue({ key: updated.key });
      }

      return updated;
    }));
  }, [selectedFieldId, form]);

  const handleSave = () => {
    const payload = fields.map((f, i) => ({
      ...f,
      sort_order: i,
      // Clean empty option strings on save
      config: {
        ...f.config,
        options: f.config?.options?.filter(Boolean) ?? [],
      },
    }));
    onSave(payload);
  };

  const HAS_OPTIONS = ['dropdown', 'multi_select', 'radio_group', 'checkbox_group'];

  return (
    <Row gutter={[16, 16]} style={{ height: 'calc(100vh - 140px)' }}>
      {/* Palette */}
      <Col span={5} style={{ height: '100%', overflowY: 'auto' }}>
        <Card title="Elements" styles={{ body: { padding: 12 } }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {FIELD_TYPES.map(item => (
              <Button
                key={item.type}
                block
                onClick={() => handleAddField(item.type)}
                style={{ textAlign: 'left' }}
              >
                <PlusOutlined style={{ marginRight: 8 }} /> {item.label}
              </Button>
            ))}
          </div>
        </Card>
      </Col>

      {/* Canvas */}
      <Col span={12} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Card
          title="Form Canvas"
          extra={<Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={processing}>Save Schema</Button>}
          style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
          styles={{ body: { flex: 1, overflowY: 'auto', padding: 20, background: '#f5f5f5' } }}
        >
          {fields.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Text type="secondary">Click an element on the left to add it to your form.</Text>
            </div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={fields.map(f => f.id)} strategy={verticalListSortingStrategy}>
                {fields.map((field) => (
                  <SortableItem
                    key={field.id}
                    id={field.id}
                    field={field}
                    selected={selectedFieldId === field.id}
                    onSelect={(f) => setSelectedFieldId(f.id)}
                    onDelete={handleDeleteField}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </Card>
      </Col>

      {/* Config Panel */}
      <Col span={7} style={{ height: '100%', overflowY: 'auto' }}>
        <Card title="Field Configuration">
          {selectedField ? (
            <Form form={form} layout="vertical" component={false} onValuesChange={handleConfigChange}>
              <Form.Item label="Field Label" name="label">
                <Input />
              </Form.Item>
              <Form.Item label="Data Key (Variable Name)" name="key">
                <Input />
              </Form.Item>
              <Form.Item label="Field Type" name="type">
                <Select>
                  {FIELD_TYPES.map(t => <Select.Option key={t.type} value={t.type}>{t.label}</Select.Option>)}
                </Select>
              </Form.Item>
              <Form.Item label="Placeholder Text" name="placeholder">
                <Input />
              </Form.Item>
              <Form.Item label="Help Text" name="help_text">
                <Input />
              </Form.Item>

              {HAS_OPTIONS.includes(selectedField.type) && (
                <Form.Item
                  label="Options (one per line)"
                  name="optionsText"
                  help="Press Enter to add a new option"
                >
                  <Input.TextArea
                    rows={5}
                    // Allow Enter to insert a newline instead of submitting
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.stopPropagation();
                      }
                    }}
                  />
                </Form.Item>
              )}

              <Divider />
              <Text strong style={{ display: 'block', marginBottom: 12 }}>Validation & Rules</Text>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="required" valuePropName="checked">
                    <LabelledSwitch label="Required" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="visible" valuePropName="checked">
                    <LabelledSwitch label="Visible" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="readonly" valuePropName="checked">
                    <LabelledSwitch label="Read Only" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item label="Regex Pattern (Validation)" name="regex_pattern">
                <Input placeholder="^[0-9]+$" />
              </Form.Item>
            </Form>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <Text type="secondary">Select a field to configure its properties.</Text>
            </div>
          )}
        </Card>
      </Col>
    </Row>
  );
}
