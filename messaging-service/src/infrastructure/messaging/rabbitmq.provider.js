/**
 * RabbitMQ Publisher
 * Patrón Singleton con Circuit Breaker para publicación de eventos
 */

const amqp = require('amqplib');

const RABBIT_URL = process.env.RABBITMQ_URL || 'amqp://admin:admin@localhost:5672';
const EXCHANGE_NAME = 'domain_events';

class RabbitMQPublisher {
    constructor() {
        if (RabbitMQPublisher.instance) {
            return RabbitMQPublisher.instance;
        }

        this.connection = null;
        this.channel = null;
        this.isConnecting = false;
        this.failureCount = 0;
        this.maxFailures = 5;
        this.isCircuitOpen = false;

        RabbitMQPublisher.instance = this;
    }

    /**
     * Obtener instancia singleton
     */
    static getInstance() {
        if (!RabbitMQPublisher.instance) {
            RabbitMQPublisher.instance = new RabbitMQPublisher();
        }
        return RabbitMQPublisher.instance;
    }

    /**
     * Conectar a RabbitMQ con reintentos automáticos
     */
    async connect() {
        if (this.isConnecting || this.connection) return;
        this.isConnecting = true;

        try {
            console.log('🐰 Connecting to RabbitMQ at', RABBIT_URL);
            this.connection = await amqp.connect(RABBIT_URL);

            this.connection.on('close', (err) => {
                console.error('❌ RabbitMQ connection closed. Retrying...');
                this.connection = null;
                this.channel = null;
                if (!err || err.code !== 320) {
                    setTimeout(() => this.connect(), 3000);
                }
            });

            this.connection.on('error', (err) => {
                console.error('⚠️ RabbitMQ connection error:', err);
                this.connection = null;
                this.channel = null;
            });

            this.channel = await this.connection.createConfirmChannel();
            await this.channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });

            console.log('✅ Publisher connected to RabbitMQ with ConfirmChannel');
            this.isConnecting = false;
        } catch (error) {
            console.error('❌ Error connecting to RabbitMQ Publisher:', error);
            this.isConnecting = false;
            this.connection = null;
            this.channel = null;
        }
    }

    /**
     * Publicar evento con reintentos y circuit breaker
     */
    async publish(routingKey, event, retries = 3) {
        if (this.isCircuitOpen) {
            console.error('⚡ Circuit breaker OPEN - Skipping event publish');
            return false;
        }

        for (let attempt = 0; attempt < retries; attempt++) {
            try {
                if (!this.channel) {
                    await this.connect();
                    if (!this.channel) {
                        throw new Error('Could not establish RabbitMQ channel');
                    }
                }

                const success = await new Promise((resolve) => {
                    const messageBuffer = Buffer.from(JSON.stringify(event));

                    this.channel.publish(
                        EXCHANGE_NAME,
                        routingKey,
                        messageBuffer,
                        { persistent: true },
                        (err) => {
                            if (err) {
                                console.error(`❌ Error publishing event [${routingKey}]:`, err);
                                resolve(false);
                            } else {
                                resolve(true);
                            }
                        }
                    );
                });

                if (success) {
                    console.log(`📤 Event sent: [${routingKey}] - EventID: ${event.eventId || 'N/A'}`);
                    this.failureCount = 0;
                    return true;
                } else {
                    throw new Error('Publish confirmation failed');
                }

            } catch (error) {
                this.failureCount++;
                console.error(`⚠️ Retry ${attempt + 1}/${retries} failed for [${routingKey}]:`, error.message);

                if (this.failureCount >= this.maxFailures) {
                    this.isCircuitOpen = true;
                    console.error(`⚡ Circuit breaker OPENED after ${this.failureCount} failures`);
                    setTimeout(() => {
                        this.isCircuitOpen = false;
                        this.failureCount = 0;
                        console.log('✅ Circuit breaker CLOSED - Retrying connections');
                    }, 30000);
                }

                if (attempt === retries - 1) return false;
                await this.delay(Math.pow(2, attempt) * 1000);
            }
        }

        return false;
    }

    /**
     * Delay helper
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Cerrar conexión gracefully
     */
    async close() {
        try {
            if (this.channel) await this.channel.close();
            if (this.connection) await this.connection.close();
        } catch (error) {
            console.error('Error closing RabbitMQ:', error);
        }
    }
}

module.exports = { RabbitMQPublisher };
