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
