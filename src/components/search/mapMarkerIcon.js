export function createNumberedMarkerIcon(number, highlighted = false) {
  const text = String(number);
  const pinColor = highlighted ? "#b91c1c" : "#dc2626";
  const circleColor = highlighted ? "#ffffff" : "#ffffff";
  const textColor = highlighted ? "#b91c1c" : "#dc2626";
  const width = highlighted ? 28 : 24;
  const height = highlighted ? 38 : 34;
  const centerX = width / 2;
  const centerY = highlighted ? 14 : 12;
  const circleRadius = highlighted ? 7 : 6;
  const pinPath = highlighted
    ? "M14 1C6.832 1 1 6.832 1 14c0 9.2 13 23 13 23s13-13.8 13-23C27 6.832 21.168 1 14 1z"
    : "M12 1C5.925 1 1 5.925 1 12c0 8.4 11 21 11 21S23 20.4 23 12C23 5.925 18.075 1 12 1z";

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <filter id="shadow" x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.28"/>
        </filter>
      </defs>
      <g filter="url(#shadow)">
        <path d="${pinPath}" fill="${pinColor}" stroke="#ffffff" stroke-width="2"/>
        <circle cx="${centerX}" cy="${centerY}" r="${circleRadius}" fill="${circleColor}"/>
        <text x="${centerX}" y="${centerY}" text-anchor="middle" dominant-baseline="middle" fill="${textColor}" font-family="Arial, sans-serif" font-size="${highlighted ? "9" : "8"}" font-weight="700">${text}</text>
      </g>
    </svg>
  `.trim();

  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    scaledSize: new window.google.maps.Size(width, height),
    anchor: new window.google.maps.Point(width / 2, height),
  };
}

export function setMarkerHoverWrapper(marker, highlighted) {
  if (typeof document === "undefined" || !marker?.getTitle) return;

  const title = marker.getTitle();
  if (!title) return;

  const wrappers = [...document.querySelectorAll("[title]")]
    .filter((element) => element.tagName === "DIV" && element.getAttribute("title") === title);

  wrappers.forEach((wrapper) => {
    wrapper.style.overflow = "visible";
    wrapper.style.zIndex = highlighted ? "2147483647" : "";
    wrapper.classList.toggle("marker-hover-bounce", highlighted);
  });
}
