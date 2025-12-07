// Type Definitions
export interface Patient {
    id: string;
    name: string;
    age: number;
    gender: "Male" | "Female" | "Other";
    condition: string;
    enrolledDate: string;
    lastReading: string;
    contactPhone: string;
    emergencyContact: string;
}

export interface Alert {
    id: string;
    patientId: string;
    patient: Patient;
    vitalType: "Blood Pressure" | "Heart Rate" | "Oxygen Saturation" | "Blood Glucose" | "Temperature";
    vitalValue: string;
    normalRange: string;
    severity: "Critical" | "High" | "Medium" | "Low";
    triggeredAt: string;
    status: "Pending" | "Acknowledged" | "Resolved";
    notes?: string;
}

export interface WorkflowAction {
    id: string;
    alertId: string;
    actionType: "Advice" | "AdjustPlan" | "CallPatient" | "EscalateER";
    details: Record<string, string>;
    performedBy: string;
    performedAt: string;
    outcome?: string;
}

export interface DashboardStats {
    activePatients: number;
    pendingAlerts: number;
    criticalEscalations: number;
    avgResponseTime: string;
}

// Mock Patients
export const mockPatients: Patient[] = [
    {
        id: "PAT-001",
        name: "Robert Martinez",
        age: 67,
        gender: "Male",
        condition: "Hypertension, Type 2 Diabetes",
        enrolledDate: "2025-09-15",
        lastReading: "2025-12-06T08:30:00Z",
        contactPhone: "+1 (555) 234-5678",
        emergencyContact: "+1 (555) 234-9999",
    },
    {
        id: "PAT-002",
        name: "Eleanor Thompson",
        age: 72,
        gender: "Female",
        condition: "COPD, Atrial Fibrillation",
        enrolledDate: "2025-08-22",
        lastReading: "2025-12-06T09:15:00Z",
        contactPhone: "+1 (555) 345-6789",
        emergencyContact: "+1 (555) 345-0000",
    },
    {
        id: "PAT-003",
        name: "James Wilson",
        age: 58,
        gender: "Male",
        condition: "Congestive Heart Failure",
        enrolledDate: "2025-10-01",
        lastReading: "2025-12-06T07:45:00Z",
        contactPhone: "+1 (555) 456-7890",
        emergencyContact: "+1 (555) 456-1111",
    },
    {
        id: "PAT-004",
        name: "Maria Santos",
        age: 45,
        gender: "Female",
        condition: "Gestational Diabetes",
        enrolledDate: "2025-11-10",
        lastReading: "2025-12-06T10:00:00Z",
        contactPhone: "+1 (555) 567-8901",
        emergencyContact: "+1 (555) 567-2222",
    },
    {
        id: "PAT-005",
        name: "William Chen",
        age: 81,
        gender: "Male",
        condition: "Post-MI, Hypertension",
        enrolledDate: "2025-07-05",
        lastReading: "2025-12-06T06:30:00Z",
        contactPhone: "+1 (555) 678-9012",
        emergencyContact: "+1 (555) 678-3333",
    },
    {
        id: "PAT-006",
        name: "Patricia Johnson",
        age: 63,
        gender: "Female",
        condition: "Type 1 Diabetes, Neuropathy",
        enrolledDate: "2025-09-28",
        lastReading: "2025-12-06T11:20:00Z",
        contactPhone: "+1 (555) 789-0123",
        emergencyContact: "+1 (555) 789-4444",
    },
];

// Mock Alerts
export const mockAlerts: Alert[] = [
    {
        id: "ALT-001",
        patientId: "PAT-001",
        patient: mockPatients[0],
        vitalType: "Blood Pressure",
        vitalValue: "178/105 mmHg",
        normalRange: "120/80 - 140/90 mmHg",
        severity: "Critical",
        triggeredAt: "2025-12-06T08:32:00Z",
        status: "Pending",
    },
    {
        id: "ALT-002",
        patientId: "PAT-002",
        patient: mockPatients[1],
        vitalType: "Oxygen Saturation",
        vitalValue: "88%",
        normalRange: "95% - 100%",
        severity: "Critical",
        triggeredAt: "2025-12-06T09:18:00Z",
        status: "Pending",
    },
    {
        id: "ALT-003",
        patientId: "PAT-003",
        patient: mockPatients[2],
        vitalType: "Heart Rate",
        vitalValue: "112 BPM",
        normalRange: "60 - 100 BPM",
        severity: "High",
        triggeredAt: "2025-12-06T07:50:00Z",
        status: "Pending",
    },
    {
        id: "ALT-004",
        patientId: "PAT-004",
        patient: mockPatients[3],
        vitalType: "Blood Glucose",
        vitalValue: "245 mg/dL",
        normalRange: "70 - 140 mg/dL",
        severity: "High",
        triggeredAt: "2025-12-06T10:05:00Z",
        status: "Pending",
    },
    {
        id: "ALT-005",
        patientId: "PAT-005",
        patient: mockPatients[4],
        vitalType: "Blood Pressure",
        vitalValue: "155/95 mmHg",
        normalRange: "120/80 - 140/90 mmHg",
        severity: "Medium",
        triggeredAt: "2025-12-06T06:35:00Z",
        status: "Pending",
    },
    {
        id: "ALT-006",
        patientId: "PAT-006",
        patient: mockPatients[5],
        vitalType: "Blood Glucose",
        vitalValue: "52 mg/dL",
        normalRange: "70 - 140 mg/dL",
        severity: "Critical",
        triggeredAt: "2025-12-06T11:25:00Z",
        status: "Pending",
    },
];

// Dashboard Statistics
export const mockStats: DashboardStats = {
    activePatients: 47,
    pendingAlerts: 6,
    criticalEscalations: 2,
    avgResponseTime: "4.2 min",
};

// Helper function to format time ago
export function formatTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
}

// Severity color mapping
export function getSeverityStyles(severity: Alert["severity"]): {
    bg: string;
    text: string;
    border: string;
} {
    switch (severity) {
        case "Critical":
            return { bg: "bg-red-100", text: "text-red-700", border: "border-red-200" };
        case "High":
            return { bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200" };
        case "Medium":
            return { bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-200" };
        case "Low":
            return { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200" };
    }
}