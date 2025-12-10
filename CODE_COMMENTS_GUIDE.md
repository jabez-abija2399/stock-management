# Code Comments Guide

## 📖 **How to Read the Code**

Every file in this project now has detailed comments explaining what each line does. Here's how to understand them:

---

## **Comment Styles Used**

### **1. Block Comments (at top of files)**
```typescript
/**
 * API Route: POST /api/stock/in
 * 
 * Purpose: Record incoming stock
 * Authentication: Required
 * Required Role: STAFF or higher
 */
```
**What this tells you:**
- What this file/function does
- What permissions are needed
- What inputs it expects
- What it returns

### **2. Inline Comments (next to code)**
```typescript
const page = parseInt(searchParams.get("page") || "1");  // Get page number, default to 1
```
**What this tells you:**
- What this specific line does
- Why it's needed
- Default values

### **3. Step Comments (in functions)**
```typescript
// Step 1: Check if user is authenticated
const session = await getServerSession(authOptions);

// Step 2: Validate request data
const validation = schema.safeParse(body);
```
**What this tells you:**
- The order of operations
- What each section accomplishes

### **4. Example Comments**
```typescript
// Example: page=2, limit=50 → skip=50
const skip = (page - 1) * limit;
```
**What this tells you:**
- How the calculation works
- Real example with numbers

---

## **Key Files to Understand**

### **1. Authorization System**
📁 **File:** `/src/lib/auth/roles.ts`

**What it does:**
- Defines user roles (SUPER_ADMIN, ADMIN, STAFF, VIEWER)
- Checks if user has permission to do something

**Key functions:**
```typescript
// Check if user has required role or higher
requireRole(session, "ADMIN")
// Returns true for ADMIN and SUPER_ADMIN
// Returns false for STAFF and VIEWER
```

**When to use:**
- Before any sensitive API operation
- Example: Deleting users, creating products, etc.

---

### **2. Stock In API**
📁 **File:** `/src/app/api/stock/in/route.ts`

**What it does:**
1. Checks user is logged in
2. Checks user has STAFF role or higher
3. Validates the request data
4. Creates transaction record
5. Increases product quantity
6. Returns success/error

**Important concept:**
```typescript
await prisma.$transaction(async (tx) => {
  await tx.createTransaction(...);  // Step 1
  await tx.updateStock(...);         // Step 2
});
```
**Why:** If Step 2 fails, Step 1 is automatically undone (rolled back)

---

### **3. Stock Out API**
📁 **File:** `/src/app/api/stock/out/route.ts`

**What it does:**
- Same as Stock In, but also checks if enough stock is available
- Decreases quantity instead of increasing it

**Important check:**
```typescript
if (product.quantity < quantity) {
  throw new Error("Insufficient stock");
}
```
**Why:** Prevents selling stock you don't have

---

### **4. Registration API**
📁 **File:** `/src/app/api/auth/register/route.tsx`

**What it does:**
1. Validates email, password, name
2. Checks if user already exists
3. Hashes password (security!)
4. Creates user
5. Returns user data WITHOUT password

**Security highlight:**
```typescript
// NEVER return password
const userResponse = {
  id: user.id,
  name: user.name,
  email: user.email,
  // password: NEVER INCLUDE THIS!
};
```

---

### **5. Products API**
📁 **File:** `/src/app/api/products/route.ts`

**What it does:**
- Fetches products with pagination
- Allows filtering by category, supplier, warehouse
- Includes related data (category, supplier, warehouse) in one query

**Pagination explained:**
```
Total products: 125
Limit per page: 50

Page 1: Products 1-50   (skip 0)
Page 2: Products 51-100 (skip 50)
Page 3: Products 101-125 (skip 100)
```

---

### **6. StockForm Component**
📁 **File:** `/src/app/stock/StockForm.tsx`

**What it does:**
- Renders form for stock in/out
- Validates inputs (client-side)
- Sends data to API
- Shows loading state
- Displays success/error messages

**Key state management:**
```typescript
const [loading, setLoading] = useState(false);

// Before API call
setLoading(true);  // Disable button

// After API call
setLoading(false); // Enable button
```

