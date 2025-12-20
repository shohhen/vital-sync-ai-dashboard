"use client";

import React, { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
    User,
    Phone,
    Lock,
    Heart,
    Pill,
    Calendar,
    Clock,
    AlertTriangle,
    Plus,
    Trash2,
    CheckCircle,
    Loader2,
    ChevronRight,
    ChevronLeft,
    Activity,
    UserPlus,
    Stethoscope,
} from "lucide-react";

import {
    Gender,
    RiskLevel,
    MonitoringFrequency,
    PatientStatus,
    ScheduleFrequency,
    PatientFormData,
    MedicationItem,
    defaultPatientFormData,
    CreatePatientPayload,
    CreateMedicalInfoPayload,
    CreateSchedulePayload,
} from "@/entities/patient/types";

import {
    createPatient,
    createMedicalProfile,
    createSchedule,
    HARDCODED_DOCTOR_ID,
} from "@/entities/patient/api";

interface CreatePatientDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

type WizardStep = 1 | 2 | 3;

const STEP_TITLES: Record<WizardStep, string> = {
    1: "General Information",
    2: "Medical Profile",
    3: "Check-in Schedule",
};

const STEP_DESCRIPTIONS: Record<WizardStep, string> = {
    1: "Enter the patient's basic information and contact details",
    2: "Add medical conditions, medications, and emergency contacts",
    3: "Configure the patient's check-in schedule and reminders",
};

const PREFILLED_PATIENT_FORM_DATA: PatientFormData = {
    ...defaultPatientFormData,

    // Step 1
    first_name: "Aziza",
    last_name: "Karimova",
    phone_number: "+998901234567",
    password: "Password123",
    gender: Gender.FEMALE,
    telegram_username: "aziza",

    // Step 2
    condition_summary:
        "Type 2 Diabetes under monitoring. Focus on glucose control, diet adherence, and medication compliance.",
    comorbidities: ["Hypertension", "Dyslipidemia"],
    allergies: ["Penicillin"],
    medications: [
        {
            name: "Metformin",
            dosage: "500mg",
            frequency: "Twice daily",
            instructions: "With meals (morning and evening)",
        },
        {
            name: "Insulin glargine",
            dosage: "10 units",
            frequency: "Once daily",
            instructions: "At bedtime; adjust per clinician plan",
        },
    ],
    baseline_vitals: {
        ...defaultPatientFormData.baseline_vitals,
        blood_pressure: "135/85",
        heart_rate: 76,
        oxygen_saturation: 98,
        respiratory_rate: 16,
        temperature: 36.6,
    },
    risk_level: RiskLevel.MEDIUM,
    monitoring_frequency: MonitoringFrequency.TWICE_DAILY,
    status: PatientStatus.ACTIVE,
    emergency_contact_name: "Bekzod Karimov",
    emergency_contact_phone: "+998931234567",
    emergency_contact_relation: "Spouse",

    // Step 3
    schedule_frequency: ScheduleFrequency.DAILY,
    timezone: "Asia/Tashkent",
    time_slots: ["09:00", "20:00"],
};

