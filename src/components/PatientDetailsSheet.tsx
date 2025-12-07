"use client";

import React, { useEffect } from "react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
    User,
    Phone,
    Calendar,
    Heart,
    AlertTriangle,
    Pill,
    Activity,
    UserCircle,
    Shield,
    Clock,
    Stethoscope,
    AlertCircle,
    RefreshCw,
} from "lucide-react";

// Import from patient entity
import { PatientDetails } from "@/entities/patient/types";

interface PatientDetailsSheetProps {
    patient: PatientDetails | null;
    isLoading: boolean;
    error?: string | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onRetry?: () => void;
}

function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function getRiskLevelStyles(level: string): { bg: string; text: string } {
    switch (level) {
        case "critical":
            return { bg: "bg-red-100", text: "text-red-700" };
        case "high":
            return { bg: "bg-orange-100", text: "text-orange-700" };
        case "medium":
            return { bg: "bg-amber-100", text: "text-amber-700" };
        case "low":
            return { bg: "bg-green-100", text: "text-green-700" };
        default:
            return { bg: "bg-slate-100", text: "text-slate-700" };
    }
}

function getStatusStyles(status: string): { bg: string; text: string } {
    switch (status) {
        case "active":
            return { bg: "bg-emerald-100", text: "text-emerald-700" };
        case "inactive":
            return { bg: "bg-slate-100", text: "text-slate-700" };
        case "discharged":
            return { bg: "bg-blue-100", text: "text-blue-700" };
        default:
            return { bg: "bg-slate-100", text: "text-slate-700" };
    }
}

