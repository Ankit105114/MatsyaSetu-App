import React from 'react';
import { WebView } from 'react-native-webview';
import { GOOGLE_MAPS_API_KEY } from '../constants/theme';

interface SimpleMapProps {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
  zones: Array<{
    zone_id: string;
    coordinates: number[][];
    probability: string;
  }>;
  selectedZone?: string;
  onZoneSelect?: (zoneId: string) => void;
}

const SimpleMap: React.FC<SimpleMapProps> = ({
  latitude,
  longitude,
  latitudeDelta,
  longitudeDelta,
  zones,
  selectedZone,
  onZoneSelect,
}) => {
  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { margin: 0; padding: 0; }
        #map { height: 100vh; width: 100vw; }
        .zone-popup { font-family: Arial, sans-serif; }
        .zone-popup h3 { margin: 0 0 5px 0; color: #2c5aa0; }
        .zone-popup p { margin: 0; color: #666; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        const map = L.map('map').setView([${latitude}, ${longitude}], 10);
        
        L.tileLayer(\`https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&key=${GOOGLE_MAPS_API_KEY}\`, {
          attribution: '© Google Maps'
        }).addTo(map);
        
        const zones = ${JSON.stringify(zones)};
        const selectedZone = '${selectedZone || ''}';
        
        zones.forEach(zone => {
          const coordinates = zone.coordinates.map(coord => [coord[1], coord[0]]);
          const color = zone.probability === 'high' ? '#4CAF50' : 
                       zone.probability === 'medium' ? '#FF9800' : '#F44336';
          
          const polygon = L.polygon(coordinates, {
            color: color,
            fillColor: color,
            fillOpacity: 0.3,
            weight: 2
          }).addTo(map);
          
          polygon.bindPopup(
            '<div class="zone-popup">' +
              '<h3>' + zone.zone_id + '</h3>' +
              '<p>Probability: ' + zone.probability.toUpperCase() + '</p>' +
            '</div>'
          );
          
          if (zone.zone_id === selectedZone) {
            polygon.setStyle({ weight: 4, fillOpacity: 0.5 });
          }
          
          polygon.on('click', () => {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'zoneSelect',
                zoneId: zone.zone_id
              }));
            }
          });
        });
        
        // Add user location marker
        L.marker([${latitude}, ${longitude}], {
          icon: L.divIcon({
            className: 'user-location',
            html: '<div style="background: #2196F3; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          })
        }).addTo(map).bindPopup('Your Location');
      </script>
    </body>
    </html>
  `;

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'zoneSelect' && onZoneSelect) {
        onZoneSelect(data.zoneId);
      }
    } catch (error) {
      console.error('Error parsing map message:', error);
    }
  };

  return (
    <WebView
      source={{ html: mapHtml }}
      style={{ flex: 1 }}
      onMessage={handleMessage}
      javaScriptEnabled={true}
      domStorageEnabled={true}
      startInLoadingState={true}
    />
  );
};

export default SimpleMap;
