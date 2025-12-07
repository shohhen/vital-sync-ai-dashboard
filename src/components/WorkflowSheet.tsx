"use client";

import React, {useEffect, useState} from "react";
import {Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,} from "@/components/ui/sheet";
import {Button} from "@/components/ui/button";
import {Textarea} from "@/components/ui/textarea";
import {Label} from "@/components/ui/label";
import {Badge} from "@/components/ui/badge";
import {Separator} from "@/components/ui/separator";
import {Skeleton} from "@/components/ui/skeleton";
import {toast} from "sonner";
import {
    Activity,
    AlertTriangle,
    Bot,
    Calendar,
    CheckCircle,
    ChevronRight,
    Clock,
    Heart,
    Lightbulb,
    Loader2,
    MessageCircle,
    ShieldAlert,
    Stethoscope,
    User,
    UserCircle,
} from "lucide-react";

// Import from entities
import {
    Alert,
    formatDateTime,
    formatTimeAgo,
    getSeverityStyles,
    HARDCODED_DOCTOR_ID,
} from "@/entities/alert";

import {
    ChatMessage,
    CheckinDetail,
    convertToChat,
    getCheckinDetails,
    getRiskScoreStyle,
    reviewCheckin,
} from "@/entities/checkin";

import {PatientDetails} from "@/entities/patient/types";
import {getPatientById} from "@/entities/patient";

interface WorkflowSheetProps {
    alert: Alert | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAlertResolved?: (alertId: string) => void;
}

