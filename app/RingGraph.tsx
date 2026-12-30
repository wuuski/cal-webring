"use client";

import { useState } from "react";
import { members } from "../members";

function formatShortLabel(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return fullName;
  const first = parts[0];
  const lastInitial = parts[parts.length - 1][0];
  return `${first} ${lastInitial}.`;
}

function formatDomain(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export default function RingGraph() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const width = 460;
  const height = 400;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 130;
  const count = members.length;

  const points = members.map((member, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / count;
    const x = Number((cx + radius * Math.cos(angle)).toFixed(2));
    const y = Number((cy + radius * Math.sin(angle)).toFixed(2));
    return { member, i, angle, x, y };
  });

  const prevIndex =
    hoveredIndex === null ? null : (hoveredIndex - 1 + count) % count;
  const nextIndex = hoveredIndex === null ? null : (hoveredIndex + 1) % count;

  const activeMember = hoveredIndex !== null ? members[hoveredIndex] : null;

  return (
    <div className="rounded-2xl bg-[#fdf6e3]/80 backdrop-blur-[2px] border border-[#003262]/10 p-3 shadow-[0_2px_16px_rgba(0,50,98,0.05)]">
      <div className="flex items-center justify-between px-2 pt-1 pb-0.5 text-[11px] text-[#003262]/70 tracking-wide uppercase">
        <span className="font-semibold text-[#003262]">Ring Map</span>
        <span>{count} sites</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Interactive circular graph of Cal Webring members"
      >
        {/* Subtle decorative outer & inner guide rings */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="#d8ccb4"
          strokeWidth={1.25}
          strokeDasharray="3 5"
          opacity={0.75}
        />

        {/* Curved ring edges connecting member i -> (i + 1) % count */}
        <g>
          {points.map((pt, i) => {
            const nextPt = points[(i + 1) % count];
            const isHighlighted =
              hoveredIndex !== null &&
              (i === hoveredIndex || (i + 1) % count === hoveredIndex);
            const isDimmed = hoveredIndex !== null && !isHighlighted;

            const d = `M ${pt.x.toFixed(2)} ${pt.y.toFixed(2)} A ${radius} ${radius} 0 0 1 ${nextPt.x.toFixed(2)} ${nextPt.y.toFixed(2)}`;

            return (
              <path
                key={`${pt.member.url}-edge`}
                d={d}
                fill="none"
                stroke={isHighlighted ? "#D99100" : "#E5AE2B"}
                strokeWidth={isHighlighted ? 3.2 : 1.9}
                strokeOpacity={isHighlighted ? 1 : isDimmed ? 0.25 : 0.72}
                strokeLinecap="round"
                className="transition-all duration-200"
              />
            );
          })}
        </g>

        {/* Center readout */}
        <foreignObject
          x={cx - 96}
          y={cy - 62}
          width={192}
          height={124}
          className="pointer-events-none"
        >
          <div className="w-full h-full flex flex-col items-center justify-center text-center px-2">
            {activeMember ? (
              <>
                <div className="text-[13.5px] font-bold text-[#003262] leading-tight">
                  {activeMember.name}
                </div>
                <div className="text-[10.5px] text-[#4b5b6b] mt-1 leading-snug line-clamp-2">
                  {activeMember.major}
                </div>
                <div className="text-[10.5px] text-[#6e9e8e] font-semibold mt-0.5">
                  Class of {activeMember.year}
                </div>
                <div className="text-[10px] text-[#064077] underline mt-1 truncate max-w-[178px]">
                  {formatDomain(activeMember.url)}
                </div>
              </>
            ) : (
              <>
                <div className="text-[11.5px] font-semibold tracking-wider uppercase text-[#003262]">
                  Cal Webring
                </div>
                <div className="w-8 h-[1.5px] bg-[#E5AE2B]/80 my-1.5 rounded-full" />
                <div className="text-[10.5px] text-[#5c6b78] leading-snug">
                  Hover a node to inspect
                  <br />
                  Click to visit site
                </div>
              </>
            )}
          </div>
        </foreignObject>

        {/* Member nodes + non-overlapping perimeter labels */}
        <g>
          {points.map(({ member, i, angle, x, y }) => {
            const isHovered = hoveredIndex === i;
            const isNeighbor = i === prevIndex || i === nextIndex;
            const isDimmed =
              hoveredIndex !== null && !isHovered && !isNeighbor;

            const cos = Math.cos(angle);
            const sin = Math.sin(angle);

            let textAnchor: "start" | "middle" | "end" = "middle";
            let lx = x;
            let ly = y;

            if (Math.abs(cos) < 0.16) {
              // Top and bottom poles
              textAnchor = "middle";
              lx = x;
              ly = sin < 0 ? y - 14 : y + 20;
            } else if (cos > 0) {
              textAnchor = "start";
              lx = x + 12;
              ly = y + (sin < -0.6 ? -3 : sin > 0.6 ? 9 : 4);
            } else {
              textAnchor = "end";
              lx = x - 12;
              ly = y + (sin < -0.6 ? -3 : sin > 0.6 ? 9 : 4);
            }

            lx = Number(lx.toFixed(2));
            ly = Number(ly.toFixed(2));

            return (
              <a
                key={member.url}
                href={member.url}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                onFocus={() => setHoveredIndex(i)}
                onBlur={() => setHoveredIndex(null)}
                className="cursor-pointer outline-none"
              >
                {/* Invisible larger hit target for comfortable hovering */}
                <circle cx={x} cy={y} r={16} fill="transparent" />

                {/* Outer halo for hovered or adjacent prev/next nodes */}
                {(isHovered || isNeighbor) && (
                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered ? 13.5 : 10.5}
                    fill={isHovered ? "#FDB515" : "#6e9e8e"}
                    fillOpacity={isHovered ? 0.3 : 0.25}
                    className="transition-all duration-200"
                  />
                )}

                {/* Node dot */}
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 8.5 : isNeighbor ? 7 : 6}
                  fill={
                    isHovered
                      ? "#003262"
                      : isNeighbor
                        ? "#1d5282"
                        : "#003262"
                  }
                  stroke="#fdf6e3"
                  strokeWidth={2}
                  opacity={isDimmed ? 0.45 : 1}
                  className="transition-all duration-200"
                />

                {/* Crisp short label */}
                <text
                  x={lx}
                  y={ly}
                  textAnchor={textAnchor}
                  fontSize={isHovered ? 12.5 : 11}
                  fontWeight={isHovered ? 700 : isNeighbor ? 600 : 400}
                  fill={
                    isHovered
                      ? "#003262"
                      : isNeighbor
                        ? "#064077"
                        : "#2a3b4c"
                  }
                  opacity={isDimmed ? 0.4 : 1}
                  className="transition-all duration-200 select-none"
                >
                  {formatShortLabel(member.name)}
                </text>
              </a>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
