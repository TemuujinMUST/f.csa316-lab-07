# Лаборатори 7 — GitHub Actions CI Pipeline

Энгийн тооны машины Node.js төсөл. Push болон Pull Request бүрт GitHub Actions автоматаар тест ажиллуулна.

## Ажиллуулах

```bash
npm install
npm test     # тест ажиллуулах
npm start    # жишээ гаралт харах
```

## CI workflow (`.github/workflows/ci.yml`)

| Алхам    | Юу хийдэг вэ                          |
|----------|---------------------------------------|
| Checkout | `actions/checkout@v4` — кодыг татна   |
| Setup    | `actions/setup-node@v4` — Node 24     |
| Install  | `npm install`                         |
| Test     | `npm test` (Node-ийн built-in test runner) |

## Тайлбар

**Амжилттай build:** Бүх 5 тест давж, бүх алхам ногоон ✅ болсон.

**Амжилтгүй build:** `test/calculator.test.js` доторх `add(2, 3)`-ийн хүлээгдэж буй утгыг санаатайгаар `6` болгож өөрчилсөн. Үүний улмаас "Run tests" алхам улаан ❌ болж, лог дээр `Expected values to be strictly equal: 5 !== 6` гэсэн алдаа гарсан. Тест амжилтгүй болбол `npm test` тэгээс ялгаатай exit code буцаадаг тул GitHub Actions алхмыг failed гэж тэмдэглэнэ. Утгыг буцааж засаад push хийхэд CI дахин ногоон болсон.

## Screenshot-ууд

- Амжилттай: `screenshots/success.png`
- Амжилтгүй: `screenshots/failure.png`

---

# Лаборатори 10 — Автомат тест бичих, CI Pipeline-д холбох

Тестийн сан: **Jest** (`npm install --save-dev jest`).

## Тестлэх функц: `calculateTotal(items, couponCode)` — `src/cart.js`

Сагсны барааны (`price × quantity`) нийлбэрийг тооцоолж, купон өгсөн бол хөнгөлөлтийг гадаад API-аас (`src/discountService.js`) авч хасна.

## Тестүүд (`test/cart.test.js`) — бүгд AAA (Arrange-Act-Assert) бүтэцтэй

| № | Төрөл | Тест |
|---|-------|------|
| 1 | Хэвийн | Нэг төрлийн бараа: `1500 × 2 = 3000` |
| 2 | Хэвийн | Олон бараа: `19.99×2 + 5.5×3 + 100×1 = 156.48` |
| 3 | Edge case | Хоосон сагс → `0` |
| 4 | Edge case | Сөрөг үнэ → алдаа шиднэ |
| 5 | Mock | `jest.mock` ашиглан `getDiscountRate`-ийг 20% буцаадаг болгож, сүлжээ дуудалгүйгээр `10000 → 8000` болохыг болон зөв купон кодоор дуудагдсаныг шалгана |

## CI

`.github/workflows/ci.yml`-д `npm test` алхам аль хэдийн байгаа тул Jest тестүүд push/PR бүрт автоматаар ажиллана.

---

# Лаборатори 11 — Статик шинжилгээ, эмзэг байдал илрүүлэх

## Алхам 6. `npm audit` үр дүнг ангилах

### Ерөнхий дүн

| Түвшин | Тоо | Тайлбар |
|--------|-----|---------|
| 🔴 Critical | 0 | — |
| 🟠 High | 0 | — |
| 🟡 Medium (npm: *moderate*) | 18 | `glob`, `minimatch` болон тэдгээрээс хамаарсан Jest-ийн багцууд |
| 🟢 Low | 0 | — |
| **Нийт** | **18** | Бүгд **devDependencies** (Jest) дотор |

> `npm audit --omit=dev` → **found 0 vulnerabilities**. Production хамаарал (`dependencies`) байхгүй тул бүтээгдэхүүнд очих кодонд эмзэг сан алга.

### Үндсэн эмзэг сангууд (root cause)

18-аас зөвхөн **2 сан** өөрөө эмзэг, үлдсэн 16 нь эдгээрээс хамаардаг учраас л жагсаалтад орсон.

