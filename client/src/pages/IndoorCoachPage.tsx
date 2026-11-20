import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Home, 
  Bed, 
  UtensilsCrossed, 
  Sofa, 
  Briefcase, 
  Wind, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Sparkles,
  Calculator,
  Droplets
} from 'lucide-react';
import { AQIBadge } from '../components/ui/AQIBadge';

type RoomType = 'bedroom' | 'living' | 'kitchen' | 'workspace';

export const IndoorCoachPage: React.FC = () => {
  const { currentLocation, airQualityData } = useApp();
  const [selectedRoom, setSelectedRoom] = useState<RoomType>('bedroom');

  // Interactive CADR Calculator state
  const [roomAreaSqFt, setRoomAreaSqFt] = useState<number>(200);
  const [ceilingHeightFt, setCeilingHeightFt] = useState<number>(9);

  // Calculate required CADR (Clean Air Delivery Rate in CFM) for 4.8 Air Changes per Hour (ACH)
  const roomVolumeCuFt = roomAreaSqFt * ceilingHeightFt;
  const recommendedCadrCfm = Math.round((roomVolumeCuFt * 4.8) / 60);

  const ambientAqi = airQualityData?.current.aqi || 140;
  const ambientCategory = airQualityData?.current.category || 'Moderate';
  const isHighOutdoorPollution = ambientAqi > 150;

  const roomDetails = {
    bedroom: {
      title: 'Master & Children Bedrooms',
      icon: Bed,
      overview: 'You spend 30–35% of your life in your bedroom. Overnight carbon dioxide buildup and nocturnal particulate infiltration are primary threats.',
      optimalVentilationTime: isHighOutdoorPollution ? 'Keep sealed overnight; ventilate briefly 12:00 PM – 02:00 PM' : 'Open cross-breeze windows 30 mins before sleep',
      rules: [
        'Run True-HEPA air purifier on quiet night mode (maintain PM2.5 < 12 µg/m³).',
        'Wash bed linens weekly at 60°C to eliminate dust mite allergen reservoirs.',
        'Eliminate synthetic fragrance plug-ins, incense, and scented candles.',
        'Maintain indoor relative humidity between 40% and 55% to deter mold spores.',
      ],
      hazardNotice: 'Nocturnal respiratory rate is steady, making undisturbed clean air essential for restorative deep sleep.',
    },
    living: {
      title: 'Living & Family Social Spaces',
      icon: Sofa,
      overview: 'High pedestrian movement resuspends settled floor dust (coarse PM10). Upholstered furniture can off-gas formaldehyde and flame retardants.',
      optimalVentilationTime: isHighOutdoorPollution ? 'Limit window opening during morning 7-10 AM and evening 6-9 PM' : 'Natural cross-ventilation encouraged',
      rules: [
        'Adopt damp microfiber mopping instead of dry broom sweeping to avoid aerosolizing dust.',
        'Use door sweeps and weather stripping on exterior balconies facing road traffic.',
        'Place non-toxic indoor plants (Areca Palm, Snake Plant) for psychological biophilia.',
        'Do not allow indoor cigarette or shisha smoking under any circumstances.',
      ],
      hazardNotice: 'High traffic resuspension requires periodic HEPA vacuuming with a sealed motor.',
    },
    kitchen: {
      title: 'Kitchen & Cooking Zones',
      icon: UtensilsCrossed,
      overview: 'Frying, grilling, and gas combustion generate extreme localized spikes of ultra-fine particles (PM0.1), nitrogen dioxide (NO₂), and carbon monoxide (CO).',
      optimalVentilationTime: 'Run mechanical exhaust hood continuously during cooking and for 5 minutes post-cook.',
      rules: [
        'Always switch on range hood on high speed when sautéing or deep frying.',
        'If using an LPG gas stove, crack an adjacent window to prevent NO₂ accumulation.',
        'Avoid burnt oil overheated past smoke points, which generates carcinogenic acrolein.',
        'Cover pots and pans with lids to trap aerosolized grease droplets.',
      ],
      hazardNotice: 'Indoor cooking on gas burners can spike localized PM2.5 over 400 µg/m³ within 15 minutes without active exhaust.',
    },
    workspace: {
      title: 'Home Office & Study Spaces',
      icon: Briefcase,
      overview: 'Cognitive performance and alertness drop significantly when indoor CO₂ exceeds 1,000 ppm in closed rooms with multiple occupants.',
      optimalVentilationTime: 'Crack door slightly to maintain airflow without drawing unconditioned outdoor smog.',
      rules: [
        'If sealed with a purifier running, crack the interior door to prevent CO₂ drowsiness.',
        'Position desktop purifier intake away from dust-laden computer tower fans.',
        'Take a 5-minute break every hour to stretch and practice deep diaphragmatic breathing.',
        'Keep laser printer exhausts vented; toner printing emits ultra-fine volatile chemicals.',
      ],
      hazardNotice: 'Elevated CO₂ above 1,200 ppm decreases decision-making test scores by up to 15%.',
    },
  };

  const activeRoomData = roomDetails[selectedRoom];
  const IconComponent = activeRoomData.icon;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Home className="w-3.5 h-3.5 text-emerald-400" />
            <span>Residential & Workplace IAQ</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Indoor Air Coach
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Scientific room-by-room protocols to minimize indoor particle infiltration and combat chemical off-gassing.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs px-2.5 py-1 rounded-xl bg-[#101923] border border-white/10 text-slate-300 font-mono">
            Ambient: {currentLocation.name} ({ambientAqi} AQI)
          </span>
          <AQIBadge category={ambientCategory} size="sm" showDot={false} />
        </div>
      </div>

      {/* Critical Data Integrity Disclaimer Notice */}
      <div className="p-4 rounded-xl bg-[#172330]/50 border border-white/10 flex items-start space-x-3 text-xs text-slate-300">
        <Info className="w-5 h-5 text-sky-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-200">
            Data Integrity Disclosure: Model-Derived IAQ Guidance
          </p>
          <p className="text-slate-400 leading-relaxed">
            Indoor air parameters vary based on wall construction, airtightness, and indoor human activity. Because no physical indoor IoT sensor is connected to this session, all guidance represents established building physics protocols and ambient boundary layer interactions, not measured physical room readings.
          </p>
        </div>
      </div>

      {/* Room Selector Navigation Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(Object.keys(roomDetails) as RoomType[]).map((key) => {
          const item = roomDetails[key];
          const ItemIcon = item.icon;
          const isSelected = selectedRoom === key;
          return (
            <button
              key={key}
              onClick={() => setSelectedRoom(key)}
              className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between group ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-500/10 text-white shadow-glow-primary'
                  : 'border-white/5 bg-[#101923] text-slate-400 hover:text-slate-200 hover:border-white/10'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <ItemIcon className={`w-5 h-5 ${isSelected ? 'text-emerald-400' : 'text-slate-400'}`} />
                {isSelected && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />}
              </div>
              <div className="mt-4">
                <p className="text-sm font-bold text-slate-100 group-hover:text-emerald-300 transition-colors">
                  {key === 'bedroom' ? 'Bedrooms' : key === 'living' ? 'Living Room' : key === 'kitchen' ? 'Kitchen Zone' : 'Workspace'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                  {key === 'bedroom' ? 'Sleep & Night Air' : key === 'living' ? 'Dust & Social' : key === 'kitchen' ? 'Stove & Exhaust' : 'Focus & CO₂'}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Room Guidance Panel */}
      <div className="p-6 rounded-2xl bg-[#101923] border border-white/10 shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <IconComponent className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">
                {activeRoomData.title}
              </h3>
              <p className="text-xs text-slate-400">
                Indoor Air Quality Guidance & Mitigation
              </p>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#172330] border border-white/5 text-xs text-slate-300">
            <span className="text-slate-400 block text-[10px]">Ventilation Timing Rule</span>
            <span className="font-semibold text-emerald-400">{activeRoomData.optimalVentilationTime}</span>
          </div>
        </div>

        {/* Overview text */}
        <p className="text-sm text-slate-200 leading-relaxed">
          {activeRoomData.overview}
        </p>

        {/* Guidelines List */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Core Actionable Protocols
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeRoomData.rules.map((rule, idx) => (
              <div
                key={idx}
                className="flex items-start space-x-3 p-3.5 rounded-xl bg-[#080D14]/60 border border-white/5 text-xs text-slate-300"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{rule}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hazard Callout */}
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start space-x-3 text-xs text-amber-300">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-amber-200">Environmental Risk Factor: </strong>
            {activeRoomData.hazardNotice}
          </p>
        </div>
      </div>

      {/* Interactive Air Purifier CADR Calculator */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-[#101923] to-[#172330] border border-white/10 shadow-card space-y-5">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              Air Purifier Sizing & CADR Calculator
            </h3>
            <p className="text-xs text-slate-400">
              Calculate the minimum Clean Air Delivery Rate (CADR in CFM) required for your room volume
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          {/* Input 1 */}
          <div className="space-y-1.5">
            <label className="text-slate-400 font-medium">Room Floor Area (sq. ft.)</label>
            <input
              type="number"
              min="50"
              max="1500"
              value={roomAreaSqFt}
              onChange={(e) => setRoomAreaSqFt(Math.max(10, parseInt(e.target.value) || 0))}
              className="w-full bg-[#080D14] border border-white/10 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Input 2 */}
          <div className="space-y-1.5">
            <label className="text-slate-400 font-medium">Ceiling Height (ft.)</label>
            <input
              type="number"
              min="7"
              max="20"
              value={ceilingHeightFt}
              onChange={(e) => setCeilingHeightFt(Math.max(5, parseInt(e.target.value) || 0))}
              className="w-full bg-[#080D14] border border-white/10 rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Result Output */}
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col justify-between">
            <span className="text-[11px] text-emerald-300 font-medium">Recommended Smoke CADR:</span>
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="text-2xl font-bold font-mono text-emerald-400">{recommendedCadrCfm}</span>
              <span className="text-xs text-emerald-300/80 font-mono">CFM (or {Math.round(recommendedCadrCfm * 1.7)} m³/h)</span>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 leading-normal">
          *Formula based on Association of Home Appliance Manufacturers (AHAM) standards targeting 4.8 full air exchanges per hour (ACH) for smoke and fine particulate filtration.
        </p>
      </div>
    </div>
  );
};
