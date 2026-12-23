# 发布部署规范

生产域名解析到 SSH 主机 `hk`（使用 `ssh hk` 连接）。`new-api` 服务及其 PostgreSQL、Redis 和 Caddy 运行在 `hk`；其他生产服务仍可能位于 `jp`。

未来 `new-api` 发布只部署到 SSH 主机 `hk`（使用 `ssh hk` 连接）。部署前必须核实服务配置、运行架构、路径、代理、数据库和可用空间，并据此调整下列命令。发布时不备份数据库，但应保留程序和静态文件的回滚备份。部署不得覆盖配置、数据或日志目录。

`hk` 使用 systemd 运行 `/opt/newapi/bin/new-api`，工作目录为 `/opt/newapi/data`，日志位于 `/opt/newapi/logs`，配置和密钥保存在 `/opt/newapi/.env`。Caddy 为 `ai.ajamgo.com` 提供 `/opt/newapi/web` 静态文件，并将 API 请求转发到 `127.0.0.1:3003`。业务库 `new_api` 和日志库 `new_api_logs` 使用本机 PostgreSQL；Redis 和数据库是独立服务。

`/magpie/authorize` 由 Caddy 直接提供静态页面，Caddy 必须为该路径设置 `Cache-Control: no-store` 和 `Referrer-Policy: no-referrer`。修改 Caddy 配置后先用 `caddy validate` 验证，再重载服务。

## 构建与上传

在待部署的项目检出中确认 `git status` 和提交号；如果包含未提交的修改，记录具体改动。使用项目声明的 Go 版本及 Bun，构建当前源码和前端，版本号使用提交短哈希。以下为 Unix shell 示例；Windows 可设置相同环境变量并使用对应命令。

```sh
REV=$(git rev-parse --short=9 HEAD)
(cd web && bun install --frozen-lockfile && VITE_REACT_APP_VERSION="$REV" bun run build)
GOWORK=off GOOS=linux GOARCH=amd64 CGO_ENABLED=0 go build \
  -ldflags "-s -w -X github.com/QuantumNous/new-api/common.Version=$REV" \
  -o /tmp/new-api-"$REV" .
tar -czf /tmp/new-api-web-"$REV".tar.gz -C web/dist .
scp /tmp/new-api-"$REV" /tmp/new-api-web-"$REV".tar.gz hk:/tmp/
```

前端既嵌入程序，也由 Caddy 直接提供；每次必须同步更新二者。确认目标主机的服务配置、数据库位置和可用空间仍与上述一致，再执行切换。

## 备份与切换

安排短暂服务中断，在确认 `hk` 的实际环境与以下命令相符或完成相应调整后，以 root 执行，将 `REV` 设为刚构建的短哈希。先停止服务再备份和切换程序及静态文件；备份目录仅允许 root 访问。

```sh
REV=填入提交短哈希
set -eu
umask 077
BACKUP=/opt/newapi/backups/$(date +%Y%m%d-%H%M%S)-$REV
test ! -e /opt/newapi/web-next
mkdir -p "$BACKUP" /opt/newapi/web-next
chmod 700 /opt/newapi/backups "$BACKUP"
tar -xzf /tmp/new-api-web-"$REV".tar.gz -C /opt/newapi/web-next
chown -R root:caddy /opt/newapi/web-next
chmod -R u+rwX,g+rX,o-rwx /opt/newapi/web-next
install -o root -g newapi -m 750 /tmp/new-api-"$REV" /opt/newapi/bin/new-api-next
systemctl stop new-api
cp -p /opt/newapi/bin/new-api "$BACKUP/new-api"
mv /opt/newapi/web "$BACKUP/web"
mv /opt/newapi/web-next /opt/newapi/web
mv /opt/newapi/bin/new-api-next /opt/newapi/bin/new-api
systemctl start new-api
```

任一步骤失败时停止继续切换，检查程序及静态目录实际位置，再恢复旧版本并启动服务；不要在未核对目录状态时重复执行移动命令。

## 验证与回滚

检查 `systemctl is-active new-api`、`journalctl -u new-api -n 100 --no-pager`，确认版本、迁移和启动正常。通过 `curl -f http://127.0.0.1:3003/api/status` 和 `curl -f https://ai.ajamgo.com/api/status` 检查后端及代理，通过 `curl -f https://ai.ajamgo.com/` 检查首页，并比较部署文件和构建产物的 SHA-256。记录提交、构建环境、备份路径和验证结果。

回滚前停止服务，保留失败版本，然后从本次备份恢复 `new-api` 和 `web`，保持原有属主及权限，再启动和验证。新版本启动时可能已迁移数据库：先确认旧程序与当前数据库兼容。发布流程不备份数据库，回滚程序不会撤销数据库迁移。
