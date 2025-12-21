"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Toaster, toast } from "sonner";
import {
    Users,
    Search,
    Filter,
    Eye,
    UserPlus,
    RefreshCw,
    AlertCircle,
    Play,
    Loader2,
    Stethoscope,
    CheckCircle,
    Phone,              // Импорт иконки телефона
    MessageSquareText,  // Импорт иконки сообщения
} from "lucide-react";

// Import from Patient Entity
import { Patient, PatientDetails } from "@/entities/patient/types";
import { getPatients, getPatientById } from "@/entities/patient/api";

// Import from Checkin Entity
import { startManualCheckin } from "@/entities/checkin";

// Import Components
import { PatientDetailsSheet } from "@/components/PatientDetailsSheet";
import { CreatePatientDialog } from "@/components/patients/CreatePatientDialog";

// ============================================
// Utility Functions
// ============================================
function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "2-digit",
    });
}

// ============================================
// Filter Skeleton Component
// ============================================
function FiltersSkeleton() {
    return (
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 w-full sm:w-[150px]" />
            <Skeleton className="h-10 w-full sm:w-[150px]" />
        </div>
    );
}

// ============================================
// Stats Card Component
// ============================================
function StatsCard({
                       label,
                       value,
                       icon: Icon,
                       iconColor = "text-blue-600",
                       bgColor = "bg-blue-100",
                       isLoading,
                   }: {
    label: string;
    value: number;
    icon: React.ElementType;
    iconColor?: string;
    bgColor?: string;
    isLoading: boolean;
}) {
    return (
        <Card className="bg-white">
            <CardContent className="p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-slate-500 font-medium">{label}</p>
                        {isLoading ? (
                            <Skeleton className="h-8 w-16 mt-1" />
                        ) : (
                            <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
                        )}
                    </div>
                    <div
                        className={`h-12 w-12 rounded-lg ${bgColor} flex items-center justify-center`}
                    >
                        <Icon className={`h-6 w-6 ${iconColor}`} />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// ============================================
// Table Skeleton Component
// ============================================
function TableSkeleton() {
    return (
        <div className="rounded-lg border border-slate-200 overflow-hidden">
            <Table>
                <TableHeader>
                    <TableRow className="bg-slate-50">
                        <TableHead>Name</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Gender</TableHead>
                        <TableHead>Telegram</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {[...Array(5)].map((_, i) => (
                        <TableRow key={i}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Skeleton className="w-8 h-8 rounded-full" />
                                    <Skeleton className="h-4 w-28" />
                                </div>
                            </TableCell>
                            <TableCell>
                                <Skeleton className="h-4 w-28" />
                            </TableCell>
                            <TableCell>
                                <Skeleton className="h-4 w-16" />
                            </TableCell>
                            <TableCell>
                                <Skeleton className="h-4 w-20" />
                            </TableCell>
                            <TableCell>
                                <Skeleton className="h-6 w-16 rounded-full" />
                            </TableCell>
                            <TableCell>
                                <Skeleton className="h-4 w-24" />
                            </TableCell>
                            <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                    <Skeleton className="h-8 w-8" />
                                    <Skeleton className="h-8 w-16" />
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}

// ============================================
// Patient Row Actions Component
// ============================================
function PatientActions({
                            patient,
                            onView,
                            onStartCheckin,
                            isStartingCheckin,
                        }: {
    patient: Patient;
    onView: () => void;
    onStartCheckin: (type: "call" | "text") => void;
    isStartingCheckin: boolean;
}) {
    return (
        <TooltipProvider>
            <div className="flex items-center justify-end gap-1">
                {/* Start Call Check-in Button */}
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onStartCheckin("call")}
                            disabled={isStartingCheckin || !patient.IsActive}
                            className={`h-8 w-8 ${
                                patient.IsActive
                                    ? "text-green-600 hover:text-green-700 hover:bg-green-50"
                                    : "text-slate-300 cursor-not-allowed"
                            }`}
                        >
                            {isStartingCheckin ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Phone className="h-4 w-4" />
                            )}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                        {patient.IsActive
                            ? "Start AI Call Check-in"
                            : "Patient is inactive"}
                    </TooltipContent>
                </Tooltip>

                {/* Start Text Check-in Button */}
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onStartCheckin("text")}
                            disabled={isStartingCheckin || !patient.IsActive}
                            className={`h-8 w-8 ${
                                patient.IsActive
                                    ? "text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                    : "text-slate-300 cursor-not-allowed"
                            }`}
                        >
                            {isStartingCheckin ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <MessageSquareText className="h-4 w-4" />
                            )}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                        {patient.IsActive
                            ? "Start Text Check-in"
                            : "Patient is inactive"}
                    </TooltipContent>
                </Tooltip>

                {/* View Details Button */}
                <Button
                    variant="outline"
                    size="sm"
                    onClick={onView}
                    className="ml-2 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
                >
                    <Eye className="h-4 w-4 mr-1.5" />
                    View
                </Button>
            </div>
        </TooltipProvider>
    );
}

// ============================================
// Main Page Component
// ============================================
export default function PatientsPage() {
    // Hydration Fix
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // State for patient list
    const [patients, setPatients] = useState<Patient[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // State for filters
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [genderFilter, setGenderFilter] = useState<string>("all");

    // State for patient details sheet
    const [sheetOpen, setSheetOpen] = useState(false);
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [patientDetails, setPatientDetails] = useState<PatientDetails | null>(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);
    const [detailsError, setDetailsError] = useState<string | null>(null);

    // State for create patient dialog
    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    // State for manual check-in (track loading per patient)
    const [checkinLoadingIds, setCheckinLoadingIds] = useState<Set<string>>(new Set());

    // Fetch patients on mount
    useEffect(() => {
        if (isMounted) {
            fetchPatients();
        }
    }, [isMounted]);

    const fetchPatients = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await getPatients();
            setPatients(data);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Unknown error";
            setError(`Failed to load patients: ${errorMessage}`);
            toast.error("Failed to load patients", {
                description: "Please check your connection and try again.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Handle viewing patient details
    const handleViewPatient = useCallback(async (patientId: string) => {
        setSelectedPatientId(patientId);
        setPatientDetails(null);
        setDetailsError(null);
        setIsLoadingDetails(true);
        setSheetOpen(true);

        try {
            const details = await getPatientById(patientId);
            if (!details) {
                throw new Error("No data received from API");
            }
            setPatientDetails(details);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Unknown error";
            setDetailsError(errorMessage);
            toast.error("Failed to load patient details", {
                description: errorMessage,
            });
        } finally {
            setIsLoadingDetails(false);
        }
    }, []);

    // Handle retry for patient details
    const handleRetryDetails = useCallback(() => {
        if (selectedPatientId) {
            handleViewPatient(selectedPatientId);
        }
    }, [selectedPatientId, handleViewPatient]);

    // Handle successful patient creation
    const handlePatientCreated = () => {
        fetchPatients();
    };

    // Handle manual check-in
    const handleStartCheckin = useCallback(async (patient: Patient, type: "call" | "text") => {
        const patientId = patient.ID;
        const patientName = `${patient.FirstName} ${patient.LastName}`;

        // Add to loading set
        setCheckinLoadingIds((prev) => new Set(prev).add(patientId));

        try {
            await startManualCheckin(patientId, type);

            toast.success(`${type === "call" ? "Call" : "Text"} check-in initiated`, {
                description: `A ${type} check-in has been started for ${patientName}.`,
                icon: <CheckCircle className="h-4 w-4 text-green-600" />,
                duration: 5000,
            });
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Unknown error";

            toast.error("Failed to start check-in", {
                description: `Could not initiate ${type} check-in for ${patientName}. ${errorMessage}`,
                duration: 5000,
            });
        } finally {
            // Remove from loading set
            setCheckinLoadingIds((prev) => {
                const newSet = new Set(prev);
                newSet.delete(patientId);
                return newSet;
            });
        }
    }, []);

    // Filter patients
    const filteredPatients = patients.filter((patient) => {
        const fullName = `${patient.FirstName} ${patient.LastName}`.toLowerCase();
        const matchesSearch =
            fullName.includes(searchQuery.toLowerCase()) ||
            patient.PhoneNumber.includes(searchQuery) ||
            patient.TelegramUsername.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && patient.IsActive) ||
            (statusFilter === "inactive" && !patient.IsActive);

        const matchesGender =
            genderFilter === "all" || patient.Gender === genderFilter;

        return matchesSearch && matchesStatus && matchesGender;
    });

    return (
        <>
            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Manage and view all enrolled patients
                        </p>
                    </div>
                    <Button
                        className="bg-blue-600 hover:bg-blue-700 shadow-sm"
                        onClick={() => setCreateDialogOpen(true)}
                    >
                        <UserPlus className="h-4 w-4 mr-2" />
                        Add New Patient
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatsCard
                        label="Total Patients"
                        value={patients.length}
                        icon={Users}
                        isLoading={isLoading}
                    />
                    <StatsCard
                        label="Active Patients"
                        value={patients.filter((p) => p.IsActive).length}
                        icon={Users}
                        iconColor="text-green-600"
                        bgColor="bg-green-100"
                        isLoading={isLoading}
                    />
                    <StatsCard
                        label="Inactive Patients"
                        value={patients.filter((p) => !p.IsActive).length}
                        icon={Users}
                        iconColor="text-slate-600"
                        bgColor="bg-slate-100"
                        isLoading={isLoading}
                    />
                    <StatsCard
                        label="New This Week"
                        value={
                            patients.filter((p) => {
                                const weekAgo = new Date();
                                weekAgo.setDate(weekAgo.getDate() - 7);
                                return new Date(p.CreatedAt) > weekAgo;
                            }).length
                        }
                        icon={UserPlus}
                        iconColor="text-blue-600"
                        bgColor="bg-blue-100"
                        isLoading={isLoading}
                    />
                </div>

                {/* Patients Table Card */}
                <Card className="bg-white">
                    <CardHeader className="pb-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Users className="h-5 w-5 text-blue-600" />
                                    Patient Directory
                                </CardTitle>
                                <CardDescription>
                                    {filteredPatients.length} patient
                                    {filteredPatients.length !== 1 ? "s" : ""} found
                                </CardDescription>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={fetchPatients}
                                disabled={isLoading}
                            >
                                <RefreshCw
                                    className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
                                />
                                Refresh
                            </Button>
                        </div>

                        {/* Filters */}
                        {!isMounted ? (
                            <FiltersSkeleton />
                        ) : (
                            <div className="flex flex-col sm:flex-row gap-3 pt-4">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <Input
                                        placeholder="Search by name, phone, or telegram..."
                                        className="pl-9"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-full sm:w-[150px]">
                                        <Filter className="h-4 w-4 mr-2" />
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select value={genderFilter} onValueChange={setGenderFilter}>
                                    <SelectTrigger className="w-full sm:w-[150px]">
                                        <SelectValue placeholder="Gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Genders</SelectItem>
                                        <SelectItem value="MALE">Male</SelectItem>
                                        <SelectItem value="FEMALE">Female</SelectItem>
                                        <SelectItem value="OTHER">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </CardHeader>

                    <CardContent className="pt-0">
                        {isLoading ? (
                            <TableSkeleton />
                        ) : error ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <AlertCircle className="h-12 w-12 text-red-300 mb-4" />
                                <p className="text-slate-900 font-medium">{error}</p>
                                <Button
                                    variant="outline"
                                    className="mt-4"
                                    onClick={fetchPatients}
                                >
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Try Again
                                </Button>
                            </div>
                        ) : filteredPatients.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Users className="h-12 w-12 text-slate-300 mb-4" />
                                <p className="text-slate-500 font-medium">No patients found</p>
                                <p className="text-sm text-slate-400 mt-1">
                                    {searchQuery || statusFilter !== "all" || genderFilter !== "all"
                                        ? "Try adjusting your filters"
                                        : "Add your first patient to get started"}
                                </p>
                                {!searchQuery && statusFilter === "all" && genderFilter === "all" && (
                                    <Button
                                        className="mt-4 bg-blue-600 hover:bg-blue-700"
                                        onClick={() => setCreateDialogOpen(true)}
                                    >
                                        <UserPlus className="h-4 w-4 mr-2" />
                                        Enroll First Patient
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="rounded-lg border border-slate-200 overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-slate-50">
                                            <TableHead className="font-semibold">Name</TableHead>
                                            <TableHead className="font-semibold">Phone</TableHead>
                                            <TableHead className="font-semibold">Gender</TableHead>
                                            <TableHead className="font-semibold">Telegram</TableHead>
                                            <TableHead className="font-semibold">Status</TableHead>
                                            <TableHead className="font-semibold text-right">
                                                Actions
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredPatients.map((patient) => (
                                            <TableRow
                                                key={patient.ID}
                                                className="hover:bg-slate-50 transition-colors"
                                            >
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                                                            <span className="text-xs font-semibold text-white">
                                                                {patient.FirstName[0]}
                                                                {patient.LastName[0]}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-slate-900">
                                                                {patient.FirstName} {patient.LastName}
                                                            </p>
                                                            <p className="text-xs text-slate-400">
                                                                {patient.ID.slice(0, 8)}...
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-slate-600">
                                                    {patient.PhoneNumber}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-slate-600 capitalize">
                                                        {patient.Gender.toLowerCase()}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    {patient.TelegramUsername ? (
                                                        <span className="text-blue-600 font-medium">
                                                            @{patient.TelegramUsername}
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-400">N/A</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        className={`font-medium ${
                                                            patient.IsActive
                                                                ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                                                                : "bg-slate-100 text-slate-600 border-slate-200"
                                                        } border`}
                                                    >
                                                        {patient.IsActive ? "Active" : "Inactive"}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <PatientActions
                                                        patient={patient}
                                                        onView={() => handleViewPatient(patient.ID)}
                                                        onStartCheckin={(type) => handleStartCheckin(patient, type)}
                                                        isStartingCheckin={checkinLoadingIds.has(patient.ID)}
                                                    />
                                                </TableCell>

                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Patient Details Sheet */}
            {isMounted && (
                <PatientDetailsSheet
                    patient={patientDetails}
                    isLoading={isLoadingDetails}
                    error={detailsError}
                    open={sheetOpen}
                    onOpenChange={setSheetOpen}
                    onRetry={handleRetryDetails}
                />
            )}

            {/* Create Patient Dialog */}
            {isMounted && (
                <CreatePatientDialog
                    open={createDialogOpen}
                    onOpenChange={setCreateDialogOpen}
                    onSuccess={handlePatientCreated}
                />
            )}

            {/* Toast Notifications */}
            <Toaster position="top-right" richColors closeButton />
        </>
    );
}