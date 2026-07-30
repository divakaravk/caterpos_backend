"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TEMPLATES = void 0;
exports.renderTemplate = renderTemplate;
exports.TEMPLATES = {
    ORDER_CONFIRMED: 'order_confirmed',
    PAYMENT_RECEIVED: 'payment_received',
    DELIVERY_DISPATCHED: 'delivery_dispatched',
    DELIVERY_DELIVERED: 'delivery_delivered',
    PAYMENT_REMINDER: 'payment_reminder',
    KITCHEN_NEW_ORDER: 'kitchen_new_order',
    CATEGORY_NEW_ITEMS: 'category_new_items',
    DRIVER_ASSIGNED: 'driver_assigned',
};
const TEMPLATE_MAP = {
    order_confirmed: {
        pushTitle: 'Order Confirmed! 🎉',
        pushBody: 'Your order {orderNumber} for {eventType} on {eventDate} has been confirmed.',
        whatsappMessage: 'Dear {customerName}, your catering order *{orderNumber}* for *{eventType}* on *{eventDate}* has been confirmed.\n\nTotal: ₹{totalAmount}\nAdvance Paid: ₹{advancePaid}\nBalance Due: ₹{balanceDue}\n\nThank you!',
        smsMessage: 'CaterPOS: Order {orderNumber} confirmed for {eventType} on {eventDate}. Total: Rs.{totalAmount}. Balance: Rs.{balanceDue}.',
    },
    payment_received: {
        pushTitle: 'Payment Received',
        pushBody: '₹{amount} received for order {orderNumber}. Balance due: ₹{balanceDue}.',
        whatsappMessage: 'Dear {customerName}, we received your payment of *₹{amount}* ({method}) for order *{orderNumber}*.\n\nBalance due: ₹{balanceDue}\n\nThank you!',
        smsMessage: 'CaterPOS: Rs.{amount} received for order {orderNumber}. Balance: Rs.{balanceDue}.',
    },
    delivery_dispatched: {
        pushTitle: 'Your Order is On the Way! 🚗',
        pushBody: 'Order {orderNumber} has been dispatched. Expected arrival: {timeWindow}.',
        whatsappMessage: 'Dear {customerName}, your catering order *{orderNumber}* is on its way!\n\nExpected arrival: *{timeWindow}*\nAddress: {address}\n\nPlease ensure someone is available to receive.',
        smsMessage: 'CaterPOS: Order {orderNumber} dispatched. ETA: {timeWindow}.',
    },
    delivery_delivered: {
        pushTitle: 'Order Delivered ✅',
        pushBody: 'Order {orderNumber} has been delivered successfully.',
        whatsappMessage: 'Dear {customerName}, your catering order *{orderNumber}* has been delivered. Thank you for choosing us! 🙏',
        smsMessage: 'CaterPOS: Order {orderNumber} delivered. Thank you!',
    },
    payment_reminder: {
        pushTitle: 'Payment Reminder',
        pushBody: 'Balance of ₹{balanceDue} is due for order {orderNumber} (event on {eventDate}).',
        whatsappMessage: 'Dear {customerName}, this is a friendly reminder that a balance of *₹{balanceDue}* is pending for your catering order *{orderNumber}* (event: {eventDate}).\n\nPlease arrange payment at your earliest convenience.',
        smsMessage: 'CaterPOS: Payment reminder. Rs.{balanceDue} due for order {orderNumber} (event: {eventDate}).',
    },
    kitchen_new_order: {
        pushTitle: 'New Order Received 🍽️',
        pushBody: 'Order {orderNumber} for {eventType} on {eventDate} (Head count: {headCount}).',
        whatsappMessage: 'New order *{orderNumber}* received for *{eventType}* on *{eventDate}*.\nHead Count: {headCount}\nItems: {items}',
        smsMessage: 'New order {orderNumber} for {eventType} on {eventDate}.',
    },
    category_new_items: {
        pushTitle: 'New Items in Your Category',
        pushBody: 'Order {orderNumber} includes items from your category for {eventDate}.',
        whatsappMessage: 'Order *{orderNumber}* has items from your category.\nEvent: {eventDate}\nItems: {items}',
        smsMessage: 'Order {orderNumber} has items from your category for {eventDate}.',
    },
    driver_assigned: {
        pushTitle: 'Delivery Assigned to You 🚚',
        pushBody: 'You have been assigned delivery for order {orderNumber} on {deliveryDate} ({slot}).',
        whatsappMessage: 'You are assigned delivery for order *{orderNumber}*.\nDate: {deliveryDate} | Slot: {slot}\nAddress: {address}',
        smsMessage: 'CaterPOS: Delivery assigned for order {orderNumber} on {deliveryDate} ({slot}).',
    },
};
function renderTemplate(templateKey, vars) {
    const tmpl = TEMPLATE_MAP[templateKey];
    const replace = (str) => str.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? `{${key}}`);
    return {
        pushTitle: replace(tmpl.pushTitle),
        pushBody: replace(tmpl.pushBody),
        whatsappMessage: replace(tmpl.whatsappMessage),
        smsMessage: replace(tmpl.smsMessage),
    };
}
