# SkillSwap

Teach a classmate what you know, learn what they know. No money involved.
College project built with MongoDB, Express, React, Node and Tailwind CSS.

## Run it

Needs Node.js 20.19 or newer.

```bash
npm run setup     # first time only
npm run dev       # website on http://localhost:5173, API on http://localhost:5000
```

`server/.env` must exist. If it does not, copy `server/.env.example` to `server/.env` and set `JWT_SECRET`.

With an empty `MONGODB_URI` the app uses a temporary in-memory database that already contains the demo
students. Everything resets on restart. The first run downloads a MongoDB binary.

## Connect MongoDB Atlas

1. Create a free cluster on Atlas.
2. **Database Access**: add a user with a password.
3. **Network Access**: allow your IP address. Add the college network too before the demo.
4. **Connect > Drivers**: copy the connection string into `server/.env`, with the database name before the `?`:
   `MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/skillswap?retryWrites=true&w=majority`
   (special characters in the password must be URL-encoded, for example `@` becomes `%40`)
5. `npm run seed` adds 14 demo students. Running it again resets the demo students and their swaps;
   accounts made through the website are kept, but their swaps with demo students are removed.
6. Restart `npm run dev`.

## Demo

Every demo student uses the password `demo1234`.

1. Log in as `ayesha@demo.college` (or press "Use the demo account"). Hamza is at the top as a perfect swap.
2. Open Hamza and send a request.
3. In a private window log in as `hamza@demo.college`, open My swaps and accept.
4. Chat between the two windows. New messages appear within 3 seconds.

## How matching works

`server/src/routes/students.js` compares two students' lists:

- what they teach and I want to learn: 10 points per skill
- what I teach and they want to learn: 5 points per skill
- both of the above: a "perfect swap", 100 extra points

The highest score comes first.

## Structure

```
server/src/models     User, Swap, Message
server/src/routes     auth, students, swaps
server/src/demoData.js  demo students
client/src/pages      one file per page
client/src/components shared UI
```

To serve everything from one address: `npm run build`, then `npm start`, and open http://localhost:5000.

## Deploy on Vercel

The website is served as static files and the API runs as one function (`api/index.mjs`). Settings are in `vercel.json`.

1. Atlas > **Network Access**: allow `0.0.0.0/0`, because Vercel has no fixed IP address.
2. In Vercel add two environment variables: `MONGODB_URI` and `JWT_SECRET` (see `server/.env.example`).
3. Keep the root directory as it is (not `client`), then deploy.
