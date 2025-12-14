import Database from "better-sqlite3";

const db = new Database("dev.db");

// Generate UUID function
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

const sweets = [
  // Chocolate Category
  {
    name: "Dark Chocolate Truffle",
    category: "Chocolate",
    price: 4.50,
    quantity: 30,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Rich dark chocolate truffle with smooth ganache center"
  },
  {
    name: "Milk Chocolate Bar",
    category: "Chocolate",
    price: 3.25,
    quantity: 45,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Creamy milk chocolate bar with almonds"
  },
  {
    name: "White Chocolate Mousse",
    category: "Chocolate",
    price: 5.75,
    quantity: 20,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Light and fluffy white chocolate mousse"
  },
  
  // Macarons Category
  {
    name: "Vanilla Macaron",
    category: "Macarons",
    price: 2.25,
    quantity: 35,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Classic vanilla macaron with buttercream filling"
  },
  {
    name: "Chocolate Macaron",
    category: "Macarons",
    price: 2.50,
    quantity: 40,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Rich chocolate macaron with ganache filling"
  },
  {
    name: "Pistachio Macaron",
    category: "Macarons",
    price: 2.75,
    quantity: 25,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Delicate pistachio macaron with nutty flavor"
  },
  
  // Cupcakes Category
  {
    name: "Red Velvet Cupcake",
    category: "Cupcakes",
    price: 3.50,
    quantity: 28,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Classic red velvet with cream cheese frosting"
  },
  {
    name: "Chocolate Cupcake",
    category: "Cupcakes",
    price: 3.25,
    quantity: 32,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Moist chocolate cupcake with chocolate frosting"
  },
  {
    name: "Vanilla Cupcake",
    category: "Cupcakes",
    price: 3.00,
    quantity: 38,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Light vanilla cupcake with buttercream frosting"
  },
  
  // Cakes Category
  {
    name: "Chocolate Cake Slice",
    category: "Cakes",
    price: 6.50,
    quantity: 15,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Decadent chocolate cake slice with rich frosting"
  },
  {
    name: "Cheesecake Slice",
    category: "Cakes",
    price: 7.25,
    quantity: 18,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "New York style cheesecake with berry topping"
  },
  {
    name: "Carrot Cake Slice",
    category: "Cakes",
    price: 5.75,
    quantity: 22,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Moist carrot cake with cream cheese frosting"
  },
  
  // Cookies Category
  {
    name: "Chocolate Chip Cookie",
    category: "Cookies",
    price: 1.50,
    quantity: 50,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Classic chocolate chip cookie, warm and gooey"
  },
  {
    name: "Oatmeal Raisin Cookie",
    category: "Cookies",
    price: 1.75,
    quantity: 42,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Chewy oatmeal cookie with plump raisins"
  },
  {
    name: "Sugar Cookie",
    category: "Cookies",
    price: 1.25,
    quantity: 55,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Simple sugar cookie with colorful sprinkles"
  },
  
  // Tarts Category
  {
    name: "Fruit Tart",
    category: "Tarts",
    price: 5.50,
    quantity: 20,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Fresh fruit tart with pastry cream and seasonal fruits"
  },
  {
    name: "Lemon Tart",
    category: "Tarts",
    price: 4.75,
    quantity: 24,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Tangy lemon tart with meringue topping"
  },
  {
    name: "Chocolate Tart",
    category: "Tarts",
    price: 5.25,
    quantity: 18,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Rich chocolate tart with ganache filling"
  },
  
  // Muffins Category
  {
    name: "Blueberry Muffin",
    category: "Muffins",
    price: 2.75,
    quantity: 35,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Fresh blueberry muffin with streusel topping"
  },
  {
    name: "Chocolate Chip Muffin",
    category: "Muffins",
    price: 2.50,
    quantity: 40,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Chocolate chip muffin with chocolate drizzle"
  },
  {
    name: "Banana Nut Muffin",
    category: "Muffins",
    price: 2.25,
    quantity: 30,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Moist banana muffin with walnuts"
  },
  
  // Desserts Category
  {
    name: "Tiramisu",
    category: "Desserts",
    price: 6.75,
    quantity: 16,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Classic Italian tiramisu with espresso and mascarpone"
  },
  {
    name: "Panna Cotta",
    category: "Desserts",
    price: 5.50,
    quantity: 20,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Silky vanilla panna cotta with berry coulis"
  },
  {
    name: "Crème Brûlée",
    category: "Desserts",
    price: 6.25,
    quantity: 18,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Classic crème brûlée with caramelized sugar top"
  },
  
  // Brownies Category
  {
    name: "Chocolate Brownie",
    category: "Brownies",
    price: 3.00,
    quantity: 45,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Fudgy chocolate brownie with walnuts"
  },
  {
    name: "Blondie Brownie",
    category: "Brownies",
    price: 2.75,
    quantity: 38,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Chewy blondie brownie with chocolate chips"
  },
  {
    name: "Double Chocolate Brownie",
    category: "Brownies",
    price: 3.50,
    quantity: 32,
    imageUrl: "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
    description: "Extra rich brownie with double chocolate"
  }
];

// Clear existing sweets
db.exec("DELETE FROM sweets");

// Insert new sweets
const stmt = db.prepare(`
  INSERT INTO sweets (id, name, category, price, stock, imageUrl, description, createdAt, updatedAt)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const timestamp = Math.floor(Date.now() / 1000);

for (const sweet of sweets) {
  const id = generateUUID();
  stmt.run(
    id,
    sweet.name,
    sweet.category,
    sweet.price,
    sweet.quantity, // This maps to the 'stock' column in the database
    sweet.imageUrl,
    sweet.description,
    timestamp,
    timestamp
  );
}

console.log(`Successfully added ${sweets.length} sweets to the inventory!`);

db.close();
