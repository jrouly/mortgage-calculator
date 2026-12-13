import express, { type Express, type Request, type Response } from "express";

const app: Express = express();

app.get("/", (_: Request, res: Response) => {
  res.send("Hello World!");
});

const port = 3000;
app.listen(port, () => {
  console.log(`listening on 0.0.0.0:${port}`);
});
