const mongoose = require('mongoose');
const app = require('./app');

function startupErrorMessage(error) {
  if (error.name !== 'MongoServerError') {
    return error.constructor === Error ? error.message : error.name;
  }

  const code = Number.isInteger(error.code) ? ` (code ${error.code})` : '';
  const summary = `MongoServerError${code}`;
  if (error.code === 18 || /\b(?:bad auth|authentication failed)\b/i.test(error.message)) {
    return `${summary}. Database authentication failed. Check the database username and password.`;
  }
  if (error.code === 13) {
    return `${summary}. Check the database user's permissions.`;
  }
  return summary;
}

async function start() {
  const { MONGODB_URI, PORT = '3000' } = process.env;
  if (!MONGODB_URI) throw new Error('Set MONGODB_URI before starting the API');

  const port = Number(PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer from 1 to 65535');
  }

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const server = app.listen(port, '0.0.0.0', (error) => {
    if (error) {
      console.error(`Could not bind the HTTP server (${error.code || error.name})`);
      process.exit(1);
    }
    console.log(`Books API listening on port ${port}`);
  });

  function shutdown() {
    server.close(() => {
      mongoose.disconnect().catch((error) => {
        console.error(`Database disconnect failed (${error.name})`);
        process.exit(1);
      });
    });
  }

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error(`API startup failed. Check PORT and MONGODB_URI. ${startupErrorMessage(error)}`);
  process.exit(1);
});
