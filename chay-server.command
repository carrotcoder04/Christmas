#!/bin/zsh -l
# Nhấp đúp để chạy server production. Đóng cửa sổ hoặc bấm Ctrl + C để dừng.
cd "${0:A:h}" || exit 1
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"
if ! command -v node >/dev/null; then echo "Chưa tìm thấy Node. Cài Node 22 LTS trở lên tại https://nodejs.org rồi thử lại."; read -k 1 "?Bấm phím bất kỳ để đóng."; exit 1; fi
echo "Node $(node --version)"
node server/index.js --prod || read -k 1 "?Server đã dừng vì lỗi ở trên. Bấm phím bất kỳ để đóng."
