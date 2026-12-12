import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { createBookSounds } from '../../controller/bookSounds';
import './Bookshelf.css';

const EASE_OUT = [0.16, 1, 0.3, 1];
const SPRING_MOUSE = { stiffness: 200, damping: 15, mass: 0.3 };

const PULL = { duration: 0.42, ease: EASE_OUT };
const TURN = { duration: 0.5, ease: EASE_OUT };
const LAG = 0.08;
const INSTANT = { duration: 0 };
const FADE = { duration: 0.2, ease: EASE_OUT };

const DEFAULT_THICKNESS = 40;
const PULL_DEPTH = 40;
const HOVER_LIFT = 8;
const HOVER_DEPTH = 10;
const HOVER_TIP = 5;
const MAX_TILT = 6;
const SIDE_SHADE = 0.5;
const DRAG_SLOP = 6;
const FLING = 0.22;
const RUBBER = 0.3;

function useHoverCapable() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  return canHover;
}

function capturePointer(element, pointerId) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Ignore unsupported or stale pointer capture
  }
}

function releasePointer(element, pointerId) {
  try {
    if (element.hasPointerCapture(pointerId)) {
      element.releasePointerCapture(pointerId);
    }
  } catch {
    // Ignore stale pointer
  }
}

function readableText(color) {
  const hex = String(color || '').trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (!hex) return '#ffffff';
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16) / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.55 ? '#1c1917' : '#fafaf9';
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function layoutShelf(books, openIndex, cover, gap, openGap) {
  const slots = [];
  let x = 0;
  books.forEach((book, i) => {
    const open = i === openIndex;
    if (i > 0) x += open || i - 1 === openIndex ? openGap : gap;
    slots.push(x);
    x += open ? cover : book.thickness ?? DEFAULT_THICKNESS;
  });
  return { slots, width: x };
}

