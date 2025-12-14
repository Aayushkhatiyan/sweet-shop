import Database from "better-sqlite3";

const db = new Database("dev.db");

// Unique relevant image URLs for each specific sweet
const sweetImages = {
  // Chocolate Category - Different chocolate images
  "Dark Chocolate Truffle": "https://images.unsplash.com/photo-1571115764535-72a726c5c2d4?w=300&h=300&fit=crop",
  "Milk Chocolate Bar": "https://images.unsplash.com/photo-1511381939415-e44015466834?w=300&h=300&fit=crop",
  "White Chocolate Mousse": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=300&fit=crop",
  
  // Macarons Category - Different colored macarons
  "Vanilla Macaron": "https://images.unsplash.com/photo-1569864358642-9d1681404f43?w=300&h=300&fit=crop",
  "Chocolate Macaron": "https://images.unsplash.com/photo-1621263766178-3f0a8a2d77f0?w=300&h=300&fit=crop",
  "Pistachio Macaron": "https://images.unsplash.com/photo-1618835964376-34c0f1d4e624?w=300&h=300&fit=crop",
  
  // Cupcakes Category - Different cupcake styles
  "Red Velvet Cupcake": "https://images.unsplash.com/photo-1586990833833-9f9d5f6b5b5c?w=300&h=300&fit=crop",
  "Chocolate Cupcake": "https://images.unsplash.com/photo-1608198093002-9334ba2e4bde?w=300&h=300&fit=crop",
  "Vanilla Cupcake": "https://images.unsplash.com/photo-1586990833833-9f9d5f6b5b5c?w=300&h=300&fit=crop",
  
  // Cakes Category - Different cake types
  "Chocolate Cake Slice": "https://images.unsplash.com/photo-1578984849515-25b2c4df5c5c?w=300&h=300&fit=crop",
  "Cheesecake Slice": "https://images.unsplash.com/photo-1528735602780-2552fd9401a9?w=300&h=300&fit=crop",
  "Carrot Cake Slice": "https://images.unsplash.com/photo-1623597059224-3b9c6c8e7b4c?w=300&h=300&fit=crop",
  
  // Cookies Category - Different cookie types
  "Chocolate Chip Cookie": "https://images.unsplash.com/photo-1499636133212-f0765d938ab9?w=300&h=300&fit=crop",
  "Oatmeal Raisin Cookie": "https://images.unsplash.com/photo-1519160178157-fbc97c8a9a24?w=300&h=300&fit=crop",
  "Sugar Cookie": "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=300&h=300&fit=crop",
  
  // Tarts Category - Different tart styles
  "Fruit Tart": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=300&h=300&fit=crop",
  "Lemon Tart": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=300&fit=crop",
  "Chocolate Tart": "https://images.unsplash.com/photo-1606313564200-e75d5e31a46c?w=300&h=300&fit=crop",
  
  // Muffins Category - Different muffin types
  "Blueberry Muffin": "https://images.unsplash.com/photo-1605503902474-8c67c9e8e51b?w=300&h=300&fit=crop",
  "Chocolate Chip Muffin": "https://images.unsplash.com/photo-1586985569310-8c1c9b0c3b5e?w=300&h=300&fit=crop",
  "Banana Nut Muffin": "https://images.unsplash.com/photo-1586985569310-8c1c9b0c3b5e?w=300&h=300&fit=crop",
  
  // Desserts Category - Different dessert styles
  "Tiramisu": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300&h=300&fit=crop",
  "Panna Cotta": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=300&fit=crop",
  "Crème Brûlée": "https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=300&h=300&fit=crop",
  
  // Brownies Category - Different brownie types
  "Chocolate Brownie": "https://images.unsplash.com/photo-1606313564200-e75d5e31a46c?w=300&h=300&fit=crop",
  "Blondie Brownie": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=300&fit=crop",
  "Double Chocolate Brownie": "https://images.unsplash.com/photo-1606313564200-e75d5e31a46c?w=300&h=300&fit=crop"
};

// Update each sweet with its relevant image
const stmt = db.prepare("UPDATE sweets SET imageUrl = ? WHERE name = ?");

let updatedCount = 0;

for (const [sweetName, imageUrl] of Object.entries(sweetImages)) {
  const result = stmt.run(imageUrl, sweetName);
  if (result.changes > 0) {
    updatedCount++;
    console.log(`Updated image for: ${sweetName}`);
  } else {
    console.log(`Sweet not found: ${sweetName}`);
  }
}

console.log(`Successfully updated ${updatedCount} sweets with unique images!`);

db.close();
