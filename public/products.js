(function() {
const fallbackProducts = [
    {
        id: "11002",
        category: "Agri Care",
        name: "Altocare",
        unit: "250 ml",
        price: 530.00,
        mrp: 530,
        bv: 132,
        pv: 0,
        description: "Herbal plant care product for soil and leaves."
    },
    {
        id: "12004",
        category: "Capsule",
        name: "Abhinol Capsule",
        unit: "60 caps",
        price: 215.00,
        mrp: 348,
        bv: 121,
        pv: 0,
        description: "Natural capsule for vitality and energy support."
    },
    {
        id: "13003",
        category: "Clothing",
        name: "Neck Tie Premium Corporate",
        unit: "1 pc",
        price: 499.00,
        mrp: 499,
        bv: 335,
        pv: 0,
        description: "Smart corporate neck tie for professional look."
    },
    {
        id: "14001",
        category: "Color Cosmetic",
        name: "Bb Cream (Light)",
        unit: "30 gm",
        price: 175.00,
        mrp: 249,
        bv: 58,
        pv: 0,
        description: "Lightweight BB cream for smooth and even skin tone."
    },
    {
        id: "15062",
        category: "Deo & Perfume",
        name: "Perfume Bloom",
        unit: "50 ml",
        price: 315.00,
        mrp: 525,
        bv: 105,
        pv: 0,
        description: "Fresh perfume with long-lasting floral notes."
    },
    {
        id: "16121",
        category: "Face Care",
        name: "Apricot Scrub",
        unit: "60 GM",
        price: 65.00,
        mrp: 110,
        bv: 21,
        pv: 0,
        description: "Gentle scrub for clean, glowing skin."
    },
    {
        id: "19012",
        category: "Hair Care",
        name: "Hair Conditioner",
        unit: "200 ml",
        price: 117.00,
        mrp: 190,
        bv: 40,
        pv: 0,
        description: "Conditioning formula to soften and detangle hair."
    },
    {
        id: "20061",
        category: "Hand & Body Care",
        name: "Hand Wash Antiseptic",
        unit: "250 ML",
        price: 78.00,
        mrp: 97,
        bv: 25,
        pv: 0,
        description: "Antiseptic hand wash for gentle cleansing."
    },
    {
        id: "22026",
        category: "Home Care",
        name: "Dish Top",
        unit: "250 ml",
        price: 99.00,
        mrp: 155,
        bv: 30,
        pv: 0,
        description: "Powerful dish wash liquid for cleaning cookware."
    },
    {
        id: "23027",
        category: "Juice Concentrate",
        name: "Noni Juice",
        unit: "500 ml",
        price: 425.00,
        mrp: 630,
        bv: 230,
        pv: 0,
        description: "Natural wellness juice for daily immunity support."
    },
    {
        id: "24043",
        category: "Lips",
        name: "Lipstick - Fuschia Pink 05",
        unit: "4 gm",
        price: 150.00,
        mrp: 225,
        bv: 50,
        pv: 0,
        description: "Vibrant lipstick shade with a smooth finish."
    },
    {
        id: "29092",
        category: "Nail",
        name: "Nail Polish - Baby Blue Z52",
        unit: "8 ml",
        price: 70.00,
        mrp: 99,
        bv: 23,
        pv: 0,
        description: "Charming nail polish in pastel baby blue."
    }
];

if (typeof window !== 'undefined' && (!Array.isArray(window.products) || window.products.length === 0)) {
    window.products = fallbackProducts;
}
})();
