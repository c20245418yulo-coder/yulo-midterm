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

interface CreatePropertyProps {
    agents: AgentOption[];
    propertyTypes: string[];
    nextPropertyCode: string;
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

export default function CreatePropertyPage({ agents, propertyTypes, nextPropertyCode }: CreatePropertyProps) {
    const form = useForm({
        agent_id: '',
        property_code: nextPropertyCode,
        property_type: '',
        listing_price: '',
    });

    function handlePropertyTypeChange(value: string) {
        const suggestedPrice = propertyTypePriceMap[value];

        form.setData('property_type', value);
        if (suggestedPrice) {
            form.setData('listing_price', String(suggestedPrice));
        }
    }

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(route('properties.store'));
    }

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Properties', href: '/properties' },
                { title: 'Create', href: '/properties/create' },
            ]}
        >
            <Head title="Create property" />

            <div className="mx-auto w-full max-w-2xl p-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Add a property</CardTitle>
                        <CardDescription>Enter the listing details. It will appear in the properties list and dashboard.</CardDescription>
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

                            {agents.length === 0 && <p className="text-destructive text-sm">Create an agent before adding a property.</p>}

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" asChild>
                                    <Link href={route('properties.index')}>Cancel</Link>
                                </Button>
                                <Button type="submit" disabled={form.processing || agents.length === 0}>
                                    {form.processing ? 'Saving…' : 'Save property'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
