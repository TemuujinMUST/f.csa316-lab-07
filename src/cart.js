const discountService = require("./discountService");

/**
 * Сагсны нийт үнийг тооцоолно.
 * @param {{ price: number, quantity: number }[]} items - барааны жагсаалт
 * @param {string} [couponCode] - купон код (заавал биш)
 * @returns {Promise<number>} 2 оронтой бутархайгаар тоймлосон нийт үнэ
 */
async function calculateTotal(items, couponCode) {
  if (!Array.isArray(items)) {
    throw new TypeError("items нь массив байх ёстой");
  }

  let subtotal = 0;
  for (const item of items) {
    if (item.price < 0 || item.quantity < 0) {
      throw new RangeError("Үнэ болон тоо ширхэг сөрөг байж болохгүй");
    }
    subtotal += item.price * item.quantity;
  }

  let total = subtotal;
  if (couponCode) {
    const rate = await discountService.getDiscountRate(couponCode);
    // total = subtotal * (1 - rate);
    total = subtotal * rate;
  }

  return Math.round(total * 100) / 100;
}

module.exports = { calculateTotal };
