-- Keep the first copy where a recipe was saved twice, or the index cannot be created
DELETE FROM "favorites" a USING "favorites" b WHERE a."id" > b."id" AND a."user_id" = b."user_id" AND a."recipe_id" = b."recipe_id";--> statement-breakpoint
CREATE UNIQUE INDEX "favorites_user_recipe" ON "favorites" USING btree ("user_id","recipe_id");