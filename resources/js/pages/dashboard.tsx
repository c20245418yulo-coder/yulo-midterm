import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

interface DashboardProperty {
    id: number;
    property_code: string;
    property_type: string;
    listing_price: string | number;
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

    const timeMatch = value.match(/^(\d{1,2}):(\d{2})(?:\:\d{2})?/);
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

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
                    <p className="text-sm text-muted-foreground">Overview of your properties and viewing appointments.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Total properties</CardDescription>
                            <CardTitle className="text-3xl">{propertyCount}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Button variant="link" className="h-auto p-0" asChild>
                                <Link href={route('properties.index')}>Browse properties</Link>
                            </Button>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardDescription>Total viewing appointments</CardDescription>
                            <CardTitle className="text-3xl">{appointmentCount}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Button variant="link" className="h-auto p-0" asChild>
                                <Link href={route('viewing-appointments.index')}>Browse appointments</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <div>
                            <CardTitle>Recent properties</CardTitle>
                            <CardDescription>The latest listings added to the system.</CardDescription>
                        </div>
                        <Button size="sm" asChild>
                            <Link href={route('properties.create')}>Add property</Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Agent</TableHead>
                                    <TableHead>Price</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentProperties.length ? (
                                    recentProperties.map((property) => (
                                        <TableRow key={property.id}>
                                            <TableCell className="font-medium">{property.property_code}</TableCell>
                                            <TableCell>{property.property_type}</TableCell>
                                            <TableCell>{property.agent?.agent_name ?? '—'}</TableCell>
                                            <TableCell>{currencyFormatter.format(Number(property.listing_price))}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-20 text-center text-muted-foreground">
                                            No properties yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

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
                                            <TableCell>{appointment.viewing_status === 'Scheduled' ? 'Pending' : appointment.viewing_status}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-20 text-center text-muted-foreground">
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
