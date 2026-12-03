const { createClient } = require('@supabase/supabase-js');

const BUCKET = 'attachments';
let client;

function supabase() {
  if (!client) {
    client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, {
      auth: { persistSession: false },
    });
  }
  return client;
}

module.exports = { BUCKET, supabase };
