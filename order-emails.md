# Zotanovart Studios — transactional email drafts

These are content and workflow drafts for the private shop preview. They are not connected to an email provider and will not send until checkout, order processing, and email delivery are configured.

All messages in this file are transactional or operational. They must only be sent in response to the relevant order event. Do not add promotional copy, newsletter invitations, discounts, or marketing content to these messages. Keep marketing consent separate from purchase and service emails.

## 1. Customer order confirmation

**Trigger:** A payment has succeeded and the order has been created. Do not send on a failed, pending, or merely initiated payment.

**Subject:** Your order is confirmed!

**Preheader:** Thank you for finding something lovely at Zotanovart Studios.

Hello {{customer.first_name}},

Thank you so much for shopping with Zotanovart Studios!

Your order has been received, and we're getting everything ready for you.

### Order details

**Order number:** {{order.number}}  
**Order date:** {{order.date}}

{{#each order.items}}
- **{{item.name}}** — Qty. {{item.quantity}} — {{item.line_total}}
{{/each}}

**Subtotal:** {{order.subtotal}}  
**Shipping:** {{order.shipping}}  
**Tax:** {{order.tax}}  
**Order total:** **{{order.total}}**

### Shipping information

{{customer.shipping_name}}  
{{customer.shipping_address}}

We'll send you another email as soon as your order has shipped, including tracking information.

Every purchase helps support an independent artist and a little corner of creativity. Thank you for being here and supporting the studio!

Warmly,  
**Zotanovart Studios**  
https://zotanovartstudios.com

---

## 2. Customer shipping confirmation

**Trigger:** The order has been handed to the carrier or the fulfillment provider confirms shipment. Do not trigger merely because a label was created.

**Subject:** Your Zotanovart order is on its way!

**Preheader:** Your artwork is on its way. Follow its journey here.

Hello {{customer.first_name}},

Good news! Your Zotanovart Studios order is on its way!

Your package has shipped, and you can follow its journey using the tracking information below.

### Your shipment

**Order number:** {{order.number}}  
**Carrier:** {{shipment.carrier}}  
**Tracking number:** {{shipment.tracking_number}}  
**Estimated delivery:** {{shipment.estimated_delivery}}

[Track your package]({{shipment.tracking_url}})

We hope your new artwork brings a little extra joy to your space!

Thank you again for supporting independent art.

Warmly,  
**Zotanovart Studios**  
https://zotanovartstudios.com

---

## 3. Customer refund confirmation

**Trigger:** The payment provider confirms that a refund has been submitted or completed. The wording must reflect the actual refund status; do not say the money has arrived if the provider only reports that it was initiated.

**Subject:** An update about your Zotanovart order

**Preheader:** We've processed a refund for your order.

Hello {{customer.first_name}},

We're writing to let you know that a refund for your Zotanovart Studios order has been {{refund.status_label}}.

### Refund details

**Order number:** {{order.number}}  
**Refund amount:** {{refund.amount}}  
**Refund date:** {{refund.date}}  
**Payment method:** {{payment.method_display}}

Your payment provider may take additional time to show the funds in your account.

If you have any questions, reply to this email and we'll be happy to help.

Warmly,  
**Zotanovart Studios**  
https://zotanovartstudios.com

---

## 4. Customer cancellation confirmation

**Trigger:** The order is successfully cancelled in the order system. If a refund is also due, send the refund confirmation separately when the refund status is known.

**Subject:** Your Zotanovart order has been cancelled

**Preheader:** Confirmation of the cancellation of order {{order.number}}.

Hello {{customer.first_name}},

This email confirms that your Zotanovart Studios order has been cancelled.

### Order details

**Order number:** {{order.number}}  
**Cancellation date:** {{order.cancelled_at}}  
**Items:** {{order.items_summary}}

{{#if refund.expected}}
A refund of {{refund.amount}} is {{refund.status_label}} to your original payment method. We'll send a separate update when the payment provider confirms the refund.
{{/if}}

If you believe this cancellation was made in error, please reply to this email so we can look into it.

Warmly,  
**Zotanovart Studios**  
https://zotanovartstudios.com

---

## 5. Customer order delay or issue update

**Trigger:** An order is materially delayed or requires customer attention. Send only when there is a real update; do not send repeated notices without new information.

**Subject:** An update on your Zotanovart order

**Preheader:** We wanted to keep you informed about your order.

Hello {{customer.first_name}},

We're getting in touch with an update about your Zotanovart Studios order.

**Order number:** {{order.number}}

{{order.issue_explanation}}

**Current status:** {{order.current_status}}  
**Updated estimated dispatch or delivery:** {{order.updated_estimate}}

We're sorry for the inconvenience and appreciate your patience. If you have questions or would like to discuss the next steps, simply reply to this email.

Warmly,  
**Zotanovart Studios**  
https://zotanovartstudios.com

---

## 6. Internal new-order notification

**Recipient:** The studio's private order-notification inbox.  
**Trigger:** A new order is created after verified successful payment.

**Subject:** New paid order — {{order.number}}

A new paid order has been placed through Zotanovart Studios.

### Order summary

**Order number:** {{order.number}}  
**Order date:** {{order.date}}  
**Customer:** {{customer.full_name}}  
**Customer email:** {{customer.email}}  
**Order total:** {{order.total}}  
**Payment status:** {{payment.status}}

### Items

{{#each order.items}}
- {{item.name}} — Qty. {{item.quantity}} — {{item.line_total}}
{{/each}}

### Fulfillment

**Ship to:** {{customer.shipping_name}}  
**Address:** {{customer.shipping_address}}  
**Shipping method:** {{order.shipping_method}}

[Open order in dashboard]({{order.admin_url}})

Please review the order and prepare fulfillment.

---

## Integration and safety notes

- Replace the illustrative merge fields and conditional syntax with the exact fields and template syntax supported by the selected checkout and email systems.
- Send the customer order confirmation only after verified successful payment and order creation. Avoid duplicate messages if a payment webhook is retried; use the order ID and event ID for idempotency.
- Send shipping confirmation only after carrier handoff or a confirmed fulfillment shipment event, not when a label is merely created.
- Send refund and cancellation notices only after the relevant status is confirmed by the payment/order provider. Keep refund and cancellation events distinct.
- Send delay or issue updates only when there is a meaningful, accurate status change.
- Keep internal notifications directed to the owner's private inbox; never expose internal dashboard links to customers.
- Do not include full payment-card details, private internal notes, or unnecessary personal data in emails.
- Include a plain-text alternative and test links, mobile rendering, accessibility, and missing optional fields.
- Keep transactional messages separate from optional marketing/newsletter subscriptions. A customer must be able to purchase without opting into marketing.
- Confirm the selected provider's current rules for transactional email, sender verification, and account address fields before connecting it. Do not enter a false postal address.
- No email in this file is currently connected or sending.