export function PatientDetailsSheet({
                                        patient,
                                        isLoading,
                                        error,
                                        open,
                                        onOpenChange,
                                        onRetry,
                                    }: PatientDetailsSheetProps) {
    // Debug: Log when patient data changes
    useEffect(() => {
        console.log("[PatientDetailsSheet] Props updated:", {
            patient,
            isLoading,
            error,
            open,
        });
    }, [patient, isLoading, error, open]);

    // Debug: Log on every render
    console.log("[PatientDetailsSheet] Rendering with:", {
        hasPatient: !! patient,
        patientID: patient?.ID,
        patientUser: patient?.User,
        isLoading,
        error,
    });

    // Determine render state
    const showLoading = isLoading;
    const showError = ! isLoading && !!error;
    const showData = !isLoading && !error && !!patient;
    const showEmpty = !isLoading && !error && ! patient;

    console.log("[PatientDetailsSheet] Render state:", {
        showLoading,
        showError,
        showData,
        showEmpty,
    });

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-xl md:max-w-2xl overflow-y-auto p-0">
                {/* Header */}
                <SheetHeader className="sticky top-0 z-10 bg-white px-6 py-5 border-b border-slate-200">
                    <SheetTitle className="text-xl font-semibold text-slate-900">
                        Patient Details
                    </SheetTitle>
                    <SheetDescription className="text-sm text-slate-500">
                        Complete patient profile and medical information
                    </SheetDescription>
                </SheetHeader>

                {/* Content */}
                <div className="px-6 py-6 space-y-8">
                    {/* Loading State */}
                    {showLoading && <PatientDetailsSkeleton />}

                    {/* Error State */}
                    {showError && (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                                <AlertCircle className="h-8 w-8 text-red-500" />
                            </div>
                            <p className="text-slate-900 font-semibold text-lg">
                                Failed to load patient details
                            </p>
                            <p className="text-slate-500 text-sm mt-2 text-center max-w-sm">
                                {error}
                            </p>
                            {onRetry && (
                                <Button variant="outline" className="mt-4" onClick={onRetry}>
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Try Again
                                </Button>
                            )}
                        </div>
                    )}

                    {/* Empty State */}
                    {showEmpty && (
                        <div className="flex flex-col items-center justify-center py-12">
                            <AlertCircle className="h-12 w-12 text-slate-300 mb-4" />
                            <p className="text-slate-500 font-medium">
                                No patient data available
                            </p>
                        </div>
                    )}

                    {/* Data State */}
                    {showData && patient && (
                        <PatientDetailsContent patient={patient} />
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}

// Separate component for patient content to keep things clean
function PatientDetailsContent({ patient }: { patient: PatientDetails }) {
    console.log("[PatientDetailsContent] Rendering patient:", patient.ID);

    // Safe access to nested User object
    const user = patient.User;
    const doctor = patient.Doctor;

    if (!user) {
        console.error("[PatientDetailsContent] Patient.User is missing!");
        return (
            <div className="text-center py-8">
                <p className="text-red-500">Error: Patient User data is missing</p>
                <pre className="mt-4 text-xs bg-slate-100 p-4 rounded overflow-auto">
          {JSON.stringify(patient, null, 2)}
        </pre>
            </div>
        );
    }

    return (
        <>
            {/* Patient Info Section */}
            <section className="space-y-5">
                <SectionHeader icon={User} title="Patient Information" />

                <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center ring-4 ring-white shadow-sm">
                <span className="text-lg font-bold text-white">
                  {user.FirstName?.[0] || "? "}
                    {user.LastName?.[0] || "?"}
                </span>
                            </div>
                            <div>
                                <p className="font-semibold text-lg text-slate-900">
                                    {user.FirstName} {user.LastName}
                                </p>
                                <p className="text-sm text-slate-500">
                                    ID: {user.ID?.slice(0, 8) || "N/A"}...
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            {patient.Status && (
                                <Badge
                                    className={`${getStatusStyles(patient.Status).bg} ${
                                        getStatusStyles(patient.Status).text
                                    } border-0 font-medium capitalize`}
                                >
                                    {patient.Status}
                                </Badge>
                            )}
                            {patient.RiskLevel && (
                                <Badge
                                    className={`${getRiskLevelStyles(patient.RiskLevel).bg} ${
                                        getRiskLevelStyles(patient.RiskLevel).text
                                    } border-0 font-medium capitalize`}
                                >
                                    {patient.RiskLevel} Risk
                                </Badge>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-5 pt-5 border-t border-slate-200">
                        <InfoItem icon={Phone} label="Phone" value={user.PhoneNumber || "N/A"} />
                        <InfoItem icon={UserCircle} label="Gender" value={user.Gender || "N/A"} />
                        <InfoItem
                            icon={Calendar}
                            label="Joined"
                            value={user.CreatedAt ?  formatDate(user.CreatedAt) : "N/A"}
                        />
                        <InfoItem
                            icon={Clock}
                            label="Monitoring"
                            value={patient.MonitoringFrequency || "N/A"}
                            capitalize
                        />
                    </div>
                </div>
            </section>

            <Separator />

            {/* Medical Condition Section */}
            <section className="space-y-5">
                <SectionHeader icon={Heart} title="Medical Condition" />

                <div className="space-y-4">
                    {patient.ConditionSummary && (
                        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                            <p className="text-sm font-medium text-blue-900 mb-1">
                                Condition Summary
                            </p>
                            <p className="text-sm text-blue-700">{patient.ConditionSummary}</p>
                        </div>
                    )}

                    {patient.Comorbidities && patient.Comorbidities.length > 0 && (
                        <div>
                            <p className="text-sm font-medium text-slate-700 mb-2">
                                Comorbidities
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {patient.Comorbidities.map((condition, index) => (
                                    <Badge
                                        key={index}
                                        variant="outline"
                                        className="bg-slate-50 text-slate-700"
                                    >
                                        {condition}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}

                    {patient.Allergies && patient.Allergies.length > 0 && (
                        <div>
                            <p className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4 text-red-500" />
                                Allergies
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {patient.Allergies.map((allergy, index) => (
                                    <Badge
                                        key={index}
                                        variant="outline"
                                        className="bg-red-50 text-red-700 border-red-200"
                                    >
                                        {allergy}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <Separator />

            {/* Baseline Vitals Section */}
            {patient.BaselineVitals && (
                <>
                    <section className="space-y-5">
                        <SectionHeader icon={Activity} title="Baseline Vitals" />

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            <VitalCard
                                label="Blood Pressure"
                                value={patient.BaselineVitals.blood_pressure || "N/A"}
                                unit="mmHg"
                            />
                            <VitalCard
                                label="Heart Rate"
                                value={patient.BaselineVitals.heart_rate || "N/A"}
                                unit="BPM"
                            />
                            <VitalCard
                                label="O₂ Saturation"
                                value={patient.BaselineVitals.oxygen_saturation || "N/A"}
                                unit="%"
                            />
                            <VitalCard
                                label="Respiratory Rate"
                                value={patient.BaselineVitals.respiratory_rate || "N/A"}
                                unit="/min"
                            />
                            <VitalCard
                                label="Temperature"
                                value={patient.BaselineVitals.temperature || "N/A"}
                                unit="°C"
                            />
                        </div>
                    </section>

                    <Separator />
                </>
            )}

            {/* Medications Section */}
            {patient.CurrentMedications?.medications &&
                patient.CurrentMedications.medications.length > 0 && (
                    <>
                        <section className="space-y-5">
                            <SectionHeader icon={Pill} title="Current Medications" />

                            <div className="space-y-3">
                                {patient.CurrentMedications.medications.map((med, index) => (
                                    <div
                                        key={index}
                                        className="bg-slate-50 rounded-lg p-4 border border-slate-200"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="font-semibold text-slate-900">{med.name}</p>
                                                <p className="text-sm text-slate-500 mt-0.5">
                                                    {med.dosage} • {med.frequency}
                                                </p>
                                            </div>
                                            <Badge variant="outline" className="text-xs">
                                                Active
                                            </Badge>
                                        </div>
                                        {med.instructions && (
                                            <p className="text-sm text-slate-600 mt-2 italic">
                                                {med.instructions}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>

                        <Separator />
                    </>
                )}

            {/* Emergency Contact Section */}
            {patient.EmergencyContactName && (
                <>
                    <section className="space-y-5">
                        <SectionHeader icon={AlertCircle} title="Emergency Contact" />

                        <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                                    <User className="h-5 w-5 text-red-600" />
                                </div>
                                <div>
                                    <p className="font-semibold text-red-900">
                                        {patient.EmergencyContactName}
                                    </p>
                                    <p className="text-sm text-red-700">
                                        {patient.EmergencyContactRelation || "Relation not specified"}
                                    </p>
                                </div>
                            </div>
                            {patient.EmergencyContactPhone && (
                                <div className="mt-3 pt-3 border-t border-red-200">
                                    <p className="text-sm text-red-700 flex items-center gap-2">
                                        <Phone className="h-4 w-4" />
                                        {patient.EmergencyContactPhone}
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>

                    <Separator />
                </>
            )}

            {/* Assigned Doctor Section */}
            {doctor && (
                <>
                    <section className="space-y-5">
                        <SectionHeader icon={Stethoscope} title="Assigned Doctor" />

                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
                  <span className="text-sm font-bold text-white">
                    {doctor.FirstName?.[0] || "? "}
                      {doctor.LastName?.[0] || "?"}
                  </span>
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-900">
                                        Dr.{doctor.FirstName} {doctor.LastName}
                                    </p>
                                    <p className="text-sm text-slate-500">{doctor.PhoneNumber}</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <Separator />
                </>
            )}

            {/* Debug: Raw JSON */}
            <section className="space-y-5">
                <SectionHeader icon={Shield} title="Raw API Response" />
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 text-xs overflow-x-auto max-h-96">
          {JSON.stringify(patient, null, 2)}
        </pre>
            </section>
        </>
    );
}

// Helper Components
function SectionHeader({
                           icon: Icon,
                           title,
                       }: {
    icon: React.ElementType;
    title: string;
}) {
    return (
        <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-7 h-7 rounded-md bg-blue-100">
                <Icon className="h-4 w-4 text-blue-600" />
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
        <div className="flex items-start gap-3">
            <Icon className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
            <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                    {label}
                </p>
                <p
                    className={`text-sm text-slate-700 mt-0.5 ${
                        capitalize ? "capitalize" : ""
                    }`}
                >
                    {value}
                </p>
            </div>
        </div>
    );
}

function VitalCard({
                       label,
                       value,
                       unit,
                   }: {
    label: string;
    value: string | number;
    unit: string;
}) {
    return (
        <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 text-center">
            <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
            <p className="text-lg font-bold text-slate-900">
                {value}
                <span className="text-xs font-normal text-slate-500 ml-1">{unit}</span>
            </p>
        </div>
    );
}

function PatientDetailsSkeleton() {
    return (
        <div className="space-y-8">
            <div className="space-y-5">
                <div className="flex items-center gap-2">
                    <Skeleton className="w-7 h-7 rounded-md" />
                    <Skeleton className="h-4 w-32" />
                </div>
                <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                    <div className="flex items-center gap-4">
                        <Skeleton className="w-14 h-14 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-5 w-40" />
                            <Skeleton className="h-4 w-24" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-5 pt-5 border-t border-slate-200">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="flex items-start gap-3">
                                <Skeleton className="w-4 h-4 mt-0.5" />
                                <div className="space-y-1">
                                    <Skeleton className="h-3 w-16" />
                                    <Skeleton className="h-4 w-24" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <Skeleton className="h-px w-full" />

            <div className="space-y-5">
                <div className="flex items-center gap-2">
                    <Skeleton className="w-7 h-7 rounded-md" />
                    <Skeleton className="h-4 w-36" />
                </div>
                <Skeleton className="h-24 w-full rounded-xl" />
            </div>

            <Skeleton className="h-px w-full" />

            <div className="space-y-5">
                <div className="flex items-center gap-2">
                    <Skeleton className="w-7 h-7 rounded-md" />
                    <Skeleton className="h-4 w-28" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                    {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} className="h-20 rounded-lg" />
                    ))}
                </div>
            </div>
        </div>
    );
}