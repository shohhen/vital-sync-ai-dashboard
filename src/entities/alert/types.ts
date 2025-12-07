// ============================================
// Alert Severity & Status Types
// ============================================
export type AlertSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type AlertStatus = "PENDING" | "ACKNOWLEDGED" | "RESOLVED" | "ESCALATED";

// ============================================
// Alert Details (AI Analysis Summary)
// ============================================
export interface AlertDetails {
    overall: string;
    next_steps: string[];
}

// ============================================
// Alert Interface (Updated Structure)
// ============================================
export interface Alert {
    ID: string;
    PatientUserID: string;
    PatientID: string;
    CheckinID: string;
    Severity: AlertSeverity;
    Status: AlertStatus;
    Title: string;
    Message: string;
    Details: AlertDetails;
    DoctorID: string | null;
    DoctorNotes: string | null;
    ResolvedAt: string | null;
    CreatedAt: string;
    UpdatedAt: string;
}

// ============================================
// API Response Wrappers
// ============================================
export interface AlertsListResponse {
    data: Alert[];
}

export interface AlertResponse {
    data: Alert;
}

// ============================================
// Severity Styling
// ============================================
export interface SeverityStyle {
    bg: string;
    text: string;
    border: string;
    badge: string;
    icon: string;
}

export const SEVERITY_STYLES: Record<AlertSeverity, SeverityStyle> = {
    CRITICAL: {
        bg: "bg-red-50",
        text: "text-red-700",
        border: "border-red-200",
        badge: "bg-red-500 text-white",
        icon: "text-red-500",
    },
    HIGH: {
        bg: "bg-orange-50",
        text: "text-orange-700",
        border: "border-orange-200",
        badge: "bg-orange-500 text-white",
        icon: "text-orange-500",
    },
    MEDIUM: {
        bg: "bg-amber-50",
        text: "text-amber-700",
        border: "border-amber-200",
        badge: "bg-amber-500 text-white",
        icon: "text-amber-500",
    },
    LOW: {
        bg: "bg-blue-50",
        text: "text-blue-700",
        border: "border-blue-200",
        badge: "bg-blue-500 text-white",
        icon: "text-blue-500",
    },
};

export function getSeverityStyles(severity: AlertSeverity): SeverityStyle {
    return SEVERITY_STYLES[severity] || SEVERITY_STYLES. LOW;
}

// ============================================
// Helper Functions
// ============================================
export function formatTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
}

export function formatDateTime(dateString: string): string {
    return new Date(dateString).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}