import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { insertCollectionJobSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Dashboard stats endpoint
  app.get("/api/stats/dashboard", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Dashboard stats error:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Quick search endpoint
  app.get("/api/query/posts/simple", async (req, res) => {
    try {
      const searchParams = z.object({
        subreddits: z.string(),
        keywords: z.string().optional(),
        min_score: z.coerce.number().min(0).optional(),
        limit: z.coerce.number().min(1).max(1000).default(50),
        sort_type: z.enum(["hot", "new", "top", "rising", "controversial"]).default("hot"),
        time_filter: z.enum(["hour", "day", "week", "month", "year", "all"]).default("week"),
      }).parse(req.query);

      const results = await storage.quickSearch(searchParams);
      res.json(results);
    } catch (error) {
      console.error("Quick search error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid parameters", errors: error.errors });
      } else {
        res.status(500).json({ message: "Search failed" });
      }
    }
  });

  // Collection jobs endpoints
  app.post("/api/collect/jobs", async (req, res) => {
    try {
      const jobData = insertCollectionJobSchema.parse(req.body);
      const job = await storage.createCollectionJob(jobData);
      res.status(201).json(job);
    } catch (error) {
      console.error("Create job error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid job data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create collection job" });
      }
    }
  });

  app.get("/api/collect/jobs", async (req, res) => {
    try {
      const jobs = await storage.getCollectionJobs();
      res.json(jobs);
    } catch (error) {
      console.error("Get jobs error:", error);
      res.status(500).json({ message: "Failed to fetch collection jobs" });
    }
  });

  app.get("/api/collect/jobs/:jobId", async (req, res) => {
    try {
      const job = await storage.getCollectionJob(req.params.jobId);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      console.error("Get job error:", error);
      res.status(500).json({ message: "Failed to fetch job" });
    }
  });

  app.post("/api/collect/jobs/:jobId/cancel", async (req, res) => {
    try {
      await storage.cancelCollectionJob(req.params.jobId);
      res.json({ message: "Job cancelled successfully" });
    } catch (error) {
      console.error("Cancel job error:", error);
      res.status(500).json({ message: "Failed to cancel job" });
    }
  });

  // Analytics endpoint
  app.get("/api/analytics", async (req, res) => {
    try {
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Analytics error:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Sentiment analysis endpoint
  app.post("/api/sentiment/analyze", async (req, res) => {
    try {
      const { text } = z.object({ text: z.string().min(1) }).parse(req.body);
      const result = await storage.analyzeSentiment(text);
      res.json(result);
    } catch (error) {
      console.error("Sentiment analysis error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid text", errors: error.errors });
      } else {
        res.status(500).json({ message: "Sentiment analysis failed" });
      }
    }
  });

  // Export endpoint
  app.post("/api/export", async (req, res) => {
    try {
      const exportParams = z.object({
        jobId: z.string().optional(),
        format: z.enum(["csv", "json", "jsonl", "parquet"]).default("csv"),
        dataType: z.enum(["posts", "comments", "both", "analytics"]).default("posts"),
        filters: z.object({}).optional(),
      }).parse(req.body);

      const exportResult = await storage.exportData(exportParams);
      res.json(exportResult);
    } catch (error) {
      console.error("Export error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid export parameters", errors: error.errors });
      } else {
        res.status(500).json({ message: "Export failed" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
