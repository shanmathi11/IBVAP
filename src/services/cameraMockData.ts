export interface MVPBaselineCamera {
  id: string;
  name: string;
  location: string;
  zone: string;
  streamStatus: 'LIVE' | 'OFFLINE';
}

export interface MVPTrack {
  id: string;
  objectType: string;
  direction: string;
  durationSec: number;
  threatScore: number;
}

export interface MVPDetectedEvent {
  title: string;
  timestamp: string;
  location: string;
  zone: string;
}

export const MVP_MOCK_CAMERAS: MVPBaselineCamera[] = [
  { id: 'C01', name: 'Sector Alpha — Ridge Line', location: 'Sector Alpha', zone: 'Zone A (Restricted)', streamStatus: 'LIVE' },
  { id: 'C02', name: 'Sector Bravo — Perimeter Road', location: 'Sector Bravo', zone: 'Zone A (Monitored)', streamStatus: 'LIVE' },
  { id: 'C03', name: 'Sector Charlie — Ravine Path', location: 'Sector Charlie', zone: 'Zone B (Monitored)', streamStatus: 'LIVE' },
  { id: 'C04', name: 'Sector Delta — River Crossing', location: 'Sector Delta', zone: 'Zone B (Restricted)', streamStatus: 'LIVE' },
  { id: 'C05', name: 'Sector Echo — Culvert North', location: 'Sector Echo', zone: 'Zone C (Monitored)', streamStatus: 'LIVE' },
  { id: 'C06', name: 'Sector Foxtrot — Outpost South', location: 'Sector Foxtrot', zone: 'Zone C (Restricted)', streamStatus: 'LIVE' },
  { id: 'C07', name: 'Sector Echo — Patrol Post 7', location: 'Sector Echo', zone: 'Patrol Post 7', streamStatus: 'LIVE' },
  { id: 'C08', name: 'Sector Alpha — Ridge Extension', location: 'Sector Alpha', zone: 'Ridge Extension', streamStatus: 'LIVE' },
  { id: 'C09', name: 'Sector Bravo — Perimeter East', location: 'Sector Bravo', zone: 'Perimeter East', streamStatus: 'LIVE' },
  { id: 'C10', name: 'Sector Charlie — Fence Line East', location: 'Sector Charlie', zone: 'Fence Line East', streamStatus: 'LIVE' },
  { id: 'C11', name: 'Sector Delta — River Crossing', location: 'Sector Delta', zone: 'River Crossing', streamStatus: 'LIVE' },
  { id: 'C12', name: 'Sector Foxtrot — Patrol Route', location: 'Sector Foxtrot', zone: 'Patrol Route', streamStatus: 'OFFLINE' }
];

export const MVP_MOCK_TRACKS: MVPTrack[] = [
  { id: '#101', objectType: 'Person', direction: 'North-East', durationSec: 18, threatScore: 78 },
  { id: '#102', objectType: 'Person', direction: 'East', durationSec: 7, threatScore: 32 }
];

export const MVP_MOCK_EVENT: MVPDetectedEvent = {
  title: 'RESTRICTED ZONE ENTRY',
  timestamp: '14:32:18',
  location: 'Sector Alpha',
  zone: 'Zone A'
};
