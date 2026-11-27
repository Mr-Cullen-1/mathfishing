# Math Fishing — bitta JSX o‘yin uchun GameLab/LMS integratsiya talablari

**Dev jamoaga topshirish hujjati · kontrakt v1 · o‘yin versiyasi 1.0.0**

Format Bridge Master va Block Puzzle bilan bir xil: LMS bitta `MathFishing.jsx` ni yuklaydi, React muhitida izolyatsiyalangan iframe ichida mount qiladi va callbackslarni parent orqali backendga uzatadi.

## 1. Topshiriladigan fayllar

| Fayl | Vazifasi |
| --- | --- |
| `MathFishing.jsx` | LMSga yuklanadigan to‘liq o‘yin |
| `LMS-INTEGRATION.md` | Ushbu hujjat; LMSga kontent sifatida yuklash shart emas |

JSX ichida: o‘zbekcha matnlar, CSS, maskot rasmi (data URI), SVG baliqlar/dengiz sahnasi, 2D animatsiyalar (framer-motion + CSS), sintezlangan ovoz (Web Audio), savol generatori va o‘yin mantig‘i. Qo‘shimcha CSS/rasm/font/ovoz fayli, CDN, tashqi so‘rov yoki `localStorage` talab qilinmaydi. Shrift: `Aeonik → Nunito → Inter → Segoe UI → system-ui` zanjiri (hech biri faylga joylanmagan; qaysi biri bo‘lsa, shuni ishlatadi).

## 2. Fayl formati va runtime

```js
import Game, { mathFishingManifest } from "./MathFishing.jsx";
```

`default` — React function component. Named export:

```js
{
  contractVersion: 1,
  gameId: "math-fishing",
  version: "1.0.0",
  runtime: "react-19",
  requiredCapabilities: ["resize-observer"],
  roundSeconds: 60
}
```

| Talab | Qaror |
| --- | --- |
| Manba formati | UTF-8 `.jsx`, ES module. JSX allaqachon `React.createElement` ga kompilyatsiya qilingan |
| Tashqi import | **Faqat `react`** (`import * as React` va nomli importlar). Boshqa import, dynamic import, `import.meta`, `process.env` yo‘q |
| React | React 19 bilan tekshirilgan (19.2.x). ReactDOM va React bir xil versiyada, har runnerda bitta nusxa |
| Brauzer | Canvas shart emas; `ResizeObserver`, `requestAnimationFrame`, CSS `dvh`, Web Audio (ixtiyoriy) |
| Ovoz | Faqat «Baliq ovini boshlash» tugmasi bosilgach yoqiladi; ishlamasa o‘yin jim davom etadi |
| Mount | Client-side `createRoot`; SSR kerak emas. Komponent o‘zi React root yaratmaydi |
| Hajm | ≈ 1,0 MB, shundan maskot rasmi ≈ 310 KB (upload limiti ≥ 5 MiB tavsiya) |
| CSP | `eval` / `new Function` ishlatilmaydi. Inline CSS komponent ichidagi `<style>` elementida (`styleNonce` propi qo‘llab-quvvatlanadi) |

Barcha CSS qoidalari `.mf-app` ildiziga o‘ralgan va `@keyframes` nomlari `mf-` bilan boshlanadi, shuning uchun o‘yin host sahifaning stillariga tegmaydi. Shunday bo‘lsa-da, tavsiya — alohida iframe.

## 3. Ishga tushirish va izolyatsiya

```html
<iframe
  title="Math Fishing"
  src="RUNTIME_URL"
  sandbox="allow-scripts"
  allow="autoplay; fullscreen"
  referrerpolicy="no-referrer"
  style="width:100%;height:100%;border:0;display:block"
></iframe>
```

Iframe ichida `<div id="root"></div>`, viewport meta va `html, body, #root { margin: 0; height: 100% }` bo‘lsin. O‘yin butun iframe viewportini egallaydi (`min-height: 100dvh`); parent konteyner balandligi aniq bo‘lsin. Kirish modalkasi `position: fixed` — iframe viewportiga aniq sig‘adi va hech qachon scroll chiqarmaydi (host sahifada body margin bo‘lsa ham). Tor ekranda (≤ 820 px) vaqt va misol suv sahnasi ustida turadi; o‘yin ekrani kerak bo‘lsa o‘zi ichida scroll qiladi.

Tekshirilgan CSP:

```http
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'
X-Content-Type-Options: nosniff
```

Sandboxga `allow-same-origin` kerak emas; o‘yin storage’ga murojaat qilmaydi (ovoz holati faqat xotirada, bir sessiya ichida). O‘yin backendga so‘rov yubormaydi, login/token saqlamaydi.

## 4. Komponent propslari

