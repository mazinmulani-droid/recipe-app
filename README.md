<h1 align="center">🍽️ React Native Recipe App 🍽️</h1>

![Demo App](/mobile/assets/images//screenshot-for-readme.png)

Browse recipes by category, search by dish or ingredient, tick off ingredients while you cook, and save favorites. Recipes come from [TheMealDB](https://www.themealdb.com/api.php).

**Live web version (guest mode):** https://recipe-app-qz0j.onrender.com

This began as a public React Native course project. Changes since then:

- **Secure favorites:** the server checks the Clerk login token and takes the user from it. Before, anyone could read or delete another person's favorites by changing the id in the address.
- **Guest mode:** the app works without an account. Guest favorites stay on the device.
- **Honest data:** removed the invented "30 minutes, 4 servings" that appeared on every recipe.
- **Home page:** shows recipes from the chosen category instead of random ones under its title.
- **Working ticks** for ingredients and steps, a YouTube link that works on phones and web, and a "Recipe not found" page.
- **Tests** for the server and for reading recipe data.

**Built with:** React Native, Expo Router, Express, PostgreSQL (Neon), Drizzle, Clerk.

## Run the app

```bash
cd mobile
npm install
npx expo start
```

Press `w` for the browser, or scan the code with Expo Go. No keys are needed for guest mode.

## Add accounts (optional)

`backend/.env`:

```bash
PORT=5001
DATABASE_URL=your_neon_db_url
CLERK_SECRET_KEY=your_clerk_secret_key
```

`mobile/.env`:

```bash
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
EXPO_PUBLIC_API_URL=http://your-computer-address:5001/api
```

```bash
cd backend
npm install
npx drizzle-kit migrate
npm run dev
```

## Tests

```bash
npm --prefix backend test
npm --prefix mobile test
```
