import "dotenv/config";
import { app } from "./app.js";

if (!process.env.ACCESS_TOKEN_SECRET || process.env.ACCESS_TOKEN_SECRET.length < 32) {
  throw new Error("ACCESS_TOKEN_SECRET must be at least 32 characters");
}
if (!process.env.REFRESH_TOKEN_SECRET || process.env.REFRESH_TOKEN_SECRET.length < 32) {
  throw new Error("REFRESH_TOKEN_SECRET must be at least 32 characters");
}

const port = Number(process.env.PORT || 5000);

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
