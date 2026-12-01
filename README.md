<div align="center">
<img src=".readme/Logo.svg" width="100" height="100" alt="Bitmagnet-Next-Web" />

<h1>Bitmagnet-Next-Web</h1>

English / [中文文档](./README_zh-CN.md)

A more modern magnet search website program, developed using [Next.js 14](https://nextjs.org/docs/getting-started) + [NextUI v2](https://nextui.org/), with the backend powered by [Bitmagnet](https://github.com/bitmagnet-io/bitmagnet).

![Index](.readme/en_Index.jpg)
![Search](.readme/en_Search.jpg)

</div>

## Deployment Instructions

### Container Deployment

The most convenient way to deploy is using Docker Compose. Refer to the [docker-compose.yml](./docker-compose.yml)

Set `SITE_NAME="My Magnet Search"` in the `.env` file next to the Compose file, then run `docker compose up -d` to create or update the container. The name appears on the home page and in browser tabs. The default is `Bitmagnet Next Web`.

GitHub Actions is configured to publish `ghcr.io/jkjoy/bitmagnet-next-web:latest` on pushes to `main`. Version tags such as `v1.0.0` publish an image with the same tag. The image supports Linux amd64 and arm64. To update an existing deployment, run `docker compose pull bitmagnet-next-web` followed by `docker compose up -d`.

### Advertising

#### Google AdSense

Create responsive Display ad units in AdSense and copy the publisher ID and the numeric ad unit IDs into the `.env` file next to `docker-compose.yml`.

```dotenv
ADSENSE_CLIENT=ca-pub-1234567890123456
ADSENSE_HOME_SLOT=1234567890
ADSENSE_SEARCH_SLOT=2345678901
ADSENSE_DETAIL_SLOT=3456789012
```

Leave a slot ID empty to skip AdSense on that page. A configured custom sponsor takes priority in the same placement. These variables also work with `docker run --env-file`. To apply them with Compose, run `docker compose up -d bitmagnet-next-web`.

Set the publisher ID before requesting a site review. The app adds the Google verification meta tag and serves the publisher's Google entry at `/ads.txt`. Add your domain in AdSense and verify it there. Google starts serving ads after the site is approved. [AdSense site setup](https://support.google.com/adsense/answer/7584263?hl=en)

#### Custom sponsor ads

Set `ADS_CONFIG` in the `.env` file next to the Compose file. Use a single line of JSON wrapped in single quotes.

```dotenv
ADS_CONFIG='{"home":{"title":"Home sponsor","url":"https://example.com/home","description":"Visit our sponsor","imageUrl":"https://example.com/banner.png"},"search":{"title":"Search sponsor","url":"https://example.com/search"},"detail":{"title":"Detail sponsor","url":"https://example.com/detail","enabled":false}}'
```

Use `home` below the home search box, `search` above the search results, and `detail` above the torrent details. Each placement requires `title` and `url`. The `description` and `imageUrl` fields are optional. Use HTTP(S) URLs. Remove a placement from `ADS_CONFIG` or set its `enabled` to `false` to disable its custom sponsor.

Apply the configuration with `docker compose up -d bitmagnet-next-web`. For `docker run`, add `-e 'ADS_CONFIG={"home":{"title":"Home sponsor","url":"https://example.com/home"}}'` to the container command.

### Running with docker run

If not using Docker Compose, you can run each container separately using the following commands:

1. Run the PostgreSQL container:

```bash
docker run -d \
  --name bitmagnet-postgres \
  -p 5432:5432 \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=bitmagnet \
  -e PGUSER=postgres \
  -v ./data/postgres:/var/lib/postgresql/data \
  --shm-size=1g \
  postgres:16-alpine
```

2. Run the Bitmagnet container:

```bash
docker run -d \
  --name bitmagnet \
  --link bitmagnet-postgres:postgres \
  -p 3333:3333 \
  -p 3334:3334/tcp \
  -p 3334:3334/udp \
  -e POSTGRES_HOST=postgres \
  -e POSTGRES_PASSWORD=postgres \
  ghcr.io/jkjoy/bitmagnet:latest \
  worker run --keys=http_server --keys=queue_server --keys=dht_crawler
```

3. Run the Bitmagnet-Next-Web container:

```bash
docker run -d \
  --name bitmagnet-next-web \
  --link bitmagnet-postgres:postgres \
  -p 3000:3000 \
  -e POSTGRES_DB_URL=postgres://postgres:postgres@postgres:5432/bitmagnet \
  -e 'SITE_NAME=My Magnet Search' \
  ghcr.io/jkjoy/bitmagnet-next-web:latest
```

### Full-Text Search Optimization

The search capability relies on the `torrents.name` and `torrent_files.path` columns. The original Bitmagnet does not index these columns, so it's recommended to create indexes to improve query efficiency:

```sql
create extension pg_trgm; -- Enable pg_trgm extension

-- Create indexes on `torrents.name` and `torrent_files.path`
CREATE INDEX idx_torrents_name_1 ON torrents USING gin (name gin_trgm_ops);
CREATE INDEX idx_torrent_files_path_1 ON torrent_files USING gin (path gin_trgm_ops);
```

## Development Guide

Before starting development, create a `.env.local` file in the project root directory and fill in the environment variables:

```bash
# .env.local
POSTGRES_DB_URL=postgres://postgres:postgres@localhost:5432/bitmagnet
```

It's recommended to use `pnpm` as the package manager.

### Install Dependencies

```bash
pnpm install
```

### Run Development Environment

```bash
pnpm run dev
```

### Build & Deploy

```bash
pnpm run build
pnpm run serve
```

## Credits

- [Bitmagnet](https://github.com/bitmagnet-io/bitmagnet)
- [Next.js](https://nextjs.org/)
- [NextUI](https://nextui.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Fluent Emoji](https://github.com/microsoft/fluentui-emoji)

## License

Licensed under the [MIT license](./LICENSE).
