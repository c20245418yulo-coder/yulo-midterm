import { PropertyImage } from '@/components/property-image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Building2, Eye, Plus, Search, UserRound } from 'lucide-react';

interface PropertyRecord {
    id: number;
    property_code: string;
    property_type: string;
    listing_price: number | string | null;
    image_path?: string | null;
    viewing_count?: number | null;
    agent?: {
        agent_name?: string;
    } | null;
}

interface PropertiesPageProps {
    properties?: PaginatedProperties | PropertyRecord[];
    filters?: {
        search?: string;
    };
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedProperties {
    data?: PropertyRecord[];
    total?: number;
    links?: PaginationLink[];
}

const currencyFormatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

export default function PropertiesIndexPage({ properties = [], filters }: PropertiesPageProps) {
    const rows = Array.isArray(properties) ? properties : (properties?.data ?? []);
    const total = Array.isArray(properties) ? rows.length : (properties?.total ?? rows.length);
    const paginationLinks = Array.isArray(properties) ? [] : (properties?.links ?? []);

    return (
        <AppLayout breadcrumbs={[{ title: 'Properties', href: '/properties' }]}>
            <Head title="Properties" />

            <div className="space-y-6 p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="mb-1 text-xs font-bold tracking-[0.18em] text-emerald-700 uppercase">Your portfolio</p>
                        <h1 className="text-3xl font-bold tracking-tight text-emerald-950 dark:text-white">Property listings</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Browse and manage homes, apartments, and commercial spaces.</p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <form action={route('properties.index')} method="get" className="flex gap-2">
                            <Input
                                type="search"
                                name="search"
                                defaultValue={filters?.search ?? ''}
                                placeholder="Search code or type"
                                aria-label="Search property listings"
                                className="w-full sm:w-56"
                            />
                            <Button type="submit" variant="outline" aria-label="Search properties">
                                <Search />
                            </Button>
                        </form>
                        <Button asChild className="bg-emerald-700 hover:bg-emerald-800">
                            <Link href={route('properties.create')}>
                                <Plus /> Add property
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold">Available properties</h2>
                        <p className="text-muted-foreground text-sm">{total} listings in your portfolio</p>
                    </div>
                </div>

                {rows.length > 0 ? (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {rows.map((property) => (
                            <Card
                                key={property.id}
                                className="group overflow-hidden border-emerald-100/80 py-0 transition-shadow hover:shadow-lg hover:shadow-emerald-950/5"
                            >
                                <Link href={route('properties.show', property.id)} className="block">
                                    <div className="relative">
                                        <PropertyImage
                                            imagePath={property.image_path}
                                            propertyType={property.property_type}
                                            alt={`${property.property_type} listing ${property.property_code}`}
                                            className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                        />
                                        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
                                            {property.property_type}
                                        </span>
                                    </div>
                                    <CardHeader className="gap-1 px-4 pb-0">
                                        <CardDescription className="font-medium tracking-wide uppercase">{property.property_code}</CardDescription>
                                        <CardTitle className="text-xl text-emerald-950 dark:text-white">
                                            {property.listing_price !== null && property.listing_price !== undefined
                                                ? currencyFormatter.format(Number(property.listing_price))
                                                : 'Price on request'}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="px-4 pb-4">
                                        <div className="text-muted-foreground mt-3 flex items-center justify-between border-t border-emerald-100 pt-3 text-sm">
                                            <span className="flex min-w-0 items-center gap-1.5 truncate">
                                                <UserRound className="size-4 shrink-0 text-emerald-700" />
                                                <span className="truncate">{property.agent?.agent_name ?? 'Agent not assigned'}</span>
                                            </span>
                                            <span className="flex shrink-0 items-center gap-1.5">
                                                <Eye className="size-4 text-emerald-700" />
                                                {property.viewing_count ?? 0}
                                            </span>
                                        </div>
                                        <div className="mt-3 flex items-center justify-end gap-1 text-sm font-semibold text-emerald-700">
                                            View listing <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                                        </div>
                                    </CardContent>
                                </Link>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card className="border-dashed border-emerald-200">
                        <CardContent className="flex flex-col items-center py-14 text-center">
                            <div className="flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                                <Building2 />
                            </div>
                            <CardTitle className="mt-4">No property listings yet</CardTitle>
                            <CardDescription className="mt-1">Add your first listing to see it here.</CardDescription>
                            <Button asChild className="mt-5 bg-emerald-700 hover:bg-emerald-800">
                                <Link href={route('properties.create')}>
                                    <Plus /> Add property
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {paginationLinks.length > 3 && (
                    <nav className="flex flex-wrap justify-center gap-2" aria-label="Property pages">
                        {paginationLinks.map((link, index) => {
                            const label = link.label.includes('Previous')
                                ? 'Previous'
                                : link.label.includes('Next')
                                  ? 'Next'
                                  : link.label.replace(/<[^>]*>/g, '');

                            return link.url ? (
                                <Link
                                    key={`${index}-${label}`}
                                    href={link.url}
                                    preserveScroll
                                    className={`rounded-md border px-3 py-2 text-sm ${
                                        link.active
                                            ? 'border-emerald-700 bg-emerald-700 text-white'
                                            : 'border-border bg-background text-foreground hover:bg-emerald-50'
                                    }`}
                                >
                                    {label}
                                </Link>
                            ) : (
                                <span key={`${index}-${label}`} className="text-muted-foreground rounded-md border px-3 py-2 text-sm opacity-60">
                                    {label}
                                </span>
                            );
                        })}
                    </nav>
                )}
            </div>
        </AppLayout>
    );
}