export function WorkflowSheet({
                                  alert,
                                  open,
                                  onOpenChange,
                                  onAlertResolved,
                              }: WorkflowSheetProps) {
    // Hydration fix
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Data states
    const [patient, setPatient] = useState<PatientDetails | null>(null);
    const [checkin, setCheckin] = useState<CheckinDetail | null>(null);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

    // Loading states
    const [isLoadingPatient, setIsLoadingPatient] = useState(false);
    const [isLoadingCheckin, setIsLoadingCheckin] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form state
    const [doctorNotes, setDoctorNotes] = useState("");

    // Fetch data when alert changes
    useEffect(() => {
        if (alert && open) {
            // Use PatientID or UserID depending on your alert structure
            const patientId = (alert).PatientUserID;
            if (patientId) {
                fetchPatientData(patientId);
            }
            if (alert.CheckinID) {
                fetchCheckinData(alert.CheckinID);
            }
        }
    }, [alert, open]);

    // Reset state when sheet closes
    useEffect(() => {
        if (!open) {
            setPatient(null);
            setCheckin(null);
            setChatMessages([]);
            setDoctorNotes("");
        }
    }, [open]);

    const fetchPatientData = async (patientId: string) => {
        setIsLoadingPatient(true);
        try {
            const data = await getPatientById(patientId);
            console.log("[WorkflowSheet] Patient data:", data);
            setPatient(data);
        } catch (error) {
            console.error("[WorkflowSheet] Failed to fetch patient:", error);
            toast.error("Failed to load patient details");
        } finally {
            setIsLoadingPatient(false);
        }
    };

    const fetchCheckinData = async (checkinId: string) => {
        setIsLoadingCheckin(true);
        try {
            const data = await getCheckinDetails(checkinId);
            console.log("[WorkflowSheet] Checkin data:", data);
            console.log("[WorkflowSheet] Questions:", data?.Questions);
            console.log("[WorkflowSheet] Answers:", data?.Answers);
            console.log("[WorkflowSheet] AIAnalysis:", data?.AIAnalysis);

            setCheckin(data);

            // Convert Q&A to chat messages (with defensive handling)
            if (data) {
                const messages = convertToChat(data.Questions, data.Answers);
                console.log("[WorkflowSheet] Chat messages:", messages);
                setChatMessages(messages);
            }
        } catch (error) {
            console.error("[WorkflowSheet] Failed to fetch checkin:", error);
            toast.error("Failed to load check-in details");
        } finally {
            setIsLoadingCheckin(false);
        }
    };

    const handleReview = async () => {
        if (!alert || !checkin) return;

        if (!doctorNotes.trim()) {
            toast.error("Please enter your review notes");
            return;
        }

        setIsSubmitting(true);

        try {
            await reviewCheckin(checkin.ID, HARDCODED_DOCTOR_ID, doctorNotes);

            toast.success("Check-in Reviewed", {
                description: "The alert has been resolved and the patient record updated.",
                icon: <CheckCircle className="h-4 w-4 text-green-600"/>,
            });

            onAlertResolved?.(alert.ID);
            onOpenChange(false);
        } catch (error) {
            const message = error instanceof Error ? error.message : "Unknown error";
            toast.error("Failed to submit review", {description: message});
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isMounted) return null;
    if (!alert) return null;

    const severityStyles = getSeverityStyles(alert.Severity);
    const riskStyle = checkin?.RiskScore != null ? getRiskScoreStyle(checkin.RiskScore) : null;

    // Safely access AIAnalysis (handle both camelCase and snake_case)
    const aiSummary = checkin?.AIAnalysis?.summary || (checkin?.AIAnalysis)?.summary || null;
    const aiNextSteps = checkin?.AIAnalysis?.next_steps || (checkin?.AIAnalysis)?.next_steps || [];

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            {/* FLEX COLUMN LAYOUT - Full height with no padding */}
            <SheetContent className="flex flex-col h-full w-full sm:max-w-2xl lg:max-w-3xl p-0">

                {/* ============================================ */}
                {/* FIXED HEADER */}
                {/* ============================================ */}
                <SheetHeader className="shrink-0 px-6 py-4 border-b bg-white">
                    <div className="flex items-start justify-between">
                        <div className="space-y-1">
                            <SheetTitle className="text-xl font-semibold flex items-center gap-2">
                                <ShieldAlert className={`h-5 w-5 ${severityStyles.icon}`}/>
                                Review Alert
                            </SheetTitle>
                            <SheetDescription>
                                Review AI interview, analysis, and provide your clinical assessment
                            </SheetDescription>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge className={`${severityStyles.badge} font-semibold`}>
                                {alert.Severity}
                            </Badge>
                            {riskStyle && checkin?.RiskScore != null && (
                                <Badge className={`${riskStyle.bg} ${riskStyle.color} font-medium`}>
                                    Risk: {checkin.RiskScore}%
                                </Badge>
                            )}
                        </div>
                    </div>
                </SheetHeader>

                {/* ============================================ */}
                {/* SCROLLABLE BODY */}
                {/* ============================================ */}
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">

                    {/* ------------------------------------------ */}
                    {/* SECTION 1: Patient Info */}
                    {/* ------------------------------------------ */}
                    <section className="space-y-4">
                        <SectionHeader icon={User} title="Patient Information"/>

                        {isLoadingPatient ? (
                            <PatientSkeleton/>
                        ) : patient ? (
                            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-4">
                                        <div
                                            className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center ring-4 ring-white shadow-sm">
                      <span className="text-lg font-bold text-white">
                        {patient.User?.FirstName?.[0] || "? "}
                          {patient.User?.LastName?.[0] || "?"}
                      </span>
                                        </div>
                                        <div>
                                            <p className="font-semibold text-lg text-slate-900">
                                                {patient.User?.FirstName || "Unknown"} {patient.User?.LastName || ""}
                                            </p>
                                            <p className="text-sm text-slate-500">
                                                {patient.User?.PhoneNumber || "No phone"}
                                            </p>
                                        </div>
                                    </div>
                                    <Badge
                                        className={`${
                                            patient.Status === "ACTIVE"
                                                ? "bg-green-100 text-green-700"
                                                : "bg-slate-100 text-slate-700"
                                        } font-medium capitalize`}
                                    >
                                        {patient.Status || "Unknown"}
                                    </Badge>
                                </div>

                                <div
                                    className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-200">
                                    <InfoItem
                                        icon={Heart}
                                        label="Condition"
                                        value={patient.ConditionSummary || "Not specified"}
                                    />
                                    <InfoItem
                                        icon={Activity}
                                        label="Risk Level"
                                        value={patient.RiskLevel || "Unknown"}
                                        capitalize
                                    />
                                    <InfoItem
                                        icon={Clock}
                                        label="Monitoring"
                                        value={patient.MonitoringFrequency || "Unknown"}
                                        capitalize
                                    />
                                    {/*<InfoItem*/}
                                    {/*    icon={Calendar}*/}
                                    {/*    label="Enrolled"*/}
                                    {/*    value={patient.CreatedAt ? formatDateTime(patient.CreatedAt) : "N/A"}*/}
                                    {/*/>*/}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-slate-50 rounded-xl p-8 border border-slate-200 text-center">
                                <UserCircle className="h-12 w-12 text-slate-300 mx-auto mb-2"/>
                                <p className="text-slate-500">Failed to load patient information</p>
                            </div>
                        )}
                    </section>

                    {/* Alert Context Box */}
                    <div className={`rounded-xl p-4 border-2 ${severityStyles.border} ${severityStyles.bg}`}>
                        <div className="flex items-start gap-3">
                            <AlertTriangle className={`h-5 w-5 ${severityStyles.icon} shrink-0 mt-0.5`}/>
                            <div className="min-w-0 flex-1">
                                <p className={`font-semibold ${severityStyles.text}`}>{alert.Title}</p>
                                <p className="text-sm text-slate-600 mt-1">{alert.Message}</p>
                                <p className="text-xs text-slate-500 mt-2">
                                    Triggered {formatTimeAgo(alert.CreatedAt)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <Separator/>

                    {/* ------------------------------------------ */}
                    {/* SECTION 2: AI Interview Chat */}
                    {/* ------------------------------------------ */}
                    <section className="space-y-4">
                        <SectionHeader icon={MessageCircle} title="AI Interview Transcript"/>

                        {isLoadingCheckin ? (
                            <ChatSkeleton/>
                        ) : chatMessages.length > 0 ? (
                            <div
                                className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-4 max-h-[350px] overflow-y-auto">
                                {chatMessages.map((msg, index) => (
                                    <ChatBubble key={`${msg.seq}-${msg.type}-${index}`} message={msg}/>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-slate-50 rounded-xl border border-slate-200 p-8 text-center">
                                <MessageCircle className="h-12 w-12 text-slate-300 mx-auto mb-2"/>
                                <p className="text-slate-500 font-medium">No chat data available</p>
                                <p className="text-xs text-slate-400 mt-1">
                                    The AI interview transcript is empty or still in progress
                                </p>
                            </div>
                        )}
                    </section>

                    <Separator/>

                    {/* ------------------------------------------ */}
                    {/* SECTION 3: AI Analysis */}
                    {/* ------------------------------------------ */}
                    <section className="space-y-4">
                        <SectionHeader icon={Lightbulb} title="AI Analysis"/>

                        {isLoadingCheckin ? (
                            <AnalysisSkeleton/>
                        ) : aiSummary || aiNextSteps.length > 0 ? (
                            <div className="space-y-4">
                                {/* AI Next Steps */}
                                {Array.isArray(aiNextSteps) && aiNextSteps.length > 0 && (
                                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                                        <p className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                                            <ChevronRight className="h-4 w-4"/>
                                            Recommended Next Steps
                                        </p>
                                        <ul className="space-y-2">
                                            {aiNextSteps.map((step, index) => (
                                                <li
                                                    key={index}
                                                    className="flex items-start gap-3 text-sm text-blue-800"
                                                >
                                                      <span
                                                          className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-200 text-blue-700 text-xs font-semibold shrink-0 mt-0.5">
                                                        {index + 1}
                                                      </span>
                                                    <span>{step}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Alert-level overall context (if available and different) */}
                                {alert.Details?.overall && alert.Details.overall !== aiSummary && (
                                    <div className="bg-slate-100 rounded-xl p-4 border border-slate-200">
                                        <p className="font-semibold text-slate-900 mb-2">Alert Context</p>
                                        <p className="text-sm text-slate-700">{alert.Details.overall}</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="bg-slate-50 rounded-xl border border-slate-200 p-8 text-center">
                                <Lightbulb className="h-12 w-12 text-slate-300 mx-auto mb-2"/>
                                <p className="text-slate-500 font-medium">No AI analysis available</p>
                                <p className="text-xs text-slate-400 mt-1">
                                    Analysis will appear once the check-in is complete
                                </p>
                            </div>
                        )}
                    </section>
                </div>

                {/* ============================================ */}
                {/* FIXED FOOTER */}
                {/* ============================================ */}
                <div className="shrink-0 px-6 py-4 border-t bg-white space-y-4">
                    {/* Doctor Notes Input */}
                    <div className="space-y-2">
                        <Label htmlFor="doctor-notes"
                               className="text-sm font-medium text-slate-700 flex items-center gap-2">
                            <Stethoscope className="h-4 w-4 text-slate-500"/>
                            Your Assessment *
                        </Label>
                        <Textarea
                            id="doctor-notes"
                            placeholder="Enter your clinical assessment, actions taken, and any follow-up instructions..."
                            className="min-h-[100px] resize-none"
                            value={doctorNotes}
                            onChange={(e) => setDoctorNotes(e.target.value)}
                        />
                        <p className="text-xs text-slate-500">
                            These notes will be saved to the patients record.
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-2">
                        {/*<p className="text-xs text-slate-400">*/}
                        {/*    {checkin?.ID ? `Check-in: ${checkin.ID.slice(0, 8)}...` : ""}*/}
                        {/*    {alert.CreatedAt ? ` | ${formatDateTime(alert.CreatedAt)}` : ""}*/}
                        {/*</p>*/}
                        <Button
                            onClick={handleReview}
                            disabled={isSubmitting || !doctorNotes.trim()}
                            className="bg-green-600 hover:bg-green-700 min-w-[160px]"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin"/>
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    <CheckCircle className="h-4 w-4 mr-2"/>
                                    Mark as Reviewed
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}

// ============================================
// Helper Components
// ============================================

function SectionHeader({icon: Icon, title}: { icon: React.ElementType; title: string }) {
    return (
        <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-7 h-7 rounded-md bg-blue-100">
                <Icon className="h-4 w-4 text-blue-600"/>
            </div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        </div>
    );
}

function InfoItem({
                      icon: Icon,
                      label,
                      value,
                      capitalize = false,
                  }: {
    icon: React.ElementType;
    label: string;
    value: string;
    capitalize?: boolean;
}) {
    return (
        <div className="flex items-start gap-2">
            <Icon className="h-4 w-4 text-slate-400 mt-0.5 shrink-0"/>
            <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                    {label}
                </p>
                <p
                    className={`text-sm text-slate-700 truncate ${
                        capitalize ? "capitalize" : ""
                    }`}
                >
                    {value || "N/A"}
                </p>
            </div>
        </div>
    );
}

function ChatBubble({message}: { message: ChatMessage }) {
    const isAI = message.type === "question";

    return (
        <div className={`flex ${isAI ? "justify-start" : "justify-end"}`}>
            <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    isAI
                        ? "bg-white border border-slate-200 rounded-tl-sm shadow-sm"
                        : "bg-blue-600 text-white rounded-tr-sm shadow-sm"
                }`}
            >
                {isAI && message.category && (
                    <p className="text-xs text-slate-400 mb-1 uppercase tracking-wide font-medium">
                        {message.category}
                    </p>
                )}
                <div className="flex items-start gap-2">
                    {isAI && <Bot className="h-4 w-4 text-slate-400 shrink-0 mt-0.5"/>}
                    <p className={`text-sm leading-relaxed ${isAI ? "text-slate-700" : "text-white"}`}>
                        {message.text}
                    </p>
                </div>
            </div>
        </div>
    );
}

// ============================================
// Skeleton Loaders
// ============================================

function PatientSkeleton() {
    return (
        <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
            <div className="flex items-center gap-4">
                <Skeleton className="w-14 h-14 rounded-full"/>
                <div className="space-y-2">
                    <Skeleton className="h-5 w-40"/>
                    <Skeleton className="h-4 w-28"/>
                </div>
            </div>
            <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-200">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="space-y-1">
                        <Skeleton className="h-3 w-16"/>
                        <Skeleton className="h-4 w-24"/>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ChatSkeleton() {
    return (
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-4">
            {[...Array(4)].map((_, i) => (
                <div key={i} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
                    <Skeleton className={`h-14 ${i % 2 === 0 ? "w-3/4" : "w-2/3"} rounded-2xl`}/>
                </div>
            ))}
        </div>
    );
}

function AnalysisSkeleton() {
    return (
        <div className="space-y-4">
            <Skeleton className="h-28 w-full rounded-xl"/>
            <Skeleton className="h-36 w-full rounded-xl"/>
        </div>
    );
}