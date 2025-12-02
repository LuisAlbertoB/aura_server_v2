/**
 * Group Repository - Prisma implementation
 */

const { prisma } = require('../database/prisma.service');

class GroupRepository {
  /**
   * Create new group
   */
  static async create(groupData) {
    return await prisma.group.create({
      data: groupData,
      include: {
        creator: true
      }
    });
  }

  /**
   * Find group by ID
   */
  static async findById(groupId) {
    return await prisma.group.findUnique({
      where: { id: groupId },
      include: {
        creator: true,
        members: {
          include: {
            member: true
          }
        }
      }
    });
  }

  /**
   * Find all groups
   */
  static async findAll(filters = {}) {
    const where = {};

    if (filters.groupType) where.groupType = filters.groupType;
    if (filters.status) where.status = filters.status;
    if (filters.isPublic !== undefined) where.isPublic = filters.isPublic;

    return await prisma.group.findMany({
      where,
      include: {
        creator: true,
        _count: {
          select: { members: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  /**
   * Find groups by creator
   */
  static async findByCreator(creatorProfileId) {
    return await prisma.group.findMany({
      where: { creatorProfileId },
      include: {
        _count: {
          select: { members: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  /**
   * Update group
   */
  static async update(groupId, updateData) {
    return await prisma.group.update({
      where: { id: groupId },
      data: updateData
    });
  }

  /**
   * Update member count
   */
  static async updateMemberCount(groupId, increment = true) {
    return await prisma.group.update({
      where: { id: groupId },
      data: {
        memberCount: {
          [increment ? 'increment' : 'decrement']: 1
        }
      }
    });
  }

  /**
   * Update last message time
   */
  static async updateLastMessage(groupId) {
    return await prisma.group.update({
      where: { id: groupId },
      data: {
        lastMessageAt: new Date()
      }
    });
  }

  /**
   * Delete group
   */
  static async delete(groupId) {
    return await prisma.group.delete({
      where: { id: groupId }
    });
  }
}

module.exports = GroupRepository;