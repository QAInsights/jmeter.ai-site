#!/bin/sh
# Feather Wand (JMeter AI Agent) one-command installer
# Usage:
#   curl -fsSL https://jmeter.ai/install.sh | sh
#   curl -fsSL https://jmeter.ai/install.sh | JMETER_HOME=/path/to/apache-jmeter sh
#   curl -fsSL https://jmeter.ai/install.sh | sh -s -- --jmeter-home /path/to/jmeter --version 4.0.6
set -eu

REPO="${FEATHER_WAND_REPO:-QAInsights/jmeter-ai}"
REQUESTED_VERSION="${FEATHER_WAND_VERSION:-latest}"
CLI_JMETER_HOME=""
TMP_DIR=""
DETECTED_JMETER_HOME=""
DETECTED_JMETER_LAUNCHER=""
LAUNCHER_JAVA_HOME=""

info() {
  printf '%s\n' "$*"
}

warn() {
  printf 'Warning: %s\n' "$*" >&2
}

fail() {
  printf 'Error: %s\n' "$*" >&2
  exit 1
}

cleanup() {
  if [ -n "$TMP_DIR" ] && [ -d "$TMP_DIR" ]; then
    rm -rf "$TMP_DIR"
  fi
}

trap cleanup EXIT INT TERM

usage() {
  cat <<'EOF'
Feather Wand (JMeter AI Agent) installer

Usage:
  curl -fsSL https://jmeter.ai/install.sh | sh
  curl -fsSL https://jmeter.ai/install.sh | sh -s -- [options]

Options:
  --jmeter-home <dir>   Path to Apache JMeter installation (overrides $JMETER_HOME)
  --version <ver>       Install a specific version, e.g. 4.0.6 or v4.0.6 (default: latest)
  -h, --help            Show this help message

Environment variables:
  JMETER_HOME                 Path to Apache JMeter installation
  FEATHER_WAND_VERSION        Version to install (default: latest)
  FEATHER_WAND_REQUIRE_SHA256 Set to 1 to fail if no SHA-256 digest is published
  GITHUB_TOKEN                Optional GitHub token to avoid API rate limits
EOF
}

parse_args() {
  while [ $# -gt 0 ]; do
    case "$1" in
      --jmeter-home)
        [ $# -ge 2 ] || fail "--jmeter-home requires a directory path"
        CLI_JMETER_HOME="$2"
        shift 2
        ;;
      --jmeter-home=*)
        CLI_JMETER_HOME="${1#*=}"
        shift
        ;;
      --version)
        [ $# -ge 2 ] || fail "--version requires a version (e.g. 4.0.6)"
        REQUESTED_VERSION="$2"
        shift 2
        ;;
      --version=*)
        REQUESTED_VERSION="${1#*=}"
        shift
        ;;
      -y|--yes)
        shift
        ;;
      -h|--help)
        usage
        exit 0
        ;;
      *)
        fail "Unknown option: $1 (use --help for usage)"
        ;;
    esac
  done
}

