import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import morgan from "morgan";
import { runServer } from "./server.ts";
import helmet from "helmet";

const app: Express = express();

app.use(helmet()); // Enable security headers.
app.disable("x-powered-by"); // Disable server version header.
app.use(morgan("combined")); // Enable logging.
app.use(express.static("public")); // Enable static file hosting.
app.set("view engine", "hbs"); // Configure template engine.

app.get("/", (req: Request, res: Response) => {
  res.render("index", { title: "Welcome" });
});

app.get("/monthly", (req: Request, res: Response) => {
  res.render("monthly", { title: "Welcome" });
});

app.get("/budget", (req: Request, res: Response) => {
  res.render("budget", { title: "Welcome" });
});

app.use((req: Request, res: Response) => {
  res.status(404).render("error", { message: "page not found" });
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).render("error", { message: "internal server error" });
});

runServer(app, { port: 3000, hostname: "0.0.0.0" }); // Serve application.
