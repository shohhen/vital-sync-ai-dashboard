import {
    Patient,
    PatientDetails,
    PatientsListResponse,
    CreatePatientPayload,
    CreatePatientResponse,
    CreateMedicalInfoPayload,
    CreateMedicalInfoResponse,
    CreateSchedulePayload,
    CreateScheduleResponse,
} from "./types";

// ============================================
// Configuration
// ============================================
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

// Hardcoded doctor ID for now
export const HARDCODED_DOCTOR_ID = "2364e264-5cd6-4392-82f4-e19f4ff546c6";

// ============================================
// Generic Fetch Wrapper
// ============================================
async function fetchAPI<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    console.log("[API] Fetching:", url);
    console.log("[API] Options:", options);

    try {
        const response = await fetch(url, {
            headers: {
                "Content-Type": "application/json",
                ...options?.headers,
            },
            ...options,
        });

        console.log("[API] Response status:", response. status);

        if (!response. ok) {
            const errorText = await response.text();
            console.error("[API] Error response:", errorText);
            throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const data = await response.json();
        console.log("[API] Response data:", data);

        return data;
    } catch (error) {
        console.error(`[API] Failed to fetch ${endpoint}:`, error);
        throw error;
    }
}

// ============================================
// Patient List & Details API Functions
// ============================================

/**
 * Get all patients
 * GET /users/patients
 */
export async function getPatients(): Promise<Patient[]> {
    const response = await fetchAPI<PatientsListResponse>("/users/patients");
    return response. data;
}

/**
 * Get patient by ID with full details
 * GET /users/patients/:id
 */
export async function getPatientById(id: string): Promise<PatientDetails> {
    console.log("[API] getPatientById called with id:", id);
    const patientDetails = await fetchAPI<PatientDetails>(`/users/patients/${id}`);

    if (!patientDetails || typeof patientDetails !== "object") {
        throw new Error("Invalid response: Expected patient details object");
    }

    return patientDetails;
}

// ============================================
// Patient Creation API Functions (3-Step Wizard)
// ============================================

/**
 * Step 1: Create Patient User Account
 * POST /auth/register
 * @returns The UUID of the new patient
 */
export async function createPatient(
    data: CreatePatientPayload
): Promise<CreatePatientResponse> {
    console.log("[API] createPatient called with:", data);

    const response = await fetchAPI<CreatePatientResponse>("/users/patients", {
        method: "POST",
        body: JSON.stringify(data),
    });

    console.log("[API] createPatient response:", response);

    if (!response.ID) {
        throw new Error("Invalid response: Expected patient ID");
    }

    return response;
}

/**
 * Step 2: Create Medical Profile
 * POST /users/patients/:patientId/medical-info
 * @param patientId - The patient ID from Step 1
 * @param data - Medical info without patient_id (we add it via URL)
 */
export async function createMedicalProfile(
    patientId: string,
    data: Omit<CreateMedicalInfoPayload, "patient_id">
): Promise<CreateMedicalInfoResponse> {
    console. log("[API] createMedicalProfile called for patient:", patientId);
    console. log("[API] Medical data:", data);

    // Add doctor_id if not present
    const payload: CreateMedicalInfoPayload = {
        ...data,
        doctor_id: data.doctor_id || HARDCODED_DOCTOR_ID,
    };

    const response = await fetchAPI<CreateMedicalInfoResponse>(
        `/users/patients/${patientId}/medical`,
        {
            method: "POST",
            body: JSON.stringify(payload),
        }
    );

    console.log("[API] createMedicalProfile response:", response);

    return response;
}

/**
 * Step 3: Create Check-in Schedule
 * POST /schedules
 * @param patientId - The patient ID from Step 1
 * @param data - Schedule data without patient_id (we add it)
 */
export async function createSchedule(
    patientId: string,
    data: Omit<CreateSchedulePayload, "patient_id">
): Promise<CreateScheduleResponse> {
    console.log("[API] createSchedule called for patient:", patientId);
    console.log("[API] Schedule data:", data);

    const payload: CreateSchedulePayload = {
        ... data,
        patient_id: patientId,
    };

    const response = await fetchAPI<CreateScheduleResponse>("/checkin-schedules", {
        method: "POST",
        body: JSON.stringify(payload),
    });

    console.log("[API] createSchedule response:", response);

    return response;
}

// ============================================
// Legacy Update/Delete Functions
// ============================================

/**
 * Update patient by ID
 * PUT /users/patients/:id
 */
export async function updatePatient(
    id: string,
    patientData: Partial<PatientDetails>
): Promise<PatientDetails> {
    const response = await fetchAPI<PatientDetails>(`/users/patients/${id}`, {
        method: "PUT",
        body: JSON.stringify(patientData),
    });
    return response;
}

/**
 * Delete patient by ID
 * DELETE /users/patients/:id
 */
export async function deletePatient(id: string): Promise<void> {
    await fetchAPI(`/users/patients/${id}`, {
        method: "DELETE",
    });
}