# Resolve symlinks portably across Linux and macOS
resolve_path() {
  target="$1"
  depth=0
  while [ -L "$target" ] && [ "$depth" -lt 20 ]; do
    link_target=$(readlink "$target" 2>/dev/null) || break
    case "$link_target" in
      /*) target="$link_target" ;;
      *)  target="$(dirname "$target")/$link_target" ;;
    esac
    depth=$((depth + 1))
  done
  if [ -d "$target" ]; then
    (cd "$target" 2>/dev/null && pwd -P) || printf '%s\n' "$target"
  else
    dir_part=$(dirname "$target")
    base_part=$(basename "$target")
    resolved_dir=$(cd "$dir_part" 2>/dev/null && pwd -P) || resolved_dir="$dir_part"
    printf '%s/%s\n' "$resolved_dir" "$base_part"
  fi
}

check_downloader() {
  IS_GNU_WGET=0
  if command -v curl >/dev/null 2>&1; then
    DOWNLOADER="curl"
  elif command -v wget >/dev/null 2>&1; then
    DOWNLOADER="wget"
    if wget --version 2>&1 | grep -qi 'GNU Wget'; then
      IS_GNU_WGET=1
    fi
  else
    fail "Neither curl nor wget is installed. Install curl and re-run."
  fi
}

http_get() {
  url="$1"
  out="$2"
  if [ "$DOWNLOADER" = "curl" ]; then
    if [ -n "${GITHUB_TOKEN:-}" ] && [ "${url#https://api.github.com/}" != "$url" ]; then
      printf 'header = "Authorization: Bearer %s"\n' "${GITHUB_TOKEN}" \
        | curl -fsSL \
          -K - \
          -H "Accept: application/vnd.github+json" \
          -H "User-Agent: feather-wand-installer" \
          -o "$out" "$url"
    else
      curl -fsSL \
        -H "User-Agent: feather-wand-installer" \
        -o "$out" "$url"
    fi
  else
    if [ -n "${GITHUB_TOKEN:-}" ] && [ "$IS_GNU_WGET" = "1" ] && [ "${url#https://api.github.com/}" != "$url" ]; then
      wget_cfg="${TMP_DIR}/wgetrc"
      (
        umask 077
        printf 'header = Authorization: Bearer %s\n' "${GITHUB_TOKEN}" > "$wget_cfg"
      )
      wget_rc=0
      wget -qO "$out" \
        --config="$wget_cfg" \
        --header="Accept: application/vnd.github+json" \
        --header="User-Agent: feather-wand-installer" \
        "$url" || wget_rc=$?
      rm -f "$wget_cfg"
      return "$wget_rc"
    else
      wget -qO "$out" \
        --header="User-Agent: feather-wand-installer" \
        "$url"
    fi
  fi
}

http_download_progress() {
  url="$1"
  out="$2"
  if [ "$DOWNLOADER" = "curl" ]; then
    if [ -t 2 ]; then
      curl -fL --progress-bar -H "User-Agent: feather-wand-installer" -o "$out" "$url"
    else
      curl -fsSL -H "User-Agent: feather-wand-installer" -o "$out" "$url"
    fi
  else
    wget -qO "$out" --header="User-Agent: feather-wand-installer" "$url"
  fi
}

resolve_latest_tag_redirect() {
  url="https://github.com/${REPO}/releases/latest"
  if [ "$DOWNLOADER" = "curl" ]; then
    final_url=$(curl -fsSLI -o /dev/null -w '%{url_effective}' -H "User-Agent: feather-wand-installer" "$url" 2>/dev/null) || return 1
  elif [ "$IS_GNU_WGET" = "1" ]; then
    final_url=$(wget --max-redirect=5 --spider --server-response "$url" 2>&1 \
      | sed -n 's/^[[:space:]]*[Ll]ocation:[[:space:]]*\([^[:space:]]*\).*/\1/p' | tail -n 1) || return 1
  else
    final_url=$(wget -S --spider "$url" 2>&1 \
      | sed -n 's/^[[:space:]]*[Ll]ocation:[[:space:]]*\([^[:space:]]*\).*/\1/p' | tail -n 1) || return 1
  fi
  tag=$(printf '%s\n' "$final_url" | sed -n 's:.*/releases/tag/\([^/?#]*\).*:\1:p')
  [ -n "$tag" ] || return 1
  printf '%s\n' "$tag"
}

java_install_hint() {
  cat >&2 <<'EOF'
How to install Java 21 LTS (or 17+):
  macOS (Homebrew):  brew install --cask temurin@21
  Debian / Ubuntu:   sudo apt-get update && sudo apt-get install -y openjdk-21-jdk
  RHEL / Fedora:     sudo dnf install -y java-21-openjdk
  Other platforms:   https://adoptium.net/

If Java 17+ is already installed elsewhere, set JAVA_HOME and re-run:
  export JAVA_HOME=/path/to/jdk-21
EOF
}

