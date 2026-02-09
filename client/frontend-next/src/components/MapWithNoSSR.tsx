// frontend/src/components/MapWithNoSSR.tsx
import dynamic from 'next/dynamic';

// This is the "magic" line that prevents SSR errors with Leaflet
const MapWithNoSSR = dynamic(
  () => import('./DispatchMap').then((mod) => mod.DispatchMap),
  { 
    ssr: false,
    loading: () => <div className="map-placeholder">Loading Interactive Map...</div> 
  }
);

export default MapWithNoSSR;