import { Hono, type Context, type TypedResponse } from "hono";
import type { ChatsRepository } from "./chats.repository";
import type { UsersRepository } from "../users/users.repository";
import { ApplicationValidator } from "../application.validator";
import {
  IDParamSchema,
  type ApplicationEnviroment,
  type ApplicationResult,
  type IDParamType,
} from "../application.types";
import {
  chatCreateSchema,
  chatUpdateSchema,
  chatCreateMessageSchema,
  type ChatCreateType,
  type ChatUpdateType,
  type ChatMessageCreateType,
  type ChatType,
  type ChatWithMembersType,
  type ChatMessageType,
} from "./chats.types";

export class ChatsController {
  constructor(
    private readonly repository: ChatsRepository,
    private readonly users: UsersRepository,
  ) {}

  public routes(): Hono {
    return new Hono()
      .get("/", this.findAll.bind(this))
      .post(
        "/",
        ApplicationValidator.validate("json", chatCreateSchema),
        this.create.bind(this),
      )
      .get(
        "/:id",
        ApplicationValidator.validate("param", IDParamSchema),
        this.findOne.bind(this),
      )

      .patch(
        "/:id",
        ApplicationValidator.validate("param", IDParamSchema),
        ApplicationValidator.validate("json", chatUpdateSchema),
        this.update.bind(this),
      )
      .delete(
        "/:id",
        ApplicationValidator.validate("param", IDParamSchema),
        this.destroy.bind(this),
      )

      .get(
        "/:id/messages",
        ApplicationValidator.validate("param", IDParamSchema),
        this.getMessages.bind(this),
      )
    .post(
        "/:id/messages",
    ApplicationValidator.validate("param", IDParamSchema),
        ApplicationValidator.validate("json", chatCreateMessageSchema),
        this.createMessage.bind(this),
      );
  }

  public async findAll(
    c: Context<ApplicationEnviroment>,
  ): Promise<TypedResponse<ApplicationResult<ChatWithMembersType[]>>> {
    return c.json({ success: true, data: this.repository.findAll(c.get("user").id) });
  }

  public async findOne(
    c: Context<ApplicationEnviroment, "/:id", { out: { param: IDParamType } }>,
  ): Promise<TypedResponse<ApplicationResult<ChatWithMembersType>>> {
    const { id } = c.req.valid("param");
    const chat = this.repository.findById(id, c.get("user").id);

    if (!chat) {
      return c.json({ success: false, error: "Chat not found" }, 404);
    }

    return c.json({ success: true, data: chat });
  }

  public async create(
    c: Context<ApplicationEnviroment, "/", { out: { json: ChatCreateType } }>,
  ): Promise<TypedResponse<ApplicationResult<ChatType>>> {
    const { title, userId } = c.req.valid("json");

    if (!this.users.findById(userId)) {
      return c.json({ success: false, error: "User not found" }, 404);
    }

    const chat = this.repository.create(title, c.get("user").id, userId);

    if (!chat) {
      return c.json({ success: false, error: "Could not create chat" }, 500);
    }

    return c.json({ success: true, data: chat }, 201);
  }

  public async update(
    c: Context<ApplicationEnviroment, "/:id", {
      out: { param: IDParamType; json: ChatUpdateType };
    }>,
  ): Promise<TypedResponse<ApplicationResult<ChatType>>> {
    const { id } = c.req.valid("param");
    const { title } = c.req.valid("json");

    if (!this.repository.findById(id, c.get("user").id)) {
      return c.json({ success: false, error: "Chat not found" }, 404);
    }

    const chat = this.repository.update(id, title);

    if (!chat) {
      return c.json({ success: false, error: "Chat not found" }, 404);
    }

    return c.json({ success: true, data: chat });
  }

  public async destroy(
    c: Context<ApplicationEnviroment, "/:id", { out: { param: IDParamType } }>,
  ): Promise<TypedResponse<ApplicationResult<ChatType>>> {
    const { id } = c.req.valid("param");

    if (!this.repository.findById(id, c.get("user").id)) {
      return c.json({ success: false, error: "Chat not found" }, 404);
    }

    const chat = this.repository.destroy(id);

    if (!chat) {
      return c.json({ success: false, error: "Chat not found" }, 404);
    }

    return c.json({ success: true, data: chat });
  }

  public async getMessages(
    c: Context<ApplicationEnviroment, "/:id/messages", { out: { param: IDParamType } }>,
  ): Promise<TypedResponse<ApplicationResult<ChatMessageType[]>>> {
    const { id } = c.req.valid("param");

    if (!this.repository.findById(id, c.get("user").id)) {
      return c.json({ success: false, error: "Chat not found" }, 404);
    }

    return c.json({ success: true, data: this.repository.getMessages(id) });
  }

  public async createMessage(
    c: Context<ApplicationEnviroment, "/:id/messages", {
      out: { param: IDParamType; json: ChatMessageCreateType };
    }>,
  ): Promise<TypedResponse<ApplicationResult<ChatMessageType>>> {
    const { id } = c.req.valid("param");
    const { content } = c.req.valid("json");
    const userId = c.get("user").id;

    if (!this.repository.findById(id, userId)) {
      return c.json({ success: false, error: "Chat not found" }, 404);
    }

    const message = this.repository.createMessage(userId, id, content);

    return c.json({ success: true, data: message }, 201);
  }
}
