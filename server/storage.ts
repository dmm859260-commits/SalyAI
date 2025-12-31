import { db } from "./db";
import { 
  accessCodes, settings, childSessions,
  type InsertAccessCode, type AccessCode,
  type InsertSettings, type Settings,
  type ChildSession
} from "@shared/schema";
import { eq, sql, desc, count } from "drizzle-orm";

export interface IStorage {
  // Access Codes
  createAccessCode(code: InsertAccessCode): Promise<AccessCode>;
  getAccessCode(code: string): Promise<AccessCode | undefined>;
  getAllAccessCodes(): Promise<AccessCode[]>;
  deleteAccessCode(id: number): Promise<void>;
  
  // Child Sessions
  createSession(codeId: number, deviceId: string): Promise<ChildSession>;
  getSessionsByCode(codeId: number): Promise<ChildSession[]>;
  
  // Settings
  getSettings(entityId: string): Promise<Settings | undefined>;
  updateSettings(entityId: string, settings: Partial<InsertSettings>): Promise<Settings>;
  
  // Stats
  getStats(): Promise<{
    activeUsers: number;
    totalCodes: number;
    usedCodes: number;
    vipUsers: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // === Access Codes ===
  async createAccessCode(insertCode: InsertAccessCode): Promise<AccessCode> {
    const [code] = await db.insert(accessCodes).values(insertCode).returning();
    return code;
  }

  async getAccessCode(codeString: string): Promise<AccessCode | undefined> {
    const [code] = await db.select().from(accessCodes).where(eq(accessCodes.code, codeString));
    return code;
  }

  async getAllAccessCodes(): Promise<AccessCode[]> {
    return await db.select().from(accessCodes).orderBy(desc(accessCodes.createdAt));
  }

  async deleteAccessCode(id: number): Promise<void> {
    await db.delete(accessCodes).where(eq(accessCodes.id, id));
  }

  // === Child Sessions ===
  async createSession(codeId: number, deviceId: string): Promise<ChildSession> {
    const [session] = await db.insert(childSessions).values({
      codeId,
      deviceId
    }).returning();
    return session;
  }

  async getSessionsByCode(codeId: number): Promise<ChildSession[]> {
    return await db.select().from(childSessions).where(eq(childSessions.codeId, codeId));
  }

  // === Settings ===
  async getSettings(entityId: string): Promise<Settings | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.entityId, entityId));
    return setting;
  }

  async updateSettings(entityId: string, newSettings: Partial<InsertSettings>): Promise<Settings> {
    const [setting] = await db
      .insert(settings)
      .values({ entityId, ...newSettings } as any)
      .onConflictDoUpdate({
        target: settings.entityId,
        set: newSettings,
      })
      .returning();
    return setting;
  }

  // === Stats ===
  async getStats() {
    const [codesCount] = await db.select({ count: count() }).from(accessCodes);
    const [usedCount] = await db.select({ count: count() }).from(accessCodes).where(eq(accessCodes.isUsed, true));
    const [vipCount] = await db.select({ count: count() }).from(accessCodes).where(eq(accessCodes.type, 'vip'));
    const [sessionsCount] = await db.select({ count: count() }).from(childSessions);

    return {
      activeUsers: sessionsCount.count, // Approximate
      totalCodes: codesCount.count,
      usedCodes: usedCount.count,
      vipUsers: vipCount.count,
    };
  }
}

export const storage = new DatabaseStorage();
