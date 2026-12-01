import { LuCloud, LuCloudDrizzle, LuCloudFog, LuCloudLightning, LuCloudRain, LuCloudSun, LuSnowflake, LuSun } from 'react-icons/lu';
import { weatherCodeKey } from '../services/weather';

export function WeatherIcon({ code, className = '' }: { code: number; className?: string }) {
  const key = weatherCodeKey(code);
  const Icon =
    key === 'clear' ? LuSun
    : key === 'mainlyClear' || key === 'partlyCloudy' ? LuCloudSun
    : key === 'overcast' ? LuCloud
    : key === 'fog' ? LuCloudFog
    : key === 'drizzle' ? LuCloudDrizzle
    : key === 'snow' ? LuSnowflake
    : key === 'thunder' ? LuCloudLightning
    : LuCloudRain;
  return <Icon aria-hidden="true" className={className} />;
}

/** Friendly sun-and-cloud illustration used on the home weather card. */
export function SunCloudArt({ code }: { code?: number }) {
  const key = code === undefined ? 'partlyCloudy' : weatherCodeKey(code);
  const sun = key === 'clear' || key === 'mainlyClear' || key === 'partlyCloudy';
  const rain = ['drizzle', 'rain', 'heavyRain', 'showers', 'thunder'].includes(key);
  return (
    <svg aria-hidden="true" viewBox="0 0 96 80" className="h-20 w-24 shrink-0">
      {sun && (
        <g>
          <g stroke="#F9A825" strokeWidth="3.5" strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line key={a} x1="58" y1="10" x2="58" y2="3" transform={`rotate(${a} 58 26)`} />
            ))}
          </g>
          <circle cx="58" cy="26" r="13" fill="#FBC02D" />
        </g>
      )}
      <path d="M24 64h44a14 14 0 0 0 0-28 18 18 0 0 0-34-4A15 15 0 0 0 24 64z" fill="#fff" stroke="#CFD8DC" strokeWidth="1.5" />
      {rain && (
        <g stroke="#42A5F5" strokeWidth="3" strokeLinecap="round">
          <line x1="36" y1="70" x2="33" y2="77" />
          <line x1="50" y1="70" x2="47" y2="77" />
          <line x1="64" y1="70" x2="61" y2="77" />
        </g>
      )}
    </svg>
  );
}