check_java() {
  JAVA_BIN=""
  if [ -n "$LAUNCHER_JAVA_HOME" ] && [ -x "${LAUNCHER_JAVA_HOME}/bin/java" ]; then
    JAVA_BIN="${LAUNCHER_JAVA_HOME}/bin/java"
  elif [ -n "${JAVA_HOME:-}" ] && [ -x "${JAVA_HOME}/bin/java" ]; then
    JAVA_BIN="${JAVA_HOME}/bin/java"
  elif [ -n "${JRE_HOME:-}" ] && [ -x "${JRE_HOME}/bin/java" ]; then
    JAVA_BIN="${JRE_HOME}/bin/java"
  elif command -v java >/dev/null 2>&1; then
    JAVA_BIN=$(command -v java)
  fi

  if [ -z "$JAVA_BIN" ]; then
    java_install_hint
    fail "Java 17 or newer is required, but 'java' was not found on PATH or in JAVA_HOME. Install Java 17+ from https://adoptium.net/ and re-run."
  fi

  java_output=$("$JAVA_BIN" -version 2>&1) || fail "Failed to run '$JAVA_BIN -version'."
  java_raw=$(printf '%s\n' "$java_output" | sed -n 's/.*version "\([^"]*\)".*/\1/p' | head -n 1)
  if [ -z "$java_raw" ]; then
    fail "Could not parse Java version from '$JAVA_BIN -version':
$java_output"
  fi

  case "$java_raw" in
    1.*)
      java_major=$(printf '%s\n' "$java_raw" | sed -n 's/^1\.\([0-9][0-9]*\).*/\1/p')
      ;;
    *)
      java_major=$(printf '%s\n' "$java_raw" | sed -n 's/^\([0-9][0-9]*\).*/\1/p')
      ;;
  esac

  if [ -z "$java_major" ]; then
    fail "Could not determine major Java version from '$java_raw'."
  fi

  if [ "$java_major" -lt 17 ]; then
    java_install_hint
    fail "Java 17 or newer is required (found Java $java_raw at $JAVA_BIN). Feather Wand is compiled for Java 17 (class version 61) and will not load on Java $java_major. Install Java 17+ from https://adoptium.net/ and re-run."
  fi

  info "✓ Java $java_raw detected ($JAVA_BIN)"
}

is_valid_jmeter_home() {
  candidate="$1"
  [ -n "$candidate" ] && [ -d "${candidate}/lib/ext" ] && {
    [ -f "${candidate}/bin/ApacheJMeter.jar" ] || [ -f "${candidate}/bin/jmeter" ]
  }
}

extract_wrapper_java_home() {
  wrapper="$1"
  [ -r "$wrapper" ] || return 1
  wjava=$(sed -n 's/.*JAVA_HOME="\([^"]*\)".*/\1/p' "$wrapper" 2>/dev/null | head -n 1)
  if [ -n "$wjava" ] && [ -x "${wjava}/bin/java" ]; then
    printf '%s\n' "$wjava"
    return 0
  fi
  return 1
}

candidate_from_jmeter_bin() {
  jbin="$1"
  resolved=$(resolve_path "$jbin")
  bin_dir=$(dirname "$resolved")
  parent_dir=$(dirname "$bin_dir")

  if is_valid_jmeter_home "$parent_dir"; then
    printf '%s\n' "$parent_dir"
    return 0
  fi

  if is_valid_jmeter_home "${parent_dir}/libexec"; then
    printf '%s\n' "${parent_dir}/libexec"
    return 0
  fi

  # Handle Homebrew wrapper scripts that exec ".../libexec/bin/jmeter"
  if [ -r "$resolved" ]; then
    wrapper_libexec=$(sed -n 's/.*"\([^"]*\/libexec\)\/bin\/jmeter".*/\1/p' "$resolved" 2>/dev/null | head -n 1)
    if [ -n "$wrapper_libexec" ] && is_valid_jmeter_home "$wrapper_libexec"; then
      printf '%s\n' "$wrapper_libexec"
      return 0
    fi
  fi

  return 1
}

