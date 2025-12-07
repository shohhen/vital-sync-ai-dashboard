export interface User {
    ID: string;
    PhoneNumber: string;
    FirstName: string;
    LastName: string;
    Role: "PATIENT" | "DOCTOR" | "ADMIN";
    Gender: "MALE" | "FEMALE" | "OTHER";
    IsActive: boolean;
    TelegramUsername: string;
    LastLoginAt: string | null;
    CreatedAt: string;
    UpdatedAt: string;
}

export interface Medication {
    name: string;
    dosage: string;
    frequency: string;
    instructions: string;
}

export interface CurrentMedications {
    medications: Medication[];
}

export interface BaselineVitals {
    blood_pressure: string;
    heart_rate: number;
    oxygen_saturation: number;
    respiratory_rate: number;
    temperature: number;
}


export interface PatientDetails {
    ID: string;
    UserID: string;
    DoctorID: string;
    ConditionSummary: string;
    Comorbidities: string[];
    CurrentMedications: CurrentMedications;
    Allergies: string[];
    BaselineVitals: BaselineVitals;
    RiskLevel: RiskLevel;
    MonitoringFrequency: MonitoringFrequency;
    Status: PatientStatus;
    DischargeDate: string | null;
    DischargeNotes: string | null;
    EmergencyContactName: string;
    EmergencyContactPhone: string;
    EmergencyContactRelation: string;
    CreatedAt: string;
    UpdatedAt: string;
    User: User;
    Doctor: User;
}

export type Patient = User;

export interface PatientsListResponse {
    data: Patient[];
}

export interface PatientDetailsResponse {
    data: PatientDetails;
}

export type {
    User as PatientUser,
};

// ============================================
// Enums (Translated from Go)
// ============================================

export enum Gender {
    MALE = "MALE",
    FEMALE = "FEMALE",
    OTHER = "OTHER",
}

export enum RiskLevel {
    LOW = "LOW",
    MEDIUM = "MEDIUM",
    HIGH = "HIGH",
    CRITICAL = "CRITICAL",
}

export enum MonitoringFrequency {
    TWICE_DAILY = "TWICE_DAILY",
    DAILY = "DAILY",
    EVERY_OTHER_DAY = "EVERY_OTHER_DAY",
    WEEKLY = "WEEKLY",
}

export enum PatientStatus {
    ACTIVE = "ACTIVE",
    PAUSED = "PAUSED",
    DISCHARGED = "DISCHARGED",
    CRITICAL = "CRITICAL",
}

export enum ScheduleFrequency {
    TWICE_DAILY = "TWICE_DAILY",
    DAILY = "DAILY",
    EVERY_OTHER_DAY = "EVERY_OTHER_DAY",
    WEEKLY = "WEEKLY",
}

export interface CreatePatientPayload {
    phone_number: string;
    password: string;
    first_name: string;
    last_name: string;
    gender: Gender;
    is_active: boolean;
    telegram_username: string;
}

export interface CreatePatientResponse {
    ID: string;
}

// ============================================
// Step 2: Create Medical Info Payload
// ============================================
export interface MedicationItem {
    name: string;
    dosage: string;
    frequency: string;
    instructions: string;
}

export interface CurrentMedicationsPayload {
    medications: MedicationItem[];
}

export interface BaselineVitalsPayload {
    blood_pressure: string;
    heart_rate: number;
    oxygen_saturation: number;
    respiratory_rate: number;
    temperature: number;
}

export interface CreateMedicalInfoPayload {
    doctor_id: string;
    condition_summary: string;
    comorbidities: string[];
    current_medications: CurrentMedicationsPayload;
    allergies: string[];
    baseline_vitals: BaselineVitalsPayload;
    risk_level: RiskLevel;
    monitoring_frequency: MonitoringFrequency;
    status: PatientStatus;
    emergency_contact_name: string;
    emergency_contact_phone: string;
    emergency_contact_relation: string;
}

export interface CreateMedicalInfoResponse {
    ID: string;
}

// ============================================
// Step 3: Create Schedule Payload
// ============================================
export interface CreateSchedulePayload {
    patient_id: string;
    frequency: ScheduleFrequency;
    time_slots: string[];
    timezone: string;
    is_active: boolean;
}

export interface CreateScheduleResponse {
    ID: string;
}

// ============================================
// Wizard Form State Types
// ============================================
export interface PatientFormData {
    // Step 1: General Info
    phone_number: string;
    password: string;
    first_name: string;
    last_name: string;
    gender: Gender;
    telegram_username: string;

    // Step 2: Medical Info
    condition_summary: string;
    comorbidities: string[];
    medications: MedicationItem[];
    allergies: string[];
    baseline_vitals: BaselineVitalsPayload;
    risk_level: RiskLevel;
    monitoring_frequency: MonitoringFrequency;
    status: PatientStatus;
    emergency_contact_name: string;
    emergency_contact_phone: string;
    emergency_contact_relation: string;

    // Step 3: Schedule
    schedule_frequency: ScheduleFrequency;
    time_slots: string[];
    timezone: string;
}

// Default form values
export const defaultPatientFormData: PatientFormData = {
    // Step 1
    phone_number: "",
    password: "",
    first_name: "",
    last_name: "",
    gender: Gender.MALE,
    telegram_username: "",

    // Step 2
    condition_summary: "",
    comorbidities: [],
    medications: [],
    allergies: [],
    baseline_vitals: {
        blood_pressure: "120/80",
        heart_rate: 72,
        oxygen_saturation: 98,
        respiratory_rate: 16,
        temperature: 36.6,
    },
    risk_level: RiskLevel.LOW,
    monitoring_frequency: MonitoringFrequency. DAILY,
    status: PatientStatus. ACTIVE,
    emergency_contact_name: "",
    emergency_contact_phone: "",
    emergency_contact_relation: "",

    // Step 3
    schedule_frequency: ScheduleFrequency.DAILY,
    time_slots: ["08:00"],
    timezone: "Asia/Tashkent",
};
