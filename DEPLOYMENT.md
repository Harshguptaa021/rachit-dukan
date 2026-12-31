# Deployment

This project can be deployed with the frontend on Vercel, the API on Render,
and MongoDB Atlas for the database.

## 1. Prepare the database and repository

1. Create a MongoDB Atlas database and copy its connection URI. Use a database
   user with a strong password and configure Atlas network access for your
   deployment environment.
2. This project folder is not currently a Git repository. Create a GitHub
   repository for it and publish the `yasho-digital` folder. Do not commit
   either `.env` file or paste secrets into source files.

## 2. Deploy the API

1. In Render, create a **Blueprint** from the repository. Render will use
   `render.yaml` and deploy the API from `backend`.
2. Set the requested environment variables in Render:
   - `MONGO_URI`: the Atlas connection URI
   - `JWT_SECRET`: a long, unique random secret
   - `CLIENT_URL`: the exact production frontend origin, for example
     `https://your-site.vercel.app` (no trailing slash)
   - `STORE_WHATSAPP`: the store's WhatsApp number, country code included and
     with no `+` or spaces
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the initial admin credentials; use a
     password of at least 10 characters
3. Wait for the Render health check at `/health` to pass. Copy the API's
   `onrender.com` URL.

## 3. Deploy the frontend

1. Import the same repository into Vercel and set the project **Root
   Directory** to `frontend`.
2. Add the environment variable `VITE_API_URL` with the API URL followed by
   `/api`, for example `https://your-api.onrender.com/api`.
3. Deploy the site and copy its production origin (for example
   `https://your-site.vercel.app`).
4. If that origin differs from the `CLIENT_URL` entered in Render, update
   `CLIENT_URL` in Render to the exact origin and redeploy the API. Redeploy
   the frontend after changing `VITE_API_URL`.

Vercel's `frontend/vercel.json` routes client-side React Router URLs back to
the app, so product, cart, checkout, and admin routes work on direct visits.

## 4. Create the first admin account

Run `npm run seed` from `backend` once in a shell where `MONGO_URI`,
`ADMIN_EMAIL`, and `ADMIN_PASSWORD` are set to the same values configured in
Render. This creates or updates the admin account in the production database.
Use the `/admin` page to sign in.

Keep all production credentials in the hosting provider's environment
settings. Never commit production `.env` files.
