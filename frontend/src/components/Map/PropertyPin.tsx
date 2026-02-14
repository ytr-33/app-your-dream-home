"use client";

import L from "leaflet";
import { Marker, Tooltip } from "react-leaflet";

import { Property, STATUS_COLORS } from "@/lib/api";

function createColoredIcon(color: string): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<svg width="24" height="36" viewBox="0 0 24 36" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 24 12 24s12-15 12-24C24 5.373 18.627 0 12 0z"
        fill="${color}" stroke="white" stroke-width="1.5"/>
      <circle cx="12" cy="12" r="4" fill="white"/>
    </svg>`,
    iconSize: [24, 36],
    iconAnchor: [12, 36],
    tooltipAnchor: [0, -36],
  });
}

interface PropertyPinProps {
  property: Property;
  onClick: (property: Property) => void;
}

export default function PropertyPin({ property, onClick }: PropertyPinProps) {
  const icon = createColoredIcon(STATUS_COLORS[property.status]);

  return (
    <Marker
      position={[Number(property.latitude), Number(property.longitude)]}
      icon={icon}
      eventHandlers={{
        click: () => onClick(property),
      }}
    >
      <Tooltip direction="top" offset={[0, -36]} opacity={0.9}>
        {property.name}
      </Tooltip>
    </Marker>
  );
}
