import z from "zod";
import { userSchema } from "../users/users.types";

export const chatSchema = z.object({
    id: z.number(),
    title: z.string().min(2),
    firstMemberId: z.string(),
    secondMemberId: z.string(),
});

export const chatWithMemberSchema = chatSchema.extend({
    firstMember: userSchema.pick({ id: true, title: true }),
    secondMember: userSchema.pick({ id: true, title: true }),
})

export const chatWithMemberRowSchema = chatSchema
    .extend({
        firstMemberTitle: userSchema.shape.title,
        secondMemberTitle: userSchema.shape.title,
    })
    .transform(({ firstMemberTitle, secondMemberTitle, ...chat }) => ({
        ...chat,
        firstMember: { id: chat.firstMemberId, title: firstMemberTitle },
        secondMember: { id: chat.secondMemberId, title: secondMemberTitle },
    }));

export const ChatCreateSchema = z.object({
    title: z.string().min(2),
    userId: z.number(),
});

export const chatUpdateSchema = z.object({
    title: z.string().min(2),
});

export type ChatType = z.infer<typeof chatSchema>;
export type ChatCreateType = z.infer<typeof chatSchema>;
export type ChatUpdateType = z.infer<typeof chatSchema>;

export const chatMessageSchema = z.object({
    id: z.number(),
    content: z.string().min(1),
    authorId: z.number(),
});

export const chatCreateMessageSchema = z.object({
    content: z.string().min(1),
});

export type chatMessageType = z.infer<typeof chatMessageSchema>;
export type chatMessageCreateType = z.infer<typeof chatCreateMessageSchema>;