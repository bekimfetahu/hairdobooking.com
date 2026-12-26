"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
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
  const queue = buildLoopQueue(slides);
  const [isMobile, setIsMobile] = useState(false);
  const [paused, setPaused] = useState(false);
  const [labelSlide, setLabelSlide] = useState(slides[0] ?? null);
  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const autoplayRef = useRef(null);
  const pendingActionRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const trackIndexRef = useRef(slides.length > 1 ? slides.length : 0);
  const preloadedSlidesSignatureRef = useRef(null);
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

  const positionTrack = React.useCallback((index = 0, animate = false) => {
    const track = trackRef.current;
    if (!track) return;

    const position = getTrackPosition(index);
    track.style.transition = animate ? "transform 500ms ease-in-out" : "none";
    track.style.transform = `translate3d(${position ? -position : 0}px, 0, 0)`;
  }, [getTrackPosition]);

  useLayoutEffect(() => {
    const baseCount = slides.length;
    trackIndexRef.current = baseCount > 1 ? baseCount : 0;
    pendingActionRef.current = null;
    isAnimatingRef.current = false;
    positionTrack(trackIndexRef.current, false);
  }, [slidesSignature, slides.length, positionTrack]);

  useEffect(() => {
    if (preloadedSlidesSignatureRef.current === slidesSignature) return;
    preloadedSlidesSignatureRef.current = slidesSignature;

    const baseCount = slides.length;
    trackIndexRef.current = baseCount > 1 ? baseCount : 0;
    setLabelSlide(slides[0] ?? null);
    pendingActionRef.current = null;
    isAnimatingRef.current = false;

    const preloadPromises = slides
      .filter((slide) => slide?.src)
      .map((slide) => new Promise((resolve) => {
        const image = new window.Image();
        image.onload = resolve;
        image.onerror = resolve;
        image.src = slide.src;
      }));

    Promise.all(preloadPromises).then(() => {
      requestAnimationFrame(() => {
        positionTrack(trackIndexRef.current, false);
      });
    });
  }, [slidesSignature, slides, positionTrack]);

  useEffect(() => {
    const updateMobileState = () => {
      setIsMobile(window.innerWidth < 768);
      requestAnimationFrame(() => {
        positionTrack(trackIndexRef.current, false);
      });
    };
    updateMobileState();
    window.addEventListener("resize", updateMobileState);
    return () => window.removeEventListener("resize", updateMobileState);
  }, [positionTrack]);

  const next = React.useCallback(() => {
    if (isAnimatingRef.current || slides.length <= 1) return;

    const targetIndex = trackIndexRef.current + 1;
    const targetPosition = getTrackPosition(targetIndex);
    if (!targetPosition) return;

    pendingActionRef.current = "next";
    isAnimatingRef.current = true;
    trackIndexRef.current = targetIndex;
    positionTrack(targetIndex, true);
  }, [slides.length, getTrackPosition, positionTrack]);

  const prev = React.useCallback(() => {
    if (isAnimatingRef.current || slides.length <= 1) return;

    const targetIndex = trackIndexRef.current - 1;
    const targetPosition = getTrackPosition(targetIndex);
    if (!targetPosition && targetIndex !== 0) return;

    pendingActionRef.current = "prev";
    isAnimatingRef.current = true;
    trackIndexRef.current = targetIndex;
    positionTrack(targetIndex, true);
  }, [slides.length, getTrackPosition, positionTrack]);

  useEffect(() => {
    if (!autorun || paused) return;

    autoplayRef.current = setInterval(() => {
      next();
    }, delay);

    return () => {
      if (autoplayRef.current) {
        clearInterval(autoplayRef.current);
      }
    };
  }, [autorun, paused, delay, next]);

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
    isAnimatingRef.current = false;
    pendingActionRef.current = null;
    positionTrack(normalizedIndex, false);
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
          ref={trackRef}
          className="flex items-stretch will-change-transform"
          onTransitionEnd={handleTrackTransitionEnd}
          style={{ backfaceVisibility: "hidden" }}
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
                onLoad={() => {
                  if (!isAnimatingRef.current) {
                    positionTrack(trackIndexRef.current, false);
                  }
                }}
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
