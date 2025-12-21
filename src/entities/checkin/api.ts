import {
    CheckinDetail,
    CheckinDetailResponse,
    CheckinListResponse,
    ReviewCheckinPayload,
} from "./types";

// ============================================
// Configuration
// ============================================
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

// Hardcoded doctor ID
export const HARDCODED_DOCTOR_ID = "2364e264-5cd6-4392-82f4-e19f4ff546c6";

// ============================================
// Generic Fetch Wrapper
// ============================================
async function fetchAPI<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    console.log("[Checkin API] Request URL:", url);
    console.log("[Checkin API] Request Method:", options?.method || "GET");
    if (options?.body) {
        console. log("[Checkin API] Request Body:", options.body);
    }

    try {
        const response = await fetch(url, {
            headers: {
                "Content-Type": "application/json",
                ... options?.headers,
            },
            ... options,
        });

        console.log("[Checkin API] Response Status:", response.status);

        if (!response. ok) {
            const errorText = await response.text();
            console. error("[Checkin API] Error Response:", errorText);
            throw new Error(`API Error: ${response. status} - ${errorText}`);
        }

        // Handle empty responses
        const contentType = response.headers.get("content-type");
        if (response.status === 204 || ! contentType?. includes("application/json")) {
            console.log("[Checkin API] Empty or non-JSON response");
            return {} as T;
        }

        const data = await response. json();
        console.log("[Checkin API] Response Data:", data);
        return data;
    } catch (error) {
        console.error("[Checkin API] Request Failed:", error);
        throw error;
    }
}

// ============================================
// Checkin API Functions
// ============================================

/**
 * Get checkin details by ID
 * GET /checkins/:checkinId
 */
export async function getCheckinDetails(checkinId: string): Promise<CheckinDetail> {
    console.log("[Checkin API] getCheckinDetails called with ID:", checkinId);

    const response = await fetchAPI<CheckinDetailResponse | CheckinDetail>(`/checkins/${checkinId}`);

    // Handle both wrapped and unwrapped responses
    if ('data' in response && response.data) {
        console.log("[Checkin API] Response was wrapped in 'data'");
        return response.data as CheckinDetail;
    }

    console.log("[Checkin API] Response was direct object");
    return response as CheckinDetail;
}

/**
 * Get all checkins for a patient
 * GET /checkins/patient/:patientId
 */
export async function getPatientCheckins(patientId: string): Promise<CheckinDetail[]> {
    const response = await fetchAPI<CheckinListResponse>(`/checkins/patient/${patientId}`);
    return response.data || [];
}

/**
 * Start a manual check-in for a patient
 * POST /checkins/start/manual/:patientUserId
 */
export async function startManualCheckin(patientId: string, type: "text" | "call"): Promise<void> {
    console.log("[Checkin API] Starting manual check-in for patient:", patientId);

    await fetchAPI<void>(`/checkins/start/manual/${patientId}?type=${type}`, {
        method: "POST",
        body: JSON.stringify({}),
    });

    console.log("[Checkin API] Manual check-in started successfully");
}

/**
 * Review/Complete a check-in
 * POST /checkins/:checkinId/review
 */
export async function reviewCheckin(
    checkinId: string,
    doctorId: string,
    notes: string
): Promise<CheckinDetail | void> {
    console.log("[Checkin API] reviewCheckin called");
    console.log("[Checkin API] Checkin ID:", checkinId);
    console.log("[Checkin API] Doctor ID:", doctorId);
    console.log("[Checkin API] Notes:", notes);

    const payload: ReviewCheckinPayload = {
        doctor_id: doctorId,
        doctor_notes: notes,
    };

    console.log("[Checkin API] Payload:", JSON.stringify(payload));

    const response = await fetchAPI<CheckinDetailResponse | CheckinDetail | void>(
        `/checkins/${checkinId}/review`,
        {
            method: "PATCH",
            body: JSON.stringify(payload),
        }
    );

    console.log("[Checkin API] Review response:", response);

    if (response && typeof response === 'object' && 'data' in response) {
        return (response as CheckinDetailResponse).data;
    }

    return response as CheckinDetail | void;
}