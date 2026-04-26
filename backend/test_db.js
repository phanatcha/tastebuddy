const supabase = require('./src/lib/supabase');
(async () => {
  const { data, error } = await supabase.from('search_history').select('*').limit(1);
  console.log("History records:", data, error);
})();
