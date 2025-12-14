import "dotenv/config";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { sweets } from "./shared/schema";

const sqlite = new Database("dev.db");
const db = drizzle(sqlite);

const sampleSweets = [
  {
    name: "Chocolate Truffle",
    category: "Chocolate",
    price: 4.99,
    quantity: 50,
    imageUrl: "https://images.unsplash.com/photo-1571875773068-6f8c9f820cbe?w=300&h=300&fit=crop",
    description: "Rich dark chocolate truffle with smooth ganache center"
  },
  {
    name: "Strawberry Macaron",
    category: "Macarons",
    price: 3.49,
    quantity: 30,
    imageUrl: "https://images.unsplash.com/photo-1569864358642-9d1684040f43?w=300&h=300&fit=crop",
    description: "Delicate French macaron with strawberry filling"
  },
  {
    name: "Vanilla Cupcake",
    category: "Cupcakes",
    price: 2.99,
    quantity: 40,
    imageUrl: "https://images.unsplash.com/photo-1586985289338-26db94a343b6?w=300&h=300&fit=crop",
    description: "Classic vanilla cupcake with buttercream frosting"
  },
  {
    name: "Red Velvet Cake",
    category: "Cakes",
    price: 24.99,
    quantity: 15,
    imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=300&fit=crop",
    description: "Moist red velvet cake with cream cheese frosting"
  },
  {
    name: "Chocolate Chip Cookie",
    category: "Cookies",
    price: 1.99,
    quantity: 60,
    imageUrl: "https://images.unsplash.com/photo-1499636138712-65c960b16b6a?w=300&h=300&fit=crop",
    description: "Freshly baked chocolate chip cookie with gooey center"
  },
  {
    name: "Lemon Tart",
    category: "Tarts",
    price: 5.99,
    quantity: 25,
    imageUrl: "https://images.unsplash.com/photo-1568471046142-27eb91a8b9c9?w=300&h=300&fit=crop",
    description: "Tangy lemon tart with buttery crust"
  },
  {
    name: "Blueberry Muffin",
    category: "Muffins",
    price: 3.29,
    quantity: 35,
    imageUrl: "https://images.unsplash.com/photo-1604907961053-2e8d9b2b6d6f?w=300&h=300&fit=crop",
    description: "Fresh blueberry muffin with streusel topping"
  },
  {
    name: "Tiramisu",
    category: "Desserts",
    price: 6.99,
    quantity: 20,
    imageUrl: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300&h=300&fit=crop",
    description: "Classic Italian tiramisu with coffee and mascarpone"
  },
  {
    name: "Chocolate Brownie",
    category: "Brownies",
    price: 3.99,
    quantity: 45,
    imageUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e476c31?w=300&h=300&fit=crop",
    description: "Fudgy chocolate brownie with walnuts"
  },
  {
    name: "Fruit Tart",
    category: "Tarts",
    price: 7.99,
    quantity: 18,
    imageUrl: "https://images.unsplash.com/photo-1564355613222-6c778b3d9dff?w=300&h=300&fit=crop",
    description: "Fresh seasonal fruit tart with vanilla custard"
  }
];

async function addSampleSweets() {
  try {
    console.log("Adding sample sweets to database...");
    
    for (const sweet of sampleSweets) {
      const [insertedSweet] = await db.insert(sweets).values(sweet).returning();
      console.log(`Added: ${insertedSweet.name}`);
    }
    
    console.log("All sample sweets added successfully!");
  } catch (error) {
    console.error("Error adding sweets:", error);
  } finally {
    sqlite.close();
  }
}

addSampleSweets();
