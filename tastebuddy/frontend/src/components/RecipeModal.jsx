import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { ThumbsUp, Clock, ChevronLeft, ChevronRight, X } from 'lucide-react';

const RecipeModal = ({ recipeId, onClose }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [recipe, setRecipe] = useState(null);
  const [likeData, setLikeData] = useState({ thumbsUp: 0, userChoice: null });
  const [loading, setLoading] = useState(true);
  
  const [activeSlide, setActiveSlide] = useState(0); 
  const [portion, setPortion] = useState(1);
  const [activeStep, setActiveStep] = useState(0); // For Slide 3 cooking mode highlight

  const toggleStep = (index) => {
    setActiveStep(index);
  };

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const [recipeRes, likesRes] = await Promise.all([
          api.recipes.getById(recipeId),
          api.likes.getCount(recipeId).catch(() => ({ success: true, thumbsUp: 0, userChoice: null }))
        ]);

        if (recipeRes.success) {
          setRecipe(recipeRes.data);
        }
        if (likesRes.success) {
          setLikeData({ thumbsUp: likesRes.thumbsUp, userChoice: likesRes.userChoice });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (recipeId) fetchRecipe();
  }, [recipeId]);

  const handleLike = async () => {
    if (!isAuthenticated) return navigate('/login');
    
    const previousChoice = likeData.userChoice;
    const isLiking = previousChoice !== true;
    
    setLikeData(prev => ({
      thumbsUp: isLiking ? prev.thumbsUp + 1 : prev.thumbsUp - 1,
      userChoice: isLiking ? true : null
    }));

    try {
      await api.likes.toggle(recipeId, isLiking ? true : null);
    } catch (err) {
      setLikeData({ thumbsUp: likeData.thumbsUp, userChoice: previousChoice });
      console.error(err);
    }
  };

  const nextSlide = () => setActiveSlide(p => Math.min(2, p + 1));
  const prevSlide = () => setActiveSlide(p => Math.max(0, p - 1));

  if (loading) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-10 h-10 border-4 border-[#F05A4A] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!recipe) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm shadow-xl" onClick={onClose}>
      <div className="bg-white p-10 rounded-xl text-center font-bold" onClick={(e) => e.stopPropagation()}>
         Recipe not found
         <button onClick={onClose} className="block mx-auto mt-4 underline text-sm text-gray-500">Close</button>
      </div>
    </div>
  );

  const ingredients = recipe.ingredients || [];
  const thirdCount = Math.ceil(ingredients.length / 3) || 1;
  const mainBase = ingredients.slice(0, thirdCount);
  const toppings = ingredients.slice(thirdCount, thirdCount * 2);
  const sauce = ingredients.slice(thirdCount * 2);

  const IngredientGroup = ({ title, items, portion }) => (
    <div>
      <div className="bg-[#1A2639] text-white text-center py-1.5 rounded-t-lg font-bold text-[11px] tracking-wide">
         {title}
      </div>
      <ul>
        {items.map((ing, i) => (
          <li key={i} className="flex justify-between items-center py-2 border-b border-gray-300 last:border-b-0">
            <div className="flex gap-2 items-center">
              <div className="w-3.5 h-3.5 border border-gray-400 rounded-sm bg-transparent"></div>
              <span className="text-[12px] font-bold text-[#1A1A1A] ml-1">{Number(ing.quantity_value || 1) * portion}</span>
              <span className="text-[12px] text-gray-600">{ing.quantity_unit}</span>
            </div>
            <span className="text-[12px] font-bold text-[#1A1A1A]">{ing.ingredients?.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm font-sans px-4 py-8 overflow-y-auto" onClick={onClose}>
      <div className="w-full max-w-[1100px] relative max-h-full" onClick={(e) => e.stopPropagation()}>
        
        {/* Close Top Right */}
        <button onClick={onClose} className="absolute -top-12 right-0 text-white hover:text-[#F05A4A] transition opacity-80 hover:opacity-100 flex items-center gap-1 font-bold tracking-widest text-xs uppercase z-50">
          <X size={20} strokeWidth={3} /> CLOSE
        </button>

        {/* Navigation Arrows */}
        <button 
          onClick={prevSlide}
          disabled={activeSlide === 0}
          className={`absolute -left-5 md:-left-12 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center z-40 transition border border-gray-100 ${activeSlide === 0 ? 'opacity-0 cursor-default' : 'hover:scale-110 text-[#F05A4A]'}`}
        >
             <ChevronLeft size={20} strokeWidth={3} />
          </button>
          
          <button 
            onClick={nextSlide}
            disabled={activeSlide === 2}
            className={`absolute -right-5 md:-right-12 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center z-40 transition border border-gray-100 ${activeSlide === 2 ? 'opacity-0 cursor-default' : 'hover:scale-110 text-[#F05A4A]'}`}
          >
             <ChevronRight size={20} strokeWidth={3} />
          </button>

          {/* Card Container exactly like Figma */}
          <div className="bg-[#FAF8F5] rounded-[24px] shadow-sm border border-[#EBEBEB] w-full min-h-[500px] overflow-hidden relative">
            
            <div className="flex transition-transform duration-500 ease-in-out h-full" style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
              
              {/* SLIDE 0: OVERVIEW */}
              <div className="w-full shrink-0 p-10 md:p-14 flex flex-col h-[500px] relative">
                {/* Text Block Top */}
                <div className="mb-6">
                  <h1 className="text-[32px] font-black text-[#1A1A1A] mb-2 leading-none">{recipe.title}</h1>
                  <p className="text-[#666666] text-[13px] leading-relaxed max-w-[85%]">
                    {recipe.description}
                  </p>
                  
                  <div className="mt-5 flex flex-col gap-3">
                    {/* Dark ThumbsUp Row */}
                    <div className="flex items-center gap-2 text-[#1A2639] font-bold text-sm cursor-pointer" onClick={handleLike}>
                      <ThumbsUp size={16} fill="currentColor" /> Most Liked
                    </div>
                    {/* Pills Row */}
                    <div className="flex items-center gap-4">
                      <button className="bg-[#F05A4A] text-white px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide">
                        {((likeData.thumbsUp || 80) / 100 * 95).toFixed(0)}% of people loved this
                      </button>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500">
                        <span className="w-2.5 h-2.5 rounded-sm border border-gray-300 inline-block bg-[#E8F5E9]"></span> {recipe.difficulty || 'Simple'}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500">
                        <Clock size={12} /> {recipe.cooking_time || 15} Min.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Masonry Row */}
                <div className="flex gap-4 flex-1 min-h-0 w-full mt-2">
                  <div className="w-[30%] h-full rounded-[16px] overflow-hidden shadow-sm">
                    <img src={recipe.images?.cover || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80'} className="w-full h-full object-cover" alt="Main" />
                  </div>
                  <div className="w-[36%] h-full rounded-[16px] overflow-hidden shadow-sm">
                    <img src={recipe.images?.gallery?.[0] || 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&q=80'} className="w-full h-full object-cover" alt="Gallery 1" />
                  </div>
                  <div className="w-[34%] h-full flex flex-col gap-4">
                    <div className="flex-1 rounded-[16px] overflow-hidden shadow-sm">
                      <img src={recipe.images?.gallery?.[1] || 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=400&q=80'} className="w-full h-full object-cover" alt="Gallery 2" />
                    </div>
                    <div className="flex-1 rounded-[16px] overflow-hidden relative shadow-sm cursor-pointer group">
                      <img src={recipe.images?.gallery?.[2] || 'https://images.unsplash.com/photo-1554508493-9c869ea979fa?w=400&q=80'} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="Gallery 3" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
                         <span className="text-white font-bold text-sm tracking-wider">more...</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SLIDE 1: INGREDIENTS */}
              <div className="w-full shrink-0 p-10 md:p-14 flex flex-col h-[500px] relative">
                <h2 className="text-[28px] font-black text-[#1A1A1A] mb-4">Ingredients</h2>
                
                {/* Red Portion Capsule */}
                <div className="flex items-center bg-[#F05A4A] w-max rounded-lg px-4 py-2 text-white gap-4 mb-8">
                  <span className="text-[13px] font-bold">Portion</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setPortion(p => Math.max(1, p-1))} className="w-4 h-4 bg-white rounded-full text-[#F05A4A] flex items-center justify-center leading-none text-lg font-black hover:scale-110">-</button>
                    <span className="font-bold text-sm w-4 text-center leading-none">{portion}</span>
                    <button onClick={() => setPortion(p => p+1)} className="w-4 h-4 bg-white rounded-full text-[#F05A4A] flex items-center justify-center leading-none text-sm font-black hover:scale-110">+</button>
                  </div>
                </div>

                <div className="flex md:flex-row flex-col gap-16 flex-1 overflow-y-auto pr-4 custom-scrollbar">
                  {/* Left Column */}
                  <div className="flex flex-col gap-8 flex-1">
                    <IngredientGroup title="Main Base" items={mainBase} portion={portion} />
                    <IngredientGroup title="Toppings" items={toppings} portion={portion} />
                  </div>

                  {/* Right Column */}
                  <div className="flex flex-col gap-8 flex-1">
                    <IngredientGroup title="Poke Sauce" items={sauce} portion={portion} />
                  </div>
                </div>
              </div>

              {/* SLIDE 2: DIRECTIONS */}
              <div className="w-full shrink-0 p-10 md:p-14 flex flex-col h-[500px] relative">
                <h2 className="text-[28px] font-black text-[#1A1A1A] mb-4">Directions</h2>
                
                <button 
                  onClick={() => setActiveStep(activeStep < recipe.instructions?.length - 1 ? activeStep + 1 : 0)}
                  className="bg-[#F05A4A] hover:bg-red-700 text-white shadow-sm font-bold py-1.5 px-4 rounded w-max uppercase text-[11px] tracking-wider mb-8 transition"
                >
                  Start Cooking
                </button>

                <div className="space-y-2 max-w-3xl flex-1 overflow-y-auto pr-4 custom-scrollbar">
                  {(Array.isArray(recipe.instructions) && recipe.instructions.length > 0 ? recipe.instructions : [
                    `Cook the rice in water according to the package instructions. Then set aside to cool for 15 minutes.`,
                    `Whisk 2 tbsp soy sauce, 1 tsp sesame oil, and 1 tsp rice vinegar.`,
                    `Slice 4-6 oz of sushi-grade fish into uniform 1/2-inch cubes and toss them gently in your prepared sauce.`,
                    `Thinly slice vegetables like cucumber and radish while prepping extras like edamame or seaweed salad.`,
                    `Layer the rice, top with the fish and veggies, and garnish with sesame seeds or furikake.`
                  ]).map((stepItem, i) => {
                    const step = typeof stepItem === 'string' ? stepItem : (stepItem.text || stepItem.instruction || JSON.stringify(stepItem));
                    const isActive = activeStep === i;
                    
                    return (
                      <div 
                        key={i} 
                        onClick={() => toggleStep(i)}
                        className={`flex gap-4 items-start p-3 rounded transition-colors duration-300 cursor-pointer ${isActive ? 'bg-[#EEEEEE]' : 'hover:bg-gray-50'}`}
                      >
                        <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5 bg-[#1A2639] text-white">
                          {i + 1}
                        </div>
                        <p className="font-medium text-[13px] leading-relaxed text-[#1A1A1A]">
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Pagination Dots at Absolute Bottom */}
            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2">
              {[0,1,2].map((i) => (
                <button 
                  key={i} 
                  onClick={() => setActiveSlide(i)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${i === activeSlide ? 'bg-[#1A2639] scale-125' : 'bg-gray-300'}`}
                  aria-label={`Go to slide ${i+1}`}
                />
              ))}
            </div>

          </div>
        </div>
    </div>
  );
};

export default RecipeModal;
