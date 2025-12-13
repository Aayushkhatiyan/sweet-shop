import { users, sweets, transactions, type User, type InsertUser, type Sweet, type InsertSweet, type Transaction, type InsertTransaction } from "@shared/schema";
import { db } from "./db";
import { eq, ilike, or, sql } from "drizzle-orm";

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
    const [user] = await db
      .insert(users)
      .values({ ...insertUser, role: insertUser.role || "user" })
      .returning();
    return user;
  }

  async getAllSweets(): Promise<Sweet[]> {
    return db.select().from(sweets);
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
    const [sweet] = await db
      .insert(sweets)
      .values(insertSweet)
      .returning();
    return sweet;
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
}

export const storage = new DatabaseStorage();
