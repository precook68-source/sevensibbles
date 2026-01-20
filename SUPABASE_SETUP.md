# Supabase Setup Guide for Seven Sibbls

## Overview
This guide explains how to set up Supabase for your Seven Sibbls website to store messages, comments, and prevent project pauses.

---

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click **"New Project"**
3. Fill in the details:
   - **Project Name**: Seven-Sibbls
   - **Database Password**: (Create a strong password)
   - **Region**: Choose closest to India (e.g., Singapore)
4. Click **"Create New Project"**

---

## Step 2: Get Your Credentials

1. Once project is created, go to **Settings → API**
2. Copy these values:
   - **Project URL** (Supabase URL)
   - **anon key** (Anonymous/Public Key)
3. In your `script.js`, replace:
   ```javascript
   const SUPABASE_URL = 'https://your-project.supabase.co';
   const SUPABASE_KEY = 'your-anon-key';
   ```

---

## Step 3: Create Database Tables

### Table 1: Messages Table

1. Go to **SQL Editor** in Supabase
2. Click **"New Query"** and run this:

```sql
-- Create messages table
CREATE TABLE messages (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  ip_address TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  status TEXT DEFAULT 'unread'
);

-- Enable RLS
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Create policy to allow inserts
CREATE POLICY "Allow inserts from anyone" ON messages
  FOR INSERT WITH CHECK (true);

-- Create policy to allow select from authenticated users
CREATE POLICY "Allow select for authenticated" ON messages
  FOR SELECT USING (auth.role() = 'authenticated');
```

### Table 2: Comments Table

```sql
-- Create comments table
CREATE TABLE comments (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  project_id TEXT NOT NULL,
  author TEXT NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow inserts from anyone" ON comments
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow select for all" ON comments
  FOR SELECT USING (true);
```

---

## Step 4: Add Supabase Script to HTML

Add this to your HTML files (before closing `</body>`):

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

Or add it to the `<head>`:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

---

## Step 5: Prevent Project from Pausing (Free Tier)

### Important: Free Tier Limitations
- Free projects auto-pause after 7 days of inactivity
- To prevent this, you need:

**Option 1: Keep Project Active**
- Keep at least one database query every 7 days
- We've added automatic heartbeat function

**Option 2: Upgrade to Pro**
- Supabase Pro = $25/month
- No auto-pause
- Better performance

**Option 3: Use Free Tier with Activity**
Add this to your site to keep project alive:

```javascript
// Heartbeat function to keep Supabase project alive
setInterval(async () => {
  if (supabase) {
    try {
      // This light query keeps your project active
      const { data, error } = await supabase
        .from('messages')
        .select('count(*)', { count: 'exact', head: true });
    } catch (err) {
      console.log('Heartbeat check');
    }
  }
}, 1000 * 60 * 60); // Every hour
```

**Add this to your `script.js` after Supabase initialization:**

```javascript
// Keep Supabase project alive (prevent 7-day pause)
function startSupabaseHeartbeat() {
  if (!supabase) return;
  
  // Check every 6 hours
  setInterval(async () => {
    try {
      await supabase
        .from('messages')
        .select('count(*)', { count: 'exact', head: true });
      console.log('✅ Supabase project kept alive');
    } catch (err) {
      console.error('Heartbeat error:', err);
    }
  }, 1000 * 60 * 60 * 6); // 6 hours
}

// Start heartbeat when Supabase is ready
if (supabase) {
  startSupabaseHeartbeat();
}
```

---

## Step 6: Manage Your Project

### View Messages in Supabase Console:
1. Go to **Table Editor**
2. Click **"messages"** table
3. All messages appear here

### Query Messages from Backend:
```javascript
// Fetch all messages
async function getAllMessages() {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: false });
  
  return data;
}

// Mark as read
async function markAsRead(messageId) {
  const { data, error } = await supabase
    .from('messages')
    .update({ status: 'read' })
    .eq('id', messageId);
}
```

---

## Step 7: Update Contact Form (Already Done)

Your `script.js` already has:
- ✅ `storeMessageInSupabase()` - Stores messages
- ✅ `storeCommentInSupabase()` - Stores comments
- ✅ `fetchMessagesFromSupabase()` - Retrieves messages

The contact form automatically stores messages in Supabase!

---

## Security Notes

⚠️ **Important for Production:**

1. **Don't expose your keys in frontend code**
   - Currently using `anon key` (public) - safe
   - For admin operations, create a backend API

2. **Enable RLS (Row Level Security)**
   - Already configured in the SQL above
   - Users can only insert, not read others' data

3. **Setup admin access:**
   ```sql
   -- Create admin role
   CREATE POLICY "Allow admins to select all" ON messages
     FOR SELECT USING (auth.role() = 'service_role');
   ```

---

## Testing

1. Fill out the contact form on your website
2. Go to Supabase Console → Table Editor → messages
3. You should see your message stored!

---

## Troubleshooting

**Q: Messages not storing?**
- Check browser console for errors
- Verify Supabase URL and key are correct
- Check RLS policies are enabled

**Q: Project paused after 7 days?**
- Upgrade to Supabase Pro, OR
- Ensure heartbeat function is running

**Q: Want to export messages?**
- Go to SQL Editor
- Run: `SELECT * FROM messages;`
- Click download button

---

## Support Links

- Supabase Docs: https://supabase.com/docs
- Supabase JS Client: https://supabase.com/docs/reference/javascript/latest
- Seven Sibbls Contact: https://wa.me/918791012083

---

## Next Steps

1. ✅ Replace Supabase credentials in `script.js`
2. ✅ Create tables using SQL above
3. ✅ Test contact form
4. ✅ Setup heartbeat to prevent pause
5. ✅ Monitor messages in Supabase console

Your website is now ready with Supabase integration! 🚀
