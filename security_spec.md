# Security Specification & Hardening Audit — ISLAM Agricultural Platform

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched is denied (`allow read, write: if false`).
2. **Financial & Supplier Isolation**: `product_costs`, `suppliers`, `purchases`, `sales_invoices`, `expenses`, and `inventory_movements` are strictly accessible only to verified Admins (`isAdmin()`). Public visitors and customers cannot read wholesale costs, supplier debts, or business profit margins.
3. **PII Isolation**: `customers/{customerId}` is readable only by the owning user (`request.auth.uid == customerId`) or an Admin. Blanket `list` is restricted to Admins.
4. **Order & Consultation Ownership**: Customers can only create orders/consultations where `incoming().customerId == request.auth.uid` and `status` starts at `'pending'` / `'new'`. Customers cannot self-confirm orders, falsify totals after creation, or read other customers' orders.
5. **Conversation Master Gate**: Subcollection `/conversations/{conversationId}/messages/{messageId}` performs a relational `get()` on parent `/conversations/{conversationId}` to ensure only the owning `customerId` or an Admin can read or post messages.
6. **Privilege Escalation Prevention**: Regular users cannot create or modify `/admins/{adminId}` documents. Only the bootstrapped owner (`comfanta74@gmail.com` with `email_verified == true`) or existing owners in `/admins` can manage admin roles.
7. **Server Timestamp Enforcement**: All `createdAt` and `updatedAt` fields must equal `request.time`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Private Read**: Anonymous `get(/sales_invoices/inv_1)` -> Denied (`isAdmin()` false).
2. **Customer Financial Snooping**: Authenticated customer reading `/purchases` or `/product_costs` -> Denied (`isAdmin()` false).
3. **Privilege Escalation**: Authenticated customer writing `/admins/{theirUid}` with `{role: "owner"}` -> Denied.
4. **Shadow Field Injection**: Creating `/orders/{id}` with extra `"isPaidByAdmin": true` ghost field -> Denied by `keys().hasOnly(...)`.
5. **Identity Spoofing on Order**: Customer A creating `/orders/{id}` with `customerId: "customer_B"` -> Denied (`incoming().customerId == request.auth.uid`).
6. **State Shortcutting on Order**: Customer creating `/orders/{id}` with `status: "delivered"` -> Denied (`incoming().status == "pending"`).
7. **Terminal State Tampering**: Customer updating an already `'delivered'` or `'cancelled'` order -> Denied by terminal lock.
8. **ID Poisoning**: Creating `/orders/abc$1.5kb_junk` -> Denied by `isValidId()` regex + length <= 128.
9. **Unverified Email Spoof**: User with unverified email token attempting write -> Denied (`email_verified == true`).
10. **PII Blanket List**: Customer calling `list` on `/customers` -> Denied (`isAdmin()` required for list).
11. **Chat Hijacking**: Customer B posting to `/conversations/customer_A/messages/msg_1` -> Denied by Master Gate parent check.
12. **Timestamp Spoofing**: Client submitting `createdAt: "2020-01-01"` instead of `request.time` -> Denied (`incoming().createdAt == request.time`).