| Сан | Суусан хувилбар | Хаанаас орж ирсэн | Advisory | Түвшин | Засагдсан хувилбар |
|-----|-----------------|-------------------|----------|--------|--------------------|
| `glob` | 13.0.7 | `jest` → `@jest/reporters`, `jest-config`, `jest-runtime` | [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c) — `ignore` pattern-д `braceExpandMax` хязгаар үйлчлэхгүй<br>[GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) — замд `{}` байвал абсолют `ignore` pattern алгасагдана | Medium | ≥ 14.0.6 |
| `glob` | 10.5.0 | `jest` → `@jest/transform` → `babel-plugin-istanbul` → `test-exclude` | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) — AbortSignal timeout-ийн дараа файлын систем үргэлжлүүлэн гүйлгэнэ<br>[GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) | Medium | ≥ 14.0.6 |
| `minimatch` | 10.2.6, 9.0.9 | `glob` болон `test-exclude`-ээр дамжиж | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) — globparts өсгөлтөөр DoS<br>[GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) — `minimatch.escape()` буруу үр дүн (CVSS 5.4) | Medium | ≥ 11.0.8 |

> ESLint-ийн ашигладаг `minimatch@11.0.10` нь засагдсан хувилбар тул эмзэг биш.

### Хамааралтайгаар нэрвэгдсэн сангууд (16)

`jest` (шууд devDependency), `jest-cli`, `@jest/core`, `@jest/reporters`, `@jest/transform`, `@jest/expect`, `@jest/globals`, `babel-jest`, `babel-plugin-istanbul`, `test-exclude`, `jest-circus`, `jest-config`, `jest-runner`, `jest-runtime`, `jest-snapshot`, `jest-resolve-dependencies` — бүгд Medium. Эдгээр нь өөрсдөө алдаагүй, зөвхөн эмзэг `glob`/`minimatch`-ийг татаж оруулдаг.

### Аль санг шинэчлэх шаардлагатай вэ?

| Сан | Шинэчлэх үү? | Шалтгаан |
|-----|--------------|----------|
| `glob`, `minimatch` | **Тийм** (Medium, яаралтай биш) | Жинхэнэ эмзэг код эндээ байна. Гэхдээ шууд хамаарал биш тул зөвхөн `jest`-ээр дамжуулан шинэчлэгдэнэ. |
| `jest` | **Тийм** — засвартай хувилбар гармагц | Эмзэг сангуудыг оруулж ирдэг цорын ганц шууд хамаарал. Одоогийн хамгийн сүүлийн хувилбар `30.5.2` нь өөрөө нэрвэгдсэн хүрээнд (`>=30.5.0`) байгаа тул шинэчлэх засвартай хувилбар хараахан алга. |

**Яагаад одоо яаралтай биш вэ:**

- Critical/High түвшний эмзэг байдал **байхгүй**.
- Бүгд зөвхөн тест ажиллуулах хэрэгсэл (devDependency) — production-д суулгагдахгүй.
- Эмзэг байдлууд нь халдагчийн удирдсан glob pattern / замаас хамаардаг. Манай төсөлд pattern-ууд нь зөвхөн өөрсдийн Jest тохиргоо, төслийн файлуудаас ирдэг, гаднаас оролт авдаггүй.

**`npm audit fix --force` ашиглаагүй шалтгаан:** энэ команд `jest`-ийг `30.5.2` → `30.4.2` руу **буулгана** (npm үүнийг breaking change гэж тэмдэглэсэн). Хуучин хувилбар руу буух нь шинэ засваруудыг алдагдуулах эрсдэлтэй тул Medium түвшний, зөвхөн dev орчинд нөлөөлөх асуудлын хувьд зөвтгөгдөхгүй.

**Засах төлөвлөгөө:**

1. Jest-ийн засвартай хувилбар (`glob ≥ 14.0.6`, `minimatch ≥ 11.0.8` ашигладаг) гармагц `npm install --save-dev jest@latest` хийнэ.
2. Түүнийг хүлээх хугацаанд GitHub Dependabot-ийг асааж, шинэ хувилбар гарахад автоматаар PR үүсгүүлнэ.
3. Шинэчилсний дараа `npm audit` дахин ажиллуулж 0 болсныг шалгаж, `npm test` бүгд ногоон эсэхийг баталгаажуулна.
