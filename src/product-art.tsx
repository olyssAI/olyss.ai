import { useId } from 'react'

export function Trend({ series, description }: { series: number[]; description: string }) {
  const id = useId()
  const points = series.map((n, i) => [14 + (i * 532) / (series.length - 1), 136 - n * 1.22])
  const path = points.map(([x, y], i) => (i ? 'L' + x + ' ' + y : 'M' + x + ' ' + y)).join(' ')
  return (
    <svg
      className="trend"
      viewBox="0 0 560 150"
      role="img"
      aria-label={description}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#164BFF" stopOpacity=".36" />
          <stop offset="1" stopColor="#164BFF" stopOpacity=".018" />
        </linearGradient>
      </defs>
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          d={'M0 ' + (14 + 30.5 * i) + 'H560'}
          stroke="#dce4f0"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
      ))}
      <path d={path + 'V136H14Z'} fill={'url(#' + id + ')'} />
      <path
        className="trendStroke"
        d={path}
        fill="none"
        stroke="#164BFF"
        strokeWidth="3.5"
        pathLength="1"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {points.map(([x, y], i) => (
        <g key={i}>
          {i === series.length - 1 && <circle cx={x} cy={y} r="13" fill="#164bff" opacity=".12" />}
          <circle
            cx={x}
            cy={y}
            r={i === series.length - 1 ? 6 : 3.5}
            fill={i === series.length - 1 ? '#B9F641' : 'white'}
            stroke="#164BFF"
            strokeWidth="2.5"
          />
        </g>
      ))}
    </svg>
  )
}
export function ProductArt({ id, alt = '' }: { id: string; alt?: string }) {
  if (id === 'reach')
    return (
      <span className="reachArt dots">
        <Trend
          series={[12, 21, 17, 35, 31, 53, 48, 69, 64, 85]}
          description="Illustrative AI search visibility trend"
        />
      </span>
    )
  if (id === 'services')
    return (
      <span className="serviceArt dots">
        <svg aria-hidden viewBox="0 0 560 150" className="wiring" preserveAspectRatio="none">
          {[
            'M30 39H135Q150 39 150 54V65Q150 75 165 75H235',
            'M30 111H135Q150 111 150 96V85Q150 75 165 75',
            'M325 75H397Q412 75 412 60V53Q412 39 427 39H530',
            'M397 75Q412 75 412 90V97Q412 111 427 111H530',
          ].map((d) => (
            <path d={d} key={d} />
          ))}
          {[30, 530].map((x) => [39, 111].map((y) => <circle key={x + '-' + y} cx={x} cy={y} r="5" />))}
        </svg>
        <img loading="lazy" src="/media/core.webp" alt={alt} />
      </span>
    )
  return <img loading="lazy" src={'/media/' + (id === 'vision' ? 'order' : id) + '.webp'} alt={alt} />
}