export function CreatePatientDialog({
                                        open,
                                        onOpenChange,
                                        onSuccess,
                                    }: CreatePatientDialogProps) {
    // Hydration fix
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Wizard state
    const [currentStep, setCurrentStep] = useState<WizardStep>(1);
    const [formData, setFormData] = useState<PatientFormData>(
        PREFILLED_PATIENT_FORM_DATA
    );
    const [createdPatientId, setCreatedPatientId] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Comorbidity + Allergy input state
    const [newComorbidity, setNewComorbidity] = useState("");
    const [newAllergy, setNewAllergy] = useState("");

    // Reset form when dialog closes
    useEffect(() => {
        if (!open) {
            setCurrentStep(1);
            setFormData(PREFILLED_PATIENT_FORM_DATA);
            setCreatedPatientId(null);
            setIsSubmitting(false);
            setNewComorbidity("");
            setNewAllergy("");
        }
    }, [open]);

    // Update form field
    const updateField = <K extends keyof PatientFormData>(
        field: K,
        value: PatientFormData[K]
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    // Update nested vitals
    const updateVital = (
        field: keyof PatientFormData["baseline_vitals"],
        value: string | number
    ) => {
        setFormData((prev) => ({
            ...prev,
            baseline_vitals: {
                ...prev.baseline_vitals,
                [field]: value,
            },
        }));
    };

    // Medication management
    const addMedication = () => {
        const newMed: MedicationItem = {
            name: "New medication",
            dosage: "—",
            frequency: "—",
            instructions: "—",
        };
        updateField("medications", [...formData.medications, newMed]);
    };

    const updateMedication = (
        index: number,
        field: keyof MedicationItem,
        value: string
    ) => {
        const updated = [...formData.medications];
        updated[index] = { ...updated[index], [field]: value };
        updateField("medications", updated);
    };

    const removeMedication = (index: number) => {
        updateField(
            "medications",
            formData.medications.filter((_, i) => i !== index)
        );
    };

    // Comorbidity management
    const addComorbidity = () => {
        if (newComorbidity.trim()) {
            updateField("comorbidities", [
                ...formData.comorbidities,
                newComorbidity.trim(),
            ]);
            setNewComorbidity("");
        }
    };

    const removeComorbidity = (index: number) => {
        updateField(
            "comorbidities",
            formData.comorbidities.filter((_, i) => i !== index)
        );
    };

    // Allergy management
    const addAllergy = () => {
        if (newAllergy.trim()) {
            updateField("allergies", [...formData.allergies, newAllergy.trim()]);
            setNewAllergy("");
        }
    };

    const removeAllergy = (index: number) => {
        updateField(
            "allergies",
            formData.allergies.filter((_, i) => i !== index)
        );
    };

    // Time slot management
    const addTimeSlot = () => {
        updateField("time_slots", [...formData.time_slots, "12:00"]);
    };

    const updateTimeSlot = (index: number, value: string) => {
        const updated = [...formData.time_slots];
        updated[index] = value;
        updateField("time_slots", updated);
    };

    const removeTimeSlot = (index: number) => {
        if (formData.time_slots.length > 1) {
            updateField(
                "time_slots",
                formData.time_slots.filter((_, i) => i !== index)
            );
        }
    };

    // Step 1: Submit patient info
    const handleStep1Submit = async () => {
        // Validation
        if (!formData.first_name.trim() || !formData.last_name.trim()) {
            toast.error("Please enter the patient's name");
            return;
        }
        if (!formData.phone_number.trim()) {
            toast.error("Please enter a phone number");
            return;
        }
        if (!formData.password || formData.password.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }

        setIsSubmitting(true);

        try {
            const payload: CreatePatientPayload = {
                phone_number: formData.phone_number,
                password: formData.password,
                first_name: formData.first_name,
                last_name: formData.last_name,
                gender: formData.gender,
                is_active: true,
                telegram_username: formData.telegram_username,
            };

            const response = await createPatient(payload);
            setCreatedPatientId(response.ID);
            toast.success("Patient account created!");
            setCurrentStep(2);
        } catch (error) {
            const message = error instanceof Error ? error.message : "Unknown error";
            toast.error("Failed to create patient", { description: message });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Step 2: Submit medical info
    const handleStep2Submit = async () => {
        if (!createdPatientId) {
            toast.error("Patient ID not found.  Please start over.");
            return;
        }

        // Validation
        if (!formData.condition_summary.trim()) {
            toast.error("Please enter a condition summary");
            return;
        }
        if (
            !formData.emergency_contact_name.trim() ||
            !formData.emergency_contact_phone.trim()
        ) {
            toast.error("Emergency contact information is required");
            return;
        }

        setIsSubmitting(true);

        try {
            const payload: Omit<CreateMedicalInfoPayload, "patient_id"> = {
                doctor_id: HARDCODED_DOCTOR_ID,
                condition_summary: formData.condition_summary,
                comorbidities: formData.comorbidities,
                current_medications: {
                    medications: formData.medications,
                },
                allergies: formData.allergies,
                baseline_vitals: formData.baseline_vitals,
                risk_level: formData.risk_level,
                monitoring_frequency: formData.monitoring_frequency,
                status: formData.status,
                emergency_contact_name: formData.emergency_contact_name,
                emergency_contact_phone: formData.emergency_contact_phone,
                emergency_contact_relation: formData.emergency_contact_relation,
            };

            await createMedicalProfile(createdPatientId, payload);
            toast.success("Medical profile created!");
            setCurrentStep(3);
        } catch (error) {
            const message = error instanceof Error ? error.message : "Unknown error";
            toast.error("Failed to create medical profile", { description: message });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Step 3: Submit schedule
    const handleStep3Submit = async () => {
        if (!createdPatientId) {
            toast.error("Patient ID not found. Please start over.");
            return;
        }

        if (formData.time_slots.length === 0) {
            toast.error("Please add at least one time slot");
            return;
        }

        setIsSubmitting(true);

        try {
            const payload: Omit<CreateSchedulePayload, "patient_id"> = {
                frequency: formData.schedule_frequency,
                time_slots: formData.time_slots,
                timezone: formData.timezone,
                is_active: true,
            };

            await createSchedule(createdPatientId, payload);
            toast.success("Patient enrolled successfully!  🎉");
            onOpenChange(false);
            onSuccess?.();
        } catch (error) {
            const message = error instanceof Error ? error.message : "Unknown error";
            toast.error("Failed to create schedule", { description: message });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle next/submit based on step
    const handleNext = () => {
        switch (currentStep) {
            case 1:
                handleStep1Submit();
                break;
            case 2:
                handleStep2Submit();
                break;
            case 3:
                handleStep3Submit();
                break;
        }
    };

    // Handle back
    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep((prev) => (prev - 1) as WizardStep);
        }
    };

    if (!isMounted) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
                {/* Header */}
                <DialogHeader className="px-6 pt-6 pb-4 border-b sticky top-0 bg-white z-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                                <UserPlus className="h-5 w-5 text-blue-600" />
                                Enroll New Patient
                            </DialogTitle>
                            <DialogDescription className="mt-1">
                                {STEP_DESCRIPTIONS[currentStep]}
                            </DialogDescription>
                        </div>
                        <Badge variant="outline" className="text-sm">
                            Step {currentStep} of 3
                        </Badge>
                    </div>

                    {/* Progress Steps */}
                    <div className="flex items-center gap-2 mt-4">
                        {[1, 2, 3].map((step) => (
                            <React.Fragment key={step}>
                                <div
                                    className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                                        step < currentStep
                                            ? "bg-green-100 text-green-700"
                                            : step === currentStep
                                                ? "bg-blue-600 text-white"
                                                : "bg-slate-100 text-slate-400"
                                    }`}
                                >
                                    {step < currentStep ? (
                                        <CheckCircle className="h-4 w-4" />
                                    ) : (
                                        step
                                    )}
                                </div>
                                {step < 3 && (
                                    <div
                                        className={`flex-1 h-1 rounded ${
                                            step < currentStep ? "bg-green-200" : "bg-slate-200"
                                        }`}
                                    />
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                </DialogHeader>

                {/* Content */}
                <div className="px-6 py-6 space-y-6">
                    {/* Step 1: General Information */}
                    {currentStep === 1 && (
                        <div className="space-y-6">
                            <SectionHeader icon={User} title="Personal Details" />

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="first_name">First Name *</Label>
                                    <Input
                                        id="first_name"
                                        placeholder="Enter first name"
                                        value={formData.first_name}
                                        onChange={(e) => updateField("first_name", e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="last_name">Last Name *</Label>
                                    <Input
                                        id="last_name"
                                        placeholder="Enter last name"
                                        value={formData.last_name}
                                        onChange={(e) => updateField("last_name", e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number *</Label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <Input
                                            id="phone"
                                            placeholder="+998901234567"
                                            className="pl-10"
                                            value={formData.phone_number}
                                            onChange={(e) =>
                                                updateField("phone_number", e.target.value)
                                            }
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="gender">Gender *</Label>
                                    <Select
                                        value={formData.gender}
                                        onValueChange={(value) =>
                                            updateField("gender", value as Gender)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select gender" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={Gender.MALE}>Male</SelectItem>
                                            <SelectItem value={Gender.FEMALE}>Female</SelectItem>
                                            <SelectItem value={Gender.OTHER}>Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="password">Password *</Label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <Input
                                            id="password"
                                            type="text"
                                            placeholder="Min 6 characters"
                                            className="pl-10"
                                            value={formData.password}
                                            onChange={(e) => updateField("password", e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="telegram">Telegram Username</Label>
                                    <Input
                                        id="telegram"
                                        placeholder="@username"
                                        value={formData.telegram_username}
                                        onChange={(e) =>
                                            updateField("telegram_username", e.target.value)
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Medical Information */}
                    {currentStep === 2 && (
                        <div className="space-y-6">
                            {/* Condition Summary */}
                            <div className="space-y-4">
                                <SectionHeader icon={Heart} title="Medical Condition" />
                                <div className="space-y-2">
                                    <Label htmlFor="condition">Condition Summary *</Label>
                                    <Textarea
                                        id="condition"
                                        placeholder="Describe the patient's primary condition..."
                                        value={formData.condition_summary}
                                        onChange={(e) =>
                                            updateField("condition_summary", e.target.value)
                                        }
                                        className="min-h-[80px]"
                                    />
                                </div>

                                {/* Comorbidities */}
                                <div className="space-y-2">
                                    <Label>Comorbidities</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Add comorbidity (e.g., Diabetes)"
                                            value={newComorbidity}
                                            onChange={(e) => setNewComorbidity(e.target.value)}
                                            onKeyDown={(e) =>
                                                e.key === "Enter" &&
                                                (e.preventDefault(), addComorbidity())
                                            }
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={addComorbidity}
                                        >
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    {formData.comorbidities.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {formData.comorbidities.map((item, index) => (
                                                <Badge
                                                    key={index}
                                                    variant="secondary"
                                                    className="gap-1"
                                                >
                                                    {item}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeComorbidity(index)}
                                                        className="ml-1 hover:text-red-500"
                                                    >
                                                        ×
                                                    </button>
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Allergies */}
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2">
                                        <AlertTriangle className="h-4 w-4 text-red-500" />
                                        Allergies
                                    </Label>
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Add allergy (e. g., Penicillin)"
                                            value={newAllergy}
                                            onChange={(e) => setNewAllergy(e.target.value)}
                                            onKeyDown={(e) =>
                                                e.key === "Enter" && (e.preventDefault(), addAllergy())
                                            }
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={addAllergy}
                                        >
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    {formData.allergies.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {formData.allergies.map((item, index) => (
                                                <Badge
                                                    key={index}
                                                    variant="destructive"
                                                    className="gap-1"
                                                >
                                                    {item}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeAllergy(index)}
                                                        className="ml-1"
                                                    >
                                                        ×
                                                    </button>
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <Separator />

                            {/* Medications */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <SectionHeader icon={Pill} title="Current Medications" />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addMedication}
                                    >
                                        <Plus className="h-4 w-4 mr-1" />
                                        Add Medication
                                    </Button>
                                </div>

                                {formData.medications.length === 0 ? (
                                    <p className="text-sm text-slate-500 italic">
                                        No medications added
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {formData.medications.map((med, index) => (
                                            <div
                                                key={index}
                                                className="grid grid-cols-4 gap-2 p-3 bg-slate-50 rounded-lg border"
                                            >
                                                <Input
                                                    placeholder="Name"
                                                    value={med.name}
                                                    onChange={(e) =>
                                                        updateMedication(index, "name", e.target.value)
                                                    }
                                                />
                                                <Input
                                                    placeholder="Dosage"
                                                    value={med.dosage}
                                                    onChange={(e) =>
                                                        updateMedication(index, "dosage", e.target.value)
                                                    }
                                                />
                                                <Input
                                                    placeholder="Frequency"
                                                    value={med.frequency}
                                                    onChange={(e) =>
                                                        updateMedication(index, "frequency", e.target.value)
                                                    }
                                                />
                                                <div className="flex gap-2">
                                                    <Input
                                                        placeholder="Instructions"
                                                        value={med.instructions}
                                                        onChange={(e) =>
                                                            updateMedication(
                                                                index,
                                                                "instructions",
                                                                e.target.value
                                                            )
                                                        }
                                                        className="flex-1"
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => removeMedication(index)}
                                                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <Separator />

                            {/* Baseline Vitals */}
                            <div className="space-y-4">
                                <SectionHeader icon={Activity} title="Baseline Vitals" />
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label>Blood Pressure</Label>
                                        <Input
                                            placeholder="120/80"
                                            value={formData.baseline_vitals.blood_pressure}
                                            onChange={(e) =>
                                                updateVital("blood_pressure", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Heart Rate (BPM)</Label>
                                        <Input
                                            type="number"
                                            placeholder="72"
                                            value={formData.baseline_vitals.heart_rate}
                                            onChange={(e) =>
                                                updateVital("heart_rate", parseInt(e.target.value) || 0)
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>O₂ Saturation (%)</Label>
                                        <Input
                                            type="number"
                                            placeholder="98"
                                            value={formData.baseline_vitals.oxygen_saturation}
                                            onChange={(e) =>
                                                updateVital(
                                                    "oxygen_saturation",
                                                    parseInt(e.target.value) || 0
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Respiratory Rate</Label>
                                        <Input
                                            type="number"
                                            placeholder="16"
                                            value={formData.baseline_vitals.respiratory_rate}
                                            onChange={(e) =>
                                                updateVital(
                                                    "respiratory_rate",
                                                    parseInt(e.target.value) || 0
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Temperature (°C)</Label>
                                        <Input
                                            type="number"
                                            step="0.1"
                                            placeholder="36.6"
                                            value={formData.baseline_vitals.temperature}
                                            onChange={(e) =>
                                                updateVital(
                                                    "temperature",
                                                    parseFloat(e.target.value) || 0
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* Risk & Monitoring */}
                            <div className="space-y-4">
                                <SectionHeader icon={Stethoscope} title="Risk Assessment" />
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label>Risk Level</Label>
                                        <Select
                                            value={formData.risk_level}
                                            onValueChange={(v) =>
                                                updateField("risk_level", v as RiskLevel)
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value={RiskLevel.LOW}>Low</SelectItem>
                                                <SelectItem value={RiskLevel.MEDIUM}>Medium</SelectItem>
                                                <SelectItem value={RiskLevel.HIGH}>High</SelectItem>
                                                <SelectItem value={RiskLevel.CRITICAL}>
                                                    Critical
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Monitoring Frequency</Label>
                                        <Select
                                            value={formData.monitoring_frequency}
                                            onValueChange={(v) =>
                                                updateField(
                                                    "monitoring_frequency",
                                                    v as MonitoringFrequency
                                                )
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value={MonitoringFrequency.TWICE_DAILY}>
                                                    Twice Daily
                                                </SelectItem>
                                                <SelectItem value={MonitoringFrequency.DAILY}>
                                                    Daily
                                                </SelectItem>
                                                <SelectItem value={MonitoringFrequency.EVERY_OTHER_DAY}>
                                                    Every Other Day
                                                </SelectItem>
                                                <SelectItem value={MonitoringFrequency.WEEKLY}>
                                                    Weekly
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Status</Label>
                                        <Select
                                            value={formData.status}
                                            onValueChange={(v) =>
                                                updateField("status", v as PatientStatus)
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value={PatientStatus.ACTIVE}>
                                                    Active
                                                </SelectItem>
                                                <SelectItem value={PatientStatus.PAUSED}>
                                                    Paused
                                                </SelectItem>
                                                <SelectItem value={PatientStatus.DISCHARGED}>
                                                    Discharged
                                                </SelectItem>
                                                <SelectItem value={PatientStatus.CRITICAL}>
                                                    Critical
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* Emergency Contact */}
                            <div className="space-y-4">
                                <SectionHeader icon={Phone} title="Emergency Contact" />
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label>Contact Name *</Label>
                                        <Input
                                            placeholder="John Doe"
                                            value={formData.emergency_contact_name}
                                            onChange={(e) =>
                                                updateField("emergency_contact_name", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Phone Number *</Label>
                                        <Input
                                            placeholder="+998901234567"
                                            value={formData.emergency_contact_phone}
                                            onChange={(e) =>
                                                updateField("emergency_contact_phone", e.target.value)
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Relation</Label>
                                        <Input
                                            placeholder="Spouse, Parent, etc."
                                            value={formData.emergency_contact_relation}
                                            onChange={(e) =>
                                                updateField(
                                                    "emergency_contact_relation",
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Schedule */}
                    {currentStep === 3 && (
                        <div className="space-y-6">
                            <SectionHeader icon={Calendar} title="Check-in Schedule" />

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Check-in Frequency</Label>
                                    <Select
                                        value={formData.schedule_frequency}
                                        onValueChange={(v) =>
                                            updateField("schedule_frequency", v as ScheduleFrequency)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={ScheduleFrequency.TWICE_DAILY}>
                                                Twice Daily
                                            </SelectItem>
                                            <SelectItem value={ScheduleFrequency.DAILY}>
                                                Daily
                                            </SelectItem>
                                            <SelectItem value={ScheduleFrequency.EVERY_OTHER_DAY}>
                                                Every Other Day
                                            </SelectItem>
                                            <SelectItem value={ScheduleFrequency.WEEKLY}>
                                                Weekly
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Timezone</Label>
                                    <Select
                                        value={formData.timezone}
                                        onValueChange={(v) => updateField("timezone", v)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Asia/Tashkent">
                                                Asia/Tashkent (UTC+5)
                                            </SelectItem>
                                            <SelectItem value="Europe/Moscow">
                                                Europe/Moscow (UTC+3)
                                            </SelectItem>
                                            <SelectItem value="America/New_York">
                                                America/New_York (UTC-5)
                                            </SelectItem>
                                            <SelectItem value="Europe/London">
                                                Europe/London (UTC+0)
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Label className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-slate-500" />
                                        Time Slots
                                    </Label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addTimeSlot}
                                    >
                                        <Plus className="h-4 w-4 mr-1" />
                                        Add Time Slot
                                    </Button>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    {formData.time_slots.map((slot, index) => (
                                        <div key={index} className="flex gap-2">
                                            <Input
                                                type="time"
                                                value={slot}
                                                onChange={(e) => updateTimeSlot(index, e.target.value)}
                                                className="flex-1"
                                            />
                                            {formData.time_slots.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => removeTimeSlot(index)}
                                                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <p className="text-sm text-slate-500">
                                    The patient will receive check-in reminders at these times.
                                </p>
                            </div>

                            {/* Summary */}
                            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                                <h4 className="font-medium text-blue-900 mb-2">
                                    Enrollment Summary
                                </h4>
                                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                                    <p className="text-blue-700">
                                        <span className="text-blue-500">Patient:</span>{" "}
                                        {formData.first_name} {formData.last_name}
                                    </p>
                                    <p className="text-blue-700">
                                        <span className="text-blue-500">Phone:</span>{" "}
                                        {formData.phone_number}
                                    </p>
                                    <p className="text-blue-700">
                                        <span className="text-blue-500">Risk Level:</span>{" "}
                                        {formData.risk_level}
                                    </p>
                                    <p className="text-blue-700">
                                        <span className="text-blue-500">Check-ins:</span>{" "}
                                        {formData.schedule_frequency.replace("_", " ")}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t bg-slate-50 flex justify-between sticky bottom-0">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleBack}
                        disabled={currentStep === 1 || isSubmitting}
                    >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Back
                    </Button>

                    <Button
                        type="button"
                        onClick={handleNext}
                        disabled={isSubmitting}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                {currentStep === 3 ? "Finishing..." : "Saving..."}
                            </>
                        ) : currentStep === 3 ? (
                            <>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Finish Enrollment
                            </>
                        ) : (
                            <>
                                Next
                                <ChevronRight className="h-4 w-4 ml-1" />
                            </>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

// Helper component for section headers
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
