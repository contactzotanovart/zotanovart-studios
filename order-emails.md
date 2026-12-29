# Zotanovart Studios — transactional email drafts

These are approved-content drafts for the private shop preview. They are not connected to an email provider and will not send until order processing and email delivery are configured.

## 1. Order confirmation

**Trigger:** A payment has succeeded and the order has been created.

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

## 2. Shipping confirmation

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

## Integration notes

- Replace the illustrative merge fields with the exact fields supported by the selected order and email systems.
- Send the order confirmation only after verified successful payment; avoid sending duplicates if a payment webhook is retried.
- Send the shipping confirmation only after carrier handoff or a confirmed fulfillment shipment event.
- Include a plain-text email alternative and test links, mobile rendering, and missing optional fields.
- Do not include full payment-card details in either email.
- Keep these transactional messages separate from optional marketing/newsletter subscriptions.
