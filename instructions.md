# Workout Tracker PWA - Setup & Installation Guide

Welcome to the Workout Tracker PWA! This is a mobile-first, fully offline-capable workout tracker built with React, Vite, and IndexedDB. 

Because it uses IndexedDB for storage, all your workout data and exercise images are stored locally and privately on your device.

## 🚀 Features
- **Offline First**: Works completely without an internet connection.
- **Local Image Storage**: Upload and save exercise reference images directly on your device.
- **Auto Image Compression**: High-quality images are automatically resized and compressed to JPEG to save your phone's storage.
- **Dynamic Categories**: Create your own exercise categories with custom emojis.
- **Calendar & Streaks**: Track your workout consistency visually.

---

## 💻 Local Development (For Developers)

If you want to run this app locally on your computer to edit the code:

1. **Install Node.js**: Ensure you have Node.js installed on your machine.
2. **Install Dependencies**: Open your terminal in the project folder and run:
   ```bash
   npm install
   ```
3. **Start the Development Server**:
   ```bash
   npm run dev
   ```
4. **Open in Browser**: The terminal will provide a local link (usually `http://localhost:5173`). Click it to view the app!

---

## 🌍 How to Deploy (Make it Public)

To use the app on your phone, you need to host it on the internet. Because this is a static app with no backend server, hosting is completely free on platforms like **Netlify** or **Vercel**.

### The Easy Way (Netlify Drop):
1. Build the production version of the app by running:
   ```bash
   npm run build
   ```
   *This will create a new folder named `dist`.*
2. Go to [Netlify Drop](https://app.netlify.com/drop).
3. Drag and drop the `dist` folder onto the Netlify webpage.
4. Netlify will instantly give you a live URL for your app!

### The GitHub Way (Continuous Deployment):
1. Push this code to a public or private GitHub repository.
2. Create an account on [Vercel](https://vercel.com/) or [Netlify](https://www.netlify.com/).
3. Connect your GitHub account and import your repository.
4. The platform will automatically detect Vite and deploy your app. Every time you push a change to GitHub, it will update automatically!

---

## 📱 How to Install on Your Phone

Once your app is deployed and you have the live URL, you can install it on your phone so it acts like a native app (full-screen, no browser bars).

### For iPhone (iOS):
1. Open the live URL in the **Safari** browser.
2. Tap the **Share** button at the bottom of the screen (the square with an arrow pointing up).
3. Scroll down and tap **"Add to Home Screen"**.
4. The app is now installed on your home screen!

### For Android:
1. Open the live URL in the **Chrome** browser.
2. Chrome may automatically show a pop-up asking you to "Install App". 
3. If the pop-up doesn't appear, tap the **three dots** in the top-right corner of the browser.
4. Select **"Add to Home Screen"** or **"Install App"**.
5. The app is now installed on your home screen!
