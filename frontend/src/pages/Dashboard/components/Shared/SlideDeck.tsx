import React from 'react';

type Slide = {
  title: string;
  components: React.ReactNode[];
};

interface Props {
  slides: Slide[];
  currentSlide: number;
  setCurrentSlide: React.Dispatch<React.SetStateAction<number>>;
}

const SlideDeck: React.FC<Props> = ({ slides, currentSlide, setCurrentSlide }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: '1rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}>
        <button 
          onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
          disabled={currentSlide === 0}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '0.375rem',
            border: '1px solid #D1D5DB',
            backgroundColor: currentSlide === 0 ? '#F3F4F6' : 'white',
            color: currentSlide === 0 ? '#9CA3AF' : '#374151',
            cursor: currentSlide === 0 ? 'not-allowed' : 'pointer',
            fontWeight: '500'
          }}
        >
          &larr; Anterior
        </button>
        
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {slides.map((slide, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: currentSlide === index ? '#2563EB' : '#D1D5DB',
                cursor: 'pointer',
                padding: 0
              }}
              title={slide.title}
            />
          ))}
          <span style={{ marginLeft: '1rem', fontWeight: '600', color: '#374151' }}>
            {slides[currentSlide].title}
          </span>
        </div>

        <button 
          onClick={() => setCurrentSlide(prev => Math.min(slides.length - 1, prev + 1))}
          disabled={currentSlide === slides.length - 1}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '0.375rem',
            border: '1px solid #D1D5DB',
            backgroundColor: currentSlide === slides.length - 1 ? '#F3F4F6' : 'white',
            color: currentSlide === slides.length - 1 ? '#9CA3AF' : '#374151',
            cursor: currentSlide === slides.length - 1 ? 'not-allowed' : 'pointer',
            fontWeight: '500'
          }}
        >
          Siguiente &rarr;
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '1.5rem' }}>
        {slides[currentSlide].components}
      </div>
    </div>
  );
};

export default SlideDeck;
