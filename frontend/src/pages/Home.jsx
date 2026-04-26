import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RecipeCard from '../components/RecipeCard';
import { api } from '../services/api';
import backgroundImg from '../assets/Background.png';
import frontpageDec from '../assets/FrontpageDec.png';

const CATEGORIES = [
  { name: 'All', img: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=100&h=100&fit=crop' },
  { name: 'Healthy', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=100&h=100&fit=crop' },
  { name: 'Steaks', img: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=100&h=100&fit=crop' },
  { name: 'Bowls', img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&h=100&fit=crop' },
  { name: 'Soups', img: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=100&h=100&fit=crop' },
  { name: 'Pastries', img: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=100&h=100&fit=crop' },
  { name: 'Desserts', img: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=100&h=100&fit=crop' },
];

const Home = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [recipes, setRecipes] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');

  // Load Initial default catalogue
  useEffect(() => {
    const fetchDefault = async () => {
      try {
        const res = await api.recipes.getAll();
        if (res.success) {
          setRecipes(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDefault();
  }, []);

  // Watch URL for Search Query
  useEffect(() => {
    if (!query) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        // Free-text search across title, ingredients, description, cuisine, and category.
        const res = await api.recipes.search({ q: query });
        if (res.success) {
          setSearchResults(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setSearchLoading(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const filteredRecipes = recipes.filter(r => {
    if (activeCategory === 'All') return true;
    return r.category === activeCategory;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F7] font-sans">
      <Navbar />

      <main className="flex-1 pb-24 relative overflow-hidden">
        
        {/* HERO SECTION - Figma Aligned Solid Graphics */}
        <div className="w-full relative min-h-[600px] overflow-hidden">
          
          {/* Background Graphic Asset */}
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
             <img src={backgroundImg} alt="" className="w-full h-full object-cover object-bottom" />
          </div>

          <div className="max-w-[1239px] w-full mx-auto px-6 h-full relative z-10 flex flex-col lg:flex-row pb-12 pt-16">
            
            {/* Left Content */}
            <div className="lg:w-[45%] flex flex-col justify-center relative z-20">
              <h1 className="text-[54px] md:text-[72px] font-black text-[#1A1A1A] leading-[0.95] tracking-tight mb-2">
                TasteBuddy
              </h1>
              <p className="text-[32px] text-[#5A5A5A] font-bold tracking-tight mb-16">
                Curate. Cook. Crave.
              </p>
              
              {/* Metrics block - Unboxed, left aligned row as in Figma */}
              <div className="flex gap-8 items-center bg-white/40 backdrop-blur-md w-max px-6 py-4 rounded-full border border-white/60 shadow-sm relative top-10">
                <div className="flex flex-col border-r border-[#1A1A1A]/20 pr-6">
                  <div className="font-black text-2xl text-[#1A1A1A]">20+</div>
                  <div className="text-[9px] text-[#1A1A1A] font-bold uppercase tracking-widest mt-0.5">Curated<br/>recipes</div>
                </div>
                <div className="flex flex-col border-r border-[#1A1A1A]/20 pr-6">
                  <div className="font-black text-2xl text-[#1A1A1A]">Top 3</div>
                  <div className="text-[9px] text-[#1A1A1A] font-bold uppercase tracking-widest mt-0.5">Menu<br/>suggestions</div>
                </div>
                <div className="flex flex-col">
                  <div className="font-black text-2xl text-[#1A1A1A]">#1</div>
                  <div className="text-[9px] text-[#1A1A1A] font-bold uppercase tracking-widest mt-0.5">Community<br/>hot items</div>
                </div>
              </div>
            </div>
            
            {/* Right Group: Styled Food Plate & Description Box */}
            <div className="lg:w-[55%] flex items-center justify-end relative mt-16 lg:mt-0">
               
               {/* Decorative Hero Asset */}
               <div className="relative z-20 w-[450px] lg:w-[700px] xl:w-[850px] lg:-ml-24 drop-shadow-2xl">
                  <img 
                    src={frontpageDec}
                    alt="TasteBuddy Decorative Plate" 
                    className="w-full h-auto object-cover object-center transform hover:scale-105 transition-transform duration-700 pointer-events-none" 
                  />
               </div>

               {/* Right Side Description Column */}
               <div className="hidden lg:flex flex-col justify-center max-w-[200px] z-30 shrink-0">
                 <p className="text-[11px] text-[#2C2C2C] font-extrabold leading-[1.7] border-l-[3px] border-[#F05A4A] pl-4">
                   Finding the perfect meal shouldn't feel like a chore. TasteBuddy is designed to bridge the gap between "what's in the fridge" and "what you actually want to eat," transforming the recipe search from a generic list of results into a curated culinary experience.
                 </p>
               </div>

            </div>
          </div>
        </div>

        {/* SEARCH RESULTS CONDITIONAL RENDERING */}
        {query && (
          <div className="max-w-[1239px] mx-auto px-6 mt-16 relative z-20">
            <div className="bg-[#F3CBA9] rounded-[40px] p-8 md:p-12 shadow-inner">
              <h2 className="text-2xl font-black text-[#1A1A1A] mb-8 tracking-tight">Your Top Matches for "{query}"</h2>

              {searchLoading ? (
                <div className="flex justify-center my-20">
                  <div className="w-10 h-10 border-4 border-[#F05A4A] border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="text-center text-[#1A1A1A] font-bold py-10 bg-white/50 rounded-2xl">
                  No recipes found matching your query.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-4">
                  {searchResults.slice(0, 3).map(recipe => (
                    <div key={recipe.id} className="h-full">
                      <RecipeCard recipe={recipe} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* DON'T KNOW WHAT TO EAT SECTION */}
        <div className="max-w-[1239px] mx-auto px-6 mt-32 relative z-20">
          <h2 className="text-3xl font-black text-center text-[#1A1A1A] mb-12 tracking-tight">Don't Know What to Eat?</h2>
          
          {/* Category Filters Exactly matching Figma layout */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-8 mb-16 px-4">
            {CATEGORIES.map(cat => (
              <button 
                key={cat.name} 
                onClick={() => setActiveCategory(cat.name)}
                className="flex flex-col items-center group transition"
              >
                <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-2 p-1 shadow-sm transition-all duration-300 ${activeCategory === cat.name ? 'border-[#F05A4A] scale-110' : 'border-[#D9D3C7] hover:border-gray-400'}`}>
                  <img src={cat.img} alt={cat.name} className="w-full h-full object-cover rounded-full" />
                </div>
                <span className={`text-[11px] font-black mt-4 transition uppercase ${activeCategory === cat.name ? 'text-[#1A1A1A]' : 'text-[#1A1A1A]'}`}>
                  {cat.name}
                </span>
              </button>
            ))}
          </div>

          {/* Recipes Grid */}
          {loading ? (
             <div className="flex justify-center my-20">
               <div className="w-10 h-10 border-4 border-[#F05A4A] border-t-transparent rounded-full animate-spin"></div>
             </div>
          ) : filteredRecipes.length === 0 ? (
             <div className="text-center text-gray-500 py-10 font-bold bg-[#F4F3EC] rounded-2xl">No recipes found for this category.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6 pb-20">
              {filteredRecipes.map(recipe => (
                <div key={recipe.id} className="h-full">
                  <RecipeCard recipe={recipe} />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Home;
