import type { SubjectKnowledge } from '../types'

export const geographyKnowledge: SubjectKnowledge = {
  subject: 'Geography',
  topics: [
    {
      id: 'geo-cyclones',
      title: 'Climate, weather and cyclones',
      keywords: ['cyclones', 'tropical cyclone', 'mid-latitude', 'climate', 'weather', 'cold front', 'warm front', 'anticyclone', 'synoptic'],
      explanation: 'Mid-latitude cyclones are mid-latitude low-pressure systems with alternating warm and cold fronts — they bring Cape Town’s winter rain. Tropical cyclones form over warm oceans above 26.5 °C, spin around a calm eye, and cause devastating wind, storm surges and flooding. Read synoptic charts for isobars, fronts and pressure cells.',
      simpler: 'Mid-latitude cyclones = frontal systems hitting the Cape in winter. Tropical cyclones = giant spinning storms over hot oceans with a calm eye in the middle.',
      example: 'A tropical cyclone like Freddy needs warm water (26.5 °C+), low wind shear and Coriolis spin — it weakens fast over land because its fuel (ocean heat) is cut off.',
      quiz: [
        { question: 'Tropical cyclones need sea surface temperatures above:', options: ['20 °C', '26.5 °C', '30 °C', '15 °C'], answerIndex: 1, explanation: 'Warm water above ±26.5 °C supplies the latent heat that powers the storm.' },
        { question: 'The eye of a tropical cyclone is:', options: ['The strongest wind zone', 'A calm centre', 'The outer edge', 'A cold front'], answerIndex: 1, explanation: 'The eye is eerily calm — the violent eyewall surrounds it.' },
        { question: 'Mid-latitude cyclones mainly affect South Africa in:', options: ['Summer', 'Winter', 'Spring only', 'Never'], answerIndex: 1, explanation: 'They track eastwards and bring cold fronts and winter rain to the Western Cape.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'geo-rivers',
      title: 'Fluvial processes and drainage basins',
      keywords: ['rivers', 'fluvial', 'drainage', 'catchment', 'tributary', 'watershed', 'river profile', 'erosion', 'meander', 'delta'],
      explanation: 'A drainage basin collects all water flowing into one river system, bounded by a watershed. Rivers erode vertically in the upper course (rapids, V-shaped valleys) and laterally in the lower course (meanders, flood plains, deltas). Understand drainage density, stream order and how humans interfere with catchments.',
      simpler: 'A catchment is the area that drains into one river. Rivers cut down in the mountains, then wander sideways and deposit sediment near the sea.',
      example: 'On a topographic map, a dense network of small streams = high drainage density — typical of steep, impermeable slopes with rapid runoff.',
      quiz: [
        { question: 'A watershed is:', options: ['Where two rivers join', 'The high ground separating drainage basins', 'A river mouth', 'A flood plain'], answerIndex: 1, explanation: 'It is the dividing ridge — rain on either side drains to different rivers.' },
        { question: 'Meanders form mainly in the:', options: ['Upper course', 'Middle and lower course', 'Source', 'Waterfall'], answerIndex: 1, explanation: 'Where the gradient flattens, lateral erosion dominates and the river bends.' },
        { question: 'Vertical erosion dominates where the gradient is:', options: ['Gentle', 'Steep', 'Flat', 'Underground'], answerIndex: 1, explanation: 'Steep slopes make water rush down, cutting the channel deeper.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'geo-settlement',
      title: 'Rural and urban settlement',
      keywords: ['settlement', 'urban', 'rural', 'urbanisation', 'urban problems', 'land use', 'cbd', 'informal settlement', 'site'],
      explanation: 'Site = where a settlement is; situation = its position relative to surroundings. Rural settlements face depopulation and service decline; cities face rapid urbanisation causing congestion, informal settlements, pollution and urban heat islands. Know urban land-use zones (CBD, industrial, residential) and solutions like urban renewal and smart growth.',
      simpler: 'Site is the actual ground; situation is what is around it. People flood into cities faster than housing can grow — that is where most urban problems come from.',
      example: 'Johannesburg’s CBD declined as businesses moved to Sandton — urban decay followed by renewal projects trying to bring investment back.',
      quiz: [
        { question: 'An urban heat island is:', options: ['A warm rural area', 'A city warmer than surrounding countryside', 'A tropical city', 'A desert town'], answerIndex: 1, explanation: 'Concrete, traffic and fewer trees trap heat, making cities several degrees warmer.' },
        { question: 'Site refers to:', options: ['A settlement’s surroundings', 'The actual land a settlement occupies', 'A city’s wealth', 'Road networks'], answerIndex: 1, explanation: 'Site is the physical ground; situation is the relative location.' },
        { question: 'Informal settlements grow mainly because of:', options: ['Rural-urban migration outpacing housing', 'Government policy', 'Tourism', 'Industrial growth only'], answerIndex: 0, explanation: 'People move to cities faster than formal housing can be built.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'geo-economic',
      title: 'Economic geography of South Africa',
      keywords: ['economic geography', 'industry', 'industrial', 'mining', 'pwv', 'gauteng', 'secondary sector', 'primary sector', 'food security'],
      explanation: 'SA’s economy splits into primary (mining, farming), secondary (manufacturing in PWV/Gauteng, Durban-Pinetown, Cape Town, Port Elizabeth-Coega) and tertiary sectors. Industrial regions concentrate where labour, markets, transport and power coincide. Development strategies like IDZs and SDIs aim to spread growth; food security links agriculture to development.',
      simpler: 'Mining and farming take things from nature; factories make things; services sell things. Industry clusters where workers, buyers, transport and power are cheap and close.',
      example: 'Gauteng (PWV) dominates manufacturing because it combines the mining wealth, biggest labour pool, densest transport network and largest market in SA.',
      quiz: [
        { question: 'Mining and farming belong to the:', options: ['Secondary sector', 'Primary sector', 'Tertiary sector', 'Quaternary sector'], answerIndex: 1, explanation: 'Primary = extracting raw materials from nature.' },
        { question: 'PWV refers to the industrial region around:', options: ['Cape Town', 'Pretoria–Witwatersrand–Vereeniging', 'Durban', 'Bloemfontein'], answerIndex: 1, explanation: 'It is Gauteng’s industrial core, built on the gold mining economy.' },
        { question: 'An IDZ is designed to:', options: ['Restrict trade', 'Attract export industries near transport hubs', 'Ban factories', 'Raise taxes'], answerIndex: 1, explanation: 'Industrial Development Zones cluster export-focused manufacturing near ports/airports.' },
      ],
      needsEducatorReview: true,
    },
    {
      id: 'geo-climate',
      title: 'Climate factors and Africa’s weather',
      keywords: ['climate', 'temperature', 'rainfall', 'latitude', 'altitude', 'ocean currents', 'agulhas', 'benguela', 'pressure belts', 'itcz'],
      explanation: 'Climate is controlled by latitude, altitude, distance from the sea, ocean currents and prevailing winds. The warm Agulhas current gives the east coast heat and humidity; the cold Benguela keeps the west coast dry (Namib desert). Subtropical high-pressure cells (South Indian, South Atlantic, Kalahari) shift seasonally and drive SA’s wet/dry patterns.',
      simpler: 'Hot east coast = warm Agulhas current; dry west coast = cold Benguela. High pressure sinks and dries; low pressure rises and rains.',
      example: 'Durban is humid because the Agulhas current warms the air and feeds moisture onshore; Port Nolloth is cold and foggy thanks to the Benguela.',
      quiz: [
        { question: 'The Benguela current is:', options: ['Warm — wet climate', 'Cold — dry west coast climate', 'Warm — cold climate', 'Cold — humid climate'], answerIndex: 1, explanation: 'Cold water stabilises the air and limits rainfall along the west coast.' },
        { question: 'Places at higher altitude are generally:', options: ['Hotter', 'Colder', 'Wetter always', 'Drier always'], answerIndex: 1, explanation: 'Temperature drops about 0.6 °C per 100 m of altitude.' },
        { question: 'The ITCZ is where:', options: ['Cold fronts form', 'Trade winds converge and air rises', 'Ocean currents meet', 'Deserts form'], answerIndex: 1, explanation: 'The Inter-Tropical Convergence Zone is a rising-air belt bringing tropical rain.' },
      ],
      needsEducatorReview: true,
    },
  ],
}
