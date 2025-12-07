"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { Toaster, toast } from "sonner";
import {
    Users,
    Bell,
    AlertTriangle,
    Clock,
    Search,
    Filter,
    Activity,
    TrendingUp,
    ArrowRight,
    RefreshCw,
    AlertCircle,
    Wifi,
    WifiOff,
} from "lucide-react";

// Import from alert entity
import {
    Alert,
    AlertSeverity,
    getAlerts,
    getSeverityStyles,
    formatTimeAgo,
    HARDCODED_DOCTOR_ID,
} from "@/entities/alert";

// Import from patient entity
import { getPatients } from "@/entities/patient";
import { Patient } from "@/entities/patient/types";

// Import WorkflowSheet
import { WorkflowSheet } from "@/components/WorkflowSheet";

// ============================================
// Polling Configuration
// ============================================
const POLLING_INTERVAL = 5000; // 5 seconds

// ============================================
// Stats Card Component
// ============================================
function StatsCard({
                       label,
                       value,
                       icon: Icon,
                       iconColor = "text-blue-600",
                       bgColor = "bg-blue-100",
                       subtext,
                       subtextColor = "text-slate-500",
                       isLoading = false,
                   }: {
    label: string;
    value: number | string;
    icon: React.ElementType;
    iconColor?: string;
    bgColor?: string;
    subtext?: string;
    subtextColor?: string;
    isLoading?: boolean;
}) {
    return (
        <Card className="bg-white">
            <CardContent className="p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-slate-500 font-medium">{label}</p>
                        {isLoading ?  (
                            <Skeleton className="h-8 w-16 mt-1" />
                        ) : (
                            <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
                        )}
                    </div>
                    <div className={`h-12 w-12 rounded-lg ${bgColor} flex items-center justify-center`}>
                        <Icon className={`h-6 w-6 ${iconColor}`} />
                    </div>
                </div>
                {subtext && ! isLoading && (
                    <div className={`flex items-center gap-1 mt-2 text-xs ${subtextColor}`}>
                        <Clock className="h-3 w-3" />
                        <span>{subtext}</span>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

// ============================================
// Alert Card Component
// ============================================
function AlertCard({
                       alert,
                       onReview,
                   }: {
    alert: Alert;
    onReview: (alert: Alert) => void;
}) {
    const severityStyles = getSeverityStyles(alert.Severity);

    return (
        <div
            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border-2 ${severityStyles.border} ${severityStyles.bg} transition-all hover:shadow-md`}
        >
            <div className="flex items-start gap-4">
                {/* Severity Icon */}
                <div
                    className={`hidden sm:flex h-10 w-10 rounded-lg items-center justify-center ${
                        alert.Severity === "CRITICAL"
                            ? "bg-red-200 text-red-700"
                            : alert.Severity === "HIGH"
                                ? "bg-orange-200 text-orange-700"
                                : alert.Severity === "MEDIUM"
                                    ? "bg-amber-200 text-amber-700"
                                    : "bg-blue-200 text-blue-700"
                    }`}
                >
                    <Activity className="h-5 w-5" />
                </div>

                {/* Alert Info */}
                <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={`${severityStyles.badge} font-medium`}>
                            {alert.Severity}
                        </Badge>
                        <span className="text-xs text-slate-500">
              {formatTimeAgo(alert.CreatedAt)}
            </span>
                    </div>

                    <p className="font-semibold text-slate-900 truncate">{alert.Title}</p>
                    <p className="text-sm text-slate-600 line-clamp-2">{alert.Message}</p>

                    {alert.Details?.overall && (
                        <p className="text-xs text-slate-500 italic line-clamp-1">
                            AI: {alert.Details.overall}
                        </p>
                    )}
                </div>
            </div>

            {/* Review Button */}
            <Button
                onClick={() => onReview(alert)}
                className={`shrink-0 ${
                    alert.Severity === "CRITICAL"
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-blue-600 hover:bg-blue-700"
                }`}
            >
                Review
                <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
        </div>
    );
}

// ============================================
// Loading Skeleton
// ============================================
function AlertsLoadingSkeleton() {
    return (
        <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
                <div key={i} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                    <div className="flex items-start gap-4">
                        <Skeleton className="h-10 w-10 rounded-lg hidden sm:block" />
                        <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                                <Skeleton className="h-5 w-20 rounded-full" />
                                <Skeleton className="h-4 w-16" />
                            </div>
                            <Skeleton className="h-5 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                        </div>
                        <Skeleton className="h-10 w-24" />
                    </div>
                </div>
            ))}
        </div>
    );
}

// ============================================
// Connection Status Indicator
// ============================================
function ConnectionStatus({ isConnected, lastUpdate }: { isConnected: boolean; lastUpdate: Date | null }) {
    return (
        <div className="flex items-center gap-2 text-xs">
            {isConnected ? (
                <>
                    <Wifi className="h-3 w-3 text-green-500" />
                    <span className="text-green-600">Live</span>
                </>
            ) : (
                <>
                    <WifiOff className="h-3 w-3 text-red-500" />
                    <span className="text-red-600">Disconnected</span>
                </>
            )}
            {lastUpdate && (
                <span className="text-slate-400">
          Updated {formatTimeAgo(lastUpdate.toISOString())}
        </span>
            )}
        </div>
    );
}

// ============================================
// Main Dashboard Page
// ============================================
export default function DashboardPage() {
    // Hydration fix
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // State for alerts
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [isLoadingAlerts, setIsLoadingAlerts] = useState(true);
    const [alertsError, setAlertsError] = useState<string | null>(null);
    const [isConnected, setIsConnected] = useState(true);
    const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

    // State for patients
    const [patients, setPatients] = useState<Patient[]>([]);
    const [isLoadingPatients, setIsLoadingPatients] = useState(true);

    // State for filters
    const [searchQuery, setSearchQuery] = useState("");
    const [severityFilter, setSeverityFilter] = useState<string>("all");

    // State for workflow sheet
    const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
    const [sheetOpen, setSheetOpen] = useState(false);

    // Polling ref to track if component is mounted
    const isMountedRef = useRef(true);

    // Fetch patients
    const fetchPatients = useCallback(async () => {
        try {
            const data = await getPatients();
            if (isMountedRef.current) {
                setPatients(data);
            }
        } catch (err) {
            console.error("[Dashboard] Failed to fetch patients:", err);
        } finally {
            if (isMountedRef.current) {
                setIsLoadingPatients(false);
            }
        }
    }, []);

    // Fetch alerts function
    const fetchAlerts = useCallback(async (showLoading = false) => {
        if (showLoading) setIsLoadingAlerts(true);
        setAlertsError(null);

        try {
            const data = await getAlerts(HARDCODED_DOCTOR_ID);

            if (isMountedRef.current) {
                setAlerts(data);
                setIsConnected(true);
                setLastUpdate(new Date());
            }
        } catch (err) {
            if (isMountedRef.current) {
                const message = err instanceof Error ?  err.message : "Unknown error";
                setAlertsError(message);
                setIsConnected(false);

                if (isConnected) {
                    toast.error("Connection lost", {
                        description: "Unable to fetch alerts. Retrying...",
                    });
                }
            }
        } finally {
            if (isMountedRef.current && showLoading) {
                setIsLoadingAlerts(false);
            }
        }
    }, [isConnected]);

    // Initial fetch and polling setup
    useEffect(() => {
        if (! isMounted) return;

        isMountedRef.current = true;

        // Initial fetch
        fetchPatients();
        fetchAlerts(true);

        // Set up polling interval for alerts
        const interval = setInterval(() => {
            fetchAlerts(false);
        }, POLLING_INTERVAL);

        // Cleanup
        return () => {
            isMountedRef.current = false;
            clearInterval(interval);
        };
    }, [isMounted, fetchAlerts, fetchPatients]);

    // Handle manual refresh
    const handleRefresh = () => {
        fetchPatients();
        fetchAlerts(true);
    };

    // Handle alert review
    const handleReviewAlert = (alert: Alert) => {
        setSelectedAlert(alert);
        setSheetOpen(true);
    };

    // Handle alert resolved (remove from list immediately)
    const handleAlertResolved = (alertId: string) => {
        setAlerts((prev) => prev.filter((a) => a.ID !== alertId));
        toast.success("Alert resolved", {
            description: "The alert has been removed from your queue.",
        });
    };

    // Filter alerts
    const filteredAlerts = alerts.filter((alert) => {
        const matchesSearch =
            ! searchQuery ||
            alert.Title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            alert.Message.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesSeverity =
            severityFilter === "all" || alert.Severity === severityFilter;

        return matchesSearch && matchesSeverity;
    });

    // Sort by severity (CRITICAL first)
    const sortedAlerts = [...filteredAlerts].sort((a, b) => {
        const order: Record<AlertSeverity, number> = {
            CRITICAL: 0,
            HIGH: 1,
            MEDIUM: 2,
            LOW: 3,
        };
        return order[a.Severity] - order[b.Severity];
    });

    // Calculate stats from real data
    const activePatientCount = patients.filter((p) => p.IsActive).length;
    const totalAlertCount = alerts.length;
    const pendingAlertCount = alerts.filter((a) => a.Status === "PENDING").length;
    const criticalAlertCount = alerts.filter((a) => a.Severity === "CRITICAL").length;
    const highPriorityCount = alerts.filter((a) => a.Severity === "HIGH").length;

    // Calculate new patients this week
    const newPatientsThisWeek = patients.filter((p) => {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return new Date(p.CreatedAt) > weekAgo;
    }).length;

    return (
        <>
            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Doctors Dashboard</h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Monitor patient vitals and respond to alerts
                        </p>
                    </div>
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse" />
                        Doctor Onboarded
                    </Badge>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatsCard
                        label="Active Patients"
                        value={activePatientCount}
                        icon={Users}
                        subtext={newPatientsThisWeek > 0 ? `+${newPatientsThisWeek} this week` : "No new patients"}
                        subtextColor={newPatientsThisWeek > 0 ? "text-green-600" : "text-slate-500"}
                        isLoading={isLoadingPatients}
                    />
                    <StatsCard
                        label="Pending Alerts"
                        value={pendingAlertCount}
                        icon={Bell}
                        iconColor="text-amber-600"
                        bgColor="bg-amber-100"
                        subtext={pendingAlertCount > 0 ? "Requires attention" : "All clear"}
                        subtextColor={pendingAlertCount > 0 ? "text-amber-600" : "text-green-600"}
                        isLoading={isLoadingAlerts}
                    />
                    <StatsCard
                        label="Critical Alerts"
                        value={criticalAlertCount}
                        icon={AlertTriangle}
                        iconColor="text-red-600"
                        bgColor="bg-red-100"
                        subtext={criticalAlertCount > 0 ? "Immediate action" : "None"}
                        subtextColor={criticalAlertCount > 0 ? "text-red-600" : "text-green-600"}
                        isLoading={isLoadingAlerts}
                    />
                    <StatsCard
                        label="High Priority"
                        value={highPriorityCount}
                        icon={TrendingUp}
                        iconColor="text-orange-600"
                        bgColor="bg-orange-100"
                        subtext={highPriorityCount > 0 ? "Review soon" : "None"}
                        subtextColor={highPriorityCount > 0 ? "text-orange-600" : "text-green-600"}
                        isLoading={isLoadingAlerts}
                    />
                </div>

                {/* Priority Alert Feed */}
                <Card className="bg-white">
                    <CardHeader className="pb-3">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Bell className="h-5 w-5 text-amber-500" />
                                    Priority Alert Feed
                                </CardTitle>
                                <CardDescription>
                                    Real-time alerts requiring your attention
                                </CardDescription>
                            </div>
                            <div className="flex items-center gap-3">
                                <ConnectionStatus isConnected={isConnected} lastUpdate={lastUpdate} />
                                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                                    {totalAlertCount} Alert{totalAlertCount !== 1 ?  "s" : ""}
                                </Badge>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleRefresh}
                                    disabled={isLoadingAlerts}
                                >
                                    <RefreshCw className={`h-4 w-4 mr-2 ${isLoadingAlerts ? "animate-spin" : ""}`} />
                                    Refresh
                                </Button>
                            </div>
                        </div>

                        {/* Filters */}
                        {isMounted && (
                            <div className="flex flex-col sm:flex-row gap-3 pt-4">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <Input
                                        placeholder="Search alerts..."
                                        className="pl-9"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <Select value={severityFilter} onValueChange={setSeverityFilter}>
                                    <SelectTrigger className="w-full sm:w-[180px]">
                                        <Filter className="h-4 w-4 mr-2" />
                                        <SelectValue placeholder="Filter by severity" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Severities</SelectItem>
                                        <SelectItem value="CRITICAL">Critical</SelectItem>
                                        <SelectItem value="HIGH">High</SelectItem>
                                        <SelectItem value="MEDIUM">Medium</SelectItem>
                                        <SelectItem value="LOW">Low</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </CardHeader>

                    <CardContent className="pt-0">
                        {isLoadingAlerts ?  (
                            <AlertsLoadingSkeleton />
                        ) : alertsError && alerts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <AlertCircle className="h-12 w-12 text-red-300 mb-4" />
                                <p className="text-slate-900 font-medium">Failed to load alerts</p>
                                <p className="text-sm text-slate-500 mt-1">{alertsError}</p>
                                <Button variant="outline" className="mt-4" onClick={handleRefresh}>
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Retry
                                </Button>
                            </div>
                        ) : sortedAlerts.length === 0 ?  (
                            <div className="text-center py-12">
                                <Activity className="h-12 w-12 mx-auto text-green-300 mb-3" />
                                <p className="text-slate-700 font-medium">All clear! </p>
                                <p className="text-sm text-slate-500 mt-1">
                                    No pending alerts at this time
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {sortedAlerts.map((alert) => (
                                    <AlertCard
                                        key={alert.ID}
                                        alert={alert}
                                        onReview={handleReviewAlert}
                                    />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Workflow Sheet */}
            {isMounted && (
                <WorkflowSheet
                    alert={selectedAlert}
                    open={sheetOpen}
                    onOpenChange={setSheetOpen}
                    onAlertResolved={handleAlertResolved}
                />
            )}

            {/* Toast Notifications */}
            <Toaster position="top-right" richColors closeButton />
        </>
    );
}