# Real Estate Property Listing & Viewing Schedule System

Property listings and viewing appointments built with Laravel, Inertia.js, React, TypeScript, and Tailwind CSS.

## Property images

Bundled sample listing photos are stored in `public/images/properties/` as optimized WebP images, each under 2 MB, and selected by property type when a listing has no uploaded photo. Property photo uploads accept WebP files up to 2 MB and are stored on Laravel's public disk.

After setup, expose uploaded photos with:

```sh
php artisan storage:link
```

## Deploying to Railway

The repository includes a Railway build and start configuration. It builds the
frontend assets, clears Laravel's configuration cache, runs database
migrations, and starts Laravel on Railway's assigned port. Set
`APP_ENV=production`, `APP_DEBUG=false`, and the deployed `APP_URL` in the app
service's variables. Generate an `APP_KEY` locally:

```sh
php artisan key:generate --show
```

Add the generated key as `APP_KEY`. In the Railway app service, set
`DB_CONNECTION=mysql` and reference the MySQL service variables:

```text
MYSQLHOST=${{MySQL.MYSQLHOST}}
MYSQLPORT=${{MySQL.MYSQLPORT}}
MYSQLDATABASE=${{MySQL.MYSQLDATABASE}}
MYSQLUSER=${{MySQL.MYSQLUSER}}
MYSQLPASSWORD=${{MySQL.MYSQLPASSWORD}}
MYSQL_URL=${{MySQL.MYSQL_URL}}
```

Replace `MySQL` with the exact name of your Railway database service. These
Railway variables take precedence over local `DB_HOST` defaults such as
`127.0.0.1`. `MYSQL_URL` takes precedence over individual settings. If
`MYSQLHOST` is set without `MYSQL_URL`, the Railway `MYSQL*` values are used
instead of `DB_URL` or `DATABASE_URL`. Without Railway variables, Laravel uses
`DATABASE_URL` or `DB_URL` as a connection URL, which overrides individual
`DB_*` values.