// ============================================
// Question Structure (matches API response)
// ============================================
export interface CheckinQuestion {
    seq: number;
    text: string;
    category: string;
}

// ============================================
// Answer Structure (matches API response)
// ============================================
export interface CheckinAnswer {
    seq: number;
    answer: string;
}

// ============================================
// AI Analysis Structure (lowercase keys from API)
// ============================================
export interface AIAnalysis {
    summary: string;
    next_steps: string[];
}

// ============================================
// Full Checkin Detail (matches API response)
// ============================================
export interface CheckinDetail {
    ID: string;
    PatientID: string;
    ScheduleID: string;
    Questions: CheckinQuestion[] | null;
    Answers: CheckinAnswer[] | null;
    AIAnalysis: AIAnalysis | null;
    RiskScore: number;
    Status: string;
    CompletedAt: string | null;
    ReviewedAt: string | null;
    ReviewedBy: string | null;
    ReviewNotes: string | null;
    CreatedAt: string;
    UpdatedAt: string;
}

// ============================================
// API Response Wrappers
// ============================================
export interface CheckinDetailResponse {
    data: CheckinDetail;
}

export interface CheckinListResponse {
    data: CheckinDetail[];
}

// ============================================
// Review Payload
// ============================================
export interface ReviewCheckinPayload {
    doctor_id: string;
    doctor_notes: string;
}

// ============================================
// Chat Message (for UI rendering)
// ============================================
export interface ChatMessage {
    seq: number;
    type: "question" | "answer";
    category?: string;
    text: string;
}

// ============================================
// Helper: Convert Q&A to Chat Messages
// ============================================
export function convertToChat(
    questions: CheckinQuestion[] | null | undefined,
    answers: CheckinAnswer[] | null | undefined
): ChatMessage[] {
    console.log("[convertToChat] Input - Questions:", questions);
    console.log("[convertToChat] Input - Answers:", answers);

    // Default to empty arrays if null/undefined
    const safeQuestions = Array.isArray(questions) ? questions : [];
    const safeAnswers = Array. isArray(answers) ? answers : [];

    console.log("[convertToChat] Safe Questions:", safeQuestions);
    console. log("[convertToChat] Safe Answers:", safeAnswers);

    if (safeQuestions.length === 0) {
        console.log("[convertToChat] No questions found, returning empty array");
        return [];
    }

    const messages: ChatMessage[] = [];

    // Sort questions by seq
    const sortedQuestions = [... safeQuestions]
        .filter((q) => q && typeof q.seq === "number")
        . sort((a, b) => a.seq - b.seq);

    console.log("[convertToChat] Sorted questions:", sortedQuestions);

    // Create answer lookup map
    const answerMap = new Map<number, string>();
    safeAnswers. forEach((a) => {
        if (a && typeof a.seq === "number" && a.answer) {
            answerMap.set(a.seq, a. answer);
        }
    });

    console.log("[convertToChat] Answer map:", Array.from(answerMap.entries()));

    // Interleave questions and answers
    sortedQuestions.forEach((q) => {
        if (q. text) {
            // Add question
            messages. push({
                seq: q.seq,
                type: "question",
                category: q.category || undefined,
                text: q.text,
            });

            // Add corresponding answer if exists
            const answer = answerMap.get(q. seq);
            if (answer) {
                messages.push({
                    seq: q.seq,
                    type: "answer",
                    text: answer,
                });
            }
        }
    });

    console.log("[convertToChat] Output messages:", messages);
    return messages;
}

// ============================================
// Risk Score Styling
// ============================================
export function getRiskScoreStyle(score: number | null | undefined): {
    color: string;
    bg: string;
    label: string;
} {
    if (score === null || score === undefined || isNaN(score)) {
        return { color: "text-slate-700", bg: "bg-slate-100", label: "Unknown" };
    }

    if (score >= 80) {
        return { color: "text-red-700", bg: "bg-red-100", label: "Critical" };
    } else if (score >= 60) {
        return { color: "text-orange-700", bg: "bg-orange-100", label: "High" };
    } else if (score >= 40) {
        return { color: "text-amber-700", bg: "bg-amber-100", label: "Medium" };
    } else {
        return { color: "text-green-700", bg: "bg-green-100", label: "Low" };
    }
}