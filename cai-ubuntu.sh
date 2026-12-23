#!/usr/bin/env bash
# Cài hoặc cập nhật server Giáng sinh trên Ubuntu. Chạy lại bao nhiêu lần cũng được, dữ liệu giữ nguyên.
#   sudo bash cai-ubuntu.sh                              chạy ở http://<IP máy>:8090
#   sudo bash cai-ubuntu.sh --ten-mien noel.example.com  thêm HTTPS bằng Caddy
#   sudo bash cai-ubuntu.sh --du-lieu ~/du-lieu.tar.gz   mang tài khoản, trang và ảnh từ máy cũ sang (chỉ khi máy này chưa có dữ liệu)
#   sudo bash cai-ubuntu.sh --cong 9000                  đổi cổng
set -euo pipefail
NAME=giang-sinh; APP=/opt/$NAME; DATA=/var/lib/$NAME; NODE_DIR=/opt/$NAME-node; UNIT=/etc/systemd/system/$NAME.service
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; PORT=8090; DOMAIN=""; IMPORT=""
loi() { echo "Lỗi: $*" >&2; exit 1; }
while [ $# -gt 0 ]; do case "$1" in
  --ten-mien) DOMAIN="${2:-}"; shift 2 || loi "thiếu tên miền";;
  --du-lieu) IMPORT="${2:-}"; shift 2 || loi "thiếu tệp dữ liệu";;
  --cong) PORT="${2:-}"; shift 2 || loi "thiếu số cổng";;
  *) loi "không hiểu tham số $1";; esac; done
