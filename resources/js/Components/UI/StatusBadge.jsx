const STATUS_MAP = {
    // Orders
    pending: { label: 'Pending', bg: '#fef9c3', color: '#a16207' },
    assigned: { label: 'Assigned', bg: '#dbeafe', color: '#1d4ed8' },
    in_progress: { label: 'In Progress', bg: '#ede9fe', color: '#6d28d9' },
    submitted: { label: 'Submitted', bg: '#d1fae5', color: '#065f46' },
    revision_requested: { label: 'Revision Requested', bg: '#ffedd5', color: '#c2410c' },
    completed: { label: 'Completed', bg: '#dcfce7', color: '#15803d' },
    cancelled: { label: 'Cancelled', bg: '#f3f4f6', color: '#6b7280' },
    // Users
    active: { label: 'Active', bg: '#dcfce7', color: '#15803d' },
    inactive: { label: 'Inactive', bg: '#f3f4f6', color: '#6b7280' },
    suspended: { label: 'Suspended', bg: '#fee2e2', color: '#b91c1c' },
    // Generic
    success: { label: 'Success', bg: '#dcfce7', color: '#15803d' },
    failed: { label: 'Failed', bg: '#fee2e2', color: '#b91c1c' },
    draft: { label: 'Draft', bg: '#f3f4f6', color: '#6b7280' },
};

export default function StatusBadge({ status, label, size = 'default' }) {
    const config = STATUS_MAP[status?.toLowerCase?.()] || {
        label: label || status,
        bg: '#f3f4f6',
        color: '#6b7280',
    };

    return (
        <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            background: config.bg,
            color: config.color,
            fontSize: size === 'small' ? 11 : 12,
            fontWeight: 600,
            padding: size === 'small' ? '1px 6px' : '2px 8px',
            borderRadius: 4,
            letterSpacing: '0.2px',
            whiteSpace: 'nowrap',
        }}>
            <span style={{
                width: 5, height: 5,
                borderRadius: '50%',
                background: config.color,
                display: 'inline-block',
            }} />
            {config.label}
        </span>
    );
}
