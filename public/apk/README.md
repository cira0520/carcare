# Android APK for direct download
#
# Production path served by Next.js:
#   https://carcaredigital.com/apk/carcare.apk
#
# On the VPS (recommended — no image rebuild):
#   mkdir -p /opt/carcare/data/apk
#   cp CarCare-*.apk /opt/carcare/data/apk/carcare.apk
#   # docker-compose mounts ./data/apk → /app/public/apk
#
# Or copy into the image build context:
#   cp your.apk public/apk/carcare.apk && docker compose ... --build
#
# Env (optional override):
#   NEXT_PUBLIC_APK_DOWNLOAD_URL=/apk/carcare.apk
