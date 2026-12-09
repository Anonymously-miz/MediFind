
import app from './app.js';
import connectDB from './config/db.js';
import { port } from './config/index.js';

connectDB().then(() => {
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
});

