import React from 'react';
import { CATEGORIES } from '../../config/categories';
import './BookCover.css';

export function BookCover({ book, size = 'md', className = '' }) {
  const cat = CATEGORIES[book?.category] || CATEGORIES.fiction;
  const [c1, c2] = cat.gradient;

  if (book?.coverImage) {
    return (
      <div className={`book-cover book-cover-${size} ${className}`.trim()}>
        <img
          src={book.coverImage}
          alt={`Cover of ${book.title}`}
          className="book-cover-img"
        />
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
