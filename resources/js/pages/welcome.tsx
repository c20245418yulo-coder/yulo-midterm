import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Building2, CalendarDays, ShieldCheck } from 'lucide-react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Welcome" />
            <main className="min-h-screen bg-[linear-gradient(135deg,#f7fbf9_0%,#eef7f3_55%,#e5f1eb_100%)] text-emerald-950">
                <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
                    <Link href={route('home')} className="flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-lg shadow-emerald-900/10">
                            <AppLogoIcon className="size-6" />
                        </span>
                        <span className="max-w-56 text-xs leading-4 font-semibold">Real Estate Property Listing &amp; Viewing Schedule System</span>
                    </Link>
                    <Button asChild>
                        <Link href={auth.user ? route('dashboard') : route('login')}>{auth.user ? 'Open Dashboard' : 'Sign In'}</Link>
                    </Button>
                </nav>

                <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-12 md:min-h-[650px] md:grid-cols-2">
                    <div>
                        <div className="mb-5 inline-flex items-center rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-xs font-bold tracking-[0.14em] text-emerald-700 uppercase">
                            Property management made simple
                        </div>
                        <h1 className="max-w-xl text-4xl leading-[1.05] font-bold tracking-tight md:text-6xl">
                            Real Estate Property Listing &amp; Viewing Schedule System
                        </h1>
                        <p className="mt-6 max-w-lg text-base leading-7 text-emerald-900/70 md:text-lg">
                            Organize property listings, manage assigned agents, and schedule client viewings in one professional system.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Button size="lg" asChild>
                                <Link href={auth.user ? route('properties.index') : route('login')}>Browse Properties</Link>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <Link href={auth.user ? route('viewing-appointments.index') : route('register')}>
                                    {auth.user ? 'Viewing Schedule' : 'Create Account'}
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-3xl bg-emerald-700 p-6 text-white shadow-xl shadow-emerald-900/15 sm:mt-12">
                            <Building2 className="size-8" />
                            <h2 className="mt-16 text-2xl font-bold">Property Listings</h2>
                            <p className="mt-2 text-sm text-emerald-50/80">Track property details, prices, types, agents, and photos.</p>
                        </div>
                        <div className="rounded-3xl border border-white bg-white/90 p-6 text-emerald-950 shadow-xl shadow-emerald-900/10">
                            <CalendarDays className="size-8 text-emerald-700" />
                            <h2 className="mt-16 text-2xl font-bold">Viewing Schedule</h2>
                            <p className="mt-2 text-sm text-emerald-900/60">Book and monitor client property appointments.</p>
                        </div>
                        <div className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-white/70 p-5 sm:col-span-2">
                            <ShieldCheck className="size-8 shrink-0 text-emerald-700" />
                            <div>
                                <p className="font-bold">Reliable property operations</p>
                                <p className="text-sm text-emerald-900/60">A focused workspace for everyday real estate management.</p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
