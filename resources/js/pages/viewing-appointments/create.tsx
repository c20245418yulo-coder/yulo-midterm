import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { format } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import { useState } from 'react';

interface Option {
    id: number;
    client_name?: string;
    property_code?: string;
    property_type?: string;
    agent_name?: string;
}

interface CreateAppointmentProps {
    clients: Option[];
    properties: Option[];
    agents: Option[];
}

export default function CreateViewingAppointmentPage({ clients, properties, agents }: CreateAppointmentProps) {
    const form = useForm({
        client_id: '',
        property_id: '',
        agent_id: '',
        viewing_date: '',
        viewing_time: '',
        viewing_status: 'Pending',
    });

    const [calendarOpen, setCalendarOpen] = useState(false);
    const manilaDateParts = new Intl.DateTimeFormat('en', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    })
        .formatToParts(new Date())
        .reduce<Record<string, string>>((parts, part) => {
            if (part.type !== 'literal') {
                parts[part.type] = part.value;
            }

            return parts;
        }, {});
    const minimumDate = new Date(Number(manilaDateParts.year), Number(manilaDateParts.month) - 1, Number(manilaDateParts.day));
    const selectedDate = form.data.viewing_date
        ? (() => {
              const [year, month, day] = form.data.viewing_date.split('-').map(Number);
              return new Date(year, month - 1, day);
          })()
        : undefined;

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(route('viewing-appointments.store'));
    }

    const canCreateAppointment = clients.length > 0 && properties.length > 0 && agents.length > 0;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Viewing appointments', href: '/viewing-appointments' },
                { title: 'Create', href: '/viewing-appointments/create' },
            ]}
        >
            <Head title="Create viewing appointment" />

            <div className="mx-auto w-full max-w-2xl p-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Schedule a viewing</CardTitle>
                        <CardDescription>Choose a client, property, agent, and appointment time.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-5">
                            <div className="space-y-2">
                                <Label>Client</Label>
                                <Select value={form.data.client_id} onValueChange={(value) => form.setData('client_id', value)}>
                                    <SelectTrigger aria-label="Client">
                                        <SelectValue placeholder="Choose a client" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {clients.map((client) => (
                                            <SelectItem key={client.id} value={String(client.id)}>
                                                {client.client_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.client_id} />
                            </div>

                            <div className="space-y-2">
                                <Label>Property</Label>
                                <Select value={form.data.property_id} onValueChange={(value) => form.setData('property_id', value)}>
                                    <SelectTrigger aria-label="Property">
                                        <SelectValue placeholder="Choose a property" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {properties.map((property) => (
                                            <SelectItem key={property.id} value={String(property.id)}>
                                                {property.property_code} — {property.property_type}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.property_id} />
                            </div>

                            <div className="space-y-2">
                                <Label>Agent</Label>
                                <Select value={form.data.agent_id} onValueChange={(value) => form.setData('agent_id', value)}>
                                    <SelectTrigger aria-label="Agent">
                                        <SelectValue placeholder="Choose an agent" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {agents.map((agent) => (
                                            <SelectItem key={agent.id} value={String(agent.id)}>
                                                {agent.agent_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.agent_id} />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="viewing_date">Date</Label>
                                    <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="viewing_date"
                                                type="button"
                                                variant="outline"
                                                className="w-full justify-start text-left font-normal"
                                                aria-label="Choose appointment date"
                                            >
                                                <CalendarDays className="text-muted-foreground" />
                                                {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'Choose a date'}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={selectedDate}
                                                onSelect={(date) => {
                                                    if (!date) {
                                                        return;
                                                    }

                                                    const year = date.getFullYear();
                                                    const month = String(date.getMonth() + 1).padStart(2, '0');
                                                    const day = String(date.getDate()).padStart(2, '0');
                                                    form.setData('viewing_date', `${year}-${month}-${day}`);
                                                    setCalendarOpen(false);
                                                }}
                                                disabled={{ before: minimumDate }}
                                                autoFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <InputError message={form.errors.viewing_date} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="viewing_time">Time</Label>
                                    <Input
                                        id="viewing_time"
                                        type="time"
                                        value={form.data.viewing_time}
                                        onChange={(event) => form.setData('viewing_time', event.target.value)}
                                        required
                                    />
                                    <InputError message={form.errors.viewing_time} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select value={form.data.viewing_status} onValueChange={(value) => form.setData('viewing_status', value)}>
                                    <SelectTrigger aria-label="Status">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Pending">Pending</SelectItem>
                                        <SelectItem value="Confirmed">Confirmed</SelectItem>
                                        <SelectItem value="Completed">Completed</SelectItem>
                                        <SelectItem value="Cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.viewing_status} />
                            </div>

                            {!canCreateAppointment && (
                                <p className="text-destructive text-sm">Add at least one client, property, and agent before scheduling a viewing.</p>
                            )}

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" asChild>
                                    <Link href={route('viewing-appointments.index')}>Cancel</Link>
                                </Button>
                                <Button type="submit" disabled={form.processing || !canCreateAppointment}>
                                    {form.processing ? 'Saving…' : 'Schedule viewing'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
