export const chatWithMembersQuery = `
    SELECT chats.*,
        firstMember.title AS firstMemberTitle,
        secondMember.title AS secondMemberTitle
    FROM chats
        JOIN users as firstMember on firstMember.id = chats.firstMemberId
        JOIN users as secondMember on secondMember.id = chats.secondMemberId
`