```jsx
<Game
  key={`${launchId}:${revisionId}`}
  classLevel={1}
  lang="uz"
  config={{ onEvent: event => bridge.send("event", event) }}
  onFinished={result => bridge.send("completed", result)}
  onExit={metadata => bridge.send("exited", metadata)}
/>
```

| Prop | Default / kontrakt |
| --- | --- |
| `classLevel` | `1`; metadata sifatida payload va eventlarga yoziladi. **Hozir savollar sinfga qarab o‘zgarmaydi**: 1-sinf «10 gacha qo‘shish va ayirish» mavzusi (`a + b`, `a − b`, `a + ? = c`). Qiyinlik tanlash yo‘q — bitta oddiy rejim |
| `lang` | `"uz"`; boshqa til uchun `config.translations[lang]` |
| `config.onEvent` | ixtiyoriy callback; analytics eventlari |
| `config.translations[lang]` | ixtiyoriy matn override’lari (bo‘limlar bo‘yicha: `intro`, `countdown`, `game`, `results`, `error`, `exit`); default o‘zbek lug‘ati saqlanadi |
| `onFinished(result)` | ixtiyoriy; **har bir tugagan 60 soniyalik raund oxirida bir marta** |
| `onExit(metadata)` | ixtiyoriy; berilsa o‘yinda «Chiqish» tugmalari ko‘rinadi (kirish, sanoq, o‘yin, natija ekranlarida). Berilmasa tugmalar yo‘q |
| `styleNonce` | ixtiyoriy; qat’iy CSP uchun `<style>` nonce |

Callback xatosi yoki rad etilgan Promise o‘yinni to‘xtatmaydi. Bir mount davomida `classLevel` yoki boshqa launch parametrlarini almashtirmang — yangi `key` bilan qayta mount qiling.

## 5. Natija va eventlar

`onFinished` payload (qiymatlar namunaviy):

```json
{
  "gameId": "math-fishing",
  "sessionId": "6fc4334b-f1e0-4773-b27f-ba5f5899b76e",
  "classLevel": 1,
  "status": "completed",
  "score": 250,
  "basePoints": 230,
  "bonusPoints": 20,
  "correctAnswers": 23,
  "wrongAnswers": 1,
  "attempts": 24,
  "accuracy": 0.958,
  "bestStreak": 20,
  "durationSeconds": 69,
  "completedAt": "2026-11-21T11:33:15.998Z"
}
```

- `score` = `basePoints + bonusPoints`. Har to‘g‘ri javob +5 ball. Seriya (3/5/10 ketma-ket) va bonus baliqlar (sariq / oltin) qo‘shimcha ball beradi — bu `bonusPoints`. **GameLab’da coin, balans va mukofot yo‘q**: o‘yin faqat ball ko‘rsatadi, coin ko‘rsatmaydi.
- `durationSeconds` — faol o‘yin vaqti (tab yashirin bo‘lsa soat to‘xtaydi). To‘g‘ri javob +0,5 s qo‘shgani uchun 60 dan oshishi mumkin.
- `accuracy` — `correctAnswers / attempts`, 0–1.
- Yangi raund (`Yana o‘ynash`) yangi `sessionId` oladi. Bir `sessionId` uchun `onFinished` bir marta chaqiriladi.
- Raund tugamasdan chiqilsa (`onExit`) `onFinished` chaqirilmaydi.

Server tekshirishi tavsiya: `status === "completed"`, `sessionId` UUID, barcha sonlar finite va manfiy emas, `attempts === correctAnswers + wrongAnswers`, `accuracy` 0–1. **Client natijasi ishonchli server isboti emas**: payload ichida javoblar ro‘yxati yo‘q, shuning uchun backend mexanikani qayta hisoblay olmaydi. Yuqori ahamiyatli baho yoki mukofot uchun ishlatmang.

Eventlar (`config.onEvent`), shakli: `{ name, gameId, sessionId, timestamp, classLevel, ...qo‘shimcha }`:

| name | Qachon | Qo‘shimcha maydonlar |
| --- | --- | --- |
| `game_opened` | mount bo‘lganda bir marta (`sessionId: null`) | — |
| `round_started` | «Baliq ovini boshlash» / «Yana o‘ynash» | — |
| `round_completed` | `onFinished` bilan birga | `score`, `accuracy` |
| `game_exited` | `onExit` bilan birga | `screen` (`intro`/`countdown`/`game`/`results`) |
| `game_error` | o‘yin ichida kutilmagan xato; foydalanuvchiga «Qayta urinish» ko‘rsatiladi | — |

`onExit` metadata: `{ sessionId, classLevel, screen }`. Parentning o‘z yopish tugmasi `onExit` ni chaqirmaydi — host o‘z chiqishini alohida qayd qiladi.

