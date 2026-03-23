import express from 'express';
import payload from 'payload';

const app = express();

/** 🚨 FORCE CORS HEADERS (DO NOT USE cors() PACKAGE) */
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:3002');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization'
  );
  res.header(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS'
  );

  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  next();
});

await payload.init({
  secret: process.env.PAYLOAD_SECRET,
  express: app,
});

app.listen(3001, () => {
  console.log('Payload running on http://localhost:3001');
});
