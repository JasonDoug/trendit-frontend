import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check for the frontend server
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "healthy", 
      frontend: "running",
      backend: "https://trendit-supabase.onrender.com",
      timestamp: new Date().toISOString() 
    });
  });

  // All other API routes handled by frontend React app -> backend
  // No duplicate routes needed - frontend makes direct calls to trendit-supabase.onrender.com

  const httpServer = createServer(app);
  return httpServer;
}
