"use client";

import React, {useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {cn} from "@/lib/utils";
import {Badge} from "@/components/ui/badge";
import {Separator} from "@/components/ui/separator";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,} from "@/components/ui/tooltip";
import {
    Activity,
    Building2,
    ChevronRight,
    LayoutDashboard,
    LogOut,
    Menu,
    Settings,
    UserCircle,
    Users,
    X,
} from "lucide-react";

interface NavItem {
    label: string;
    href: string;
    icon: React.ReactNode;
    badge?: number;
    description?: string;
}

const mainNavItems: NavItem[] = [
    {
        label: "Dashboard",
        href: "/dashboard",
        icon: <LayoutDashboard className="h-4 w-4"/>,
        description: "Overview and alerts",
    },
    {
        label: "Patients",
        href: "/dashboard/patients",
        icon: <Users className="h-4 w-4"/>,
        description: "Manage patient records",
    },
];

const settingsNavItems: NavItem[] = [
    {
        label: "Organization",
        href: "/dashboard/organization",
        icon: <Building2 className="h-4 w-4"/>,
        description: "Organization settings",
    },
    {
        label: "Profile",
        href: "/dashboard/profile",
        icon: <UserCircle className="h-4 w-4"/>,
        description: "Your profile settings",
    },
];

export default function DashboardLayout({
                                            children,
                                        }: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const NavLink = ({item}: { item: NavItem }) => {
        const isActive = pathname === item.href;

        return (
            <TooltipProvider delayDuration={0}>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Link
                            href={item.href}
                            className={cn(
                                "group flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-150",
                                isActive
                                    ? "bg-blue-600/10 text-blue-600 border border-blue-600/20"
                                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent"
                            )}
                        >
              <span className={cn(
                  "transition-colors",
                  isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
              )}>
                {item.icon}
              </span>
                            <span className="flex-1">{item.label}</span>
                            {item.badge && (
                                <Badge
                                    variant="destructive"
                                    className="h-5 min-w-[20px] px-1. 5 text-xs font-semibold"
                                >
                                    {item.badge}
                                </Badge>
                            )}
                            {isActive && (
                                <ChevronRight className="h-3 w-3 text-blue-600 opacity-60"/>
                            )}
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="hidden lg:block">
                        <p>{item.description}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        );
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out lg:translate-x-0 flex flex-col",
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                {/* Header - Logo Section */}
                <div className="flex-shrink-0 px-4 py-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div
                                className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 shadow-md shadow-blue-600/20">
                                <Activity className="h-5 w-5 text-white"/>
                            </div>
                            <div>
                                <h1 className="font-bold text-base text-slate-900 tracking-tight">
                                    VitalSync AI
                                </h1>
                                <p className="text-[11px] text-slate-500 font-medium">
                                    Remote Patient Monitoring
                                </p>
                            </div>
                        </div>
                        <button
                            className="lg:hidden p-1. 5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                            onClick={() => setSidebarOpen(false)}
                        >
                            <X className="h-4 w-4"/>
                        </button>
                    </div>
                </div>

                <Separator className="mx-4 w-auto"/>

                {/* Main Navigation */}
                <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
                    {/* Primary Nav */}
                    <div className="space-y-1">
                        <p className="px-3 mb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Main Menu
                        </p>
                        {mainNavItems.map((item) => (
                            <NavLink key={item.href} item={item}/>
                        ))}
                    </div>

                    {/* Settings Nav */}
                    <div className="space-y-1">
                        <p className="px-3 mb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Settings
                        </p>
                        {settingsNavItems.map((item) => (
                            <NavLink key={item.href} item={item}/>
                        ))}
                    </div>
                </nav>

                {/* Footer - User Profile Section */}
                <div className="flex-shrink-0 border-t border-slate-200 p-3">

                    {/* User Card */}
                    <div
                        className="flex items-center gap-3 px-3 py-2. 5 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer group">
                        <div className="relative">
                            <div
                                className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center ring-2 ring-white shadow-sm">
                                <span className="text-xs font-semibold text-white">SM</span>
                            </div>
                            <div
                                className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"/>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                                Dr. Sarah Mitchell
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                                Cardiologist
                            </p>
                        </div>
                        <button
                            className="opacity-0 group-hover:opacity-100 p-1. 5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all">
                            <Settings className="h-3. 5 w-3.5"/>
                        </button>
                    </div>

                    {/* Logout Button */}
                    <button
                        className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors">
                        <LogOut className="h-3.5 w-3.5"/>
                        Sign out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="lg:pl-64">
                {/* Header */}
                <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
                    <div className="flex items-center justify-between px-4 py-3 lg:px-6">
                        <div className="flex items-center gap-4">
                            <button
                                className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <Menu className="h-5 w-5"/>
                            </button>
                            <div className="hidden sm:block">
                                <h2 className="text-lg font-semibold text-slate-900">
                                    Doctors Dashboard
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Monitor patient vitals and respond to alerts
                                </p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-4 lg:p-6">{children}</main>
            </div>
        </div>
    );
}