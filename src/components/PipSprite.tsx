export type PipState =
  | "dormant"
  | "listening"
  | "working"
  | "success"
  | "warning"
  | "celebrating";

type PipProps = {
  awake?: boolean;
  state?: PipState;
  className?: string;
  title?: string;
};

export function PipSprite({
  awake = false,
  state,
  className = "",
  title,
}: PipProps) {
  // `awake` predates the state API: keep old call sites working by mapping it
  // to the closest state. An explicit `state` always wins.
  const pipState: PipState = state ?? (awake ? "listening" : "dormant");
  const dormant = pipState === "dormant";
  const warning = pipState === "warning";
  const celebrating = pipState === "celebrating";
  const happy = pipState === "success" || celebrating;

  const spriteClass = [
    "pip-sprite",
    `pip-state--${pipState}`,
    dormant ? "" : "pip-awake",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const antennaClass = [
    dormant ? "" : "pip-antenna",
    warning ? "pip-antenna--warning" : "",
    celebrating ? "pip-antenna--celebrate" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      viewBox="0 0 16 16"
      width="100%"
      height="100%"
      shapeRendering="crispEdges"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={spriteClass}
      data-pip-state={pipState}
    >
      {/* antenna */}
      <rect
        className={antennaClass}
        x="7"
        y="0"
        width="2"
        height="1"
        fill="#ffcf6e"
      />
      <rect x="8" y="1" width="1" height="2" fill="#4fbf90" />

      {/* ears */}
      <rect x="2" y="4" width="1" height="4" fill="#4fbf90" />
      <rect x="13" y="4" width="1" height="4" fill="#4fbf90" />

      {/* head */}
      <rect x="3" y="3" width="10" height="8" fill="#9bffcf" />
      <rect x="3" y="9" width="10" height="1" fill="#4fbf90" />

      {/* screen */}
      <rect x="4" y="4" width="8" height="5" fill="#0b1210" />

      {/* warning tint (decorative, only animated by CSS in warning state) */}
      <rect
        className="pip-flash"
        x="4"
        y="4"
        width="8"
        height="5"
        fill="#ffcf6e"
        opacity="0"
        aria-hidden="true"
      />

      {/* eyes */}
      {dormant ? (
        <>
          <rect x="5" y="6" width="2" height="1" fill="#2f5c4b" />
          <rect x="9" y="6" width="2" height="1" fill="#2f5c4b" />
        </>
      ) : happy ? (
        <>
          <rect
            className="pip-eye pip-eye--happy"
            x="5"
            y="6"
            width="2"
            height="1"
            fill="#7dffb3"
          />
          <rect
            className="pip-eye pip-eye--happy"
            x="9"
            y="6"
            width="2"
            height="1"
            fill="#7dffb3"
          />
        </>
      ) : (
        <>
          <rect
            className="pip-eye"
            x="5"
            y="5"
            width="2"
            height="2"
            fill={warning ? "#ffcf6e" : "#7dffb3"}
          />
          <rect
            className="pip-eye"
            x="9"
            y="5"
            width="2"
            height="2"
            fill={warning ? "#ffcf6e" : "#7dffb3"}
          />
        </>
      )}

      {/* mouth */}
      <rect
        x={happy ? "6" : "7"}
        y="8"
        width={happy ? "4" : "2"}
        height="1"
        fill="#4fbf90"
      />

      {/* body */}
      <rect x="4" y="11" width="8" height="3" fill="#9bffcf" />
      <rect x="4" y="13" width="8" height="1" fill="#4fbf90" />

      {/* chest light */}
      <rect
        className="pip-chest"
        x="7"
        y="12"
        width="2"
        height="1"
        fill={dormant ? "#6e9686" : happy ? "#7dffb3" : "#ffcf6e"}
      />

      {/* feet */}
      <rect x="4" y="14" width="2" height="1" fill="#4fbf90" />
      <rect x="10" y="14" width="2" height="1" fill="#4fbf90" />

      {/* tiny celebration pixels (decorative, CSS-animated once) */}
      <g className="pip-particles" aria-hidden="true">
        <rect
          className="pip-particle pip-particle--1"
          x="5"
          y="4"
          width="1"
          height="1"
          fill="#ffcf6e"
          opacity="0"
        />
        <rect
          className="pip-particle pip-particle--2"
          x="10"
          y="4"
          width="1"
          height="1"
          fill="#7dffb3"
          opacity="0"
        />
        <rect
          className="pip-particle pip-particle--3"
          x="3"
          y="8"
          width="1"
          height="1"
          fill="#7dffb3"
          opacity="0"
        />
        <rect
          className="pip-particle pip-particle--4"
          x="12"
          y="8"
          width="1"
          height="1"
          fill="#ffcf6e"
          opacity="0"
        />
        <rect
          className="pip-particle pip-particle--5"
          x="7"
          y="3"
          width="1"
          height="1"
          fill="#ffcf6e"
          opacity="0"
        />
        <rect
          className="pip-particle pip-particle--6"
          x="8"
          y="3"
          width="1"
          height="1"
          fill="#7dffb3"
          opacity="0"
        />
      </g>
    </svg>
  );
}
