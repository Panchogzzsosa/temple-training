#!/usr/bin/env bash
set -euo pipefail

project="$(cd "$(dirname "$0")/.." && pwd)"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
platform="${TEMPLE_PLATFORM_JAR:-$sdk/platforms/android-35/android.jar}"
tools="${TEMPLE_BUILD_TOOLS:-$sdk/build-tools/35.0.0}"
git_common="$(git -C "$project" rev-parse --path-format=absolute --git-common-dir)"
signing="${TEMPLE_SIGNING_DIR:-$git_common/temple-signing}"
output="${1:-$project/Temple.apk}"

if [[ ! -f "$platform" || ! -x "$tools/aapt2" || ! -x "$tools/d8" ||
      ! -x "$tools/zipalign" || ! -x "$tools/apksigner" ]]; then
    printf 'Set ANDROID_HOME or TEMPLE_PLATFORM_JAR and TEMPLE_BUILD_TOOLS to the Android 35 SDK.\n' >&2
    exit 1
fi
if [[ ! -r "$signing/temple.p12" || ! -r "$signing/password" ]]; then
    printf 'Temple signing credentials are missing from %s.\n' "$signing" >&2
    exit 1
fi

build="$(mktemp -d)"
trap 'rm -rf "$build"' EXIT
mkdir -p "$build/assets/src" "$build/classes" "$build/dex" "$build/generated" "$build/res"
for asset in index.html style.css icon.png worker.js temple.webmanifest; do
    cp "$project/$asset" "$build/assets/"
done
cp "$project"/src/*.mjs "$build/assets/src/"

cp -R "$project/android/res/." "$build/res/"
mkdir -p "$build/res/drawable-nodpi"
cp "$project/icon.png" "$build/res/drawable-nodpi/temple_art.png"
"$tools/aapt2" compile --no-crunch --dir "$build/res" -o "$build/res.zip"
"$tools/aapt2" link --manifest "$project/android/AndroidManifest.xml" -I "$platform" \
    --java "$build/generated" -A "$build/assets" -o "$build/unsigned.apk" "$build/res.zip"
javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -classpath "$platform" -d "$build/classes" \
    "$build/generated/mx/temple/training/R.java" \
    "$project/android/src/mx/temple/training/TempleActivity.java"
jar cf "$build/classes.jar" -C "$build/classes" .
"$tools/d8" --lib "$platform" --min-api 30 --output "$build/dex" "$build/classes.jar"
(cd "$build/dex" && zip -q "$build/unsigned.apk" classes.dex)
"$tools/zipalign" -f 4 "$build/unsigned.apk" "$build/aligned.apk"
"$tools/apksigner" sign --ks "$signing/temple.p12" --ks-key-alias temple \
    --ks-pass "file:$signing/password" --v4-signing-enabled false \
    --out "$build/signed.apk" "$build/aligned.apk"
"$tools/apksigner" verify "$build/signed.apk"
mv "$build/signed.apk" "$output"
