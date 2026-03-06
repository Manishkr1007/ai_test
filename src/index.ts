const port = process.env.PORT ?? 3000;
import { createApp } from "./app.js";

const app = createApp();

app.listen(port, () => {
  console.log(`AI Test Automation API listening on http://localhost:${port}`);
});
