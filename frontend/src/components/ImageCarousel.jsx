import { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ImageCarousel = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef(null);

  if (!images || images.length === 0) {
    return (
      <div className="w-full aspect-[4/3] bg-gray-100 rounded-3xl flex items-center justify-center text-gray-400">
        No image available
      </div>
    );
  }

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -300, behavior: 'smooth' });
      setCurrentIndex((prev) => Math.max(0, prev - 1));
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 300, behavior: 'smooth' });
      setCurrentIndex((prev) => Math.min(images.length - 1, prev + 1));
    }
  };

  return (
    <div className="relative group mt-6">
      <div className="absolute inset-y-0 -left-12 flex items-center z-10">
        <button 
          onClick={scrollLeft}
          className="w-8 h-8 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center text-gray-500 hover:text-black transition"
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      <div 
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto hide-scrollbar snap-x rounded-3xl"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {images.map((src, i) => (
          <div key={i} className="min-w-[45%] aspect-[4/3] snap-start shrink-0 relative overflow-hidden rounded-3xl border border-gray-200 shadow-sm">
            <img src={src} className="w-full h-full object-cover" alt="Recipe view" />
          </div>
        ))}
      </div>

      <div className="absolute inset-y-0 -right-12 flex items-center z-10">
        <button 
          onClick={scrollRight}
          className="w-8 h-8 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center text-gray-500 hover:text-black transition"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="flex justify-center gap-2 mt-6">
        {images.map((_, i) => (
          <div 
            key={i} 
            className={`w-2 h-2 rounded-full transition-colors ${i === currentIndex || (i===0 && currentIndex===0) ? 'bg-[#1A1A1A]' : 'bg-gray-300'}`}
          />
        ))}
      </div>
    </div>
  );
};

export default ImageCarousel;
