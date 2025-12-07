import {
    Alert,
    AlertsListResponse,
} from "./types";

import { PatientDetails } from "../patient/types";

// ============================================
// Configuration
// ============================================
const API_BASE_URL = process. env.NEXT_PUBLIC_API_URL || "";

// Hardcoded doctor ID for now
export const HARDCODED_DOCTOR_ID = "138b75dc-ecef-4108-861a-69696edbef82";

// ============================================
// Generic Fetch Wrapper
// ============================================
async function fetchAPI<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    console. log("[Alert API] Fetching:", url);

    try {
        const response = await fetch(url, {
            headers: {
                "Content-Type": "application/json",
                ...options?.headers,
            },
            ...options,
        });

        if (!response.ok) {
            const errorText = await response. text();
            console.error("[Alert API] Error:", errorText);
            throw new Error(`API Error: ${response. status} - ${errorText}`);
        }

        const contentType = response.headers.get("content-type");
        if (response.status === 204 || ! contentType?.includes("application/json")) {
            return {} as T;
        }

        const data = await response. json();
        return data;
    } catch (error) {
        console.error(`[Alert API] Failed:`, error);
        throw error;
    }
}

// ============================================
// Alert API Functions
// ============================================

/**
 * Get all alerts for a doctor
 * GET /alerts/:doctorId
 */
export async function getAlerts(doctorId: string): Promise<Alert[]> {
    const response = await fetchAPI<AlertsListResponse>(`/alerts/${doctorId}`);
    return response. data || [];
}


