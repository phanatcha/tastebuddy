import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api } from '../services/api';
import { ThumbsUp } from 'lucide-react';
import { useRecipeModal } from '../contexts/RecipeModalContext';

const HotRecipes = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { openRecipe } = useRecipeModal();

  useEffect(() => {
    const fetchHot = async () => {
      try {
        const res = await api.hot.getHotRecipes();
        if (res.hot) {
          setRecipes(res.hot);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHot();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F7] font-sans">
      <Navbar />

      <main className="flex-1 py-16">
        <div className="max-w-[1000px] mx-auto px-6">
          
          <h1 className="text-4xl md:text-5xl font-black text-center mb-16 tracking-tight">
            <span className="text-[#F05A4A]">#</span>
            <span className="text-[#F05A4A]">Taste</span>
            <span className="text-[#4CAF50]">Buddy</span>
            <span className="text-[#1A1A1A]">Thumbup</span>
          </h1>

          {loading ? (
             <div className="flex justify-center my-20">
               <div className="w-10 h-10 border-4 border-[#F05A4A] border-t-transparent rounded-full animate-spin"></div>
             </div>
          ) : recipes.length === 0 ? (
             <div className="text-center text-gray-500 py-10 font-bold bg-[#F4F3EC] rounded-2xl">No hot recipes available right now.</div>
          ) : (
            <div className="flex flex-col md:flex-row gap-6 justify-center">
              {recipes.slice(0,3).map((recipe, idx) => (
                <div key={recipe.id} className="relative bg-[#FAF8F5] rounded-3xl p-6 shadow-sm border-[2px] border-[#E8E4D9] flex-1 max-w-[300px] mx-auto flex flex-col items-center group hover:border-[#F05A4A] transition-colors">
                  
                  {/* Medal */}
                  <div className="absolute -top-4 -left-4 w-12 h-12 bg-[#F05A4A] rounded-full flex items-center justify-center text-white font-black text-xl shadow-lg shadow-red-200 z-10">
                    #{idx + 1}
                  </div>
                  
                  {/* Image */}
                  <div className="w-32 h-32 rounded-full overflow-hidden shadow-md mb-6 relative">
                    <img 
                      src={recipe.images?.cover || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80'} 
                      alt={recipe.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                    />
                    
                    {/* Thumbs up badge on image bottom */}
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-white rounded-full px-3 py-1 text-[10px] font-black text-[#1A1A1A] flex items-center gap-1 shadow-sm border border-gray-100 whitespace-nowrap">
                       {recipe.thumbsUp || '900'} <ThumbsUp size={10} className="text-[#F05A4A] ml-0.5" />
                    </div>
                  </div>

                  <h3 className="font-black text-lg text-[#1A1A1A] text-center leading-tight mb-2 px-2">
                    {recipe.title}
                  </h3>
                  
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-4">
                    {recipe.category || 'Western'} • 15 Min.
                  </div>

                  <p className="text-xs text-[#666666] text-center font-medium leading-relaxed line-clamp-4 flex-1 mb-6">
                    {recipe.description}
                  </p>

                  <button onClick={() => openRecipe(recipe.id)} className="w-full border-t border-gray-200 pt-4 mt-auto">
                    <p className="text-[11px] text-[#666666] font-bold hover:text-[#4CAF50] transition cursor-pointer">see full recipe view</p>
                  </button>

                </div>
              ))}
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default HotRecipes;
