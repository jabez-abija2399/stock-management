---
description: Roadmap and Next Steps for Stock Management System Development
---

# Stock Management System - Development Roadmap

This document outlines the recommended next steps to take the application from a functional MVP to a secure, robust production system.

## Phase 1: Security & Access Control (Priority: HIGH)
Currently, navigation is hidden, but pages are not protected on the server side.
1.  **Middleware Enhancement**:
    -   Modify `middleware.tsx` to handle role-based redirection.
    -   Prevent `STAFF` users from accessing `/settings`, `/users`, or `/api/admin` routes.
2.  **Server Action Guards**:
    -   Add checks at the top of crucial actions (e.g., `deleteProduct`, `updateSettings`) to verify `session.user.role === 'SUPER_ADMIN'`.

## Phase 2: Inventory Integrity Logic (Priority: HIGH)
Prevent data inconsistency.
1.  **Negative Stock Prevention**:
    -   In `stock/out` actions, transactionally check `CurrentQuantity >= RequestQuantity` before allowing the database update.
    -   Return a clear error message ("Insufficient stock") if validation fails.
2.  **Audit Logs**:
    -   Ensure every stock change records the `userId` of the person who made the change.

## Phase 3: Notifications & Alerts (Priority: MEDIUM)
Make the dashboard proactive.
1.  **Low Stock Logic**:
    -   Create a database query (or a hook) that identifies products where `quantity <= minLevel`.
    -   Display the count of these products on the Bell icon in the header.
2.  **Email Alerts** (Optional):
    -   Send a daily digest email to Admin if stock is critical.

## Phase 4: Reporting & Analytics (Priority: MEDIUM)
Data visibility.
1.  **Visual Charts**:
    -   Implement `recharts` on the dashboard to show "Movement History" (Stock In vs Stock Out over time).
2.  **Export Functionality**:
    -   Add a "Export CSV" button to the `/stock/transaction` page for accounting purposes.

## Phase 5: Mobile & UX Polish (Priority: LOW)
1.  **Barcode/QR Scanning**:
    -   Add a camera scanner feature to the search bar for looking up products by SKU instantly.
2.  **Optimistic UI**:
    -   Improve form submissions so the UI updates instantly even before the server responds.

---

### Recommended Execution Order
1.  Run the **Middleware Security** task first (Phase 1).
2.  Then allow me to implement the **Stock Validation** (Phase 2).
