const { createClient } = require('@supabase/supabase-js');

const BUCKET = 'attachments';
let client;

function supabase() {
  if (!client) {
    const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
    const key = (process.env.SUPABASE_SERVICE_KEY || '').trim();
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

module.exports = { BUCKET, supabase };
