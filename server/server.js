require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require(
  "./config/db"
);

connectDB();

const app = express();

app.use(cors());

app.use(express.json());

app.use(
  "/api/auth",
  require("./routes/authRoutes")
);

app.use(
  "/api/meta",
  require("./routes/metaRoutes")
);

app.use(
  "/api/campaigns",
  require("./routes/campaignRoutes")
);


app.use(
  "/api/submissions",
  require("./routes/submissionRoutes")
);
app.use("/api/clients", require("./server/routes/clientRoutes"));
app.use("/api/vendors", require("./server/routes/vendorRoutes"));
app.use("/api/movies", require("./server/routes/movieRoutes"));
app.use("/api/state-cities", require("./server/routes/stateCityRoutes"));
app.use("/api/rates", require("./server/routes/rateRoutes"));
const PORT =
  process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `Server Running on ${PORT}`
  );
});
