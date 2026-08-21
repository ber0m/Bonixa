// js/store.js
const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: "Ароматична свічка 'Lavender Chill'",
    price: 450,
    category: "Дім",
    image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=500&q=80",
    description: "Натуральний соєвий віск з розслабляючим ароматом гірської лаванди.",
    isPopular: true,
    isOffer: false
  },
  {
    id: 2,
    name: "Керамічна кружка 'Mint Morning'",
    price: 320,
    category: "Дім",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80",
    description: "Крафтова керамічна кружка ручної роботи в матовому м'ятному кольорі.",
    isPopular: true,
    isOffer: true
  },
  {
    id: 3,
    name: "Бездротові навушники Pastel",
    price: 1290,
    category: "Гаджети",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80",
    description: "Якісний звук, стильний матовий кейс, до 20 годин автономної роботи.",
    isPopular: false,
    isOffer: true
  },
  {
    id: 4,
    name: "Шовкова маска для сну",
    price: 380,
    category: "Краса",
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=500&q=80",
    description: "100% натуральний шовк тутового шовкопряда. Ніжний до шкіри обличчя.",
    isPopular: true,
    isOffer: false
  }
];

class Store {
  static getProducts() {
    const products = localStorage.getItem('glass_products');
    if (!products) {
      localStorage.setItem('glass_products', JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(products);
  }

  static saveProducts(products) {
    localStorage.setItem('glass_products', JSON.stringify(products));
  }

  static getCart() {
    return JSON.parse(localStorage.getItem('glass_cart') || '[]');
  }

  static saveCart(cart) {
    localStorage.setItem('glass_cart', JSON.stringify(cart));
  }

  static getOrders() {
    return JSON.parse(localStorage.getItem('glass_orders') || '[]');
  }

  static saveOrders(orders) {
    localStorage.setItem('glass_orders', JSON.stringify(orders));
  }
}