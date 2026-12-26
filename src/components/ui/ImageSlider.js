"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const buildLoopQueue = (items) =>
  items.length > 1 ? [...items, ...items, ...items] : items;

export default function ImageSlider({
  slides = [],
  autorun = false,
  delay = 5000,
  className = "",
  showLabel = true,
  sliderHeight = 320,
  sliderHeightMobile = null,
}) {
  const [queue, setQueue] = useState(() => buildLoopQueue(slides));
  const [isMobile, setIsMobile] = useState(false);
  const [paused, setPaused] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const [translateX, setTranslateX] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [labelSlide, setLabelSlide] = useState(slides[0] ?? null);
  const slideRefs = useRef([]);
  const autoplayRef = useRef(null);
  const pendingActionRef = useRef(null);
  const trackIndexRef = useRef(slides.length > 1 ? slides.length : 0);
  const previousSlidesSignatureRef = useRef(null);
  const slidesSignature = slides.map((slide) => slide?.src || "").join("|");

  const resolveHeightValue = (height) => (typeof height === "number" ? `${height}px` : height);
  const sliderHeightValue = isMobile && sliderHeightMobile != null
    ? resolveHeightValue(sliderHeightMobile)
    : resolveHeightValue(sliderHeight);

  const getSlideWidth = React.useCallback((index = 0) => {
    const element = slideRefs.current[index];
    if (!element) return 0;
    return element.getBoundingClientRect().width;
  }, []);

  const getTrackPosition = React.useCallback((index = 0) => {
    let position = 0;
    for (let i = 0; i < index; i += 1) {
      position += getSlideWidth(i);
    }
    return position;
  }, [getSlideWidth]);

  useEffect(() => {
    if (previousSlidesSignatureRef.current === slidesSignature) return;
    previousSlidesSignatureRef.current = slidesSignature;

    const loopQueue = buildLoopQueue(slides);
    const baseCount = slides.length;
    trackIndexRef.current = baseCount > 1 ? baseCount : 0;
    setQueue(loopQueue);
    setLabelSlide(slides[0] ?? null);
    setTransitionEnabled(false);
    setIsAnimating(false);
    pendingActionRef.current = null;

    slides.forEach((slide) => {
      if (!slide?.src) return;
      const image = new window.Image();
      image.src = slide.src;
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const position = getTrackPosition(trackIndexRef.current);
        setTranslateX(position ? -position : 0);
        setTransitionEnabled(true);
      });
    });
  }, [slidesSignature, slides, getTrackPosition]);

  useEffect(() => {
    const updateMobileState = () => {
      setIsMobile(window.innerWidth < 768);
      requestAnimationFrame(() => {
        setTransitionEnabled(false);
        const position = getTrackPosition(trackIndexRef.current);
        setTranslateX(position ? -position : 0);
        requestAnimationFrame(() => setTransitionEnabled(true));
      });
    };
    updateMobileState();
    window.addEventListener("resize", updateMobileState);
    return () => window.removeEventListener("resize", updateMobileState);
  }, [getTrackPosition]);

  const next = React.useCallback(() => {
    if (isAnimating || slides.length <= 1) return;

    const targetIndex = trackIndexRef.current + 1;
    const targetPosition = getTrackPosition(targetIndex);
    if (!targetPosition) return;

    pendingActionRef.current = "next";
    trackIndexRef.current = targetIndex;
    setIsAnimating(true);
    setTransitionEnabled(true);
    setTranslateX(-targetPosition);
  }, [isAnimating, slides.length, getTrackPosition]);

  const prev = React.useCallback(() => {
    if (isAnimating || slides.length <= 1) return;

    const targetIndex = trackIndexRef.current - 1;
    const targetPosition = getTrackPosition(targetIndex);
    if (!targetPosition && targetIndex !== 0) return;

    pendingActionRef.current = "prev";
    trackIndexRef.current = targetIndex;
    setIsAnimating(true);
    setTransitionEnabled(true);
    setTranslateX(targetIndex === 0 ? 0 : -targetPosition);
  }, [isAnimating, slides.length, getTrackPosition]);

  useEffect(() => {
    if (!autorun || paused || isAnimating) return;

    autoplayRef.current = setInterval(() => {
      next();
    }, delay);

    return () => {
      if (autoplayRef.current) {
        clearInterval(autoplayRef.current);
      }
    };
  }, [autorun, paused, delay, isAnimating, queue.length, next]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const handleTrackTransitionEnd = (event) => {
    if (event.target !== event.currentTarget) return;

    if (pendingActionRef.current !== "next" && pendingActionRef.current !== "prev") return;

    const baseCount = slides.length;
    let normalizedIndex = trackIndexRef.current;
    if (baseCount > 1) {
      if (normalizedIndex >= baseCount * 2) normalizedIndex -= baseCount;
      if (normalizedIndex < baseCount) normalizedIndex += baseCount;
    }

    trackIndexRef.current = normalizedIndex;
    const logicalIndex = baseCount > 0 ? normalizedIndex % baseCount : 0;
    setLabelSlide(slides[logicalIndex] ?? null);
    setTransitionEnabled(false);
    const normalizedPosition = getTrackPosition(normalizedIndex);
    setTranslateX(normalizedPosition ? -normalizedPosition : 0);
    setIsAnimating(false);
    pendingActionRef.current = null;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => setTransitionEnabled(true));
    });
  };

  return (
    <div
      className={`relative w-full mx-auto overflow-hidden rounded-lg bg-[#f0f2f5] ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 z-20 transform -translate-y-1/2 bg-white/90 hover:bg-white text-neutral-800 rounded-full p-2 shadow transition"
      >
        <ChevronLeft size={22} />
      </button>

      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 z-20 transform -translate-y-1/2 bg-white/90 hover:bg-white text-neutral-800 rounded-full p-2 shadow transition"
      >
        <ChevronRight size={22} />
      </button>

      <div className="relative w-full overflow-hidden">
        <div
          className="flex items-stretch will-change-transform"
          onTransitionEnd={handleTrackTransitionEnd}
          style={{
            transform: `translate3d(${translateX}px, 0, 0)`,
            transition: transitionEnabled ? "transform 500ms ease-in-out" : "none",
            backfaceVisibility: "hidden",
          }}
        >
          {queue.map((slide, index) => (
            <div
              key={`${slide.src || "slide"}-${Math.floor(index / slides.length)}-${index % slides.length}`}
              ref={(el) => (slideRefs.current[index] = el)}
              className="flex-shrink-0 flex items-stretch justify-start overflow-hidden w-auto"
              style={{ height: sliderHeightValue }}
            >
              <img
                src={slide.src}
                alt={`${slide.label} view`}
                loading="eager"
                decoding="sync"
                draggable={false}
                className="block h-full w-auto max-w-none object-contain"
              />
            </div>
          ))}
        </div>

        {showLabel && labelSlide?.label && (
          <div className="absolute left-4 bottom-4 rounded-full bg-white/90 px-3 py-1 text-sm font-medium text-neutral-900 shadow-sm">
            {labelSlide.label}
          </div>
        )}
      </div>
    </div>
  );
}
