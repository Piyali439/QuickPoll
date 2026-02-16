# QuickPoll - Implementation Notes

## Overview
QuickPoll is a real-time polling application that allows users to create polls, share them via links, and see voting results update instantly across all viewers.

## Features Implemented

### 1. Poll Creation
- Users can create polls with a custom question
- Support for 2-10 answer options
- Dynamic option management (add/remove options)
- Form validation ensures minimum requirements are met
- After creation, users are automatically redirected to the poll view with a shareable URL

### 2. Join by Link
- Shareable URLs use query parameters: `?poll={poll_id}`
- Anyone with the link can view and vote on the poll
- Polls are accessible without authentication
- Links persist - polls can be accessed at any time after creation

### 3. Real-Time Results
- Implemented using Supabase Real-time subscriptions
- All viewers see vote counts update instantly when anyone votes
- Uses PostgreSQL change data capture (CDC) for live updates
- No page refresh required - updates appear within milliseconds
- Vote percentages and counts automatically recalculate

### 4. Fairness / Anti-Abuse Mechanisms

#### Mechanism 1: Browser Fingerprinting
**What it prevents:**
- Prevents the same browser/device from voting multiple times
- Stops casual repeat voting from a single user

**How it works:**
- Generates a unique fingerprint based on:
  - User agent
  - Browser language
  - Screen dimensions and color depth
  - Timezone offset
  - Storage capabilities
  - Random seed (stored in localStorage)
- Fingerprint is hashed using SHA-256 and stored in localStorage
- Stored fingerprint persists across sessions on the same browser
- Database enforces uniqueness: `UNIQUE INDEX idx_votes_poll_fingerprint ON votes(poll_id, voter_fingerprint)`

**Known limitations:**
- Can be bypassed by clearing localStorage/cookies
- Can be bypassed by using private/incognito mode
- Different browsers on the same device are treated as different voters
- Not effective against sophisticated attackers with automation tools

#### Mechanism 2: IP Address Hashing
**What it prevents:**
- Prevents multiple votes from the same IP address
- Stops vote manipulation from the same network location
- Protects against basic bot attacks from a single source

**How it works:**
- Uses ipify.org API to fetch the voter's public IP address
- IP is immediately hashed using SHA-256 (never stored in plaintext)
- Database enforces uniqueness: `UNIQUE INDEX idx_votes_poll_ip ON votes(poll_id, ip_hash)`
- If IP detection fails, uses a timestamped fallback hash

**Known limitations:**
- Multiple legitimate users behind the same NAT/proxy (office, school) share one IP
- Can be bypassed using VPN, proxy, or Tor
- Mobile users switching between cellular and WiFi may vote twice
- Dynamic IPs may allow the same user to vote again after IP change

#### Combined Effect
Both mechanisms work together:
- A vote is only allowed if BOTH the fingerprint AND IP hash are unique for that poll
- This creates a dual-layer protection that is harder to bypass than either alone
- Attackers must circumvent both mechanisms simultaneously to vote multiple times

### 5. Persistence
- All data stored in Supabase PostgreSQL database
- Three tables: `polls`, `poll_options`, `votes`
- Foreign key constraints ensure data integrity
- Cascade deletes maintain referential integrity
- Polls and votes survive page refreshes and browser restarts
- Share links work indefinitely after creation

### 6. Deployment
The application is built and ready for deployment. It runs on:
- **Frontend:** React 18 with TypeScript, Vite build system
- **Styling:** Tailwind CSS for responsive design
- **Database:** Supabase (PostgreSQL with real-time capabilities)
- **Icons:** Lucide React

## Technical Architecture

### Database Schema
```sql
polls
  - id (uuid, primary key)
  - question (text)
  - created_at (timestamptz)

poll_options
  - id (uuid, primary key)
  - poll_id (uuid, foreign key)
  - option_text (text)
  - option_order (int)
  - created_at (timestamptz)

votes
  - id (uuid, primary key)
  - poll_id (uuid, foreign key)
  - option_id (uuid, foreign key)
  - voter_fingerprint (text)
  - ip_hash (text)
  - created_at (timestamptz)
  - UNIQUE constraint on (poll_id, voter_fingerprint)
  - UNIQUE constraint on (poll_id, ip_hash)
```

### Security
- Row Level Security (RLS) enabled on all tables
- Public read access (polls are not private)
- Public insert access (anyone can create polls and vote)
- Unique constraints prevent duplicate votes at database level
- Hashing ensures sensitive data (IP addresses) are not stored in plaintext

### Real-Time Implementation
- Supabase channels subscribe to `votes` table changes
- `postgres_changes` event listener for INSERT operations
- Vote counts recalculated on every change
- Subscription scoped to specific poll_id for efficiency

## Edge Cases Handled

1. **Duplicate Vote Attempts:** Caught at database level with unique constraints, user-friendly error message displayed
2. **Missing Poll:** Shows error message if poll_id doesn't exist
3. **IP Detection Failure:** Fallback hash ensures voting still works
4. **Network Errors:** Try-catch blocks with user feedback
5. **Empty Options:** Validation prevents submission
6. **Concurrent Votes:** Database transactions ensure consistency

## User Experience Features

- Clean, modern design with gradient backgrounds
- Hover states and transitions for better interaction feedback
- Visual indication of selected vote
- Real-time vote count and percentage displays
- Copy-to-clipboard button with success confirmation
- Loading states during operations
- Responsive design for mobile and desktop
- Accessible UI with proper semantic HTML

## Additional Notes

### Why This Approach?
- **Supabase Real-time:** Provides true real-time updates without polling or complex WebSocket setup
- **Dual anti-abuse:** Balances legitimate user access with abuse prevention
- **No authentication:** Reduces friction, anyone can create and share polls instantly
- **URL-based sharing:** Simple, universal, works everywhere
- **Database constraints:** Ensures data integrity at the lowest level

### Trade-offs Made
- No authentication means no user management or poll ownership features
- Public polls mean anyone can see results immediately
- Anti-abuse is best-effort, not foolproof (appropriate for most use cases)
- No poll editing after creation (keeps implementation simple)
- No expiration/closing of polls (polls remain active indefinitely)

### Production Considerations
If deploying to production, consider:
- Rate limiting on poll creation to prevent spam
- Option to make polls private/unlisted
- Analytics dashboard for poll creators
- Poll expiration/closing functionality
- Admin moderation tools
- More sophisticated anti-abuse (CAPTCHA, phone verification)
- Caching layer for frequently accessed polls
