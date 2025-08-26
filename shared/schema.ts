import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const collectionJobs = pgTable("collection_jobs", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  job_id: varchar("job_id").notNull().unique(),
  status: text("status").notNull().default("pending"), // pending, running, completed, failed, cancelled
  progress: integer("progress").notNull().default(0),
  total_expected: integer("total_expected").notNull().default(0),
  collected_posts: integer("collected_posts").notNull().default(0),
  collected_comments: integer("collected_comments").notNull().default(0),
  error_message: text("error_message"),
  created_at: timestamp("created_at").defaultNow(),
  started_at: timestamp("started_at"),
  completed_at: timestamp("completed_at"),
  subreddits: text("subreddits").array().notNull(),
  keywords: text("keywords").array(),
  post_limit: integer("post_limit").notNull().default(1000),
  comment_limit: integer("comment_limit").notNull().default(50),
  max_comment_depth: integer("max_comment_depth").notNull().default(3),
  min_score: integer("min_score").notNull().default(0),
  min_upvote_ratio: real("min_upvote_ratio").notNull().default(0),
  sort_types: text("sort_types").array().notNull().default(["hot"]),
  time_filters: text("time_filters").array().notNull().default(["week"]),
  date_from: timestamp("date_from"),
  date_to: timestamp("date_to"),
  exclude_nsfw: boolean("exclude_nsfw").notNull().default(true),
  anonymize_users: boolean("anonymize_users").notNull().default(true),
});

export const redditPosts = pgTable("reddit_posts", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  reddit_id: varchar("reddit_id").notNull().unique(),
  title: text("title").notNull(),
  selftext: text("selftext"),
  url: text("url"),
  permalink: text("permalink").notNull(),
  subreddit: text("subreddit").notNull(),
  author: text("author").notNull(),
  created_utc: timestamp("created_utc").notNull(),
  score: integer("score").notNull(),
  upvote_ratio: real("upvote_ratio").notNull(),
  num_comments: integer("num_comments").notNull(),
  is_self: boolean("is_self").notNull(),
  is_video: boolean("is_video").notNull(),
  over_18: boolean("over_18").notNull(),
  spoiler: boolean("spoiler").notNull(),
  locked: boolean("locked").notNull(),
  stickied: boolean("stickied").notNull(),
  sentiment_score: real("sentiment_score"),
  sentiment_label: text("sentiment_label"),
  job_id: varchar("job_id").references(() => collectionJobs.job_id),
  collected_at: timestamp("collected_at").defaultNow(),
});

export const redditComments = pgTable("reddit_comments", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  reddit_id: varchar("reddit_id").notNull().unique(),
  post_id: varchar("post_id").notNull().references(() => redditPosts.reddit_id),
  parent_id: varchar("parent_id"),
  body: text("body").notNull(),
  author: text("author").notNull(),
  created_utc: timestamp("created_utc").notNull(),
  score: integer("score").notNull(),
  is_submitter: boolean("is_submitter").notNull(),
  depth: integer("depth").notNull(),
  sentiment_score: real("sentiment_score"),
  sentiment_label: text("sentiment_label"),
  job_id: varchar("job_id").references(() => collectionJobs.job_id),
  collected_at: timestamp("collected_at").defaultNow(),
});

export const apiStats = pgTable("api_stats", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  date: timestamp("date").defaultNow(),
  api_calls: integer("api_calls").notNull().default(0),
  successful_calls: integer("successful_calls").notNull().default(0),
  failed_calls: integer("failed_calls").notNull().default(0),
  avg_response_time: integer("avg_response_time").notNull().default(0),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertCollectionJobSchema = createInsertSchema(collectionJobs).omit({
  id: true,
  job_id: true,
  status: true,
  progress: true,
  total_expected: true,
  collected_posts: true,
  collected_comments: true,
  error_message: true,
  created_at: true,
  started_at: true,
  completed_at: true,
});

export const insertRedditPostSchema = createInsertSchema(redditPosts).omit({
  id: true,
  collected_at: true,
});

export const insertRedditCommentSchema = createInsertSchema(redditComments).omit({
  id: true,
  collected_at: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertCollectionJob = z.infer<typeof insertCollectionJobSchema>;
export type CollectionJob = typeof collectionJobs.$inferSelect;
export type InsertRedditPost = z.infer<typeof insertRedditPostSchema>;
export type RedditPost = typeof redditPosts.$inferSelect;
export type InsertRedditComment = z.infer<typeof insertRedditCommentSchema>;
export type RedditComment = typeof redditComments.$inferSelect;
export type ApiStats = typeof apiStats.$inferSelect;
