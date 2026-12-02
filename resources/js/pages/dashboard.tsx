import { PropertyImage } from '@/components/property-image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Building2, CalendarCheck, CalendarDays, Clock3, Plus } from 'lucide-react';

interface DashboardProperty {
    id: number;
    property_code: string;
    property_type: string;
    listing_price: string | number;
    image_path?: string | null;
    agent?: { agent_name: string } | null;
}

interface DashboardAppointment {
    id: number;
    viewing_date: string;
    viewing_time: string;
    viewing_status: string;
    client?: { client_name: string } | null;
    property?: { property_code: string } | null;
    agent?: { agent_name: string } | null;
}

interface DashboardProps {
    propertyCount: number;
    appointmentCount: number;
    recentProperties: DashboardProperty[];
    recentAppointments: DashboardAppointment[];
}

const currencyFormatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
});

function formatTime(value?: string | null): string {
    if (!value) {
        return '—';
    }

    const timeMatch = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?/);
    if (!timeMatch) {
        return value;
    }

    const hours = Number(timeMatch[1]);
    const minutes = timeMatch[2];

    if (hours < 0 || hours > 23) {
        return value;
    }

    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;

    return `${displayHours}:${minutes} ${period}`;
}

function formatDate(value?: string | null): string {
    if (!value) {
        return '—';
    }

    const [year, month, day] = value.slice(0, 10).split('-').map(Number);
    if (!year || !month || !day) {
        return value;
    }

    return new Intl.DateTimeFormat('en-PH', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, day)));
}

function statusStyles(status: string): string {
    if (status === 'Scheduled') {
        return 'bg-amber-50 text-amber-800 ring-amber-200';
    }

    if (status === 'Completed') {
        return 'bg-emerald-50 text-emerald-800 ring-emerald-200';
    }

    if (status === 'Cancelled') {
        return 'bg-rose-50 text-rose-800 ring-rose-200';
    }

    return 'bg-muted text-muted-foreground ring-border';
}