detect_jmeter_home() {
  explicit=""
  if [ -n "$CLI_JMETER_HOME" ]; then
    explicit="$CLI_JMETER_HOME"
  elif [ -n "${JMETER_HOME:-}" ]; then
    explicit="$JMETER_HOME"
  fi

  if [ -n "$explicit" ]; then
    explicit_resolved=$(resolve_path "$explicit")
    if ! is_valid_jmeter_home "$explicit_resolved" && ! is_valid_jmeter_home "${explicit_resolved}/libexec" \
      && [ "$(basename "$explicit_resolved")" = "bin" ]; then
      explicit_parent=$(cd "$(dirname "$explicit_resolved")" 2>/dev/null && pwd) || explicit_parent=""
      if [ -n "$explicit_parent" ] && { is_valid_jmeter_home "$explicit_parent" || is_valid_jmeter_home "${explicit_parent}/libexec"; }; then
        info "JMETER_HOME points to the bin folder; using ${explicit_parent} instead."
        explicit_resolved="$explicit_parent"
      fi
    fi
    if is_valid_jmeter_home "$explicit_resolved"; then
      DETECTED_JMETER_HOME="$explicit_resolved"
      return 0
    fi
    if is_valid_jmeter_home "${explicit_resolved}/libexec"; then
      DETECTED_JMETER_HOME="${explicit_resolved}/libexec"
      if [ -x "${explicit_resolved}/bin/jmeter" ]; then
        DETECTED_JMETER_LAUNCHER="${explicit_resolved}/bin/jmeter"
        LAUNCHER_JAVA_HOME=$(extract_wrapper_java_home "$DETECTED_JMETER_LAUNCHER" || true)
      fi
      return 0
    fi
    fail "JMETER_HOME ($explicit) does not look like an Apache JMeter installation (expected lib/ext and bin/ApacheJMeter.jar or bin/jmeter)."
  fi

  if command -v jmeter >/dev/null 2>&1; then
    jbin=$(command -v jmeter)
    if found=$(candidate_from_jmeter_bin "$jbin"); then
      DETECTED_JMETER_HOME="$found"
      jbin_resolved=$(resolve_path "$jbin")
      if wjava=$(extract_wrapper_java_home "$jbin_resolved"); then
        DETECTED_JMETER_LAUNCHER="$jbin"
        LAUNCHER_JAVA_HOME="$wjava"
      fi
      return 0
    fi
  fi

  for dir in \
    "/opt/homebrew/opt/jmeter/libexec" \
    "/usr/local/opt/jmeter/libexec" \
    "/home/linuxbrew/.linuxbrew/opt/jmeter/libexec"
  do
    if is_valid_jmeter_home "$dir"; then
      DETECTED_JMETER_HOME=$(resolve_path "$dir")
      brew_wrapper="$(dirname "$dir")/bin/jmeter"
      if [ -x "$brew_wrapper" ]; then
        DETECTED_JMETER_LAUNCHER="$brew_wrapper"
        LAUNCHER_JAVA_HOME=$(extract_wrapper_java_home "$brew_wrapper" || true)
      fi
      return 0
    fi
  done

  # Search common install directories, preferring the newest versioned folder
  best=""
  for pattern in \
    /opt/apache-jmeter* \
    /opt/jmeter* \
    /usr/local/apache-jmeter* \
    /usr/local/jmeter* \
    "$HOME"/apache-jmeter* \
    "$HOME"/jmeter* \
    "$HOME"/tools/apache-jmeter* \
    "$HOME"/opt/apache-jmeter* \
    /Applications/apache-jmeter*
  do
    if is_valid_jmeter_home "$pattern"; then
      best="$pattern"
    fi
  done

  if [ -n "$best" ]; then
    DETECTED_JMETER_HOME=$(resolve_path "$best")
    return 0
  fi

  fail "Could not detect Apache JMeter. Set JMETER_HOME and re-run:
  curl -fsSL https://jmeter.ai/install.sh | JMETER_HOME=/path/to/apache-jmeter-5.6.3 sh
Need JMeter? Download Apache JMeter 5.6.3+ at https://jmeter.apache.org/download_jmeter.cgi"
}

