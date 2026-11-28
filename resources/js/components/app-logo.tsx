import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
                <AppLogoIcon className="size-5" />
            </div>
            <div className="ml-1 hidden flex-1 text-left group-data-[collapsible=icon]:hidden sm:block">
                <span className="line-clamp-3 text-[11px] leading-4 font-bold text-emerald-950 dark:text-white">
                    Real Estate Property Listing &amp; Viewing Schedule System
                </span>
            </div>
        </>
    );
}
