#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
chmod +x "$ROOT_DIR/desktop/linux/harvestcore-erp.sh"
mkdir -p "$HOME/.local/share/applications" "$HOME/.local/share/icons/hicolor/512x512/apps"
cp "$ROOT_DIR/assets/icons/icon-512.png" "$HOME/.local/share/icons/hicolor/512x512/apps/harvestcore-erp.png"

cat > "$HOME/.local/share/applications/harvestcore-erp.desktop" <<EOF
[Desktop Entry]
Name=HarvestCore ERP
Comment=Food Manufacturing & Production Operations ERP
Exec=$ROOT_DIR/desktop/linux/harvestcore-erp.sh
Icon=harvestcore-erp
Terminal=false
Type=Application
Categories=Office;Business;
EOF

echo "Installed HarvestCore ERP into Linux Applications menu!"
