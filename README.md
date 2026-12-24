# StyleSync – Digital Wardrobe & Outfit Planner

**Live app:** https://stylesync-sanaamanat.vercel.app/

**Developer:** Sana Amanat (FA23-BCE-108)
**Course:** Web Technologies (CSC336), 3 Credit Hours · **Teacher:** Aamer Mehmood

StyleSync lets users record their clothes, combine them into outfits and plan what to wear.

## Features
- Register, log in, log out and view a profile. Passwords are hashed with bcryptjs.
- Add, edit and delete clothing with photo, category, colour, season and notes.
- Search and filter the wardrobe, mark favourites and log items as worn.
- Create, edit and delete outfits with an occasion, date and notes.
- Weather-based stylist, outfit calendar and wardrobe insights.
- Share an outfit through a public read-only link, and turn the link off.
- Administrator dashboard to view totals and users, and delete users.

## Technologies
HTML, CSS, JavaScript, EJS, Node.js, Express, MongoDB Atlas, Mongoose, express-session with connect-mongo, Multer, Open-Meteo API, Vercel.

## Run locally
1. Install Node.js LTS.
2. Run `npm install` in the project folder.
3. Copy `.env.example` to `.env` and set your values:

```env
PORT=3000
MONGODB_URI=your_mongodb_atlas_connection_string
SESSION_SECRET=a_long_random_secret
```

4. Run `npm start` and open http://localhost:3000. Use `npm run dev` for auto-restart.

## Deploy on Vercel
1. Push the project to GitHub without `.env` or `node_modules`.
2. In MongoDB Atlas, allow `0.0.0.0/0` under Network Access and use a strong database password.
3. Import the repository in Vercel.
4. Add `MONGODB_URI` and `SESSION_SECRET` as environment variables.
5. Deploy. Later pushes to the main branch redeploy automatically.

`vercel.json` sends all requests to `api/index.js` and includes the EJS views.

## Main pages
| Page | Path |
|---|---|
| Home | `/` |
| Register / Log in | `/register`, `/login` |
| Profile | `/profile` |
| Wardrobe | `/wardrobe` |
| Outfit planner | `/outfits` |
| Stylist | `/stylist` |
| Calendar | `/calendar` |
| Insights | `/insights` |
| Shared outfit | `/look/:shareId` |
| Admin | `/admin` |

## Project structure
```text
api/          Vercel entry point
models/       Mongoose models
routes/       Request handling
middleware/   Login and admin checks
views/        EJS pages
public/       CSS and browser JavaScript
server.js     Express app
vercel.json   Deployment settings
```

## Make an admin
Register, then in Atlas open the `users` collection, change your account's `role` from `user` to `admin`, and log in again.

## Common problems
- **Port 3000 busy:** stop the other server with `Ctrl + C`, or change `PORT`.
- **Database error:** check `MONGODB_URI`, the password and Atlas Network Access.
- **Error on Vercel:** check the Logs, and redeploy after changing environment variables.

This is a course project for personal, non-commercial use.
