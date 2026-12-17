import "dotenv/config";
import app from "./api/app.js";
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Greenify API running at http://localhost:${port}`));