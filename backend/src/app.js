import express from "express";
import cors from "cors";
import { and, desc, eq } from "drizzle-orm";
import { favoritesTable } from "./db/schema.js";

/** `getUserId` turns a login token into a user id, or throws. Tests pass in their own. */
export function createApp({ db, getUserId }) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (req, res) => res.json({ success: true }));

  // The user id always comes from the checked token, never from the address or body.
  // Otherwise anyone could read or delete another person's favorites.
  app.use("/api/favorites", async (req, res, next) => {
    try {
      const token = req.headers.authorization?.replace("Bearer ", "");
      if (!token) throw new Error("No token");
      req.userId = await getUserId(token);
      next();
    } catch {
      res.status(401).json({ error: "Please sign in" });
    }
  });

  app.get("/api/favorites", async (req, res) => {
    res.json(
      await db
        .select()
        .from(favoritesTable)
        .where(eq(favoritesTable.userId, req.userId))
        .orderBy(desc(favoritesTable.id))
    );
  });

  app.post("/api/favorites", async (req, res) => {
    const { recipeId, title, image } = req.body ?? {};
    if (!Number.isInteger(recipeId) || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "recipeId (a whole number) and title are required" });
    }
    await db
      .insert(favoritesTable)
      .values({ userId: req.userId, recipeId, title, image })
      .onConflictDoNothing();
    res.status(201).json({ recipeId });
  });

  app.delete("/api/favorites/:recipeId", async (req, res) => {
    const recipeId = Number(req.params.recipeId);
    if (!Number.isInteger(recipeId)) return res.status(400).json({ error: "Invalid recipe id" });
    await db
      .delete(favoritesTable)
      .where(and(eq(favoritesTable.userId, req.userId), eq(favoritesTable.recipeId, recipeId)));
    res.json({ recipeId });
  });

  // Express 5 sends errors from async routes here
  app.use((error, req, res, next) => {
    console.error(error);
    res.status(error.status ?? 500).json({ error: "Something went wrong" });
  });

  return app;
}
