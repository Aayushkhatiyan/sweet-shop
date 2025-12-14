import { users, sweets, transactions, addresses, orders, orderItems, type User, type InsertUser, type Sweet, type InsertSweet, type Transaction, type InsertTransaction, type Address, type InsertAddress, type Order, type InsertOrder, type OrderItem, type InsertOrderItem } from "@shared/schema";
import { dbInstance } from "./db";
import { eq, ilike, or, sql } from "drizzle-orm";

// Type assertion to resolve database compatibility
const db = dbInstance as any;

// Debug: Check if database is connected
console.log('Database instance:', db ? 'Connected' : 'Not connected');

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser & { role?: string }): Promise<User>;
  
  getAllSweets(): Promise<Sweet[]>;
  getSweet(id: string): Promise<Sweet | undefined>;
  searchSweets(query: string): Promise<Sweet[]>;
  createSweet(sweet: InsertSweet): Promise<Sweet>;
  updateSweet(id: string, sweet: Partial<InsertSweet>): Promise<Sweet | undefined>;
  deleteSweet(id: string): Promise<boolean>;
  
  purchaseSweet(sweetId: string, userId: string, quantity: number): Promise<Transaction>;
  restockSweet(sweetId: string, quantity: number): Promise<Sweet | undefined>;
  
  getTransactionsByUser(userId: string): Promise<Transaction[]>;
  
  // Address management
  getAddressesByUser(userId: string): Promise<Address[]>;
  createAddress(address: InsertAddress): Promise<Address>;
  updateAddress(id: string, updateData: Partial<InsertAddress>): Promise<Address | undefined>;
  deleteAddress(id: string): Promise<boolean>;
  setDefaultAddress(userId: string, addressId: string): Promise<boolean>;
  
  // Order management
  createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order>;
  getOrdersByUser(userId: string): Promise<Order[]>;
  getOrderById(id: string): Promise<Order | undefined>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser & { role?: string }): Promise<User> {
    try {
      // Check if any users exist to determine the role of the new user.
      const userCountResult = await db.select({ count: sql<number>`count(*)` }).from(users);
      const userCount = userCountResult[0].count;

      // Only the first user to register gets admin role, regardless of what's requested
      const role = userCount === 0 ? "admin" : "user";

      console.log('Creating user with data:', { ...insertUser, password: '[REDACTED]', role, userCount });
      const [user] = await db
        .insert(users)
        // Always use the determined role, ignore any role from the request
        .values({ ...insertUser, role })
        .returning();
      console.log('User created in database:', user);
      return user;
    } catch (error) {
      console.error('Database insert error:', error);
      throw error;
    }
  }

  async getAllSweets(): Promise<Sweet[]> {
    try {
      console.log('Fetching all sweets...');
      // Use raw SQL query as a fallback
      const result = db.all("SELECT * FROM sweets");
      console.log('Sweets fetched successfully:', result.length);
      return result as Sweet[];
    } catch (error) {
      console.error('Error fetching sweets:', error);
      throw error;
    }
  }

  async getSweet(id: string): Promise<Sweet | undefined> {
    const [sweet] = await db.select().from(sweets).where(eq(sweets.id, id));
    return sweet || undefined;
  }

  async searchSweets(query: string): Promise<Sweet[]> {
    return db.select().from(sweets).where(
      or(
        ilike(sweets.name, `%${query}%`),
        ilike(sweets.category, `%${query}%`)
      )
    );
  }

  async createSweet(insertSweet: InsertSweet): Promise<Sweet> {
    try {
      console.log('Creating sweet with data:', insertSweet);
      const [sweet] = await db
        .insert(sweets)
        .values(insertSweet)
        .returning();
      console.log('Sweet created successfully:', sweet);
      return sweet;
    } catch (error) {
      console.error('Database insert error:', error);
      throw error;
    }
  }

  async updateSweet(id: string, updateData: Partial<InsertSweet>): Promise<Sweet | undefined> {
    const [sweet] = await db
      .update(sweets)
      .set(updateData)
      .where(eq(sweets.id, id))
      .returning();
    return sweet || undefined;
  }

  async deleteSweet(id: string): Promise<boolean> {
    const result = await db.delete(sweets).where(eq(sweets.id, id)).returning();
    return result.length > 0;
  }

  async purchaseSweet(sweetId: string, userId: string, quantity: number = 1): Promise<Transaction> {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Quantity must be a positive integer");
    }
    
    const sweet = await this.getSweet(sweetId);
    if (!sweet) {
      throw new Error("Sweet not found");
    }
    if (Number(sweet.quantity) < quantity) {
      throw new Error("Insufficient stock");
    }

    const totalPrice = (parseFloat(String(sweet.price)) * quantity).toFixed(2);

    await db
      .update(sweets)
      .set({ quantity: Number(sweet.quantity) - quantity })
      .where(eq(sweets.id, sweetId));

    const [transaction] = await db
      .insert(transactions)
      .values({
        userId,
        sweetId,
        quantity,
        totalPrice,
        type: "purchase",
      })
      .returning();

    return transaction;
  }

  async restockSweet(sweetId: string, quantity: number): Promise<Sweet | undefined> {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Quantity must be a positive integer");
    }
    
    const sweet = await this.getSweet(sweetId);
    if (!sweet) {
      throw new Error("Sweet not found");
    }

    const [updated] = await db
      .update(sweets)
      .set({ quantity: Number(sweet.quantity) + quantity })
      .where(eq(sweets.id, sweetId))
      .returning();

    return updated;
  }

  async getTransactionsByUser(userId: string): Promise<Transaction[]> {
    return db.select().from(transactions).where(eq(transactions.userId, userId));
  }

  // Address management
  async getAddressesByUser(userId: string): Promise<Address[]> {
    return db.select().from(addresses).where(eq(addresses.userId, userId));
  }

  async createAddress(address: InsertAddress): Promise<Address> {
    const [newAddress] = await db.insert(addresses).values(address).returning();
    return newAddress;
  }

  async updateAddress(id: string, updateData: Partial<InsertAddress>): Promise<Address | undefined> {
    const [updated] = await db
      .update(addresses)
      .set(updateData)
      .where(eq(addresses.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteAddress(id: string): Promise<boolean> {
    const result = await db.delete(addresses).where(eq(addresses.id, id)).returning();
    return result.length > 0;
  }

  async setDefaultAddress(userId: string, addressId: string): Promise<boolean> {
    // First, unset all default addresses for this user
    await db
      .update(addresses)
      .set({ isDefault: false })
      .where(eq(addresses.userId, userId));
    
    // Then set the new default
    const [updated] = await db
      .update(addresses)
      .set({ isDefault: true })
      .where(eq(addresses.id, addressId))
      .returning();
    
    return updated !== undefined;
  }

  // Order management
  async createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    
    // Add order items
    for (const item of items) {
      await db.insert(orderItems).values({
        ...item,
        orderId: newOrder.id,
      });
    }
    
    return newOrder;
  }

  async getOrdersByUser(userId: string): Promise<Order[]> {
    return db.select().from(orders).where(eq(orders.userId, userId));
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const [updated] = await db
      .update(orders)
      .set({ orderStatus: status })
      .where(eq(orders.id, id))
      .returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();