## 6. Dars qachon completed bo‘ladi?

**Bitta `onFinished` = bitta raund.** Raund har doim `completed` bilan tugaydi (yutuq/yutqazish yo‘q), shuning uchun «o‘tdi» mezonini LMS activity sozlamasida belgilang (masalan: kamida bitta raund, yoki `score ≥ N`, yoki `accuracy ≥ M`). Runtime siyosatni taxmin qilmaydi.

Idempotency kaliti: `(launchId, gameId, sessionId)`; eventlar uchun `(launchId, messageId)`. Qayta yuborilgan natija mukofotni ko‘paytirmasligi kerak.

Checkpoint/resume yo‘q: raund xotirada, refresh qayta boshlaydi.

## 7. Iframe ↔ parent transporti (tavsiya)

Bridge Master hujjatidagi bilan bir xil: protokol `lms-game/v1`, har mount uchun yangi `channelId` va **MessageChannel**; runtime → parent envelope `{ protocol, channelId, messageId, type: "ready" | "completed" | "exited" | "event" | "error", payload }`; parent faqat o‘zi yaratgan iframe’dan va kutilgan `channelId` bilan kelgan xabarni qabul qiladi, durable outbox’ga yozgach ACK qaytaradi. Bu qatlam LMS runneriga tegishli; o‘yin faqat yuqoridagi propslar bilan ishlaydi. Namuna runner: `tests/lms/runtime.jsx` va `scripts/serve-lms-preview.mjs` (faqat QA, LMSga yuklanmaydi).

## 8. Keyingi yangilanishlar

1. Loyiha source’ida (`src/`) dizayn/savol/mexanika o‘zgartiriladi.
2. `npm run export:lms` → yangi `delivery/MathFishing.jsx`.
3. `npm run check:lms` — eksportni statik tekshiradi: faqat `react` importi, dynamic import/eval/storage/network yo‘qligi, CSS to‘liq `.mf-app` ga o‘ralganligi, interfeysda ruscha matn qolmaganligi; checksum chiqaradi.
4. `npm run preview:lms` — eksportni LMS’dagidek sandbox iframe + CSP ichida ochadi (`http://127.0.0.1:4175`).
5. Shu bitta JSX LMSga draft sifatida yuklanadi → Preview → Publish.

Eksport faylini qo‘lda tahrirlash o‘rniga source’ni o‘zgartirib qayta eksport qiling. CSS/animatsiya/savollar o‘zgarishi va mavjud props/callbacklar saqlanishi kontrakt v1 doirasida; yangi tashqi import, yangi brauzer ruxsati yoki incompatible payload `contractVersion` ni oshirishni talab qiladi.

## 9. Tekshiruv natijalari

Joriy eksport: **1 026 177 bayt**, SHA-256 `0813d5c0d44dfc10e7a08e136ffbc01f4c56fcb8570193fa12e44ef1e3cccd87` (har eksportdan keyin `npm run check:lms` joriy qiymatni chiqaradi).

Bajarilgan (Chrome, headless, mahalliy QA serveri — `sandbox="allow-scripts"` iframe va yuqoridagi CSP bilan; dizayn yangilanishidan keyin qayta o‘tkazildi):

- `check:lms` o‘tdi: yagona `react` importi, `default` + `mathFishingManifest` eksporti, 19 ta `mf-` keyframes, hamma CSS selektori `.mf-app` ichida.
- Haqiqiy raund (60 soniya, real vaqtda): kirish → sanoq → o‘yin; 7 ta to‘g‘ri va 1 ta xato javob tanlandi, hisob 39 (35 + 4 bonus), eng uzun seriya 7. Bitta `completed` callback, eventlar ketma-ketligi `ready → game_opened → round_started → completed → round_completed`; «Yana o‘ynash» yangi sessiya boshladi (`round_started`), «Chiqish» `game_exited` va `exited` yubordi. `attempts === correctAnswers + wrongAnswers`.
- Ekranlar ko‘zdan kechirildi: kirish (4 qadam), sanoq, o‘yin va natija — 1366×768 va 390×844 da; kirish va o‘yin yana 820×1180 va 740×360 da; natija 360×640 da.
- Tashqi tarmoq so‘rovi 0 ta; o‘yin freymida konsol xatosi, ogohlantirish yoki CSP buzilishi yo‘q.

**Bajarilmagan:** haqiqiy LMS, auth/backend, durable outbox/ACK, haqiqiy Android/iPhone va Safari, ovozning eshitilishi (faqat kod darajasida), ekran o‘qish dasturi bilan tekshiruv. Ular LMS dev jamoasining qabul mezonlari bo‘lib qoladi.
