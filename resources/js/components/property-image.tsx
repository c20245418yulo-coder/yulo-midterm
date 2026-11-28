interface PropertyImageProps {
    imagePath?: string | null;
    propertyType: string;
    alt: string;
    className?: string;
}

const sampleImages: Record<string, string> = {
    house: '/images/properties/house.webp',
    apartment: '/images/properties/apartment.webp',
    condo: '/images/properties/condo.webp',
    townhouse: '/images/properties/townhouse.webp',
    villa: '/images/properties/villa.webp',
    studio: '/images/properties/apartment.webp',
    commercial: '/images/properties/commercial.webp',
};

function getImageSource(imagePath: string | null | undefined, propertyType: string) {
    if (imagePath && /\.(webp|avif)$/i.test(imagePath)) {
        return `/storage/${imagePath}`;
    }

    return sampleImages[propertyType.toLowerCase()] ?? sampleImages.house;
}

export function PropertyImage({ imagePath, propertyType, alt, className }: PropertyImageProps) {
    return <img src={getImageSource(imagePath, propertyType)} alt={alt} loading="lazy" decoding="async" className={className} />;
}
