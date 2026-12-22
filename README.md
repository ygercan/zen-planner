# Zen Planner (`zen-planner`)

[English](#english) · [Türkçe](#türkçe)

---

## English

A calm, warm stone / charcoal aesthetic, modular Turkish personal life planner built as a cross-platform desktop app with **Tauri v2**, React, TypeScript, and Tailwind CSS.

- **Project Wiki:** [docs/WIKI.md](./docs/WIKI.md) — Architecture decisions, Electron → Tauri benchmark differences, module details, changelog, and roadmap.
- **Design References:** [docs/refs/README.md](./docs/refs/README.md)
- **Latest Release (Windows / macOS):** [GitHub Releases](https://github.com/ygercan/zen-planner/releases/latest)

### Tech Stack

- **Desktop Shell**: Tauri v2 (`src-tauri/`, `tauri-plugin-updater`, `tauri-plugin-process`, Rust `edition = 2021`)
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, `vite-plugin-pwa`
- **Editor & Icons**: TipTap (`@tiptap/react`, `@tiptap/starter-kit`), Lucide React

### Local Development

```bash
npm install
npm run dev       # Web preview (http://localhost:5173)
npm run build     # TypeScript check + production build
```

To publish a new release, bump the version in `package.json`, `src-tauri/Cargo.toml`, and `src-tauri/tauri.conf.json`, then push a `vX.Y.Z` tag. GitHub Actions automatically builds and publishes signed Windows and macOS installers with `latest.json`.

---

## Türkçe

Sakin, sıcak taş / kömür estetiğine sahip, modüler Türkçe kişisel yaşam planlayıcısı (**Tauri v2** + React + TypeScript + Tailwind CSS).

- **Proje Wikisi:** [docs/WIKI.md](./docs/WIKI.md) — Mimari kararlar, Electron → Tauri ölçüm farkları, modül detayları, sürüm geçmişi ve yol haritası.
- **Tasarım Referansları:** [docs/refs/README.md](./docs/refs/README.md)
- **Son Sürüm İndir (Windows / macOS):** [GitHub Releases](https://github.com/ygercan/zen-planner/releases/latest)

### Teknoloji Yığını

- **Masaüstü Kabuğu**: Tauri v2 (`src-tauri/`, `tauri-plugin-updater`, `tauri-plugin-process`, Rust `edition = 2021`)
- **Ön Yüz**: React, TypeScript, Vite, Tailwind CSS, `vite-plugin-pwa`
- **Editör ve İkonlar**: TipTap (`@tiptap/react`, `@tiptap/starter-kit`), Lucide React

### Yerel Geliştirme

```bash
npm install
npm run dev       # Web önizleme (http://localhost:5173)
npm run build     # TypeScript kontrolü + production build
```

Yeni sürüm yayınlamak için `package.json`, `src-tauri/Cargo.toml` ve `src-tauri/tauri.conf.json` sürümlerini güncelleyip `vX.Y.Z` etiketi push etmeniz yeterlidir; GitHub Actions Windows ve macOS kurulum dosyalarını imzalı `latest.json` ile otomatik yayınlar.
