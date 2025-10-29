require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const app = express();

// security
const cors = require('cors');
// const rateLimiter = require('express-rate-limit');

// API endpoints
const userRouter = require("./routes/api/user");
const blogRouter = require("./routes/api/blog");
const eventRouter = require("./routes/api/event");
const notFoundMiddleware = require('./middleware/not-found');

app.use(cors());
// app.use(
//   rateLimiter({
//     windowMs: 15 * 60 * 1000, // 15 minutes
//     max: 100, // limit each IP to 100 requests per windowMs
//   })
// );
app.use(bodyParser.json());

app.use('/api/v1/users', userRouter);
app.use('/api/v1/blogs', blogRouter);
app.use('/api/v1/events', eventRouter);

app.use(notFoundMiddleware)

const port = 3002;
app.listen(port, () => {
  console.log(`Running on http://localhost:${port}`);
});