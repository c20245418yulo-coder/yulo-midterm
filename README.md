# Real Estate Property Listing & Viewing Schedule System

Property listings and viewing appointments built with Laravel, Inertia.js, React, TypeScript, and Tailwind CSS.

## Property images

Bundled sample listing photos are sourced from Unsplash, stored in `public/images/properties/` as optimized WebP files, and selected by property type when a listing has no uploaded photo. Property photo uploads accept WebP or AVIF files up to 5 MB and are stored on Laravel's public disk.

After setup, expose uploaded photos with:

```sh
php artisan storage:link
```