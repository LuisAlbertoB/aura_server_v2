/**
 * User Repository - Prisma implementation
 */

const { prisma } = require('../database/prisma.service');

class UserRepository {
  /**
   * Find user by ID
   */
  static async findById(userId) {
    return await prisma.user.findUnique({
      where: { id: userId }
    });
  }

  /**
   * Find user by profile ID
   */
  static async findByProfileId(profileId) {
    return await prisma.user.findUnique({
      where: { profileId }
    });
  }

  /**
   * Find user by username
   */
  static async findByUsername(username) {
    return await prisma.user.findUnique({
      where: { username }
    });
  }

  /**
   * Create new user
   */
  static async create(userData) {
    return await prisma.user.create({
      data: userData
    });
  }

  /**
   * Update user
   */
  static async update(userId, updateData) {
    return await prisma.user.update({
      where: { id: userId },
      data: updateData
    });
  }

  /**
   * Update user status (online/offline)
   */
  static async updateStatus(userId, isOnline) {
    return await prisma.user.update({
      where: { id: userId },
      data: {
        isOnline,
        lastSeenAt: new Date()
      }
    });
  }

  /**
   * Find multiple users by profile IDs
   */
  static async findByProfileIds(profileIds) {
    return await prisma.user.findMany({
      where: {
        profileId: {
          in: profileIds
        }
      }
    });
  }

  /**
   * Search users by username
   */
  static async searchByUsername(searchTerm, limit = 10) {
    return await prisma.user.findMany({
      where: {
        username: {
          contains: searchTerm,
          mode: 'insensitive'
        },
        isActive: true
      },
      take: limit
    });
  }

  /**
   * Delete user (soft delete)
   */
  static async delete(userId) {
    return await prisma.user.update({
      where: { id: userId },
      data: { isActive: false }
    });
  }
}

module.exports = UserRepository;