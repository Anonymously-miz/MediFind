const mongoose = require('mongoose');
const app = require('./app');
const { port, mongoUri } = require('./config');

mongoose.connect(mongoUri).then(() => {
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
});