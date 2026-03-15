# Final Deployment Guide

Your project structure has now been properly organized:
- **`public/`** contains all your HTML, CSS, and Client-Side JavaScript for Netlify.
- **Root directory** contains your `server.js`, `models/`, `routes/`, `package.json`, and backend files for Render.
- A **`netlify.toml`** file has been created to automatically proxy all `/api/*` requests in your frontend to `https://invexa-stack.onrender.com/api/`.

## Step 1: Push Changes to GitHub
Since all the restructuring and configuration changes are done locally, you need to push these changes to your GitHub repository.

Open your VS Code terminal and run:
```bash
git add .
git commit -m "Restructured project and added Netlify configuration"
git push origin main
```
*(assuming your branch is `main`)*

## Step 2: Ensure Render Deployment
If your Render application (`https://invexa-stack.onrender.com`) is connected to the same GitHub repository, Render will automatically detect the new commit and rebuild the app.

If it is not already connected, log in to Render, create a Web Service, choose your repository, set the build command to `npm install`, the start command to `npm start`, and environment variables like `PORT=5000` and `MONGODB_URI`.

## Step 3: Deploy Frontend on Netlify
1. Log in to [Netlify](https://app.netlify.com/).
2. Click **Add new site** > **Import an existing project**.
3. Choose your **GitHub** repository.
4. Netlify will automatically detect the `netlify.toml` file we just created.
   - You should see the **Publish directory** is already set to `public`.
   - Leave the **Build command** empty (since no build step is required for basic HTML/JS).
5. Click **Deploy Site**.

Once Netlify finishes deploying, you will receive a Netlify link. Opening that link will load your dashboard, and clicking any button (like fetching products) will be properly proxied to your Render backend without any CORS errors.
