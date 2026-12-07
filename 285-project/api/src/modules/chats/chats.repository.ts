import { Database } from "bun:sqlite";
import { UsersController } from "../users/users.controller";
import { createSetAccessorDeclaration } from "typescript/unstable/ast/factory";
import type { chatMessageType, ChatType } from "./chats.types";
import { chatWithMemberQuery } from "./chats.constants";

export class ChatsRepository {
    constructor (private readonly database: Database) {}

    public init(): void {
        this.database.run(`
            CREATE TABLE IF NOT EXISTS chats (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                firstMemberId INTEGER NOT NULL,
                secondMemberId INTEGER NOT NULL,
                FOREIGN KEY (firstMemberId) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (secondMemberId) REFERENCES users(id) ON DELETE CASCADE
            );
        `);

        this.database.run(`
            CREATE TABLE IF NOT EXISTS chat_message (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT NOT NULL,
                chatId INTEGER NOT NULL,
                authorId INTEGER NOT NULL,
                FOREIGN KEY (chatId) REFERENCES chats(id) ON DELETE CASCADE,
                FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE CASCADE
            );
        `);
    
    
    }

    public findAll(userId: number): ChatType[] {
        const rows = this.database
        .query<chatWithMembersRowType, [number, number]>(
            `${chatWithMemberQuery} WHERE chats.firstMemberId = ? OR chats.secondMemberId = ?`
        )
        .all(userId, userId);

        return chatWithMember
    }

    public findById(id: number): ChatType | null {}

    public create(
        title: string,
        firstMemberId: number,
        secondMemberId: number,
    ): ChatType | null {}

    public getMessage(
        chatId: number,
    ): chatMessageType[] {

    }

    public createMessage(
        authorId: number,
        chatId: number,
        content: string
    ): chatMessageType {

    }

    public update(id: number, title: string): ChatType | null {}

    public destroy(id: number): ChatType | null {}
}
