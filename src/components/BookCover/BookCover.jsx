import React, { useEffect, useState } from 'react';
import { CATEGORIES } from '../../config/categories';
import { CURATED_COVERS } from '../../config/curatedCovers';
import './BookCover.css';

function getArtVariantIndex(bookId = '') {
  let sum = 0;
  for (let i = 0; i < bookId.length; i += 1) {
    sum += bookId.charCodeAt(i);
  }
  return (sum % 3) + 1;
}

export function BookCover({ book, size = 'md', className = '' }) {
  const cat = CATEGORIES[book?.category] || CATEGORIES.fiction;
  const [c1, c2] = cat.gradient;

  const fallbackArt = `/covers/art/${cat.key}-${getArtVariantIndex(book?.id || book?.title || '')}.svg`;
  const coverSrc =
    book?.coverImage || (book?.id ? CURATED_COVERS[book.id] : null) || fallbackArt;
  const isArtCover = coverSrc.startsWith('/covers/art/');

  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [coverSrc]);

  if (!imgFailed) {
    return (
      <div
        className={`book-cover book-cover-${size} ${isArtCover ? 'has-art' : 'has-photo'} ${className}`.trim()}
      >
        <img
          src={coverSrc}
          alt={`Cover of ${book?.title || 'Book'}`}
          className="book-cover-img"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
        {isArtCover && (
          <div className="book-cover-overlay">
            <span className="book-cover-cat">{size === 'sm' ? '' : cat.label}</span>
            <span
              className="book-cover-title"
              dir="auto"
              lang={book?.language === 'ur' ? 'ur' : undefined}
            >
              {book?.title || 'Untitled Book'}
            </span>
            {size !== 'sm' && (
              <span className="book-cover-author">
                {(book?.authors || []).join(', ') || 'Unknown Author'}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`book-cover book-cover-${size} ${className}`.trim()}
      style={{ background: `linear-gradient(155deg, ${c1}, ${c2})` }}
      role="img"
      aria-label={`Cover of ${book?.title || 'Untitled book'}`}
    >
      <span className="book-cover-cat">{size === 'sm' ? '' : cat.label}</span>
      <span className="book-cover-title" dir="auto" lang={book?.language === 'ur' ? 'ur' : undefined}>
        {book?.title || 'Untitled Book'}
      </span>
      {size !== 'sm' && (
        <span className="book-cover-author">
          {(book?.authors || []).join(', ') || 'Unknown Author'}
        </span>
      )}
    </div>
  );
}
