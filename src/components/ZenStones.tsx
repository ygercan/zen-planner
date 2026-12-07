export function ZenStones({ percentage }: { percentage: number }) {
  // 5 taş alttan üste doğru günlük tamamlanma yüzdesine göre renklenir ve yerleşir
  const thresholds = [15, 35, 55, 75, 92]

  const stoneColors = [
    { active: '#D9D2C5', stroke: '#C6BEB0' }, // Alt taş (kum beji)
    { active: '#A9C0CD', stroke: '#92ACBC' }, // 2. taş (sis mavisi)
    { active: '#E8B89A', stroke: '#D7A180' }, // 3. taş (sıcak şeftali)
    { active: '#DD8B76', stroke: '#C97560' }, // 4. taş (mercan)
    { active: '#6E9A7A', stroke: '#5B8A68' }, // Üst taş (adaçayı yeşili)
  ]

  const isLit = (idx: number) => percentage >= thresholds[idx]

  return (
    <div className="flex flex-col items-center justify-center select-none" aria-label={`Günlük denge %${percentage}`}>
      <svg
        viewBox="0 0 180 155"
        className="h-32 w-40 sm:h-36 sm:w-44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Yumuşak zemin gölgesi */}
        <ellipse cx="90" cy="144" rx="54" ry="5.5" fill="#1C1B19" fillOpacity="0.06" />

        {/* 1. En alt büyük taş */}
        <g className="transition-all duration-500">
          <path
            d="M36 125C36 111 58 104 90 104C122 104 144 111 144 125C144 137 121 142 90 142C59 142 36 137 36 125Z"
            fill={isLit(0) ? stoneColors[0].active : '#EAE6DE'}
            stroke={isLit(0) ? stoneColors[0].stroke : '#DBD6CC'}
            strokeWidth="1.2"
          />
          <ellipse cx="74" cy="115" rx="18" ry="3.5" fill="#FFFFFF" fillOpacity="0.35" />
        </g>

        {/* 2. Orta-alt taş */}
        <g
          className="transition-all duration-500"
          style={{
            transform: isLit(1) ? 'translateY(0px)' : 'translateY(3px)',
            opacity: isLit(1) ? 1 : 0.6,
          }}
        >
          <path
            d="M48 92C48 80 65 74 90 74C115 74 132 80 132 92C132 103 114 107 90 107C66 107 48 103 48 92Z"
            fill={isLit(1) ? stoneColors[1].active : '#EAE6DE'}
            stroke={isLit(1) ? stoneColors[1].stroke : '#DBD6CC'}
            strokeWidth="1.2"
          />
          <ellipse cx="77" cy="83" rx="14" ry="3" fill="#FFFFFF" fillOpacity="0.32" />
        </g>

        {/* 3. Orta taş */}
        <g
          className="transition-all duration-500"
          style={{
            transform: isLit(2) ? 'translateY(0px)' : 'translateY(4px)',
            opacity: isLit(2) ? 1 : 0.52,
          }}
        >
          <path
            d="M58 63C58 53 71 48 90 48C109 48 122 53 122 63C122 72 108 76 90 76C72 76 58 72 58 63Z"
            fill={isLit(2) ? stoneColors[2].active : '#EAE6DE'}
            stroke={isLit(2) ? stoneColors[2].stroke : '#DBD6CC'}
            strokeWidth="1.2"
          />
          <ellipse cx="79" cy="56" rx="11" ry="2.5" fill="#FFFFFF" fillOpacity="0.35" />
        </g>

        {/* 4. Orta-üst taş */}
        <g
          className="transition-all duration-500"
          style={{
            transform: isLit(3) ? 'translateY(0px)' : 'translateY(5px)',
            opacity: isLit(3) ? 1 : 0.45,
          }}
        >
          <path
            d="M66 38C66 29 76 25 90 25C104 25 114 29 114 38C114 46 103 50 90 50C77 50 66 46 66 38Z"
            fill={isLit(3) ? stoneColors[3].active : '#EAE6DE'}
            stroke={isLit(3) ? stoneColors[3].stroke : '#DBD6CC'}
            strokeWidth="1.2"
          />
          <ellipse cx="82" cy="32" rx="8" ry="2" fill="#FFFFFF" fillOpacity="0.35" />
        </g>

        {/* 5. En üst denge taşı */}
        <g
          className="transition-all duration-500"
          style={{
            transform: isLit(4) ? 'translateY(0px)' : 'translateY(6px)',
            opacity: isLit(4) ? 1 : 0.4,
          }}
        >
          <path
            d="M73 16C73 9 80 6 90 6C100 6 107 9 107 16C107 23 99 26 90 26C81 26 73 23 73 16Z"
            fill={isLit(4) ? stoneColors[4].active : '#EAE6DE'}
            stroke={isLit(4) ? stoneColors[4].stroke : '#DBD6CC'}
            strokeWidth="1.2"
          />
          <ellipse cx="84" cy="11.5" rx="5.5" ry="1.5" fill="#FFFFFF" fillOpacity="0.35" />
        </g>
      </svg>
    </div>
  )
}
