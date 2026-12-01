<div align="center">
<img src=".readme/Logo.svg" width="100" height="100" alt="Bitmagnet-Next-Web" />

<h1>Bitmagnet-Next-Web</h1>

[English](./README.md) / 中文文档

更现代的磁力搜索网站程序，使用 [Next.js 14](https://nextjs.org/docs/getting-started) + [NextUI v2](https://nextui.org/) 开发，后端使用 [Bitmagnet](https://github.com/bitmagnet-io/bitmagnet)

![Index](.readme/zh_Index.jpg)
![Search](.readme/zh_Search.jpg)

</div>

## 部署说明

### 容器部署

最方便的部署方式是用 Docker Compose，参考 [docker-compose.yml](./docker-compose.yml) 配置

在 Compose 文件所在目录的 `.env` 中设置 `SITE_NAME="我的磁力搜索"`，再运行 `docker compose up -d` 创建或更新容器。网站名显示在首页和浏览器标签页中。留空时使用 `Bitmagnet Next Web`。

GitHub Actions 配置为在推送到 `main` 后发布 `ghcr.io/jkjoy/bitmagnet-next-web:latest`。推送 `v1.0.0` 这类版本标签会发布同名镜像标签。镜像支持 Linux amd64 和 arm64。更新现有部署时，先运行 `docker compose pull bitmagnet-next-web`，再运行 `docker compose up -d`。

#### 广告位配置

##### Google AdSense

在 AdSense 后台创建响应式展示广告单元，把发布商 ID 和各广告单元的数字 ID 写入 Compose 文件同目录的 `.env`。

```dotenv
ADSENSE_CLIENT=ca-pub-1234567890123456
ADSENSE_HOME_SLOT=1234567890
ADSENSE_SEARCH_SLOT=2345678901
ADSENSE_DETAIL_SLOT=3456789012
```

留空某个广告单元 ID，该页面就不会加载 AdSense 广告位。同一广告位同时配置了自定义赞助广告时，优先显示自定义广告。使用 Compose 时运行 `docker compose up -d bitmagnet-next-web` 应用配置。用 `docker run` 启动时也可通过 `--env-file` 传入这些变量。

配置发布商 ID 后，网站会输出 Google 验证元标签，并在 `/ads.txt` 提供对应的 Google 授权记录。把站点域名添加到 AdSense 后台，完成验证并申请审核，审核通过后由 Google 投放。 [AdSense 站点设置](https://support.google.com/adsense/answer/7584263?hl=zh-Hans)

##### 自定义赞助广告

在 Compose 文件同目录的 `.env` 中设置 `ADS_CONFIG`。将 JSON 写在一行，并用单引号括住。

```dotenv
ADS_CONFIG='{"home":{"title":"首页赞助商","url":"https://example.com/home","description":"访问赞助商网站","imageUrl":"https://example.com/banner.png"},"search":{"title":"搜索页赞助商","url":"https://example.com/search"},"detail":{"title":"详情页赞助商","url":"https://example.com/detail","enabled":false}}'
```

`home` 位于首页搜索框下方，`search` 位于搜索结果上方，`detail` 位于资源详情上方。每个广告位必填 `title`（标题）和 `url`（跳转链接），可选 `description`（说明）和 `imageUrl`（图片链接）。链接使用 HTTP(S)。从 `ADS_CONFIG` 删掉某个广告位，或把它的 `enabled` 设为 `false`，即可关闭该广告位的自定义赞助广告。

保存后运行 `docker compose up -d bitmagnet-next-web`。如果使用 `docker run`，在启动命令中加入 `-e 'ADS_CONFIG={"home":{"title":"首页赞助商","url":"https://example.com/home"}}'`。

#### 使用 docker run 运行

如果不使用 Docker Compose，可以使用以下命令分别运行各个容器：

1. 运行 PostgreSQL 容器：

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

2. 运行 Bitmagnet 容器：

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

3. 运行 Bitmagnet-Next-Web 容器：

```bash
docker run -d \
  --name bitmagnet-next-web \
  --link bitmagnet-postgres:postgres \
  -p 3000:3000 \
  -e POSTGRES_DB_URL=postgres://postgres:postgres@postgres:5432/bitmagnet \
  -e 'SITE_NAME=我的磁力搜索' \
  ghcr.io/jkjoy/bitmagnet-next-web:latest
```

### 全文搜索优化

搜索能力依赖 `torrents.name` 和 `torrent_files.path` 两列数据，原版 Bitmagnet 未对此建立索引，建议先建立索引提升查询效率：

```sql
create extension pg_trgm; -- 启用 pg_trgm 扩展

-- 对 `torrents.name` 和 `torrent_files.path` 建立索引
CREATE INDEX idx_torrents_name_1 ON torrents USING gin (name gin_trgm_ops);
CREATE INDEX idx_torrent_files_path_1 ON torrent_files USING gin (path gin_trgm_ops);
```

## 开发指引

开发之前，需要先在项目根目录创建一个 `.env.local` 文件，并填写环境变量：

```bash
# .env.local
POSTGRES_DB_URL=postgres://postgres:postgres@localhost:5432/bitmagnet
```

推荐使用 `pnpm` 作为包管理器

### 安装依赖

```bash
pnpm install
```

### 开发环境运行

```bash
pnpm run dev
```

### 打包 & 部署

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

## 免责声明

- 本程序为免费开源项目，旨在方便对 Bitmagnet 程序的索引数据进行检索和重新排版，以及学习 Next.js 开发，本程序不涉及采集、存储和下载功能；
- 本程序仅用于学习和研究，不得用于商业用途，使用时请遵守相关法律法规，不得侵犯任何第三方的知识产权；
- 本程序不提供任何支持或保证，由使用者自身滥用本程序导致的一切后果均由使用者自行承担。使用者对本程序的使用即表示接受并同意本声明。
