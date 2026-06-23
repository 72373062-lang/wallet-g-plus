# Wallet G+ Security Specification & Threat Model (TDD)

## 1. Data Invariants
1. **User Scope Boundaries**: A user can only read, write, update, or search their own profile, transactions, accounts, and goals. Subcollections must strictly derive security permissions from the authenticated parent `userId` matching `request.auth.uid`.
2. **Numeric Integrity**: Amounts, balances, levels, experience points (XP), and current/target values must be valid numbers (with appropriate size boundaries protecting against Denial-of-Wallet).
3. **Immutability Rules**: `email` cannot be changed after registration. Similarly, keys representing relationships should never shift ownership.
4. **Verified Authentications**: All operations require an authenticated user with `request.auth.uid` matching user IDs.

---

## 2. The "Dirty Dozen" Payloads
These payloads attempt to breach the boundaries of Identity, Integrity, and State:

### Attack Vector 1: Identity Hijacking (Spoofing)
- **Payload 1**: Creating/Updating user profile matching uid `attacker123`, but supplying `email` of the admin.
- **Payload 2**: Attempting to read `/users/victimUserId` as `attackerUserId`.
- **Payload 3**: Setting the parent identifier to `victimUserId` when registering transactions.

### Attack Vector 2: Privilege Escalation
- **Payload 4**: Submitting a user profile update modifying the `level` directly to `999` to cheat gamification dynamics.
- **Payload 5**: Attempting to set or save custom role fields (like `role: 'grandmaster'`) during account creation.

### Attack Vector 3: Data Integrity Violations
- **Payload 6**: Creating a transaction with a negative amount value `amount: -5000000` to artificially pump balances.
- **Payload 7**: Injecting huge strings (e.g., 2MB description) inside transaction entries to trigger rapid index and storage exhaustion.
- **Payload 8**: Using invalid format parameters for schema enums (e.g., `type: 'stolen_loot'` on transactions rather than `income`, `expense`, or `transfer`).

### Attack Vector 4: State Shortcutting / Bypassing Rules
- **Payload 9**: Directly updating savingsGoal status to `completed` without actually updating the `current` balance or passing the threshold `current >= target`.
- **Payload 10**: Attempting to bypass the validation wrapper with additional unexpected "Ghost Fields" (e.g., `isSuperUser: true`) on accounts.
- **Payload 11**: Fabricating transaction histories with pre-dated future timestamps (`date: '2093-01-01'`).
- **Payload 12**: Making delete requests to a victim's savingsGoals or account vaults without ownership permissions.

---

## 3. Enforcement and Expected Result
All above payloads MUST return `PERMISSION_DENIED` when evaluated by the Firestore Security engine.
We will formulate high-trust zero-tolerance security rules matching these requirements and enforce them strictly.
