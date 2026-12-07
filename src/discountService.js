const API_URL = "https://api.example.com/coupons";

async function getDiscountRate(couponCode) {
  const response = await fetch(`${API_URL}/${encodeURIComponent(couponCode)}`);
  if (!response.ok) {
    throw new Error("Купоны мэдээлэл авч чадсангүй");
  }
  const data = await response.json();
  return data.rate; // жишээ нь 0.1 = 10% хөнгөлөлт
}

module.exports = { getDiscountRate };
