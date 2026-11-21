# Math Fishing — Junior GameLab

O‘zbekcha matematika o‘yini: 60 soniya ichida misol yeching va javobi yozilgan baliqni robot-baliqchi bilan tuting. 3D uslubidagi tugmalar, SVG dengiz sahnasi va 2D animatsiyalar (framer-motion + CSS). React 19 + Vite.

## GameLab/LMS’ga yuklash

**Faqat `delivery/MathFishing.jsx` faylini yuklang.** Barcha kod, CSS, rasm, animatsiya, savollar va ovoz shu faylning ichida; yagona tashqi import — `react`. Integratsiya talablari: [delivery/LMS-INTEGRATION.md](delivery/LMS-INTEGRATION.md).

```powershell
npm.cmd run export:lms    # delivery/MathFishing.jsx ni qayta yaratadi
npm.cmd run check:lms     # eksportni statik tekshiradi va checksum chiqaradi
npm.cmd run preview:lms   # sandbox iframe + CSP ichida ko‘rish: http://127.0.0.1:4175
```

Eksport faylini qo‘lda tahrirlamang: `src/` ni o‘zgartirib qayta eksport qiling.

## Lokal ishlab chiqish

```powershell
npm.cmd install
npm.cmd run dev           # src/main.jsx — faqat lokal sinov harness’i
npm.cmd run build         # oddiy production build
npm.cmd run build:single  # bitta MathFishing.html (lokal o‘ynash uchun, LMSga kerak emas)
```

## Tuzilma

| Fayl | Mazmuni |
| --- | --- |
| `src/MathFishing.jsx` | GameLab komponenti: ekranlar, raund, callbacklar (`onFinished`, `onExit`, `config.onEvent`) |
| `src/lms/entry.jsx` | LMS kirish nuqtasi: default komponent + `mathFishingManifest` |
| `src/mathfishing.css` | Barcha stillar; build paytida `.mf-app` ga o‘raladi (`scripts/scope-css.mjs`) |
| `src/main.jsx` | Faqat lokal `npm run dev` harness’i |
| `src/game/`, `src/fish/`, `src/aquariumSimulation.js`, `src/audio/` | Savollar, baliqlar, akvarium simulyatsiyasi, ovoz |
| `scripts/export-lms.mjs`, `check-lms.mjs`, `serve-lms-preview.mjs` | Bitta JSX eksporti, tekshiruvi va sandbox preview |
| `tests/lms/runtime.jsx` | Preview/QA runner’i (LMSga yuklanmaydi) |
| `GAME_LOGIC.md` | O‘yin qoidalarining tavsifi (eski, rus tilida; ball/coin jadvali GameLab’da faqat «ball» bo‘lib ko‘rsatiladi) |

## GameLab qoidalari (GAMELAB_DEV_GUIDE.md bo‘yicha)

- Interfeys faqat o‘zbek lotin; roadmap, platforma navbari, RU/UZ almashtirgich, balans va coin olib tashlangan.
- Coin va mukofot yo‘q: seriya va bonus baliqlar faqat qo‘shimcha **ball** beradi.
- Storage ishlatilmaydi (sandbox iframe); ovoz holati bir sessiya ichida xotirada.
