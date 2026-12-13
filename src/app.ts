import express, {
  type Express,
  type Request,
  type Response,
  urlencoded,
} from "express";
import morgan from "morgan";
import { runServer } from "./server.ts";
import helmet from "helmet";
import { notFound, serverError } from "./errors.ts";

const app: Express = express();

app.use(helmet()); // Enable security headers.
app.disable("x-powered-by"); // Disable server version header.
app.use(morgan("combined")); // Enable logging.
app.use(express.static("public")); // Enable static file hosting.
app.set("view engine", "hbs"); // Configure template engine.

app.get("/", (req: Request, res: Response) => {
  res.render("index", { title: "home" });
});

app.get("/monthly", (req: Request, res: Response) => {
  res.render("monthly", { title: "monthly payment" });
});

app.post("/monthly", urlencoded(), (req: Request, res: Response) => {
  console.log(req.body);
  res.render("monthly", { title: "monthly payment", breakdown: {} });
});

app.get("/budget", (req: Request, res: Response) => {
  res.render("budget", { title: "maximum affordable budget" });
});

app.post("/budget", urlencoded(), (req: Request, res: Response) => {
  console.log(req.body);
  res.render("budget", { title: "maximum affordable budget", breakdown: {} });
});

app.use(notFound);
app.use(serverError);

runServer(app, { port: 3000, hostname: "0.0.0.0" }); // Serve application.
