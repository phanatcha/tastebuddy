import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { ThumbsUp, ThumbsDown, Clock, ChevronLeft, ChevronRight, X, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import DifficultyBars from './DifficultyBars';

const FALLBACK_STEPS = [
  `Cook the rice in water according to the package instructions. Then set aside to cool for 15 minutes.`,
  `Whisk 2 tbsp soy sauce, 1 tsp sesame oil, and 1 tsp rice vinegar.`,
  `Slice 4-6 oz of sushi-grade fish into uniform 1/2-inch cubes and toss them gently in your prepared sauce.`,
  `Thinly slice vegetables like cucumber and radish while prepping extras like edamame or seaweed salad.`,
  `Layer the rice, top with the fish and veggies, and garnish with sesame seeds or furikake.`,
];

const fireConfetti = () => {
  const end = Date.now() + 2500;
  const colors = ['#F05A4A', '#1A2639', '#FFD700', '#4CAF50', '#3498DB', '#E91E63'];
  const tick = () => {
    confetti({
      particleCount: 5,
      angle: 90,
      spread: 100,
      startVelocity: 70,
      origin: { x: Math.random(), y: 1.05 },
      colors,
      zIndex: 9999,
    });
    if (Date.now() < end) requestAnimationFrame(tick);
  };
  tick();
};

const RecipeModal = ({ recipeId, onClose }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [recipe, setRecipe] = useState(null);
  const [likeData, setLikeData] = useState({ thumbsUp: 0, thumbsDown: 0, userChoice: null });
  const [hotIds, setHotIds] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [activeSlide, setActiveSlide] = useState(0);
  const [portion, setPortion] = useState(1);

  // Cooking-mode (checklist) state
  const [cookingMode, setCookingMode] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState(() => new Set());
  const [showCongrats, setShowCongrats] = useState(false);

  // Image lightbox state — null = closed, otherwise the index in displayedImages
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const startCooking = () => {
    setCheckedSteps(new Set());
    setCookingMode(true);
  };

  const exitCooking = () => {
    setCookingMode(false);
    setCheckedSteps(new Set());
  };

  const toggleChecked = (index) => {
    setCheckedSteps(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const closeCongrats = () => {
    setShowCongrats(false);
    exitCooking();
  };

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const [recipeRes, likesRes, hotRes] = await Promise.all([
          api.recipes.getById(recipeId),
          api.likes.getCount(recipeId).catch(() => ({ success: true, thumbsUp: 0, thumbsDown: 0, userChoice: null })),
          api.hot.getHotRecipes().catch(() => ({ hot: [] })),
        ]);

        if (recipeRes.success) {
          setRecipe(recipeRes.data);
        }
        if (likesRes.success) {
          setLikeData({
            thumbsUp: likesRes.thumbsUp || 0,
            thumbsDown: likesRes.thumbsDown || 0,
            userChoice: likesRes.userChoice,
          });
        }
        if (hotRes && Array.isArray(hotRes.hot)) {
          setHotIds(hotRes.hot.map(r => r.id));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (recipeId) fetchRecipe();
  }, [recipeId]);

  // When all steps are checked in cooking mode, fire the celebration after a short delay.
  useEffect(() => {
    if (!cookingMode || !recipe) return;
    const list = (Array.isArray(recipe.instructions) && recipe.instructions.length > 0)
      ? recipe.instructions
      : FALLBACK_STEPS;
    if (checkedSteps.size === 0 || checkedSteps.size < list.length) return;
    const t = setTimeout(() => {
      setShowCongrats(true);
      fireConfetti();
    }, 600);
    return () => clearTimeout(t);
  }, [cookingMode, checkedSteps, recipe]);

  // Keyboard nav for the lightbox: ESC closes, ←/→ navigates.
  useEffect(() => {
    if (lightboxIndex === null || !recipe) return;
    const total = Math.max(4, 1 + (recipe.images?.gallery?.length || 0));
    const handler = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      else if (e.key === 'ArrowRight') setLightboxIndex(i => (i + 1) % total);
      else if (e.key === 'ArrowLeft') setLightboxIndex(i => (i - 1 + total) % total);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightboxIndex, recipe]);

  // choice: true = like, false = dislike. Clicking the same choice again clears it.
  const handleVote = async (choice) => {
    if (!isAuthenticated) {
      onClose?.();
      return navigate('/login');
    }

    const previous = likeData.userChoice;
    const newChoice = previous === choice ? null : choice;

    let upDelta = 0;
    let downDelta = 0;
    if (previous === true) upDelta -= 1;
    if (previous === false) downDelta -= 1;
    if (newChoice === true) upDelta += 1;
    if (newChoice === false) downDelta += 1;

    setLikeData(prev => ({
      thumbsUp: prev.thumbsUp + upDelta,
      thumbsDown: prev.thumbsDown + downDelta,
      userChoice: newChoice,
    }));

    try {
      await api.likes.toggle(recipeId, newChoice);
    } catch (err) {
      // rollback
      setLikeData(prev => ({
        thumbsUp: prev.thumbsUp - upDelta,
        thumbsDown: prev.thumbsDown - downDelta,
        userChoice: previous,
      }));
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
  const isInTop = hotIds.includes(recipe.id);
  const totalVotes = likeData.thumbsUp + likeData.thumbsDown;
  const lovedPct = totalVotes > 0 ? Math.round((likeData.thumbsUp / totalVotes) * 100) : null;
  const thirdCount = Math.ceil(ingredients.length / 3) || 1;

  // Build the full image list shown in the lightbox. Mirrors the four masonry slots
  // (cover + first 3 gallery items) and appends any extras beyond that.
  const FALLBACK_IMAGES = [
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=85',
    'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200&q=85',
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1200&q=85',
    'https://images.unsplash.com/photo-1554508493-9c869ea979fa?w=1200&q=85',
  ];
  const gal = recipe.images?.gallery || [];
  const displayedImages = [
    recipe.images?.cover || FALLBACK_IMAGES[0],
    gal[0] || FALLBACK_IMAGES[1],
    gal[1] || FALLBACK_IMAGES[2],
    gal[2] || FALLBACK_IMAGES[3],
    ...gal.slice(3),
  ];

  const openLightbox = (i) => setLightboxIndex(i);
  const closeLightbox = () => setLightboxIndex(null);
  const nextImage = () => setLightboxIndex(i => (i + 1) % displayedImages.length);
  const prevImage = () => setLightboxIndex(i => (i - 1 + displayedImages.length) % displayedImages.length);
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
              <div className="w-1.5 h-1.5 rounded-full bg-[#1A2639] shrink-0"></div>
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
    <>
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
                    {/* Most Liked badge — only for top 3 recipes by likes */}
                    {isInTop && (
                      <div className="flex items-center gap-2 text-[#1A2639] font-bold text-sm">
                        <ThumbsUp size={16} fill="currentColor" /> Most Liked
                      </div>
                    )}

                    {/* Dedicated Like / Dislike buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleVote(true)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-bold transition ${
                          likeData.userChoice === true
                            ? 'bg-[#1A2639] border-[#1A2639] text-white'
                            : 'bg-white border-gray-300 text-[#1A2639] hover:border-[#1A2639]'
                        }`}
                        aria-label="Like"
                        aria-pressed={likeData.userChoice === true}
                      >
                        <ThumbsUp size={14} strokeWidth={2.5} fill={likeData.userChoice === true ? 'currentColor' : 'none'} />
                        <span>{likeData.thumbsUp}</span>
                      </button>
                      <button
                        onClick={() => handleVote(false)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-bold transition ${
                          likeData.userChoice === false
                            ? 'bg-[#1A2639] border-[#1A2639] text-white'
                            : 'bg-white border-gray-300 text-[#1A2639] hover:border-[#1A2639]'
                        }`}
                        aria-label="Dislike"
                        aria-pressed={likeData.userChoice === false}
                      >
                        <ThumbsDown size={14} strokeWidth={2.5} fill={likeData.userChoice === false ? 'currentColor' : 'none'} />
                        <span>{likeData.thumbsDown}</span>
                      </button>
                    </div>

                    {/* Pills Row */}
                    <div className="flex items-center gap-4">
                      {lovedPct !== null && (
                        <div className="bg-[#F05A4A] text-white px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide">
                          {lovedPct}% of people loved this
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500">
                        <DifficultyBars level={recipe.difficulty} /> {recipe.difficulty || 'Easy'}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500">
                        <Clock size={12} /> {recipe.cooking_time || 15} Min.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Masonry Row — every tile opens the lightbox at its own index */}
                <div className="flex gap-4 flex-1 min-h-0 w-full mt-2">
                  <button
                    type="button"
                    onClick={() => openLightbox(0)}
                    className="w-[30%] h-full rounded-[16px] overflow-hidden shadow-sm cursor-pointer group focus:outline-none focus:ring-2 focus:ring-[#F05A4A]"
                    aria-label="Open photo 1"
                  >
                    <img src={displayedImages[0]} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="Main" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openLightbox(1)}
                    className="w-[36%] h-full rounded-[16px] overflow-hidden shadow-sm cursor-pointer group focus:outline-none focus:ring-2 focus:ring-[#F05A4A]"
                    aria-label="Open photo 2"
                  >
                    <img src={displayedImages[1]} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="Gallery 1" />
                  </button>
                  <div className="w-[34%] h-full flex flex-col gap-4">
                    <button
                      type="button"
                      onClick={() => openLightbox(2)}
                      className="flex-1 rounded-[16px] overflow-hidden shadow-sm cursor-pointer group focus:outline-none focus:ring-2 focus:ring-[#F05A4A]"
                      aria-label="Open photo 3"
                    >
                      <img src={displayedImages[2]} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="Gallery 2" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openLightbox(3)}
                      className="flex-1 rounded-[16px] overflow-hidden shadow-sm cursor-pointer group focus:outline-none focus:ring-2 focus:ring-[#F05A4A]"
                      aria-label={`Open photo gallery (${displayedImages.length} photos)`}
                    >
                      <img src={displayedImages[3]} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" alt="Gallery 3" />
                    </button>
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
                  onClick={cookingMode ? exitCooking : startCooking}
                  className={`shadow-sm font-bold py-1.5 px-4 rounded w-max uppercase text-[11px] tracking-wider mb-8 transition ${
                    cookingMode
                      ? 'bg-white border border-gray-300 text-[#1A2639] hover:bg-gray-100'
                      : 'bg-[#F05A4A] hover:bg-red-700 text-white'
                  }`}
                >
                  {cookingMode ? 'Cancel' : 'Start Cooking'}
                </button>

                <div className="space-y-2 max-w-3xl flex-1 overflow-y-auto pr-4 custom-scrollbar">
                  {((Array.isArray(recipe.instructions) && recipe.instructions.length > 0) ? recipe.instructions : FALLBACK_STEPS).map((stepItem, i) => {
                    const step = typeof stepItem === 'string' ? stepItem : (stepItem.text || stepItem.instruction || JSON.stringify(stepItem));
                    const isChecked = cookingMode && checkedSteps.has(i);

                    if (cookingMode) {
                      return (
                        <div
                          key={i}
                          onClick={() => toggleChecked(i)}
                          className={`flex gap-4 items-start p-3 rounded transition-colors duration-200 cursor-pointer ${isChecked ? 'bg-[#F1F8F1]' : 'hover:bg-gray-50'}`}
                        >
                          <div
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-200 ${
                              isChecked ? 'bg-[#4CAF50] border-[#4CAF50]' : 'bg-white border-gray-400'
                            }`}
                          >
                            {isChecked && <Check size={12} strokeWidth={4} className="text-white" />}
                          </div>
                          <p
                            className={`font-medium text-[13px] leading-relaxed transition-colors duration-200 ${
                              isChecked ? 'text-gray-400 line-through' : 'text-[#1A1A1A]'
                            }`}
                          >
                            {step}
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={i}
                        className="flex gap-4 items-start p-3 rounded"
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

    {/* Image lightbox — opens when any photo tile (or "more...") is clicked */}
    {lightboxIndex !== null && (
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 px-4"
        onClick={closeLightbox}
      >
        <button
          onClick={(e) => { e.stopPropagation(); closeLightbox(); }}
          className="absolute top-6 right-6 text-white/80 hover:text-white transition flex items-center gap-1 font-bold tracking-widest text-xs uppercase"
          aria-label="Close gallery"
        >
          <X size={22} strokeWidth={3} /> CLOSE
        </button>

        <button
          onClick={(e) => { e.stopPropagation(); prevImage(); }}
          className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition backdrop-blur-sm"
          aria-label="Previous photo"
        >
          <ChevronLeft size={26} strokeWidth={3} />
        </button>

        <button
          onClick={(e) => { e.stopPropagation(); nextImage(); }}
          className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition backdrop-blur-sm"
          aria-label="Next photo"
        >
          <ChevronRight size={26} strokeWidth={3} />
        </button>

        <img
          key={lightboxIndex}
          src={displayedImages[lightboxIndex]}
          alt={`${recipe.title} photo ${lightboxIndex + 1}`}
          className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        />

        <div className="absolute bottom-6 left-0 right-0 text-center text-white/70 text-xs font-bold tracking-widest">
          {lightboxIndex + 1} / {displayedImages.length}
        </div>
      </div>
    )}

    {/* Congrats popup — shown after the user checks every step */}
    {showCongrats && (
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
        onClick={closeCongrats}
      >
        <div
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-10 text-center relative"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={closeCongrats}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition"
            aria-label="Close"
          >
            <X size={20} strokeWidth={2.5} />
          </button>

          <div className="w-16 h-16 rounded-full bg-[#4CAF50] mx-auto flex items-center justify-center mb-5 shadow-lg">
            <Check size={32} strokeWidth={4} className="text-white" />
          </div>

          <h3 className="text-[26px] font-black text-[#1A1A1A] mb-2 leading-tight">Congratulations!</h3>
          <p className="text-gray-600 text-[14px] leading-relaxed mb-7">
            You finished cooking <span className="font-bold text-[#1A1A1A]">{recipe.title}</span>. Time to dig in!
          </p>

          <button
            onClick={closeCongrats}
            className="bg-[#F05A4A] hover:bg-red-700 text-white font-bold py-2 px-8 rounded uppercase text-[11px] tracking-wider transition shadow-sm"
          >
            Awesome
          </button>
        </div>
      </div>
    )}
    </>
  );
};

export default RecipeModal;
