# Maintainer: Robin Candau <antiz@archlinux.org>
# Contributor: Mark Wagie <mark dot wagie at proton dot me>

pkgname=fastfetch
pkgver=2.73.1
pkgrel=2
pkgdesc="A feature-rich and performance oriented neofetch like system information tool"
url="https://github.com/fastfetch-cli/fastfetch"
arch=('x86_64')
license=('MIT')
depends=('glibc' 'yyjson')
makedepends=('chafa' 'cmake' 'dbus' 'dconf' 'efl' 'imagemagick' 'libglvnd' 'libva'
             'libvdpau' 'libxcb' 'libxrandr' 'lua' 'ocl-icd' 'opencl-headers' 'sqlite'
             'vulkan-headers' 'vulkan-icd-loader' 'wayland' 'xfconf' 'zlib')
optdepends=('chafa: Image output as ascii art'
            'dbus: Bluetooth, Player & Media detection'
            'dconf: Needed for values that are only stored in DConf + Fallback for GSettings'
            'glib2: Output for values that are only stored in GSettings'
            'hwdata: GPU output'
            'imagemagick: Image output using sixel or kitty graphics protocol'
            'libdrm: Displays detection'
            'libelf: st term font detection and fast path of systemd version detection'
            'libglvnd: OpenGL module'
            'libva: Primary backend of hardware-accelerated video codec detection'
            'libvdpau: Fallback backend of hardware-accelerated video codec detection'
            'libxrandr: Multi monitor support'
            'lua: Lua scripting in format section of JSON config'
            'ocl-icd: OpenCL module'
            'python: Needed for zsh and fish completions'
            'sqlite: Needed for Sqlite integration and Soar packages count'
            'vulkan-icd-loader: Vulkan module & fallback for GPU output'
            'zlib: Faster image output when using kitty graphics protocol')
backup=('etc/xdg/fastfetch/config.jsonc'
        'etc/xdg/fastfetch/logo.txt')
source=("${pkgname}-${pkgver}.tar.gz::${url}/archive/refs/tags/${pkgver}.tar.gz"
        'config.jsonc'
        'logo.txt')
sha256sums=('56c00419319b5d5ea33c927da7977c08fcbf52e4a330d83cbd146d653482d71e'
            'b3f8d28a2f2491d9df9d3618727a8d7d077c53fdb9665b642e75538fe017be9c'
            '2ea614687271300078f8c17e4d48867effbec8c94f7066d14dfabb74a43b1d92')

validpgpkeys=('7581E1F575145315252F2351A256F49F490C30E1')

build() {
    echo "building ${_upstream}"
	cmake -B build -S "${pkgname}-${pkgver}" \
		-DCMAKE_BUILD_TYPE='RelWithDebInfo' \
		-DCMAKE_INSTALL_PREFIX='/usr' \
		-DBUILD_FLASHFETCH='OFF' \
		-DBUILD_TESTS='ON' \
		-DENABLE_SQLITE3='ON' \
		-DENABLE_RPM='OFF' \
		-DENABLE_IMAGEMAGICK6='OFF' \
		-DENABLE_SYSTEM_YYJSON='ON' \
		-DPACKAGES_DISABLE_APK='ON' \
		-DPACKAGES_DISABLE_DPKG='ON' \
		-DPACKAGES_DISABLE_EMERGE='ON' \
		-DPACKAGES_DISABLE_EOPKG='ON' \
		-DPACKAGES_DISABLE_GUIX='ON' \
		-DPACKAGES_DISABLE_LINGLONG='ON' \
		-DPACKAGES_DISABLE_LPKG='ON' \
		-DPACKAGES_DISABLE_LPKGBUILD='ON' \
		-DPACKAGES_DISABLE_OPKG='ON' \
		-DPACKAGES_DISABLE_PACSTALL='ON' \
		-DPACKAGES_DISABLE_PALUDIS='ON' \
		-DPACKAGES_DISABLE_PKG='ON' \
		-DPACKAGES_DISABLE_PKGTOOL='ON' \
		-DPACKAGES_DISABLE_RPM='ON' \
		-DPACKAGES_DISABLE_SORCERY='ON' \
		-DPACKAGES_DISABLE_XBPS='ON' \
		-Wno-dev
	cmake --build build
}

check() {
    echo "running tests"
	ctest --test-dir build --output-on-failure
}

package() {
    echo "installing ${_upstream}"
	DESTDIR="${pkgdir}" cmake --install build

	# Konfigurasi kustom (berlaku untuk semua user)
	install -Dm644 "${srcdir}/config.jsonc" "${pkgdir}/etc/xdg/fastfetch/config.jsonc"
	install -Dm644 "${srcdir}/logo.txt" "${pkgdir}/etc/xdg/fastfetch/logo.txt"
}