export default function Dashboard({ propertyCount, appointmentCount, recentProperties, recentAppointments }: DashboardProps) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Dashboard', href: '/dashboard' }]}>
            <Head title="Dashboard" />

            <div className="space-y-7 p-4 md:p-8">
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 px-6 py-7 text-white shadow-lg shadow-emerald-950/10 md:px-9 md:py-9">
                    <div className="pointer-events-none absolute -top-24 -right-12 size-72 rounded-full bg-emerald-300/10 blur-3xl" />
                    <div className="pointer-events-none absolute right-40 -bottom-36 size-72 rounded-full bg-teal-300/10 blur-3xl" />
                    <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                        <div className="max-w-2xl">
                            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-emerald-200 uppercase">Property management</p>
                            <h1 className="text-3xl leading-tight font-semibold tracking-tight md:text-4xl">Your real estate workspace</h1>
                            <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50/75 md:text-base">
                                Keep your property portfolio organized and every viewing on schedule.
                            </p>
                        </div>
                        <Button asChild className="shrink-0 bg-white text-emerald-950 hover:bg-emerald-50">
                            <Link href={route('properties.create')}>
                                <Plus /> Add a property
                            </Link>
                        </Button>
                    </div>
                </section>

                <section className="grid gap-4 md:grid-cols-2" aria-label="Portfolio summary">
                    <Card className="border-emerald-100/80 shadow-sm">
                        <CardContent className="flex items-center justify-between gap-4 p-5 md:p-6">
                            <div>
                                <p className="text-muted-foreground text-sm font-medium">Total properties</p>
                                <p className="mt-2 text-4xl font-semibold tracking-tight text-emerald-950 dark:text-white">{propertyCount}</p>
                                <Link
                                    href={route('properties.index')}
                                    className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:text-emerald-950 dark:text-emerald-300"
                                >
                                    Browse listings <ArrowRight className="size-4" />
                                </Link>
                            </div>
                            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100">
                                <Building2 className="size-6" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-sky-100/80 shadow-sm">
                        <CardContent className="flex items-center justify-between gap-4 p-5 md:p-6">
                            <div>
                                <p className="text-muted-foreground text-sm font-medium">Viewing appointments</p>
                                <p className="mt-2 text-4xl font-semibold tracking-tight text-sky-950 dark:text-white">{appointmentCount}</p>
                                <Link
                                    href={route('viewing-appointments.index')}
                                    className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-sky-800 hover:text-sky-950 dark:text-sky-300"
                                >
                                    Manage schedule <ArrowRight className="size-4" />
                                </Link>
                            </div>
                            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-800 ring-1 ring-sky-100">
                                <CalendarCheck className="size-6" />
                            </div>
                        </CardContent>
                    </Card>
                </section>

                <div className="grid items-start gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                    <section className="space-y-4">
                        <div className="flex items-end justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.16em] text-emerald-700 uppercase">Portfolio</p>
                                <h2 className="mt-1 text-xl font-semibold tracking-tight text-emerald-950 dark:text-white">Recent properties</h2>
                            </div>
                            <Button size="sm" variant="ghost" asChild className="text-emerald-800 hover:text-emerald-950">
                                <Link href={route('properties.index')}>
                                    View all <ArrowRight />
                                </Link>
                            </Button>
                        </div>

                        <Card className="overflow-hidden border-emerald-100/80 shadow-sm">
                            {recentProperties.length ? (
                                <div className="divide-border divide-y">
                                    {recentProperties.map((property) => (
                                        <Link
                                            key={property.id}
                                            href={route('properties.show', property.id)}
                                            className="group flex items-center gap-4 p-4 transition-colors hover:bg-emerald-50/50 md:p-5"
                                        >
                                            <PropertyImage
                                                imagePath={property.image_path}
                                                propertyType={property.property_type}
                                                alt={`${property.property_type} listing ${property.property_code}`}
                                                className="h-20 w-28 shrink-0 rounded-xl bg-emerald-50 object-cover"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="text-foreground truncate text-sm font-semibold">
                                                    {property.property_code}
                                                    <span className="text-muted-foreground px-1.5 font-normal">·</span>
                                                    <span className="text-muted-foreground font-medium">{property.property_type}</span>
                                                </p>
                                                <p className="mt-1 text-base font-semibold text-emerald-900 dark:text-emerald-200">
                                                    {currencyFormatter.format(Number(property.listing_price))}
                                                </p>
                                                <p className="text-muted-foreground mt-1 truncate text-xs">
                                                    {property.agent?.agent_name ?? 'Agent not assigned'}
                                                </p>
                                            </div>
                                            <ArrowRight className="text-muted-foreground size-4 shrink-0 transition-transform group-hover:translate-x-1 group-hover:text-emerald-800" />
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <CardContent className="flex flex-col items-center px-6 py-12 text-center">
                                    <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
                                        <Building2 className="size-6" />
                                    </div>
                                    <CardTitle className="mt-4 text-base">Your portfolio starts here</CardTitle>
                                    <CardDescription className="mt-1">Add a property to see your listings at a glance.</CardDescription>
                                    <Button asChild className="mt-5 bg-emerald-800 hover:bg-emerald-900">
                                        <Link href={route('properties.create')}>
                                            <Plus /> Add a property
                                        </Link>
                                    </Button>
                                </CardContent>
                            )}
                        </Card>
                    </section>

                    <section className="space-y-4">
                        <div className="flex items-end justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.16em] text-sky-700 uppercase">Client viewings</p>
                                <h2 className="mt-1 text-xl font-semibold tracking-tight text-emerald-950 dark:text-white">Recent appointments</h2>
                            </div>
                            <Button size="sm" variant="ghost" asChild className="text-sky-800 hover:text-sky-950">
                                <Link href={route('viewing-appointments.index')}>
                                    View schedule <ArrowRight />
                                </Link>
                            </Button>
                        </div>

                        <Card className="border-slate-200/80 shadow-sm">
                            <CardHeader className="border-border border-b px-5 py-4">
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <CalendarDays className="size-4 text-sky-700" />
                                    Viewing schedule
                                </CardTitle>
                                <CardDescription>Latest appointments recorded in the system.</CardDescription>
                            </CardHeader>
                            {recentAppointments.length ? (
                                <CardContent className="divide-border divide-y px-5 py-0">
                                    {recentAppointments.map((appointment) => (
                                        <div key={appointment.id} className="py-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold">
                                                        {appointment.client?.client_name ?? 'Client not assigned'}
                                                    </p>
                                                    <p className="text-muted-foreground mt-1 text-xs">
                                                        {appointment.property?.property_code ?? 'Property not assigned'}
                                                        {appointment.agent?.agent_name ? ` · ${appointment.agent.agent_name}` : ''}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${statusStyles(appointment.viewing_status)}`}
                                                >
                                                    {appointment.viewing_status === 'Scheduled' ? 'Pending' : appointment.viewing_status}
                                                </span>
                                            </div>
                                            <div className="text-muted-foreground mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <CalendarDays className="size-3.5 text-sky-700" />
                                                    {formatDate(appointment.viewing_date)}
                                                </span>
                                                <span className="inline-flex items-center gap-1.5">
                                                    <Clock3 className="size-3.5 text-sky-700" />
                                                    {formatTime(appointment.viewing_time)}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            ) : (
                                <CardContent className="flex flex-col items-center px-6 py-12 text-center">
                                    <div className="flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-800">
                                        <CalendarDays className="size-6" />
                                    </div>
                                    <CardTitle className="mt-4 text-base">No appointments yet</CardTitle>
                                    <CardDescription className="mt-1">Schedule a viewing to keep your clients moving.</CardDescription>
                                </CardContent>
                            )}
                            <div className="border-border bg-muted/30 border-t px-5 py-3">
                                <Link
                                    href={route('viewing-appointments.create')}
                                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-800 hover:text-sky-950 dark:text-sky-300"
                                >
                                    <Plus className="size-4" /> Schedule a viewing
                                </Link>
                            </div>
                        </Card>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
