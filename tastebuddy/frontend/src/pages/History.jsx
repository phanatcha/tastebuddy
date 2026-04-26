import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Search, X, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [filterQuery, setFilterQuery] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        if (!isAuthenticated) return;
        const res = await api.history.getHistory();
        if (res.success) {
          setHistory(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F7] font-sans">
      <Navbar />

      <main className="flex-1 py-16">
        <div className="max-w-[700px] mx-auto px-6">
          
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-black text-[#1A1A1A] tracking-tight">Search History</h1>
            {history.length > 0 && (
              <button 
                onClick={async () => {
                  setLoading(true);
                  try {
                    await Promise.all(history.map(item => api.history.deleteEntry(item.id)));
                    setHistory([]);
                  } catch(e) { console.error("Failed to clear", e) }
                  setLoading(false);
                }}
                className="text-sm font-bold text-[#F05A4A] hover:text-red-700 transition"
              >
                Clear all
              </button>
            )}
          </div>

          {loading ? (
             <div className="flex justify-center my-20">
               <div className="w-8 h-8 border-4 border-[#F05A4A] border-t-transparent rounded-full animate-spin"></div>
             </div>
          ) : (
            <div className="bg-[#EBE7DF]/40 rounded-[30px] p-6 shadow-sm border border-white">
              {/* Local History Filter Bar */}
              <div className="flex items-center justify-between bg-white rounded-full px-5 py-3 shadow-sm border border-gray-100 mb-8">
                 <div className="flex items-center gap-3 flex-1">
                   <button
                     onClick={() => setFilterQuery('')}
                     className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-gray-600 transition"
                   >
                     <X size={14} strokeWidth={3} />
                   </button>
                   <input 
                     type="text"
                     value={filterQuery}
                     onChange={(e) => setFilterQuery(e.target.value)}
                     placeholder="SEARCH PAST HISTORY..."
                     className="text-xs font-bold text-[#1A1A1A] placeholder-gray-400 outline-none flex-1 bg-transparent pr-4"
                   />
                 </div>
                 <div className="w-8 h-8 rounded-full bg-[#F05A4A] flex items-center justify-center text-white cursor-default shadow-sm">
                   <Search size={14} strokeWidth={3} />
                 </div>
              </div>

              {/* History List */}
              {history.length === 0 ? (
                <div className="text-center text-gray-500 py-10 font-bold bg-white/50 rounded-2xl">No history available yet.</div>
              ) : (
                <div className="space-y-4">
                  {history.filter((rec, i, arr) => {
                    const text = rec.ingredients?.[0] || rec.category || rec.cuisine_type || 'General';
                    const prevText = arr[i-1]?.ingredients?.[0] || arr[i-1]?.category || arr[i-1]?.cuisine_type || 'General';
                    // Apply local search filter AND dedup
                    const matchesFilter = text.toLowerCase().includes(filterQuery.toLowerCase());
                    return matchesFilter && (i === 0 || text !== prevText); 
                  }).map((record) => {
                    // Extract what the user actually searched
                    const searchText = record.ingredients?.[0] || record.category || record.cuisine_type || 'General Search';

                    return (
                      <button 
                        key={record.id} 
                        onClick={() => navigate(`/?q=${encodeURIComponent(searchText)}`)}
                        className="flex w-full items-center justify-between text-left bg-[#F4F1EA] hover:bg-white rounded-full px-5 py-3 border border-transparent hover:border-gray-200 transition-colors group cursor-pointer"
                      >
                         <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-[#EBE7DF] border border-gray-200/50 flex flex-col items-center justify-center shadow-sm">
                              <Clock size={16} className="text-gray-400" />
                           </div>
                           <span className="text-sm font-bold text-[#1A1A1A] capitalize">
                             {searchText}
                           </span>
                         </div>
                         
                         <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-400 group-hover:bg-[#F05A4A] group-hover:border-[#F05A4A] group-hover:text-white transition-colors shrink-0">
                           <Search size={14} strokeWidth={3} />
                         </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default History;
