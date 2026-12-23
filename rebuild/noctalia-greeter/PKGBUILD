# Maintainer: Muhammad Haydar Ilham Kamil <kamil@radova.org> Radova Core Team
# Upstream: https://github.com/noctalia-dev/noctalia-greeter

pkgname=noctalia-greeter
pkgver=1.r347.g35e9114
pkgrel=1
pkgdesc='Noctalia Greeter with Radova customizations'
arch=('x86_64')
url='https://github.com/noctalia-dev/noctalia-greeter'
license=('MIT')
options=('!debug')

depends=(
  cairo
  dbus
  fontconfig
  freetype2
  glib2
  greetd
  harfbuzz
  libglvnd
  libinput
  libjxl
  libwebp
  libxkbcommon
  librsvg
  libxml2
  nlohmann-json
  pango
  stb
  tomlplusplus
  wayland
  wlroots0.20
)

makedepends=(
  gcc
  git
  make
  meson
  ninja
  pkgconf
  wayland-protocols
)

optdepends=(
  'polkit: authorization for appearance management'
)

_upstream_url="${NOCTALIA_GREETER_UPSTREAM_URL:-https://github.com/noctalia-dev/noctalia-greeter.git}"
_upstream_branch="${NOCTALIA_GREETER_BRANCH:-main}"

source=(
  "noctalia-greeter::git+${_upstream_url}#branch=${_upstream_branch}"
  'noctalia-greeter-radova.patch'
  'radova-wallpaper-greeter.png'
  'sync.toml'
)

sha256sums=('SKIP'
            'e342d42c2b934e8a4ca33e471291aa74cfb9262b4500ee2133f4af79ceca6541'
            'e6ebb39fb2f508c83ae224b3398c06c9689a6bc30a3a43036c4ece8235880326'
            'd85ba7a8cddf8d25267f195e5c50cec5acb606f9e51875d7ddb5c4bdfdc80e87')

pkgver() {
  cd "${srcdir}/noctalia-greeter"

  printf '1.r%s.g%s\n' \
    "$(git rev-list --count HEAD)" \
    "$(git rev-parse --short HEAD)"
}

prepare() {
  echo "preparing ${_upstream}"
  cd "${srcdir}/noctalia-greeter"

  git apply --3way --whitespace=nowarn \
    "${srcdir}/noctalia-greeter-radova.patch"
}

build() {
  echo "building package"
  meson setup "${srcdir}/noctalia-greeter/build" \
    "${srcdir}/noctalia-greeter" \
    --prefix=/usr \
    --buildtype=release

  ninja -C "${srcdir}/noctalia-greeter/build"
}

check() {
  echo "start checking"
  meson test \
    -C "${srcdir}/noctalia-greeter/build" \
    --print-errorlogs
}

package() {
  echo "package building"
  # Install upstream application.
  DESTDIR="${pkgdir}" \
    meson install -C "${srcdir}/noctalia-greeter/build"

  # Install Radova wallpaper.
  install -Dm644 \
    "${srcdir}/radova-wallpaper-greeter.png" \
    "${pkgdir}/usr/share/noctalia-greeter/radova-wallpaper-greeter.png"


  echo "Install Radova synchronized appearance configuration."
  install -dm750 "${pkgdir}/var/lib/noctalia-greeter"
  install -Dm644 "${srcdir}/sync.toml" "${pkgdir}/var/lib/noctalia-greeter/sync.toml"
  chown -R greeter:greeter "${pkgdir}/var/lib/noctalia-greeter"

  install -Dm644 \
    "${srcdir}/sync.toml" \
    "${pkgdir}/usr/share/noctalia-greeter/sync.toml"

  # Install greetd configuration example.
  cat <<'EOF' > "${srcdir}/config.toml.example"
[default_session]
command = "/usr/bin/noctalia-greeter-session"
user = "greeter"
EOF

  install -Dm644 \
    "${srcdir}/config.toml.example" \
    "${pkgdir}/usr/share/noctalia-greeter/config.toml.example"

  # Verify upstream tmpfiles configuration.
  if [[ ! -f "${pkgdir}/usr/lib/tmpfiles.d/noctalia-greeter.conf" ]]; then
    error "Upstream tmpfiles configuration is missing."
    return 1
  fi

  # Install license.
  install -Dm644 \
    "${srcdir}/noctalia-greeter/LICENSE" \
    "${pkgdir}/usr/share/licenses/${pkgname}/LICENSE"
}
