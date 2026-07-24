const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, "public")));

// Catch-all route to serve index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`🌈 Memi's app is running at http://localhost:${PORT}`);
  console.log(`   Open this on Memi's tablet!`);
});
