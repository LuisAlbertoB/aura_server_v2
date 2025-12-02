/**
 * Message Repository - Prisma implementation
 */

const { prisma } = require('../database/prisma.service');

class MessageRepository {
  /**
   * Create new message
   */
  static async create(messageData) {
    return await prisma.message.create({
      data: messageData,
      include: {
        sender: true
      }
    });
  }

  /**
   * Find message by ID
   */
  static async findById(messageId) {
    return await prisma.message.findUnique({
      where: { id: messageId },
      include: {
        sender: true,
        conversation: true,
        group: true,
        replyTo: true
      }
    });
  }

  /**
   * Find messages by conversation ID
   */
  static async findByConversationId(conversationId, options = {}) {
    const { limit = 50, cursor } = options;

    return await prisma.message.findMany({
      where: {
        conversationId,
        isDeleted: false
      },
      include: {
        sender: true,
        replyTo: {
          include: {
            sender: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit,
      ...(cursor && {
        cursor: { id: cursor },
        skip: 1
      })
    });
  }

  /**
   * Find messages by group ID
   */
  static async findByGroupId(groupId, options = {}) {
    const { limit = 50, cursor } = options;

    return await prisma.message.findMany({
      where: {
        groupId,
        isDeleted: false
      },
      include: {
        sender: true,
        replyTo: {
          include: {
            sender: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit,
      ...(cursor && {
        cursor: { id: cursor },
        skip: 1
      })
    });
  }

  /**
   * Update message
   */
  static async update(messageId, updateData) {
    return await prisma.message.update({
      where: { id: messageId },
      data: {
        ...updateData,
        isEdited: true
      },
      include: {
        sender: true
      }
    });
  }

  /**
   * Soft delete message
   */
  static async delete(messageId) {
    return await prisma.message.update({
      where: { id: messageId },
      data: {
        isDeleted: true,
        content: '[Mensaje eliminado]'
      }
    });
  }

  /**
   * Update message status
   */
  static async updateStatus(messageId, status) {
    return await prisma.message.update({
      where: { id: messageId },
      data: { status }
    });
  }

  /**
   * Count unread messages
   */
  static async countUnread(conversationId, userId) {
    return await prisma.message.count({
      where: {
        conversationId,
        senderProfileId: { not: userId },
        status: { not: 'read' },
        isDeleted: false
      }
    });
  }
}

module.exports = MessageRepository;