/**
 * Prisma Service - Singleton instance for database access
 */

const { PrismaClient } = require('@prisma/client');

class PrismaService {
    constructor() {
        if (PrismaService.instance) {
            return PrismaService.instance;
        }

        this.prisma = new PrismaClient({
            log: process.env.NODE_ENV === 'development'
                ? ['query', 'info', 'warn', 'error']
                : ['warn', 'error'],
        });

        PrismaService.instance = this;
    }

    /**
     * Get Prisma Client instance
     */
    static getInstance() {
        if (!PrismaService.instance) {
            PrismaService.instance = new PrismaService();
        }
        return PrismaService.instance.prisma;
    }

    /**
     * Test database connection
     */
    static async testConnection() {
        try {
            const prisma = PrismaService.getInstance();
            await prisma.$connect();
            console.log('✅ Prisma Client connected successfully');
            return true;
        } catch (error) {
            console.error('❌ Error connecting to database:', error.message);
            return false;
        }
    }

    /**
     * Disconnect from database
     */
    static async disconnect() {
        try {
            const prisma = PrismaService.getInstance();
            await prisma.$disconnect();
            console.log('✅ Prisma Client disconnected');
        } catch (error) {
            console.error('⚠️ Error disconnecting Prisma:', error);
        }
    }
}

// Export singleton instance
const prisma = PrismaService.getInstance();

module.exports = {
    prisma,
    testConnection: PrismaService.testConnection,
    disconnect: PrismaService.disconnect
};