[ "$(id -u)" = 0 ] || loi "cần quyền root, chạy lại với: sudo bash cai-ubuntu.sh"
[ -f "$SRC/server/index.js" ] || loi "đặt script này trong thư mục dự án rồi chạy lại"
[[ "$PORT" =~ ^[0-9]+$ ]] && [ "$PORT" -ge 1024 ] && [ "$PORT" -le 65535 ] || loi "cổng phải từ 1024 đến 65535"
[ -z "$DOMAIN" ] || [[ "$DOMAIN" =~ ^[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]] || loi "tên miền không đúng: $DOMAIN (không kèm https://)"
[ -z "$IMPORT" ] || [ -f "$IMPORT" ] || loi "không thấy tệp $IMPORT"
command -v systemctl >/dev/null || loi "máy này không có systemd"
[ -z "$IMPORT" ] || [ ! -e "$DATA/giangsinh.sqlite" ] || loi "máy này đã có dữ liệu ở $DATA nên không ghi đè. Bỏ --du-lieu, hoặc tự dời thư mục đó đi trước."

# Node phải có sẵn node:sqlite (22.13 trở lên). Chưa có thì tải bản chính thức vào thư mục riêng, không đụng Node của hệ thống.
co_sqlite() { [ -x "$1" ] && "$1" -e 'require("node:sqlite")' >/dev/null 2>&1; }
NODE=""
# bỏ qua Node cài trong thư mục nhà (nvm): dịch vụ chạy bằng người dùng riêng nên không đọc được
for n in "$(command -v node || true)" "$NODE_DIR/bin/node"; do case "$n" in /home/*|/root/*) continue;; esac; if co_sqlite "$n"; then NODE="$(readlink -f "$n")"; break; fi; done
case "$NODE" in /home/*|/root/*) NODE="";; esac
if [ -z "$NODE" ]; then
  echo "Tải Node 22..."; apt-get update -qq; apt-get install -y -qq curl xz-utils ca-certificates >/dev/null
  case "$(uname -m)" in x86_64) A=x64;; aarch64) A=arm64;; *) loi "chưa hỗ trợ loại máy $(uname -m)";; esac
  T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT; U=https://nodejs.org/dist/latest-v22.x
  curl -fsSL "$U/SHASUMS256.txt" -o "$T/sums"; F="$(awk '{print $2}' "$T/sums" | grep -E "^node-v22\.[0-9.]+-linux-$A\.tar\.xz$")"
  curl -fsSL "$U/$F" -o "$T/$F"; (cd "$T" && grep " $F\$" sums | sha256sum -c --quiet) || loi "tệp Node tải về không khớp mã kiểm tra"
  mkdir -p "$NODE_DIR"; tar -xJf "$T/$F" -C "$NODE_DIR" --strip-components=1; NODE="$NODE_DIR/bin/node"
  co_sqlite "$NODE" || loi "Node vừa tải không chạy được trên máy này"
fi
echo "Node $("$NODE" --version)"

id "$NAME" >/dev/null 2>&1 || useradd --system --home-dir "$DATA" --shell /usr/sbin/nologin "$NAME"
systemctl stop "$NAME" 2>/dev/null || true
# chép mã nguồn; không chép data/ của thư mục nguồn, giữ lại config/local.json đang có trên máy
if [ "$SRC" != "$APP" ]; then
  mkdir -p "$APP.moi"; for f in index.html schema.js santa.js photos.js package.json README.md config server public; do cp -R "$SRC/$f" "$APP.moi/"; done
  [ ! -f "$APP/config/local.json" ] || cp "$APP/config/local.json" "$APP.moi/config/local.json"
  rm -rf "$APP"; mv "$APP.moi" "$APP"
fi
chown -R root:root "$APP"; chmod -R a+rX "$APP"
mkdir -p "$DATA"
if [ -n "$IMPORT" ]; then
  tar -xzf "$IMPORT" -C "$DATA" --no-same-owner; [ -f "$DATA/giangsinh.sqlite" ] || loi "tệp dữ liệu không có giangsinh.sqlite"
fi
chown -R "$NAME:$NAME" "$DATA"; chmod 700 "$DATA"

HOST=0.0.0.0; URL=""; PROXY=0
if [ -n "$DOMAIN" ]; then HOST=127.0.0.1; URL="https://$DOMAIN"; PROXY=1; fi
cat > "$UNIT" <<U
[Unit]
Description=Web Giang sinh 3D
After=network-online.target
Wants=network-online.target

[Service]
User=$NAME
WorkingDirectory=$APP
ExecStart=$NODE server/index.js --prod
Environment=PORT=$PORT HOST=$HOST DATA_DIR=$DATA PUBLIC_URL=$URL TRUST_PROXY=$PROXY
Restart=always
RestartSec=2
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=yes
ReadWritePaths=$DATA

[Install]
WantedBy=multi-user.target
U
systemctl daemon-reload; systemctl enable -q "$NAME"; systemctl restart "$NAME"

for i in $(seq 1 20); do if "$NODE" -e "fetch('http://127.0.0.1:$PORT/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"; then OK=1; break; fi; sleep .5; done
[ "${OK:-}" = 1 ] || { journalctl -u "$NAME" -n 20 --no-pager || true; loi "server chưa chạy được, xem nhật ký ở trên"; }

if [ -n "$DOMAIN" ]; then
  command -v caddy >/dev/null || { apt-get update -qq; apt-get install -y -qq caddy >/dev/null || loi "không cài được Caddy bằng apt (cần Ubuntu 24.04). Server vẫn chạy; cài Caddy theo https://caddyserver.com/docs/install rồi chạy lại lệnh này."; }
  if ! grep -qF "$DOMAIN {" /etc/caddy/Caddyfile; then cp /etc/caddy/Caddyfile "/etc/caddy/Caddyfile.truoc-$NAME"; printf '\n%s {\n\treverse_proxy 127.0.0.1:%s\n}\n' "$DOMAIN" "$PORT" >> /etc/caddy/Caddyfile; fi
  caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1 || loi "cấu hình /etc/caddy/Caddyfile có lỗi, chạy: caddy validate --config /etc/caddy/Caddyfile"
  systemctl enable -q caddy; systemctl reload-or-restart caddy
fi

echo; echo "Xong. Web Giáng sinh đang chạy."
if [ -n "$DOMAIN" ]; then echo "  $URL   (tên miền phải trỏ về IP máy này, mở cổng 80 và 443)"; else for a in $(hostname -I); do case "$a" in *:*) ;; *) echo "  http://$a:$PORT";; esac; done; fi
echo "  Dữ liệu:       $DATA"
echo "  Xem trạng thái: systemctl status $NAME"
echo "  Xem nhật ký:    journalctl -u $NAME -f"