---

## **Common Patterns Explained**

### **Pattern 1: Validation with Zod**
```typescript
// 1. Define what valid data looks like
const schema = z.object({
  name: z.string().min(1),
  age: z.number().positive(),
});

// 2. Validate actual data
const result = schema.safeParse(data);

// 3. Check result
if (!result.success) {
  // Data is invalid, return error
  return { error: result.error.errors[0].message };
}

// 4. Use validated data
const { name, age } = result.data;
```

**Why this pattern:**
- Prevents bad data from entering database
- Provides clear error messages
- Type-safe (TypeScript knows data shape)

---

### **Pattern 2: Authentication Check**
```typescript
// 1. Get user session
const session = await getServerSession(authOptions);

// 2. Check if logged in
if (!session?.user) {
  return unauthorized;
}

// 3. Check role permission
if (!requireRole(session, "STAFF")) {
  return forbidden;
}

// 4. Now safe to proceed
// We know: user is logged in and has STAFF role or higher
```

**Why this pattern:**
- Security: Prevents unauthorized access
- Consistent: Same check across all endpoints
- Clear: Easy to understand who can do what

---

### **Pattern 3: Database Transaction**
```typescript
const result = await prisma.$transaction(async (tx) => {
  // All operations here are atomic
  const item1 = await tx.create(...);
  const item2 = await tx.update(...);
  return item1;
});
```

**Why this pattern:**
- Data integrity: All succeed or all fail
- No partial updates
- Prevents race conditions

---

### **Pattern 4: Error Handling**
```typescript
try {
  // Try to do something
  const result = await doSomething();
  return success(result);
  
} catch (error) {
  // Log error for debugging
  console.error("Error:", error);
  
  // Return generic error to client
  // Don't expose internal details
  return { error: "Something went wrong" };
}
```

**Why this pattern:**
- Security: Doesn't expose internal errors
- Debugging: Logs error for developers
- User-friendly: Shows clear message to user

---

## **Debugging Tips**

### **1. Check the Comments First**
If something isn't working, read the comments in that file. They explain:
- What should happen
- Why it's written that way
- What inputs are expected

### **2. Check the Console**
```typescript
console.error("Stock In Error:", error);
```
These lines log errors to help you debug. Check browser console or server logs.

### **3. Check the Database**
```typescript
// This creates a transaction record
await tx.stockTransaction.create({...});
```
You can view the database to see if records were created.

### **4. Use TypeScript Errors**
If VSCode shows a red squiggly line, hover over it. TypeScript will tell you what's wrong.

---

## **Glossary**

| Term | Meaning | Example |
|------|---------|---------|
| **API Route** | Server endpoint that handles requests | `/api/products` |
| **Authentication** | Checking if user is logged in | `getServerSession()` |
| **Authorization** | Checking if user has permission | `requireRole(session, "ADMIN")` |
| **Pagination** | Loading data in chunks/pages | Page 1: items 1-50, Page 2: items 51-100 |
| **Transaction** | Multiple database operations that succeed/fail together | Create record + Update stock |
| **Validation** | Checking if data is correct | Email must be valid, quantity must be positive |
| **Hashing** | One-way encryption | Password → `$2b$10$abc...` |
| **Session** | User's login information | Contains user ID, email, role |
| **Middleware** | Code that runs before route handlers | Checks authentication |
| **Prisma** | Database tool (ORM) | `prisma.user.findMany()` |
| **Zod** | Validation library | `z.string().min(1)` |
| **RBAC** | Role-Based Access Control | ADMIN can do X, STAFF cannot |

---

## **Where to Find Help**

1. **Read the file comments**
   - Every file has detailed explanations

2. **Check DOCUMENTATION.md**
   - Complete guide with examples

3. **Check this file (CODE_COMMENTS_GUIDE.md)**
   - Explains how to read the code

4. **Look at examples**
   - `/api/stock/in` is heavily commented
   - Good template for other endpoints

---

**Remember:** Every comment is there to help you understand the code. Take your time reading them!
