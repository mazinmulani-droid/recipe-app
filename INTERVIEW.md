# Recipe app: interview guide

## In 30 seconds
A phone app, built with React Native, to find recipes, tick off ingredients while cooking and save favorites. It also runs in a browser. Recipes come from TheMealDB, a public API. Accounts use Clerk, and favorites of signed-in people are kept in PostgreSQL through a small Express server.

## Be open about the start
Say it early: "This began as a public course project. The changes since then are listed in the README, and I used an AI assistant for them." Then explain one change in detail. Read each file named below first, so you can answer questions about it.

## The best story: the favorites security hole
- **Problem:** the app sent the user id in the address, `/favorites/USER_ID`, and the server believed it. Anyone could read or delete another person's favorites.
- **Fix:** the app sends its login token. The server checks the token's signature with Clerk and takes the user id from inside it (`backend/src/app.js`).
- **Proof:** `backend/test/favorites.test.js` signs in as two people and shows that one cannot touch the other's list.
- **Lesson:** never trust an id sent by the client.

## Ideas to explain
- **Guest mode:** `mobile/services/favorites.js` has three functions: list, add and remove. Each uses the server for signed-in people and device storage for guests. The screens do not need to know which.
- **Slow answers:** if you tap Beef and then Chicken, the Beef answer may arrive last. Each request has an `isCurrent` flag, so late answers are ignored.
- **Saving twice:** the database has a unique index on user and recipe, so two quick taps cannot make two copies.
- **Search:** it waits until you stop typing (debounce), searches by name, then by ingredient if nothing matches.

## Questions to expect
- **Why both a server and TheMealDB?** Recipes are public, so the app reads them directly. Favorites are private, so they need a server that checks who is asking.
- **What is missing?** Guest favorites are not copied to an account after sign-up, and recipes are not available offline.

## Demo
Choose a category, open a recipe, tick an ingredient, save it, then open Favorites. Search for `paneer`.
