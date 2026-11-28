import { PropertyImage } from '@/components/property-image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { Building2, CalendarCheck, Plus } from 'lucide-react';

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

export default function Dashboard({ propertyCount, appointmentCount, recentProperties, recentAppointments }: DashboardProps) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Dashboard', href: '/dashboard' }]}>
            <Head title="Dashboard" />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="mb-1 text-xs font-bold tracking-[0.18em] text-emerald-700 uppercase">Property overview</p>
                        <h1 className="text-3xl font-bold tracking-tight text-emerald-950 dark:text-white">Dashboard</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Manage listings and viewing schedules from one place.</p>
                    </div>
                    <Button asChild className="bg-emerald-700 hover:bg-emerald-800">
                        <Link href={route('properties.create')}>
                            <Plus /> Add property
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Card className="border-emerald-100 bg-gradient-to-br from-white to-emerald-50/70">
                        <CardHeader className="flex-row items-center justify-between pb-2">
                            <div>
                                <CardDescription>Total properties</CardDescription>
                                <CardTitle className="mt-1 text-4xl text-emerald-950">{propertyCount}</CardTitle>
                            </div>
                            <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                                <Building2 />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Button variant="link" className="h-auto p-0" asChild>
                                <Link href={route('properties.index')}>Browse properties</Link>
                            </Button>
                        </CardContent>
                    </Card>
                    <Card className="border-sky-100 bg-gradient-to-br from-white to-sky-50/70">
                        <CardHeader className="flex-row items-center justify-between pb-2">
                            <div>
                                <CardDescription>Total viewing appointments</CardDescription>
                                <CardTitle className="mt-1 text-4xl text-sky-950">{appointmentCount}</CardTitle>
                            </div>
                            <div className="flex size-12 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                                <CalendarCheck />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Button variant="link" className="h-auto p-0" asChild>
                                <Link href={route('viewing-appointments.index')}>Browse appointments</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <section className="space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-xl font-semibold text-emerald-950 dark:text-white">Recent properties</h2>
                            <p className="text-muted-foreground text-sm">The latest listings added to the system.</p>
                        </div>
                        <Button size="sm" variant="outline" asChild>
                            <Link href={route('properties.index')}>View all properties</Link>
                        </Button>
                    </div>
                    {recentProperties.length ? (
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {recentProperties.map((property) => (
                                <Card
                                    key={property.id}
                                    className="group overflow-hidden border-emerald-100/80 py-0 transition-shadow hover:shadow-lg hover:shadow-emerald-950/5"
                                >
                                    <Link href={route('properties.show', property.id)} className="block">
                                        <PropertyImage
                                            imagePath={property.image_path}
                                            propertyType={property.property_type}
                                            alt={`${property.property_type} listing ${property.property_code}`}
                                            className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                        />
                                        <CardHeader className="gap-1 px-4 pb-0">
                                            <CardDescription>
                                                {property.property_code} · {property.property_type}
                                            </CardDescription>
                                            <CardTitle className="text-lg text-emerald-950 dark:text-white">
                                                {currencyFormatter.format(Number(property.listing_price))}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="px-4 pb-4">
                                            <p className="text-muted-foreground mt-2 truncate text-sm">
                                                {property.agent?.agent_name ?? 'Agent not assigned'}
                                            </p>
                                        </CardContent>
                                    </Link>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <Card className="border-dashed border-emerald-200">
                            <CardContent className="flex flex-col items-center py-10 text-center">
                                <Building2 className="size-8 text-emerald-700" />
                                <p className="mt-3 font-medium">No properties listed yet</p>
                                <p className="text-muted-foreground mt-1 text-sm">Add a property to start building your portfolio.</p>
                            </CardContent>
                        </Card>
                    )}
                </section>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <div>
                            <CardTitle>Recent viewing appointments</CardTitle>
                            <CardDescription>The latest scheduled property viewings.</CardDescription>
                        </div>
                        <Button size="sm" asChild>
                            <Link href={route('viewing-appointments.create')}>New appointment</Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Property</TableHead>
                                    <TableHead>Agent</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Time</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentAppointments.length ? (
                                    recentAppointments.map((appointment) => (
                                        <TableRow key={appointment.id}>
                                            <TableCell>{appointment.client?.client_name ?? '—'}</TableCell>
                                            <TableCell>{appointment.property?.property_code ?? '—'}</TableCell>
                                            <TableCell>{appointment.agent?.agent_name ?? '—'}</TableCell>
                                            <TableCell>{appointment.viewing_date}</TableCell>
                                            <TableCell>{formatTime(appointment.viewing_time)}</TableCell>
                                            <TableCell>
                                                {appointment.viewing_status === 'Scheduled' ? 'Pending' : appointment.viewing_status}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-muted-foreground h-20 text-center">
                                            No viewing appointments yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
