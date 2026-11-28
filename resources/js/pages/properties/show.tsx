import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';

interface AgentOption {
    id: number;
    agent_name: string;
}

interface PropertyData {
    id: number;
    property_code: string;
    property_type: string;
    listing_price: number | string;
    agent_id: number | null;
    agent?: {
        id?: number;
        agent_name?: string;
    } | null;
}

interface PropertyShowProps {
    property: PropertyData;
    agents: AgentOption[];
    propertyTypes: string[];
}

const propertyTypePriceMap: Record<string, number> = {
    Condo: 350000,
    House: 550000,
    Apartment: 220000,
    Townhouse: 420000,
    Villa: 800000,
    Studio: 180000,
    Commercial: 950000,
};

export default function PropertyShowPage({ property, agents, propertyTypes }: PropertyShowProps) {
    const form = useForm({
        agent_id: property.agent_id ? String(property.agent_id) : '',
        property_code: property.property_code,
        property_type: property.property_type,
        listing_price: String(property.listing_price ?? ''),
    });

    function handlePropertyTypeChange(value: string) {
        const suggestedPrice = propertyTypePriceMap[value];

        form.setData({
            ...form.data,
            property_type: value,
            ...(suggestedPrice ? { listing_price: String(suggestedPrice) } : {}),
        });
    }

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.put(route('properties.update', property.id));
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Properties', href: '/properties' },
                { title: property.property_code, href: `/properties/${property.id}` },
            ]}
        >
            <Head title={property.property_code} />

            <div className="mx-auto w-full max-w-2xl p-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Property details</CardTitle>
                        <CardDescription>View and update the saved property information.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="property_code">Property code</Label>
                                <Input id="property_code" value={form.data.property_code} readOnly disabled className="bg-muted/40" />
                                <InputError message={form.errors.property_code} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="property_type">Property type</Label>
                                <Select value={form.data.property_type} onValueChange={handlePropertyTypeChange}>
                                    <SelectTrigger id="property_type" aria-label="Property type">
                                        <SelectValue placeholder="Choose a property type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {propertyTypes.map((propertyType) => (
                                            <SelectItem key={propertyType} value={propertyType}>
                                                {propertyType}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.property_type} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="listing_price">Listing price</Label>
                                <Input
                                    id="listing_price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.data.listing_price}
                                    onChange={(event) => form.setData('listing_price', event.target.value)}
                                    required
                                />
                                <InputError message={form.errors.listing_price} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="agent_id">Agent</Label>
                                <Select value={form.data.agent_id} onValueChange={(value) => form.setData('agent_id', value)}>
                                    <SelectTrigger id="agent_id" aria-label="Agent">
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

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" asChild>
                                    <Link href={route('properties.index')}>Back to list</Link>
                                </Button>
                                <Button type="submit" disabled={form.processing}>
                                    {form.processing ? 'Saving…' : 'Save changes'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