resolve_release() {
  TAG=""
  JAR_NAME=""
  JAR_URL=""
  EXPECTED_SHA256=""

  api_json="${TMP_DIR}/release.json"
  if [ "$REQUESTED_VERSION" = "latest" ]; then
    api_url="https://api.github.com/repos/${REPO}/releases/latest"
  else
    case "$REQUESTED_VERSION" in
      v*) req_tag="$REQUESTED_VERSION" ;;
      *)  req_tag="v${REQUESTED_VERSION}" ;;
    esac
    api_url="https://api.github.com/repos/${REPO}/releases/tags/${req_tag}"
  fi

  if http_get "$api_url" "$api_json" 2>/dev/null; then
    TAG=$(tr ',' '\n' < "$api_json" | sed -n 's/.*"tag_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1)
    JAR_URL=$(tr ',' '\n' < "$api_json" | sed -n 's/.*"browser_download_url"[[:space:]]*:[[:space:]]*"\([^"]*jmeter-agent-[^"]*\.jar\)".*/\1/p' | head -n 1)
    if [ -n "$JAR_URL" ]; then
      JAR_NAME=$(basename "$JAR_URL")
      EXPECTED_SHA256=$(tr ',' '\n' < "$api_json" | sed -n 's/.*"digest"[[:space:]]*:[[:space:]]*"sha256:\([0-9a-fA-F]\{64\}\)".*/\1/p' | head -n 1 | tr 'A-F' 'a-f')
    fi
  fi

  # Fallback to GitHub web endpoints (no API rate limit)
  if [ -z "$JAR_URL" ]; then
    if [ "$REQUESTED_VERSION" = "latest" ]; then
      TAG=$(resolve_latest_tag_redirect) || fail "Could not determine the latest Feather Wand release from https://github.com/${REPO}/releases"
    else
      case "$REQUESTED_VERSION" in
        v*) TAG="$REQUESTED_VERSION" ;;
        *)  TAG="v${REQUESTED_VERSION}" ;;
      esac
    fi

    assets_html="${TMP_DIR}/expanded_assets.html"
    if http_get "https://github.com/${REPO}/releases/expanded_assets/${TAG}" "$assets_html" 2>/dev/null; then
      rel_path=$(sed -n 's/.*href="\(\/[^"]*\/releases\/download\/[^"]*jmeter-agent-[^"]*\.jar\)".*/\1/p' "$assets_html" | head -n 1)
      if [ -n "$rel_path" ]; then
        JAR_URL="https://github.com${rel_path}"
        JAR_NAME=$(basename "$JAR_URL")
      fi
      if [ -n "$JAR_NAME" ]; then
        EXPECTED_SHA256=$(grep -F "$JAR_NAME" "$assets_html" \
          | sed -n 's/.*sha256:\([0-9a-fA-F]\{64\}\).*/\1/p' \
          | head -n 1 | tr 'A-F' 'a-f' || true)
      fi
      if [ -z "$EXPECTED_SHA256" ]; then
        EXPECTED_SHA256=$(sed -n 's/.*sha256:\([0-9a-fA-F]\{64\}\).*/\1/p' "$assets_html" | head -n 1 | tr 'A-F' 'a-f')
      fi
    fi

    if [ -z "$JAR_URL" ]; then
      ver_num="${TAG#v}"
      JAR_NAME="jmeter-agent-${ver_num}.jar"
      JAR_URL="https://github.com/${REPO}/releases/download/${TAG}/${JAR_NAME}"
    fi
  fi

  [ -n "$JAR_URL" ] && [ -n "$JAR_NAME" ] || fail "Could not locate a jmeter-agent JAR for release ${REQUESTED_VERSION}."
}

compute_sha256() {
  file="$1"
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$file" | awk '{print tolower($1)}'
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$file" | awk '{print tolower($1)}'
  elif command -v openssl >/dev/null 2>&1; then
    openssl dgst -sha256 "$file" | awk '{print tolower($NF)}'
  else
    return 1
  fi
}

