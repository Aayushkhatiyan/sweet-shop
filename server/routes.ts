import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { hashPassword, comparePassword, generateToken, authMiddleware, adminMiddleware, type AuthRequest } from "./auth";
import { registerSchema, loginSchema, insertSweetSchema, updateSweetSchema, insertAddressSchema, insertOrderSchema } from "@shared/schema";
import { createPaymentIntent, confirmPayment, refundPayment, paymentSchema } from "./payments";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/auth/register", async (req, res) => {
    try {
      console.log("Registration request body:", req.body);
      const data = registerSchema.parse(req.body);
      console.log("Validated data:", data);
      
      const existingEmail = await storage.getUserByEmail(data.email);
      if (existingEmail) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const existingUsername = await storage.getUserByUsername(data.username);
      if (existingUsername) {
        return res.status(400).json({ error: "Username already taken" });
      }

      console.log("Creating user with data:", { ...data, password: "[REDACTED]" });
      const hashedPassword = await hashPassword(data.password);
      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
      });
      console.log("User created successfully:", user);

      const token = generateToken(user);
      const { password: _, ...userWithoutPassword } = user;
      
      res.status(201).json({ token, user: userWithoutPassword });
    } catch (error) {
      console.error("Registration error:", error);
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

  // Payment routes
  app.post("/api/payments/create-payment-intent", authMiddleware, async (req, res) => {
    try {
      const data = paymentSchema.parse(req.body);
      
      // Calculate total amount from items
      const totalAmount = data.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      const paymentIntent = await createPaymentIntent(totalAmount, data.items);
      
      res.json({
        clientSecret: paymentIntent.clientSecret,
        paymentIntentId: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
      });
    } catch (error) {
      console.error('Payment intent creation error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to create payment intent" });
    }
  });

  app.post("/api/payments/confirm", authMiddleware, async (req, res) => {
    try {
      const { paymentIntentId } = req.body;
      
      if (!paymentIntentId) {
        return res.status(400).json({ error: "Payment intent ID is required" });
      }
      
      const confirmed = await confirmPayment(paymentIntentId);
      
      if (confirmed) {
        // Here you would typically update the order status in your database
        res.json({ success: true, message: "Payment confirmed successfully" });
      } else {
        res.status(400).json({ error: "Payment confirmation failed" });
      }
    } catch (error) {
      console.error('Payment confirmation error:', error);
      res.status(500).json({ error: "Payment confirmation failed" });
    }
  });

  app.post("/api/payments/refund", authMiddleware, async (req, res) => {
    try {
      const { paymentIntentId, amount } = req.body;
      
      if (!paymentIntentId) {
        return res.status(400).json({ error: "Payment intent ID is required" });
      }
      
      const refunded = await refundPayment(paymentIntentId, amount);
      
      if (refunded) {
        res.json({ success: true, message: "Refund processed successfully" });
      } else {
        res.status(400).json({ error: "Refund processing failed" });
      }
    } catch (error) {
      console.error('Refund processing error:', error);
      res.status(500).json({ error: "Refund processing failed" });
    }
  });

  // Get Stripe publishable key for frontend
  app.get("/api/payments/config", (req, res) => {
    res.json({
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    });
  });

  // Address routes
  app.get("/api/addresses", authMiddleware, async (req, res) => {
    try {
      const user = (req as AuthRequest).user!;
      const addresses = await storage.getAddressesByUser(user.id);
      res.json(addresses);
    } catch (error) {
      console.error('Get addresses error:', error);
      res.status(500).json({ error: "Failed to fetch addresses" });
    }
  });

  app.post("/api/addresses", authMiddleware, async (req, res) => {
    try {
      const user = (req as AuthRequest).user!;
      const addressData = insertAddressSchema.parse(req.body);

      let address = await storage.createAddress({
        ...addressData,
        userId: user.id,
      });

      if (addressData.isDefault) {
        await storage.setDefaultAddress(user.id, address.id);
        const updated = await storage.updateAddress(address.id, { isDefault: true });
        if (updated) address = updated;
      }
      
      res.status(201).json(address);
    } catch (error) {
      console.error('Create address error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to create address" });
    }
  });

  app.put("/api/addresses/:id", authMiddleware, async (req, res) => {
    try {
      const user = (req as AuthRequest).user!;
      const { id } = req.params;
      const updateData = insertAddressSchema.partial().parse(req.body);
      
      const address = await storage.updateAddress(id, updateData);
      if (!address) {
        return res.status(404).json({ error: "Address not found" });
      }
      
      res.json(address);
    } catch (error) {
      console.error('Update address error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: "Failed to update address" });
    }
  });

  app.delete("/api/addresses/:id", authMiddleware, async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteAddress(id);
      
      if (!success) {
        return res.status(404).json({ error: "Address not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error('Delete address error:', error);
      res.status(500).json({ error: "Failed to delete address" });
    }
  });

  // Order routes
  app.post("/api/orders", authMiddleware, async (req, res) => {
    try {
      const user = (req as AuthRequest).user!;
      const { addressId, totalAmount, paymentMethod, deliveryFee, items } = req.body;
      
      const order = await storage.createOrder({
        userId: user.id,
        addressId,
        totalAmount,
        paymentMethod,
        deliveryFee,
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
        orderStatus: 'pending',
      }, items);
      
      res.status(201).json(order);
    } catch (error) {
      console.error('Create order error:', error);
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  app.get("/api/orders", authMiddleware, async (req, res) => {
    try {
      const user = (req as AuthRequest).user!;
      const orders = await storage.getOrdersByUser(user.id);
      res.json(orders);
    } catch (error) {
      console.error('Get orders error:', error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", authMiddleware, async (req, res) => {
    try {
      const { id } = req.params;
      const order = await storage.getOrderById(id);
      
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      res.json(order);
    } catch (error) {
      console.error('Get order error:', error);
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  return httpServer;
}
