import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

interface AppointmentRecord {
    id: number;
    viewing_date?: string | null;
    viewing_time?: string | null;
    viewing_status?: string | null;
    client?: {
        client_name?: string;
    } | null;
    property?: {
        property_code?: string;
    } | null;
    agent?: {
        agent_name?: string;
    } | null;
}

interface AppointmentsPageProps {
    appointments?:
        | {
              data?: AppointmentRecord[];
              total?: number;
          }
        | AppointmentRecord[];
}

function formatPhilippineDate(value?: string | null): string {
    if (!value) {
        return '—';
    }

    const rawDate = value.includes('T') ? value.split('T')[0] : value;
    const [year, month, day] = rawDate.split('-').map(Number);

    if (!year || !month || !day) {
        return value;
    }

    const safeDate = new Date(Date.UTC(year, month - 1, day, 12));

    return new Intl.DateTimeFormat('en-PH', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(safeDate);
}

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

export default function ViewingAppointmentsIndexPage({ appointments = [] }: AppointmentsPageProps) {
    const rows = Array.isArray(appointments) ? appointments : (appointments?.data ?? []);
    const total = Array.isArray(appointments) ? rows.length : (appointments?.total ?? rows.length);

    return (
        <AppLayout breadcrumbs={[{ title: 'Viewing appointments', href: '/viewing-appointments' }]}>
            <Head title="Viewing appointments" />

            <div className="space-y-4 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Viewing appointments</h1>
                        <p className="text-muted-foreground text-sm">Track scheduled showings and appointment outcomes.</p>
                    </div>

                    <Button asChild>
                        <Link href={route('viewing-appointments.create')}>New appointment</Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-2">
                        <div>
                            <CardTitle>Appointments</CardTitle>
                            <CardDescription>{total} records found</CardDescription>
                        </div>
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
                                {rows.length > 0 ? (
                                    rows.map((appointment) => (
                                        <TableRow key={appointment.id}>
                                            <TableCell>{appointment.client?.client_name ?? '—'}</TableCell>
                                            <TableCell>{appointment.property?.property_code ?? '—'}</TableCell>
                                            <TableCell>{appointment.agent?.agent_name ?? '—'}</TableCell>
                                            <TableCell>{formatPhilippineDate(appointment.viewing_date)}</TableCell>
                                            <TableCell>{formatTime(appointment.viewing_time)}</TableCell>
                                            <TableCell>
                                                <span className="bg-muted text-foreground inline-flex rounded-full px-2.5 py-1 text-xs font-medium">
                                                    {appointment.viewing_status === 'Scheduled'
                                                        ? 'Pending'
                                                        : (appointment.viewing_status ?? 'Pending')}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                                            No viewing appointments scheduled.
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
