// HCI: NO5, NH5, NH9, PD-DM, LAY-GRP, LAY-ORD, SH4, US-CSH, SH6, NH8
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ChevronDown, ChevronRight, Plus, Upload, X } from 'lucide-react';
import { useStore } from '../../model/store';
import { buildMaps } from '../../model/selectors';
import { cleanISBN, formatISBN, validateISBN } from '../../model/rules';
import { CATEGORY_LIST, CATEGORIES } from '../../config/categories';
import { COPY } from '../../config/microcopy';
import { useToast } from '../../controller/useToast';
import { useStudy } from '../../controller/studyLogger';
import { PageHeader } from '../../layout/PageHeader';
import { Card } from '../../components/Card/Card';
import { TextField } from '../../components/TextField/TextField';
import { Select } from '../../components/Select/Select';
import { NumberStepper } from '../../components/NumberStepper/NumberStepper';
import { Button } from '../../components/Button/Button';
import { BookCover } from '../../components/BookCover/BookCover';
import { Badge } from '../../components/Badge/Badge';

const CURRENT_YEAR = new Date().getFullYear();

export function BookForm({ openHelp }) {
  const { bookId } = useParams();
  const isEdit = Boolean(bookId);
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { logEvent } = useStudy();

  const { booksMap, copiesByBook } = useMemo(() => buildMaps(state), [state]);
  const existing = isEdit ? booksMap[bookId] : null;

  const [isbn, setIsbn] = useState(existing ? formatISBN(existing.isbn) : '');
  const [title, setTitle] = useState(existing?.title || '');
  const [authors, setAuthors] = useState(existing?.authors?.length ? existing.authors : ['']);
  const [category, setCategory] = useState(existing?.category || 'computing');
  const [publisher, setPublisher] = useState(existing?.publisher || '');
  const [year, setYear] = useState(existing?.year ? String(existing.year) : '');
  const [language, setLanguage] = useState(existing?.language || 'en');
  const [copiesCount, setCopiesCount] = useState(
    existing ? (copiesByBook[existing.id]?.length || 1) : 2
  );
  const [shelfLetter, setShelfLetter] = useState(existing?.shelf?.split('-')[0] || 'D');
  const [shelfNumber, setShelfNumber] = useState(existing?.shelf?.split('-')[1] || '04');
  const [floor, setFloor] = useState(String(existing?.floor || 1));
  const [description, setDescription] = useState(existing?.description || '');
  const [pages, setPages] = useState(existing?.pages ? String(existing.pages) : '');
  const [coverImage, setCoverImage] = useState(existing?.coverImage || null);

  const [moreOpen, setMoreOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [dirtyWarning, setDirtyWarning] = useState(false);

  const isbnRef = useRef(null);
  const titleRef = useRef(null);
  const authorRef = useRef(null);
  const shelfRef = useRef(null);

  const existingDuplicate = useMemo(() => {
    const clean = cleanISBN(isbn);
    if (clean.length < 10) return null;
    return state.books.find(
      (b) => !b.deletedAt && b.isbn === clean && (!isEdit || b.id !== existing?.id)
    );
  }, [isbn, state.books, isEdit, existing?.id]);

  const validateField = (name, overrideVal) => {
    switch (name) {
      case 'isbn': {
        const val = overrideVal ?? isbn;
        const check = validateISBN(val);
        if (!check.valid) return check.reason;
        if (existingDuplicate) {
          const dupCopies = copiesByBook[existingDuplicate.id]?.length || 1;
          return COPY.isbnDuplicate(existingDuplicate.title, dupCopies);
        }
        return '';
      }
      case 'title': {
        const val = (overrideVal ?? title).trim();
        if (val.length < 2) return COPY.requiredField('title (at least 2 characters)');
        return '';
      }
      case 'authors': {
        const cleanAuthors = (overrideVal ?? authors).map((a) => a.trim()).filter(Boolean);
        if (cleanAuthors.length === 0 || cleanAuthors[0].length < 2) {
          return 'Add at least one author (at least 2 characters).';
        }
        return '';
      }
      case 'year': {
        const val = (overrideVal ?? year).trim();
        if (!val) return '';
        const n = Number(val);
        if (!Number.isInteger(n) || n < 1450 || n > CURRENT_YEAR) {
          return `Enter a year between 1450 and ${CURRENT_YEAR}.`;
        }
        return '';
      }
      case 'shelf': {
        const num = (overrideVal ?? shelfNumber).trim();
        if (!/^\d{1,2}$/.test(num)) return COPY.shelfFormatError;
        return '';
      }
      default:
        return '';
    }
  };

  const handleBlur = (field) => {
    setTouched((t) => ({ ...t, [field]: true }));
    const err = validateField(field);
    setErrors((e) => ({ ...e, [field]: err }));
    if (field === 'isbn' && !err && cleanISBN(isbn).length >= 10) {
      setIsbn(formatISBN(isbn));
    }
  };

  const handleImageUpload = (file) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      const ext = file.name.split('.').pop()?.toUpperCase() || 'unknown';
      setErrors((e) => ({ ...e, coverImage: COPY.uploadTypeError(file.name, ext) }));
      logEvent('errors');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((e) => ({
        ...e,
        coverImage: `'${file.name}' is larger than 2 MB. Choose a smaller JPG, PNG or WebP image.`,
      }));
      logEvent('errors');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCoverImage(reader.result);
      setErrors((e) => ({ ...e, coverImage: '' }));
    };
    reader.readAsDataURL(file);
  };

  const validateAll = () => {
    const nextErrors = {
      isbn: validateField('isbn'),
      title: validateField('title'),
      authors: validateField('authors'),
      year: validateField('year'),
      shelf: validateField('shelf'),
    };
    setErrors(nextErrors);
    setTouched({ isbn: true, title: true, authors: true, year: true, shelf: true });

    const firstKey = Object.keys(nextErrors).find((k) => Boolean(nextErrors[k]));
    if (firstKey) {
      logEvent('errors');
      const refMap = { isbn: isbnRef, title: titleRef, authors: authorRef, shelf: shelfRef };
      refMap[firstKey]?.current?.focus();
      return false;
    }
    return true;
  };

  const saveBook = (addAnother = false) => {
    setSubmitAttempted(true);
    if (!validateAll()) return;

    const cleanAuthors = authors.map((a) => a.trim()).filter(Boolean);
    const shelf = `${shelfLetter}-${shelfNumber.padStart(2, '0')}`;
    const payloadBook = {
      isbn,
      title,
      authors: cleanAuthors,
      category,
      publisher,
      year,
      language,
      pages,
      description,
      coverImage,
      shelf,
      floor,
    };

    if (isEdit && existing) {
      dispatch({ type: 'EDIT_BOOK', payload: { bookId: existing.id, patch: payloadBook } });
      showToast({
        title: `Saved changes to "${title.trim()}"`,
        type: 'success',
        action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
      });
      navigate(`/books/${existing.id}`);
      return;
    }

    dispatch({
      type: 'ADD_BOOK',
      payload: { bookData: payloadBook, copiesCount },
    });

    showToast({
      title: `Added "${title.trim()}" (${copiesCount} ${copiesCount === 1 ? 'copy' : 'copies'}) to ${CATEGORIES[category]?.label}`,
      type: 'success',
      action: { label: 'Undo', onClick: () => dispatch({ type: 'UNDO' }) },
    });

    if (addAnother) {
      setIsbn('');
      setTitle('');
      setAuthors(['']);
      setPublisher('');
      setYear('');
      setDescription('');
      setPages('');
      setCoverImage(null);
      setErrors({});
      setTouched({});
      setSubmitAttempted(false);
      setTimeout(() => isbnRef.current?.focus(), 40);
    } else {
      navigate('/catalogue');
    }
  };

  const previewBook = {
    title: title.trim() || 'Book title preview',
    authors: authors.map((a) => a.trim()).filter(Boolean).length
      ? authors.map((a) => a.trim()).filter(Boolean)
      : ['Author name'],
    category,
    year: year || CURRENT_YEAR,
    coverImage,
    language,
  };

  const errorEntries = Object.entries(errors).filter(([, msg]) => Boolean(msg));
  const shelfFormatted = `${shelfLetter}-${(shelfNumber || '01').padStart(2, '0')}`;

  useEffect(() => {
    if (title || isbn) {
      // mark dirty for cancel warning if needed
    }
  }, [title, isbn]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <PageHeader
        title={isEdit ? `Editing: ${existing?.title || 'Book'}` : 'Add a book'}
        subtitle="Fields marked * are required. The cover preview updates live as you type."
        breadcrumbs={[
          { label: 'Catalogue', to: '/catalogue' },
          { label: isEdit ? 'Edit book' : 'Add book' },
        ]}
        onHelp={() => openHelp?.('add-edit-book')}
      />

      {dirtyWarning && (
        <div
          role="status"
          style={{
            padding: 'var(--space-3) var(--space-4)',
            background: 'var(--color-warning-50)',
            border: '1px solid var(--color-warning-600)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 'var(--space-2)',
          }}
        >
          <span>{COPY.unsavedChanges}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="sm" onClick={() => saveBook(false)}>
              Save
            </Button>
            <Button size="sm" variant="secondary" onClick={() => navigate(-1)}>
              Discard
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDirtyWarning(false)}>
              Keep editing
            </Button>
          </div>
        </div>
      )}

      {/* Error Summary Box */}
      {submitAttempted && errorEntries.length > 0 && (
        <div
          role="alert"
          style={{
            padding: 'var(--space-4)',
            background: 'var(--color-danger-50)',
            border: '1.5px solid var(--color-danger-600)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-danger-600)',
          }}
        >
          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={18} aria-hidden="true" />
            <span>
              {errorEntries.length} field{errorEntries.length === 1 ? ' needs' : 's need'} attention
            </span>
          </div>
          <ul style={{ marginTop: 6, paddingLeft: 24, listStyle: 'disc', fontSize: 'var(--text-sm)' }}>
            {errorEntries.map(([field, msg]) => (
              <li key={field}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-5)', alignItems: 'start' }}>
        {/* Left Form Column */}
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            saveBook(false);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}
        >
          <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <h2 className="display-h2" style={{ fontSize: 'var(--text-lg)' }}>
              1 · Book information
            </h2>

            <div>
              <TextField
                ref={isbnRef}
                label="ISBN"
                required
                data-scan-target="true"
                inputMode="numeric"
                placeholder="978-0-13-235088-4"
                hint="ISBN is on the back cover above the barcode. You can scan it directly."
                value={isbn}
                valid={touched.isbn && !errors.isbn && validateISBN(isbn).valid}
                error={touched.isbn ? errors.isbn : ''}
                onChange={(e) => {
                  setIsbn(e.target.value);
                  if (errors.isbn) {
                    setErrors((prev) => ({ ...prev, isbn: validateField('isbn', e.target.value) }));
                  }
                }}
                onBlur={() => handleBlur('isbn')}
              />
              {existingDuplicate && (
                <div style={{ marginTop: 8 }}>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      dispatch({
                        type: 'ADD_COPIES',
                        payload: { bookId: existingDuplicate.id, count: copiesCount },
                      });
                      showToast({
                        title: `Added ${copiesCount} copies to "${existingDuplicate.title}"`,
                        type: 'success',
                      });
                      navigate(`/books/${existingDuplicate.id}`);
                    }}
                  >
                    Add {copiesCount} copies to &ldquo;{existingDuplicate.title}&rdquo; instead
                  </Button>
                </div>
              )}
            </div>

            <TextField
              ref={titleRef}
              label="Title"
              required
              maxLength={150}
              placeholder="e.g. Clean Code"
              value={title}
              valid={touched.title && !errors.title && title.trim().length >= 2}
              error={touched.title ? errors.title : ''}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: validateField('title', e.target.value) }));
                }
              }}
              onBlur={() => handleBlur('title')}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {authors.map((auth, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-end' }}>
                  <div style={{ flex: 1 }}>
                    <TextField
                      ref={idx === 0 ? authorRef : undefined}
                      label={idx === 0 ? 'Author(s)' : `Author ${idx + 1}`}
                      required={idx === 0}
                      placeholder="e.g. Robert C. Martin"
                      value={auth}
                      error={idx === 0 && touched.authors ? errors.authors : ''}
                      onChange={(e) => {
                        const next = [...authors];
                        next[idx] = e.target.value;
                        setAuthors(next);
                        if (errors.authors) {
                          setErrors((prev) => ({ ...prev, authors: validateField('authors', next) }));
                        }
                      }}
                      onBlur={() => handleBlur('authors')}
                    />
                  </div>
                  {idx > 0 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={X}
                      aria-label="Remove author"
                      onClick={() => setAuthors(authors.filter((_, i) => i !== idx))}
                    />
                  )}
                </div>
              ))}
              <div>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={Plus}
                  onClick={() => setAuthors([...authors, ''])}
                >
                  Add another author
                </Button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-3)' }}>
              <Select
                label="Category"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={CATEGORY_LIST.map((c) => ({ value: c.key, label: c.label }))}
              />
              <TextField
                label="Year"
                inputMode="numeric"
                maxLength={4}
                placeholder="e.g. 2008"
                value={year}
                error={touched.year ? errors.year : ''}
                onChange={(e) => setYear(e.target.value)}
                onBlur={() => handleBlur('year')}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-3)' }}>
              <TextField
                label="Publisher"
                placeholder="e.g. Prentice Hall"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
              />
              <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
                <legend style={{ fontSize: 'var(--text-sm)', fontWeight: 500, marginBottom: 8 }}>
                  Language
                </legend>
                <div style={{ display: 'flex', gap: 'var(--space-4)', minHeight: 44, alignItems: 'center' }}>
                  {[
                    { value: 'en', label: 'English' },
                    { value: 'ur', label: 'Urdu' },
                  ].map((opt) => (
                    <label key={opt.value} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="bookLang"
                        value={opt.value}
                        checked={language === opt.value}
                        onChange={(e) => setLanguage(e.target.value)}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          </Card>

          <Card style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <h2 className="display-h2" style={{ fontSize: 'var(--text-lg)' }}>
              2 · Copies & location
            </h2>

            {!isEdit && (
              <NumberStepper
                label="Number of copies"
                required
                value={copiesCount}
                onChange={setCopiesCount}
                min={1}
                max={50}
              />
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-3)' }}>
              <div className="field">
                <label htmlFor="shelf-num" className="field-label">
                  Shelf <span className="field-required">*</span>
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <select
                    aria-label="Shelf aisle letter"
                    value={shelfLetter}
                    onChange={(e) => setShelfLetter(e.target.value)}
                    className="field-input"
                    style={{ width: 76 }}
                  >
                    {'ABCDEFGHRSU'.split('').map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                  <span>-</span>
                  <input
                    ref={shelfRef}
                    id="shelf-num"
                    inputMode="numeric"
                    maxLength={2}
                    value={shelfNumber}
                    onChange={(e) => setShelfNumber(e.target.value)}
                    onBlur={() => handleBlur('shelf')}
                    className={`field-input tabular-nums ${touched.shelf && errors.shelf ? 'is-error' : ''}`}
                    style={{ width: 84 }}
                  />
                </div>
                <p className="field-hint">e.g. D-04 as printed on the shelf sign</p>
                {touched.shelf && errors.shelf && (
                  <p className="field-error" role="alert">
                    {errors.shelf}
                  </p>
                )}
              </div>

              <Select
                label="Floor"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                options={[
                  { value: '1', label: 'Floor 1' },
                  { value: '2', label: 'Floor 2' },
                ]}
              />
            </div>

            {/* Progressive disclosure for optional fields */}
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-3)' }}>
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((v) => !v)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  padding: 0,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 600,
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-primary-700)',
                }}
              >
                {moreOpen ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}
                <span>More details (description, pages, cover image)</span>
              </button>

              {moreOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-3)' }}>
                  <TextField
                    as="textarea"
                    rows={3}
                    label="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ minHeight: 88, paddingTop: 10 }}
                  />
                  <TextField
                    label="Pages"
                    inputMode="numeric"
                    value={pages}
                    onChange={(e) => setPages(e.target.value)}
                  />
                  <div className="field">
                    <label htmlFor="cover-upload" className="field-label">
                      Cover image (optional · JPG, PNG, WebP ≤ 2 MB)
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                      <label
                        htmlFor="cover-upload"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          minHeight: 44,
                          padding: '0 14px',
                          borderRadius: 'var(--radius-md)',
                          border: '1.5px solid var(--color-border-strong)',
                          cursor: 'pointer',
                          fontSize: 'var(--text-sm)',
                          fontWeight: 500,
                        }}
                      >
                        <Upload size={16} aria-hidden="true" />
                        <span>Choose image</span>
                      </label>
                      <input
                        id="cover-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => handleImageUpload(e.target.files?.[0])}
                      />
                      {coverImage && (
                        <Button size="sm" variant="ghost" onClick={() => setCoverImage(null)}>
                          Remove custom cover
                        </Button>
                      )}
                    </div>
                    {errors.coverImage && (
                      <p className="field-error" role="alert">
                        {errors.coverImage}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Card>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <Button
              variant="secondary"
              onClick={() => {
                if (title || isbn) setDirtyWarning(true);
                else navigate(-1);
              }}
            >
              Cancel
            </Button>
            {!isEdit && (
              <Button variant="secondary" onClick={() => saveBook(true)}>
                Add book & add another
              </Button>
            )}
            <Button type="submit">{isEdit ? 'Save changes' : 'Add book'}</Button>
          </div>
        </form>

        {/* Live WYSIWYG Preview Card (PD-DM) */}
        <Card style={{ position: 'sticky', top: 88 }}>
          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)' }}>
            Live catalogue preview
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 'var(--space-3)' }}>
            <BookCover book={previewBook} size="lg" />
            <div>
              <div style={{ fontWeight: 700, fontSize: 'var(--text-md)' }}>{previewBook.title}</div>
              <div className="muted" style={{ fontSize: 'var(--text-sm)' }}>
                {previewBook.authors.join(', ')}
              </div>
              <div className="muted" style={{ fontSize: 'var(--text-xs)', marginTop: 4 }}>
                {CATEGORIES[category]?.label} · {year || CURRENT_YEAR}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Badge variant="success">
                {copiesCount} {copiesCount === 1 ? 'copy' : 'copies'}
              </Badge>
              <Badge variant="neutral">
                Shelf {shelfFormatted} · Fl {floor}
              </Badge>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
