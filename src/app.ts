import express, { type Express } from "express";
import morgan from "morgan";
import hbs from "hbs";
import { runServer } from "./server.ts";
import helmet from "helmet";
import { notFound, serverError } from "./errors.ts";
import { appRouter } from "./routes.ts";

const app: Express = express();

app.use(helmet()); // Enable security headers.
app.disable("x-powered-by"); // Disable server version header.
app.use(morgan("combined")); // Enable logging.
app.use(express.static("public")); // Enable static file hosting.
app.set("view engine", "hbs"); // Configure template engine.

// Register handlebars helpers.
hbs.registerHelper("toJSON", (obj: object) => JSON.stringify(obj, null, 3));

app.use(appRouter); // Register application routes.
app.use(notFound); // Register fall-thru NotFound handler.
app.use(serverError); // Register fall-thru error handler.

runServer(app, { port: 3000, hostname: "0.0.0.0" }); // Serve application.
