import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Head, Link } from '@inertiajs/react';

interface PropertyRecord {
    id: number;
    property_code: string;
    property_type: string;
    listing_price: number | string | null;
    viewing_count?: number | null;
    agent?: {
        agent_name?: string;
    } | null;
}

interface PropertiesPageProps {
    properties?: {
        data?: PropertyRecord[];
        total?: number;
    } | PropertyRecord[];
}

const currencyFormatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

export default function PropertiesIndexPage({ properties = [] }: PropertiesPageProps) {
    const rows = Array.isArray(properties) ? properties : properties?.data ?? [];
    const total = Array.isArray(properties) ? rows.length : properties?.total ?? rows.length;

    return (
        <AppLayout breadcrumbs={[{ title: 'Properties', href: '/properties' }]}>
            <Head title="Properties" />

            <div className="space-y-4 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Properties</h1>
                        <p className="text-sm text-muted-foreground">Manage available listings and property performance.</p>
                    </div>

                    <Button asChild>
                        <Link href={route('properties.create')}>Add property</Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-2">
                        <div>
                            <CardTitle>Property list</CardTitle>
                            <CardDescription>{total} records found</CardDescription>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Agent</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Viewings</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {rows.length > 0 ? (
                                    rows.map((property) => (
                                        <TableRow key={property.id}>
                                            <TableCell className="font-medium">{property.property_code}</TableCell>
                                            <TableCell>{property.property_type}</TableCell>
                                            <TableCell>{property.agent?.agent_name ?? '—'}</TableCell>
                                            <TableCell>
                                                {property.listing_price !== null && property.listing_price !== undefined
                                                    ? currencyFormatter.format(Number(property.listing_price))
                                                    : '—'}
                                            </TableCell>
                                            <TableCell>{property.viewing_count ?? 0}</TableCell>
                                            <TableCell className="text-right">
                                                <Link href={route('properties.show', property.id)} className="text-sm font-medium text-primary hover:underline">
                                                    View
                                                </Link>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                            No properties available.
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
