
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./Loader.css";

const DURATION = 2400;
const FADE_OUT = 600;
const LETTERS = "Solarex".split("");
const RAY_COUNT = 24;

export default function Loader({ duration = DURATION, onComplete }) {
  const [phase, setPhase] = useState("show");

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const hideTimer = setTimeout(() => {
      setPhase("hide");
    }, duration);

    const goneTimer = setTimeout(() => {
      setPhase("gone");
      document.body.style.overflow = prevOverflow;
      onComplete && onComplete();
    }, duration + FADE_OUT);

    return () => {
      clearTimeout(hideTimer);
      clearTimeout(goneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [duration, onComplete]);

  if (phase === "gone") return null;

  return createPortal(
    <div
      className={`slx-loader ${
        phase === "hide" ? "slx-loader--hide" : ""
      }`}
      style={{ "--fade": `${FADE_OUT}ms` }}
      role="status"
      aria-live="polite"
      aria-label="Loading Solarex"
    >
      <div className="slx-wrap">
        <div className="slx-stage">
          <div className="slx-glow" />

          <div className="slx-rays" aria-hidden="true">
            {Array.from({ length: RAY_COUNT }).map((_, i) => (
              <span
                key={i}
                className="slx-ray"
                style={{
                  "--a": `${i * (360 / RAY_COUNT)}deg`,
                  "--dl": `${(i * 0.05).toFixed(2)}s`,
                  "--L": i % 2 === 0 ? 0.14 : 0.09,
                }}
              />
            ))}
          </div>

          <div
            className="slx-orbit slx-orbit--cw"
            aria-hidden="true"
          >
            <i className="slx-arc" />
            <i className="slx-dot" />
          </div>

          <div
            className="slx-orbit slx-orbit--ccw"
            aria-hidden="true"
          >
            <i className="slx-arc" />
            <i className="slx-dot" />
          </div>

          <svg
            className="slx-emblem"
            viewBox="0 0 200 200"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="slxDisc"
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <stop offset="0%" stopColor="#7a0c00" />
                <stop offset="45%" stopColor="#c25e00" />
                <stop offset="72%" stopColor="#e88a00" />
                <stop offset="100%" stopColor="#f4c24a" />
              </linearGradient>

              <clipPath id="slxClip">
                <circle cx="100" cy="100" r="96" />
              </clipPath>
            </defs>

            <g className="slx-disc">
              <circle
                cx="100"
                cy="100"
                r="96"
                fill="url(#slxDisc)"
              />

              <g
                clipPath="url(#slxClip)"
                fill="none"
                stroke="#fff"
                strokeWidth="5.5"
                strokeLinecap="round"
              >
                <path
                  className="slx-stroke s1"
                  pathLength="1"
                  d="M58 22 C40 48 52 70 78 88 C92 98 104 104 112 112"
                />
                <path
                  className="slx-stroke s2"
                  pathLength="1"
                  d="M128 6 C132 40 126 74 112 112"
                />
                <path
                  className="slx-stroke s3"
                  pathLength="1"
                  d="M108 106 L156 62"
                />
                <circle
                  className="slx-stroke s4"
                  pathLength="1"
                  cx="82"
                  cy="128"
                  r="50"
                />
                <path
                  className="slx-stroke s5"
                  pathLength="1"
                  d="M112 112 C150 114 174 122 196 140"
                />
                <path
                  className="slx-stroke s6"
                  pathLength="1"
                  d="M196 120 C168 128 148 150 132 190"
                />
              </g>
            </g>
          </svg>
        </div>

        <div className="slx-word" aria-hidden="true">
          {LETTERS.map((ch, i) => (
            <span
              key={i}
              className="slx-letter"
              style={{ "--i": i }}
            >
              {ch}
            </span>
          ))}
        </div>

        <div className="slx-tag">Golden Sparx</div>
      </div>
    </div>,
    document.body
  );
}
