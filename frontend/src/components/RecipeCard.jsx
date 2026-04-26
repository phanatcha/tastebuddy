import { ThumbsUp, Clock } from 'lucide-react';
import { useRecipeModal } from '../contexts/RecipeModalContext';
import DifficultyBars from './DifficultyBars';

const RecipeCard = ({ recipe, rank, thumbupCount, hideMore }) => {
  const coverImage = recipe.images?.cover || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80';
  const { openRecipe } = useRecipeModal();

  return (
    <div className="flex flex-col bg-white rounded-[24px] p-5 shadow-sm border border-[#EBEBEB] group h-full transition hover:shadow-md">
      {/* Category Header */}
      <h4 className="text-[10px] sm:text-xs font-black text-[#999999] uppercase tracking-wider mb-3 ml-1">
        {recipe.category || 'DESSERTS'}
      </h4>

      {/* Image Container */}
      <div className="relative mb-5 aspect-[4/3] rounded-xl overflow-hidden shrink-0">
        {rank && (
          <div className="absolute top-3 left-3 w-8 h-8 bg-[#E53935] rounded-full flex items-center justify-center text-white font-bold text-sm border-2 border-white shadow-md z-10">
            #{rank}
          </div>
        )}
        {thumbupCount !== undefined && (
          <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm rounded-full py-1 px-2.5 flex items-center gap-1.5 shadow-sm z-10">
            <span className="font-bold text-xs text-gray-800">{thumbupCount}</span>
            <ThumbsUp size={12} className="text-black" />
          </div>
        )}
        <img 
          src={coverImage} 
          alt={recipe.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <div className="absolute inset-0 border border-black/5 rounded-xl pointer-events-none"></div>
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col items-center">
        <h3 className="font-bold text-xl text-[#1A1A1A] mb-3 text-center leading-tight">
          {recipe.title}
        </h3>
        
        {/* Badges */}
        <div className="flex items-center gap-4 mb-4 text-[13px] font-semibold text-gray-500">
          <span className="flex items-center gap-1.5">
            <DifficultyBars level={recipe.difficulty} size="lg" />
            {recipe.difficulty || 'Easy'}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={14} className="text-gray-400" />
            {recipe.cooking_time || 25} Min.
          </span>
        </div>

        <p className="text-[#888888] text-sm text-center leading-relaxed line-clamp-3 mb-6 flex-1 w-full">
          {recipe.description}
        </p>

        {!hideMore && (
          <button 
            onClick={() => openRecipe(recipe.id)}
            className="w-full bg-[#65B786] hover:bg-[#529471] text-white font-bold py-3.5 rounded-[12px] transition shadow-sm text-[15px]"
          >
            Show Recipes
          </button>
        )}
      </div>
    </div>
  );
};

export default RecipeCard;
