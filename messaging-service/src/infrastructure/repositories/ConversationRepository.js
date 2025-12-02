/**
 * Conversation Repository - Prisma implementation
 */

const { prisma } = require('../database/prisma.service');

class ConversationRepository {
  /**
   * Create new conversation
   */
  static async create(conversationData) {
    return await prisma.conversation.create({
      data: conversationData,
      include: {
        participant1: true,
        participant2: true
      }
    });
  }

  /**
   * Find conversation by ID
   */
  static async findById(conversationId) {
    return await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        participant1: true,
        participant2: true,
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' }
        }
      }
    });
  }

  /**
   * Find conversation between two users
   */
  static async findByParticipants(profileId1, profileId2) {
    return await prisma.conversation.findFirst({
      where: {
        OR: [
          {
            participant1ProfileId: profileId1,
            participant2ProfileId: profileId2
          },
          {
            participant1ProfileId: profileId2,
            participant2ProfileId: profileId1
          }
        ]
      },
      include: {
        participant1: true,
        participant2: true
      }
    });
  }

  /**
   * Find all conversations for a user
   */
  static async findByUserId(profileId) {
    return await prisma.conversation.findMany({
      where: {
        OR: [
          { participant1ProfileId: profileId },
          { participant2ProfileId: profileId }
        ]
      },
      include: {
        participant1: true,
        participant2: true,
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' }
        }
      },
      orderBy: {
        lastMessageAt: 'desc'
      }
    });
  }

  /**
   * Update conversation
   */
  static async update(conversationId, updateData) {
    return await prisma.conversation.update({
      where: { id: conversationId },
      data: updateData
    });
  }

  /**
   * Update last message info
   */
  static async updateLastMessage(conversationId, messageId) {
    return await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        lastMessageId: messageId,
        lastMessageAt: new Date()
      }
    });
  }

  /**
   * Increment unread count for participant
   */
  static async incrementUnreadCount(conversationId, participantNumber) {
    const field = participantNumber === 1 ? 'unreadCount1' : 'unreadCount2';

    return await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        [field]: {
          increment: 1
        }
      }
    });
  }

  /**
   * Reset unread count for participant
   */
  static async resetUnreadCount(conversationId, participantNumber) {
    const field = participantNumber === 1 ? 'unreadCount1' : 'unreadCount2';

    return await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        [field]: 0
      }
    });
  }

  /**
   * Delete conversation
   */
  static async delete(conversationId) {
    return await prisma.conversation.delete({
      where: { id: conversationId }
    });
  }
}

module.exports = ConversationRepository;