verify_jar() {
  jar_file="$1"
  [ -s "$jar_file" ] || fail "Downloaded JAR is empty."

  # Verify ZIP/JAR magic bytes (PK\x03\x04)
  if command -v od >/dev/null 2>&1; then
    magic=$(od -An -tx1 -N4 "$jar_file" 2>/dev/null | tr -d ' \n\r\t')
    if [ "$magic" != "504b0304" ]; then
      fail "Downloaded file is not a valid JAR archive (expected ZIP header, got '${magic}')."
    fi
  fi

  if [ -n "$EXPECTED_SHA256" ]; then
    actual_sha256=$(compute_sha256 "$jar_file") || fail "No SHA-256 tool found (need sha256sum, shasum, or openssl) to verify download."
    if [ "$actual_sha256" != "$EXPECTED_SHA256" ]; then
      fail "SHA-256 verification failed for ${JAR_NAME}!
  Expected: ${EXPECTED_SHA256}
  Actual:   ${actual_sha256}"
    fi
    info "✓ Verified SHA-256: ${actual_sha256}"
  else
    if [ "${FEATHER_WAND_REQUIRE_SHA256:-0}" = "1" ]; then
      fail "No SHA-256 digest was published for ${JAR_NAME} and FEATHER_WAND_REQUIRE_SHA256=1 is set."
    fi
    warn "No SHA-256 digest published for ${JAR_NAME}; verified JAR archive header only."
  fi
}

main() {
  parse_args "$@"

  info "Feather Wand (JMeter AI Agent) Installer"
  info "----------------------------------------"

  check_downloader
  detect_jmeter_home
  check_java

  EXT_DIR="${DETECTED_JMETER_HOME}/lib/ext"
  info "✓ Apache JMeter detected (${DETECTED_JMETER_HOME})"

  if [ ! -w "$EXT_DIR" ]; then
    fail "Directory ${EXT_DIR} is not writable. Re-run with appropriate permissions (e.g. sudo JMETER_HOME=\"${DETECTED_JMETER_HOME}\" sh ...)."
  fi

  TMP_DIR=$(mktemp -d 2>/dev/null || mktemp -d -t feather-wand-install)
  resolve_release

  info "Downloading ${JAR_NAME} (${TAG})..."
  TMP_JAR="${TMP_DIR}/${JAR_NAME}"
  http_download_progress "$JAR_URL" "$TMP_JAR" || fail "Failed to download ${JAR_URL}"

  verify_jar "$TMP_JAR"

  # Stage new JAR on the destination filesystem before removing older versions
  # so a failed copy (e.g. disk full) never leaves the existing plugin deleted.
  STAGED_JAR="${EXT_DIR}/.${JAR_NAME}.tmp.$$"
  cp "$TMP_JAR" "$STAGED_JAR" || {
    rm -f "$STAGED_JAR"
    fail "Failed to copy ${JAR_NAME} into ${EXT_DIR}."
  }
  chmod 0644 "$STAGED_JAR" 2>/dev/null || true
  mv -f "$STAGED_JAR" "${EXT_DIR}/${JAR_NAME}" || {
    rm -f "$STAGED_JAR"
    fail "Failed to install ${JAR_NAME} into ${EXT_DIR}."
  }

  # Remove older Feather Wand JARs so JMeter does not load duplicate plugin versions
  for old_jar in "${EXT_DIR}"/jmeter-agent-*.jar; do
    if [ -e "$old_jar" ]; then
      old_base=$(basename "$old_jar")
      if [ "$old_base" != "$JAR_NAME" ]; then
        info "Removing previous version: ${old_base}"
        rm -f "$old_jar"
      fi
    fi
  done

  info ""
  info "✓ Installed Feather Wand ${TAG} -> ${EXT_DIR}/${JAR_NAME}"
  info ""
  info "Launch JMeter:"
  if [ -n "$DETECTED_JMETER_LAUNCHER" ]; then
    info "  \"${DETECTED_JMETER_LAUNCHER}\""
  elif [ -x "${DETECTED_JMETER_HOME}/bin/jmeter" ]; then
    info "  \"${DETECTED_JMETER_HOME}/bin/jmeter\""
  else
    info "  \"${JAVA_BIN}\" -jar \"${DETECTED_JMETER_HOME}/bin/ApacheJMeter.jar\""
  fi
  info ""
  info "Then open Feather Wand via the toolbar wand icon, Ctrl+Shift+A (Cmd+Shift+A on macOS), or Run -> AI."
  info "Includes 25 free messages/month with Feather Wand Free — no API key required."
}

main "$@"
