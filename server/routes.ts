import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { hashPassword, comparePassword, generateToken, authMiddleware, adminMiddleware, type AuthRequest } from "./auth";
import { registerSchema, loginSchema, insertSweetSchema, updateSweetSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = registerSchema.parse(req.body);
      
      const existingEmail = await storage.getUserByEmail(data.email);
      if (existingEmail) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const existingUsername = await storage.getUserByUsername(data.username);
      if (existingUsername) {
        return res.status(400).json({ error: "Username already taken" });
      }

      const hashedPassword = await hashPassword(data.password);
      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
      });

      const token = generateToken(user);
      const { password: _, ...userWithoutPassword } = user;
      
      res.status(201).json({ token, user: userWithoutPassword });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(data.email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const validPassword = await comparePassword(data.password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = generateToken(user);
      const { password: _, ...userWithoutPassword } = user;
      
      res.json({ token, user: userWithoutPassword });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.get("/api/sweets", async (req, res) => {
    try {
      const sweets = await storage.getAllSweets();
      res.json(sweets);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sweets" });
    }
  });

  app.get("/api/sweets/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ error: "Search query required" });
      }
      const sweets = await storage.searchSweets(query);
      res.json(sweets);
    } catch (error) {
      res.status(500).json({ error: "Search failed" });
    }
  });

  app.get("/api/sweets/:id", async (req, res) => {
    try {
      const sweet = await storage.getSweet(req.params.id);
      if (!sweet) {
        return res.status(404).json({ error: "Sweet not found" });
      }
      res.json(sweet);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sweet" });
    }
  });

  app.post("/api/sweets", authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
      const data = insertSweetSchema.parse(req.body);
      const sweet = await storage.createSweet(data);
      res.status(201).json(sweet);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to create sweet" });
    }
  });

  app.put("/api/sweets/:id", authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
      const data = updateSweetSchema.parse(req.body);
      const sweet = await storage.updateSweet(req.params.id, data);
      if (!sweet) {
        return res.status(404).json({ error: "Sweet not found" });
      }
      res.json(sweet);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to update sweet" });
    }
  });

  app.delete("/api/sweets/:id", authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
      const deleted = await storage.deleteSweet(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Sweet not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete sweet" });
    }
  });

  const purchaseSchema = z.object({
    quantity: z.coerce.number().int().min(1).default(1),
  });

  app.post("/api/sweets/:id/purchase", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { quantity } = purchaseSchema.parse(req.body);
      const transaction = await storage.purchaseSweet(req.params.id, req.user!.id, quantity);
      res.status(201).json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      if (error instanceof Error) {
        return res.status(400).json({ error: error.message });
      }
      res.status(500).json({ error: "Purchase failed" });
    }
  });

  const restockSchema = z.object({
    quantity: z.coerce.number().int().min(1),
  });

  app.post("/api/sweets/:id/restock", authMiddleware, adminMiddleware, async (req: AuthRequest, res) => {
    try {
      const { quantity } = restockSchema.parse(req.body);
      const sweet = await storage.restockSweet(req.params.id, quantity);
      if (!sweet) {
        return res.status(404).json({ error: "Sweet not found" });
      }
      res.json(sweet);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      if (error instanceof Error) {
        return res.status(400).json({ error: error.message });
      }
      res.status(500).json({ error: "Restock failed" });
    }
  });

  return httpServer;
}
