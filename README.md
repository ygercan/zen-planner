# Zen Planner

Sakin, sıcak taş / kömür estetiğine sahip, modüler Türkçe kişisel yaşam planlayıcısı (**Tauri v2** + React + TypeScript + Tailwind CSS).

- **Proje Wikisi:** [docs/WIKI.md](./docs/WIKI.md) — Mimari kararlar, Electron → Tauri ölçüm farkları, modül detayları, sürüm geçmişi ve yol haritası.
- **Tasarım Referansları:** [docs/refs/README.md](./docs/refs/README.md)
- **Son Sürüm İndir (Windows / macOS):** [GitHub Releases](https://github.com/ygercan/zen-planner/releases/latest)

## Yerel Geliştirme

```bash
npm install
npm run dev       # Web önizleme (http://localhost:5173)
npm run build     # TypeScript kontrolü + production build
```

Yeni sürüm yayınlamak için `package.json`, `src-tauri/Cargo.toml` ve `src-tauri/tauri.conf.json` sürümlerini güncelleyip `vX.Y.Z` etiketi push etmeniz yeterlidir; GitHub Actions Windows ve macOS kurulum dosyalarını imzalı `latest.json` ile otomatik yayınlar.
