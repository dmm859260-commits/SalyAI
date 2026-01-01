import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // 1. Setup Auth (Must be first)
  await setupAuth(app);
  registerAuthRoutes(app);

  // === Me Route ===
  app.get("/api/me", (req, res) => {
    if (req.isAuthenticated()) {
      return res.json(req.user);
    }
    res.status(401).json({ message: "Not authenticated" });
  });

  // 2. Setup Integrations
  registerChatRoutes(app);
  registerImageRoutes(app);

  // 3. Application Routes
  // Note: Code login routes removed per user request for direct Replit Auth login

  // === Admin Routes (Protected) ===
  const requireAdmin = isAuthenticated; // In real app, check role too

  app.get(api.admin.stats.path, requireAdmin, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get(api.admin.codes.list.path, requireAdmin, async (req, res) => {
    const codes = await storage.getAllAccessCodes();
    res.json(codes);
  });

  app.post(api.admin.codes.create.path, requireAdmin, async (req, res) => {
    try {
      const input = api.admin.codes.create.input.parse(req.body);
      // Ensure createdBy is set from logged in user
      const code = await storage.createAccessCode({
        code: input.code,
        type: input.type,
        expiresAt: input.expiresAt,
        createdBy: (req.user as any).claims.sub
      });
      res.status(201).json(code);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.delete(api.admin.codes.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteAccessCode(Number(req.params.id));
    res.status(204).send();
  });

  // === Settings Routes ===
  app.get(api.settings.get.path, async (req, res) => {
    const setting = await storage.getSettings(req.params.entityId);
    if (!setting) return res.status(404).json({ message: "Settings not found" });
    res.json(setting);
  });

  app.put(api.settings.update.path, async (req, res) => {
    const input = api.settings.update.input.parse(req.body);
    const setting = await storage.updateSettings(req.params.entityId, input);
    res.json(setting);
  });

  // Seed Initial Data (One VIP Code for Testing)
  const existing = await storage.getAllAccessCodes();
  if (existing.length === 0) {
    await storage.createAccessCode({
      code: "VIP-2025-SALY",
      type: "vip",
      isUsed: false,
      createdBy: "system"
    });
    console.log("Seeded VIP-2025-SALY code");
  }

  return httpServer;
}
