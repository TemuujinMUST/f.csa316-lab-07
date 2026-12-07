const { calculateTotal } = require("../src/cart");
const discountService = require("../src/discountService");

jest.mock("../src/discountService");

describe("calculateTotal", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("нэг төрлийн барааны нийт үнийг зөв тооцоолно", async () => {
    // Arrange
    const items = [{ price: 1500, quantity: 2 }];

    // Act
    const total = await calculateTotal(items);

    // Assert
    expect(total).toBe(3000);
  });

  test("олон бараатай сагсны нийт үнийг зөв нэмж тооцоолно", async () => {
    // Arrange
    const items = [
      { price: 19.99, quantity: 2 },
      { price: 5.5, quantity: 3 },
      { price: 100, quantity: 1 },
    ];

    // Act
    const total = await calculateTotal(items);

    // Assert
    expect(total).toBe(156.48);
  });

  test("хоосон сагсны нийт үнэ 0 байна", async () => {
    // Arrange
    const items = [];

    // Act
    const total = await calculateTotal(items);

    // Assert
    expect(total).toBe(0);
  });

  test("сөрөг үнэтэй бараа байвал алдаа шиднэ", async () => {
    // Arrange
    const items = [{ price: -100, quantity: 1 }];

    // Act
    const act = calculateTotal(items);

    // Assert
    await expect(act).rejects.toThrow("Үнэ болон тоо ширхэг сөрөг байж болохгүй");
  });

  test("купон хэрэглэхэд гадаад API-аас авсан хөнгөлөлтийг тооцно (mock)", async () => {
    // Arrange
    discountService.getDiscountRate.mockResolvedValue(0.2); // 20% хөнгөлөлт
    const items = [{ price: 5000, quantity: 2 }];

    // Act
    const total = await calculateTotal(items, "SALE20");

    // Assert
    expect(discountService.getDiscountRate).toHaveBeenCalledTimes(1);
    expect(discountService.getDiscountRate).toHaveBeenCalledWith("SALE20");
    expect(total).toBe(8000);
  });
});