export function Bookshelf({
  books = [],
  value,
  defaultValue = null,
  onValueChange,
  onHoverChange,
  hoverPull = false,
  height = 290,
  coverRatio = 0.68,
  gap = 4,
  openGap = 18,
  tilt = true,
  sound = false,
  ariaLabel = 'Virtual bookshelf',
  className = '',
}) {
  const reduce = useReducedMotion() ?? false;
  const canHover = useHoverCapable();

  const soundsRef = useRef(null);
  const sounds = useCallback(() => {
    if (!sound) return null;
    if (!soundsRef.current) soundsRef.current = createBookSounds();
    return soundsRef.current;
  }, [sound]);

  useEffect(
    () => () => {
      soundsRef.current?.dispose();
      soundsRef.current = null;
    },
    []
  );

  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const openId = value !== undefined ? value : uncontrolled;
  const openIndex = books.findIndex((b) => b.id === openId);
  const [closingId, setClosingId] = useState(null);

  const setOpen = useCallback(
    (id) => {
      if (id === openId) return;
      setClosingId(openId);
      if (value === undefined) setUncontrolled(id);
      onValueChange?.(id);
      if (id === null) sounds()?.push();
      else sounds()?.pull();
    },
    [openId, value, onValueChange, sounds]
  );

  const cover = Math.round(height * coverRatio);
  const closed = layoutShelf(books, -1, cover, gap, openGap);
  const shelf = layoutShelf(books, openIndex, cover, gap, openGap);

  const frameRef = useRef(null);
  const [frameWidth, setFrameWidth] = useState(0);
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return undefined;
    setFrameWidth(el.clientWidth);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = frameWidth && closed.width > 0 ? Math.min(1, frameWidth / closed.width) : 1;
  const visible = frameWidth ? frameWidth / fit : shelf.width;
  const canOverflow = frameWidth > 0 && closed.width + cover + 2 * openGap > visible;
  const overflowing = openIndex >= 0 && shelf.width > visible;

  let rowX = -shelf.width / 2;
  if (overflowing) {
    const center = shelf.slots[openIndex] + cover / 2;
    rowX = clamp(-center, visible / 2 - shelf.width, -visible / 2);
  }

  const pan = useMotionValue(0);
  const panMin = overflowing ? visible / 2 - shelf.width - rowX : 0;
  const panMax = overflowing ? -visible / 2 - rowX : 0;
  const panRange = useRef({ min: panMin, max: panMax, fit });
  panRange.current = { min: panMin, max: panMax, fit };

  useEffect(() => {
    void openId;
    if (pan.get() === 0) return undefined;
    const controls = animate(pan, 0, reduce ? INSTANT : TURN);
    return () => controls.stop();
  }, [openId, pan, reduce]);

  const drag = useRef(null);
  const swallowClick = useRef(false);

  const onPointerDown = (e) => {
    swallowClick.current = false;
    sounds()?.prepare();
    if (!overflowing) return;
    pan.stop();
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      pan: pan.get(),
      dragging: false,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
    };
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.dragging) {
      if (Math.abs(dx) < DRAG_SLOP || Math.abs(dx) < Math.abs(e.clientY - d.y)) {
        return;
      }
      d.dragging = true;
      capturePointer(e.currentTarget, e.pointerId);
    }
    const { min, max, fit: scale } = panRange.current;
    const raw = d.pan + dx / scale;
    const over = raw > max ? raw - max : raw < min ? raw - min : 0;
    pan.set(raw - over + over * RUBBER);
    const now = performance.now();
    const dt = now - d.lastT;
    if (dt > 0) d.vx = ((e.clientX - d.lastX) / dt) * 1000;
    d.lastX = e.clientX;
    d.lastT = now;
  };

  const onPointerUp = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.dragging) return;
    releasePointer(e.currentTarget, e.pointerId);
    swallowClick.current = true;
    const { min, max, fit: scale } = panRange.current;
    const target = clamp(pan.get() + (d.vx * FLING) / scale, min, max);
    if (reduce) pan.set(target);
    else animate(pan, target, TURN);
  };

  const onWheel = (e) => {
    if (!overflowing || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    pan.stop();
    const { min, max, fit: scale } = panRange.current;
    pan.set(clamp(pan.get() - e.deltaX / scale, min, max));
  };

  const buttonsRef = useRef([]);
  const onKeyDown = (e) => {
    const index = buttonsRef.current.indexOf(e.target);
    if (index < 0) return;
    let next = index;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = index + 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = index - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = books.length - 1;
    else if (e.key === 'Escape' && openId !== null) {
      e.preventDefault();
      setOpen(null);
      return;
    } else return;

    e.preventDefault();
    next = clamp(next, 0, books.length - 1);
    buttonsRef.current[next]?.focus();
    if (openId !== null) setOpen(books[next].id);
  };

  const [hoverId, setHoverId] = useState(null);
  const slide = reduce ? INSTANT : { ...TURN, delay: openIndex >= 0 ? LAG : 0 };

  return (
    <div
      ref={frameRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      onClickCapture={(e) => {
        if (!swallowClick.current) return;
        swallowClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
      className={`bookshelf-stage ${canOverflow ? 'can-overflow' : ''} ${className}`.trim()}
      style={{ height: (height + 64) * fit }}
    >
      <div
        className="bookshelf-center"
        style={{
          width: 0,
          height,
          marginTop: -height / 2,
          transform: `scale(${fit})`,
        }}
      >
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <ul
          aria-label={ariaLabel}
          onKeyDown={onKeyDown}
          className="bookshelf-list"
          style={{ height }}
        >
          {books.map((book, i) => (
            <ShelfBook
              key={book.id}
              book={book}
              name={book.author ? `${book.title} by ${book.author}` : book.title}
              x={rowX + shelf.slots[i]}
              slide={slide}
              pan={pan}
              open={i === openIndex}
              closing={book.id === closingId}
              hovered={canHover && hoverId === book.id}
              tilt={tilt && canHover}
              reduce={reduce}
              height={height}
              cover={cover}
              buttonRef={(el) => {
                buttonsRef.current[i] = el;
              }}
              onToggle={() => setOpen(i === openIndex ? null : book.id)}
              onHover={(over) => {
                setHoverId((id) => (over ? book.id : id === book.id ? null : id));
                if (over) {
                  onHoverChange?.(book.id);
                  if (i !== openIndex) {
                    sounds()?.tap();
                    if (hoverPull) setOpen(book.id);
                  }
                } else {
                  onHoverChange?.(null);
                }
              }}
              onSettled={() => setClosingId((id) => (id === book.id ? null : id))}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}

function ShelfBook({
  book,
  name,
  x,
  slide,
  pan,
  open,
  closing,
  hovered,
  tilt,
  reduce,
  height,
  cover,
  buttonRef,
  onToggle,
  onHover,
  onSettled,
}) {
  const thickness = book.thickness ?? DEFAULT_THICKNESS;
  const text = book.textColor ?? readableText(book.color);
  const turned = open && !reduce;
  const lifted = hovered && !open && !reduce;
  const turn = (cover - thickness) / 2;

  const angle = useMotionValue(turned ? -90 : 0);
  const coverShade = useTransform(angle, [-90, 0], [0, SIDE_SHADE]);
  const spineShade = useTransform(angle, [-90, 0], [SIDE_SHADE, 0]);
  const frontZ = useTransform(angle, (a) => (a < -45 ? 3 : 1));
  const backZ = useTransform(angle, (a) => (a < -45 ? 2 : 1));
  const zIndex = reduce ? (open ? 3 : 1) : open ? frontZ : closing ? backZ : 1;

  const tiltX = useSpring(0, SPRING_MOUSE);
  const tiltY = useSpring(0, SPRING_MOUSE);
  const canTilt = tilt && turned;

  useEffect(() => {
    if (canTilt) return;
    tiltX.set(0);
    tiltY.set(0);
  }, [canTilt, tiltX, tiltY]);

  const onPointerMove = (e) => {
    if (!canTilt || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const px = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const py = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    tiltY.set((px - 0.5) * 2 * MAX_TILT);
    tiltX.set((0.5 - py) * 2 * MAX_TILT);
  };

  return (
    <motion.li
      className="bookshelf-item"
      style={{ width: thickness, height, zIndex }}
      initial={false}
      animate={{ x }}
      transition={slide}
    >
      <motion.span className="bookshelf-pan" style={{ x: pan }}>
        <span aria-hidden="true" className="bookshelf-3d">
          <motion.span
            className="bookshelf-pull"
            style={{
              width: thickness,
              height,
              transformOrigin: '50% 100% 0',
            }}
            initial={false}
            animate={{
              y: lifted ? -HOVER_LIFT : 0,
              z: turned ? PULL_DEPTH : lifted ? HOVER_DEPTH : 0,
              rotateX: lifted ? -HOVER_TIP : 0,
            }}
            transition={reduce ? INSTANT : { ...PULL, delay: closing && !open ? LAG : 0 }}
            onAnimationComplete={() => {
              if (closing && !open) onSettled();
            }}
          >
            <motion.span
              className="bookshelf-shadow"
              style={{ top: height - 12, width: cover, height: 28, zIndex: -2 }}
              initial={false}
              animate={{ opacity: open ? 1 : 0, scaleX: open || reduce ? 1 : 0.6 }}
              transition={reduce ? FADE : PULL}
            />
            <motion.span
              className="bookshelf-tilt"
              style={{
                width: thickness,
                height,
                rotateX: tiltX,
                rotateY: tiltY,
                transformOrigin: `${cover / 2}px 50% 0`,
              }}
            >
              <motion.span
                className="bookshelf-turn"
                style={{
                  width: thickness,
                  height,
                  transformOrigin: `${thickness / 2}px 50% ${-cover / 2}px`,
                }}
                initial={false}
                animate={{
                  x: turned ? turn : 0,
                  z: turned ? turn : 0,
                  rotateY: turned ? -90 : 0,
                }}
                transition={reduce ? INSTANT : { ...TURN, delay: open ? LAG : 0 }}
                onUpdate={(latest) => {
                  const value = Number.parseFloat(String(latest.rotateY));
                  if (!Number.isNaN(value)) angle.set(value);
                }}
              >
                {/* Spine */}
                <motion.span
                  className="bookshelf-spine"
                  style={{ width: thickness, height, backgroundColor: book.color, color: text }}
                  initial={false}
                  animate={{ opacity: open && reduce ? 0 : 1 }}
                  transition={FADE}
                >
                  <span className="bookshelf-spine-sheen" />
                  <span className="bookshelf-spine-band-top" />
                  <span className="bookshelf-spine-band-bottom" />
                  {book.author ? <span className="bookshelf-spine-author">{book.author}</span> : null}
                  <span className="bookshelf-spine-title">{book.title}</span>
                  {!reduce && (
                    <motion.span className="bookshelf-shade" style={{ opacity: spineShade }} />
                  )}
                </motion.span>

                {/* Cover */}
                <motion.span
                  className="bookshelf-cover"
                  style={{
                    width: cover,
                    height,
                    backgroundColor: book.color,
                    color: text,
                    transformOrigin: '0 50%',
                    transform: reduce ? 'none' : `translateX(${thickness}px) rotateY(90deg)`,
                  }}
                  initial={false}
                  animate={{ opacity: reduce && !open ? 0 : 1 }}
                  transition={FADE}
                >
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt=""
                      draggable={false}
                      className="bookshelf-cover-img"
                    />
                  ) : (
                    <>
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, lineHeight: 1.2 }}>
                        {book.title}
                      </span>
                      {book.author ? (
                        <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.12em', opacity: 0.8 }}>
                          {book.author}
                        </span>
                      ) : null}
                    </>
                  )}
                  <span className="bookshelf-cover-hinge" />
                  {!reduce && (
                    <motion.span className="bookshelf-shade" style={{ opacity: coverShade }} />
                  )}
                </motion.span>
              </motion.span>
            </motion.span>
          </motion.span>
        </span>

        <button
          ref={buttonRef}
          type="button"
          aria-label={name}
          aria-pressed={open}
          onClick={onToggle}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') onHover(true);
          }}
          onPointerLeave={() => {
            onHover(false);
            tiltX.set(0);
            tiltY.set(0);
          }}
          onPointerMove={onPointerMove}
          className="bookshelf-hit"
          style={{ width: open ? cover : thickness, height }}
        />
      </motion.span>
    </motion.li>
  );
}

export default Bookshelf;
