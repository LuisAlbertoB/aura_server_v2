/**
 * GroupMember Repository - Prisma implementation
 */

const { prisma } = require('../database/prisma.service');

class GroupMemberRepository {
  /**
   * Add member to group
   */
  static async create(memberData) {
    return await prisma.groupMember.create({
      data: memberData,
      include: {
        member: true,
        group: true
      }
    });
  }

  /**
   * Find member by ID
   */
  static async findById(memberId) {
    return await prisma.groupMember.findUnique({
      where: { id: memberId },
      include: {
        member: true,
        group: true
      }
    });
  }

  /**
   * Find member by group and profile ID
   */
  static async findByGroupAndProfile(groupId, profileId) {
    return await prisma.groupMember.findUnique({
      where: {
        groupId_profileId: {
          groupId,
          profileId
        }
      },
      include: {
        member: true
      }
    });
  }

  /**
   * Find all members of a group
   */
  static async findByGroupId(groupId, options = {}) {
    const where = { groupId };

    if (options.status) where.status = options.status;
    if (options.role) where.role = options.role;

    return await prisma.groupMember.findMany({
      where,
      include: {
        member: true
      },
      orderBy: {
        joinedAt: 'asc'
      }
    });
  }

  /**
   * Find all groups for a user
   */
  static async findByProfileId(profileId, options = {}) {
    const where = { profileId };

    if (options.status) where.status = options.status;

    return await prisma.groupMember.findMany({
      where,
      include: {
        group: {
          include: {
            creator: true
          }
        }
      },
      orderBy: {
        joinedAt: 'desc'
      }
    });
  }

  /**
   * Update member
   */
  static async update(memberId, updateData) {
    return await prisma.groupMember.update({
      where: { id: memberId },
      data: updateData
    });
  }

  /**
   * Update member role
   */
  static async updateRole(memberId, role) {
    return await prisma.groupMember.update({
      where: { id: memberId },
      data: { role }
    });
  }

  /**
   * Update member status
   */
  static async updateStatus(memberId, status) {
    return await prisma.groupMember.update({
      where: { id: memberId },
      data: { status }
    });
  }

  /**
   * Reset unread count
   */
  static async resetUnreadCount(memberId) {
    return await prisma.groupMember.update({
      where: { id: memberId },
      data: { unreadCount: 0 }
    });
  }

  /**
   * Increment unread count
   */
  static async incrementUnreadCount(memberId) {
    return await prisma.groupMember.update({
      where: { id: memberId },
      data: {
        unreadCount: {
          increment: 1
        }
      }
    });
  }

  /**
   * Delete member
   */
  static async delete(memberId) {
    return await prisma.groupMember.delete({
      where: { id: memberId }
    });
  }

  /**
   * Count active members in group
   */
  static async countActiveMembers(groupId) {
    return await prisma.groupMember.count({
      where: {
        groupId,
        status: 'active'
      }
    });
  }
}

module.exports = GroupMemberRepository;