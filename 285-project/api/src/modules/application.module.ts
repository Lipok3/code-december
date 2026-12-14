import { Hono } from "hono";
import { UsersModule } from "./users/users.module";
import { Database } from "bun:sqlite";
import { ChatsModule } from "./chats/chats.module";

export class ApplicationModule {
  private readonly server: Hono;
  private readonly database: Database;
  private readonly users: UsersModule;
  private readonly chats: ChatsModule;

  constructor() {
    this.server = new Hono();
    this.database = new Database("platform.sqlite");

    this.database.run("PRAGMA foreign_keys = ON");

    this.users = new UsersModule(this.database);
    this.chats = new ChatsModule(this.database);
  }

  public init(): ApplicationModule {
    const { authRouter, usersRouter, validate } = this.users.init()
    const chatsRouter = this.chats.init();

    this.server.use('*', validate);

    this.server.route("/users", usersRouter);
    this.server.route("/auth", authRouter);
    this.server.route("/chats", chatsRouter);

    return this;
  }

  public start(): Hono {
    return this.server;
  }
}
