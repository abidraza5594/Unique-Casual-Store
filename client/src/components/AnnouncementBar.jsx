import { useSettings } from '../store/settings';

export default function AnnouncementBar() {
  const settings = useSettings(s => s.data);
  const text = settings.announcement || 'Free delivery above ₹999  •  Shop Now  •  COD available pan-India';
  return (
    <div className="bg-gold text-ink-950 text-[10px] sm:text-[11px] md:text-xs font-medium tracking-extra uppercase overflow-hidden fixed top-0 left-0 right-0 z-50">
      <div className="whitespace-nowrap py-2 animate-marquee inline-block">
        <span className="px-6 sm:px-8">{text}</span>
        <span className="px-6 sm:px-8">Visit our flagship — Sector 19, Airoli, Navi Mumbai</span>
        <span className="px-6 sm:px-8">{text}</span>
        <span className="px-6 sm:px-8">Visit our flagship — Sector 19, Airoli, Navi Mumbai</span>
      </div>
    </div>
  );
}
