# StyleSync – Digital Wardrobe & Outfit Planner

StyleSync is a beginner-friendly web application for organizing clothing and planning outfits. It is built with HTML, CSS, JavaScript, Node.js, Express, EJS and MongoDB Atlas.

## Features

### Registered users
- Create an account and log in securely.
- Add clothing items to a personal wardrobe.
- Save a clothing category, color, season, optional image URL and notes.
- Edit or delete wardrobe items.
- Create outfits by selecting clothing items.
- Add an occasion, date and notes to an outfit.
- Edit or delete saved outfits.
- View a simple profile page.

### Administrator
- View a dashboard with user, clothing and outfit totals.
- View registered users.
- Delete a user and their saved wardrobe/outfit records.
- Admin pages are protected by role-based middleware.

## Smart features
- Weather-based stylist, outfit calendar and wardrobe insights.
- Public share link for any outfit (can be turned off).

## 1. Install the required software (Windows)

1. Install **Node.js LTS** from https://nodejs.org/
2. Install **Visual Studio Code** from https://code.visualstudio.com/
3. Create a free MongoDB Atlas account at https://www.mongodb.com/cloud/atlas
4. In Atlas, create a cluster and a database user (username and password).
5. In Atlas, open **Network Access** and allow your current IP address.
   - For a temporary classroom/demo setup, Atlas also allows `0.0.0.0/0`, but this permits connections from anywhere. Use it only if you understand the security trade-off, and remove it when finished.
6. In Atlas, select **Connect → Drivers**, choose Node.js, and copy the connection string.

## 2. Open the project

1. Extract `StyleSync.zip` to a folder, for example `C:\Users\YourName\Desktop\StyleSync`.
2. Open that folder in Visual Studio Code.
3. Open **Terminal → New Terminal**.

## 3. Install project packages

In the VS Code terminal, run:

```bash
npm install
```

This reads `package.json` and downloads Express, Mongoose, EJS and the other packages into `node_modules`.

## 4. Configure MongoDB

1. In the project root, make a copy of `.env.example`.
2. Rename the copy to `.env` (the filename is exactly `.env`, not `.env.txt`).
3. Open `.env` and replace the sample MongoDB connection string with your Atlas connection string.

Example:

```env
PORT=3000
MONGODB_URI=mongodb+srv://myUser:myPassword@cluster0.xxxxx.mongodb.net/stylesync?retryWrites=true&w=majority
SESSION_SECRET=make_this_a_long_random_secret
```

Replace the username, password and cluster address with your own values. If your password contains special characters such as `@`, `#` or `/`, URL-encode those characters in the connection string.

**Important:** Never upload your real `.env` file or database password to GitHub. The `.gitignore` file already excludes `.env`.

## 5. Start the website

In the terminal, run:

```bash
npm start
```

When the terminal says StyleSync is running, open:

http://localhost:3000

Keep the terminal running while you use the website. Press `Ctrl + C` in the terminal to stop the server.

For automatic server restart while developing, use:

```bash
npm run dev
```

## 6. Create an administrator account

For safety, public registration always creates a normal `user` account. Do not add a public admin-registration option.

To make your own account an administrator:

1. Register through the website.
2. Open MongoDB Atlas and choose **Browse Collections**.
3. Open the `users` collection in the `stylesync` database.
4. Find your account by email.
5. Edit its `role` field from `user` to `admin`.
6. Save the document.
7. Log out of StyleSync and log in again.

The Admin link will now appear in the navigation bar.

## Project folder structure

```text
StyleSync/
│
├── models/                 # Mongoose database models
│   ├── User.js
│   ├── ClothingItem.js
│   └── Outfit.js
│
├── routes/                 # URLs and request handling
│   ├── authRoutes.js
│   ├── wardrobeRoutes.js
│   ├── outfitRoutes.js
│   └── adminRoutes.js
│
├── middleware/
│   └── auth.js             # Login and admin access checks
│
├── views/                  # EJS pages
│   ├── partials/
│   ├── auth/
│   ├── wardrobe/
│   ├── outfits/
│   ├── admin/
│   ├── home.ejs
│   ├── profile.ejs
│   └── 404.ejs
│
├── public/
│   ├── css/style.css
│   └── js/main.js
│
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## How the MVC structure works

- **Model:** Files in `models/` describe the data saved in MongoDB. For example, `ClothingItem.js` describes a wardrobe item.
- **View:** Files in `views/` are EJS templates. They display HTML pages to the user.
- **Controller logic / routes:** Files in `routes/` receive browser requests, read or update data using models, and select which view to show. This keeps the project easy to follow without introducing extra abstractions.
- **Middleware:** `middleware/auth.js` checks whether a user is logged in and whether the user is an administrator.

## Main database collections

| Collection | Purpose |
|---|---|
| `users` | Name, email, hashed password and role |
| `clothingitems` | Clothing details and the owner of each item |
| `outfits` | Outfit name, occasion, date, selected clothing and owner |

Mongoose creates these collections automatically when the first records are saved.

## Beginner explanation of the main technologies

- **HTML:** Defines page content and forms.
- **CSS:** Controls colors, spacing, layout and responsive design.
- **JavaScript:** Adds small browser interactions, such as the mobile navigation.
- **Node.js:** Runs JavaScript on the computer/server.
- **Express.js:** Handles URLs and HTTP requests.
- **EJS:** Lets HTML pages display information from the database.
- **MongoDB Atlas:** Stores accounts, clothing items and outfits online.
- **Mongoose:** Makes it easier for Node.js to work with MongoDB documents.

## Useful URLs

| Page | URL |
|---|---|
| Home | `/` |
| Register | `/register` |
| Login | `/login` |
| Profile | `/profile` |
| Wardrobe | `/wardrobe` |
| Add clothing | `/wardrobe/new` |
| Outfit planner | `/outfits` |
| Plan outfit | `/outfits/new` |
| Admin dashboard | `/admin` |

## Common problems

**`npm is not recognized`**
- Close and reopen VS Code after installing Node.js.
- Check installation with `node -v` and `npm -v`.

**MongoDB connection error**
- Check that the Atlas connection string is correct.
- Check your database username and password.
- Check Atlas Network Access and your internet connection.
- URL-encode special characters in the database password.

**`Cannot find module ...`**
- Make sure the terminal is in the project root (the folder containing `package.json`).
- Run `npm install` again.

**The page does not open**
- Make sure `npm start` is still running.
- Visit `http://localhost:3000`.
- If port 3000 is busy, change `PORT` in `.env`.

## Deployment (Vercel)

Sessions and uploaded photos are stored in MongoDB. Set MONGODB_URI and SESSION_SECRET in Vercel, then deploy. This is a course project, not a production-hardened service.
