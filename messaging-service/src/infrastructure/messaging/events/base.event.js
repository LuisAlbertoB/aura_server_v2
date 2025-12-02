/**
 * Base Event System
 * Clases para crear y manejar eventos de dominio
 */

const { v4: uuidv4 } = require('uuid');

/**
 * Clase base para eventos de dominio
 */
class BaseEvent {
    constructor(eventType, aggregateId, payload, metadata = {}) {
        this.eventId = uuidv4();
        this.eventType = eventType;
        this.aggregateId = aggregateId;
        this.payload = payload;
        this.occurredOn = new Date().toISOString();
        this.version = metadata.version || '1.0';
        this.source = metadata.source || 'aura-messaging-service';
    }

    toJSON() {
        return {
            eventId: this.eventId,
            eventType: this.eventType,
            aggregateId: this.aggregateId,
            occurredOn: this.occurredOn,
            payload: this.payload,
            version: this.version,
            source: this.source
        };
    }
}

/**
 * Factory para crear eventos de mensajería
 */
class MessagingEventFactory {
    /**
     * Evento: Mensaje recibido
     */
    static createMessageReceivedEvent(
        messageId,
        conversationId,
        senderId,
        recipientUserId,
        senderUsername,
        messagePreview
    ) {
        return new BaseEvent(
            'MESSAGE_RECEIVED',
            messageId,
            {
                messageId,
                conversationId,
                senderId,
                recipientUserId,
                senderUsername,
                messagePreview: messagePreview.substring(0, 100),
                sentAt: new Date().toISOString()
            }
        );
    }

    /**
     * Evento: Mensaje leído
     */
    static createMessageReadEvent(
        messageId,
        conversationId,
        readByUserId,
        messageSenderId
    ) {
        return new BaseEvent(
            'MESSAGE_READ',
            messageId,
            {
                messageId,
                conversationId,
                readByUserId,
                messageSenderId,
                readAt: new Date().toISOString()
            }
        );
    }

    /**
     * Evento: Mensaje entregado
     */
    static createMessageDeliveredEvent(
        messageId,
        conversationId,
        deliveredToUserId,
        messageSenderId
    ) {
        return new BaseEvent(
            'MESSAGE_DELIVERED',
            messageId,
            {
                messageId,
                conversationId,
                deliveredToUserId,
                messageSenderId,
                deliveredAt: new Date().toISOString()
            }
        );
    }

    /**
     * Evento: Mensaje de grupo recibido
     */
    static createGroupMessageReceivedEvent(
        messageId,
        groupId,
        senderId,
        senderUsername,
        messagePreview,
        groupName
    ) {
        return new BaseEvent(
            'GROUP_MESSAGE_RECEIVED',
            messageId,
            {
                messageId,
                groupId,
                senderId,
                senderUsername,
                groupName,
                messagePreview: messagePreview.substring(0, 100),
                sentAt: new Date().toISOString()
            }
        );
    }
}

module.exports = {
    BaseEvent,
    MessagingEventFactory
};
