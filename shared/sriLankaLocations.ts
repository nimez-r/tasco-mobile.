export interface SriLankaDistrict {
  name: string;
  province: string;
  lat: number;
  lng: number;
  cities: string[];
}

export const SRI_LANKA_DISTRICTS: SriLankaDistrict[] = [
  {
    name: 'Colombo',
    province: 'Western',
    lat: 6.9271,
    lng: 79.8612,
    cities: [
      'Colombo 03 (Kollupitiya)',
      'Colombo 04 (Bambalapitiya)',
      'Colombo 05 (Havelock Town)',
      'Colombo 07 (Cinnamon Gardens)',
      'Dehiwala',
      'Mount Lavinia',
      'Nugegoda',
      'Maharagama',
      'Battaramulla',
      'Kotte',
      'Malabe',
      'Moratuwa',
    ],
  },
  {
    name: 'Gampaha',
    province: 'Western',
    lat: 7.084,
    lng: 80.0098,
    cities: ['Negombo', 'Wattala', 'Kelaniya', 'Kadawatha', 'Ja-Ela', 'Gampaha', 'Kiribathgoda', 'Minuwangoda'],
  },
  {
    name: 'Kalutara',
    province: 'Western',
    lat: 6.5854,
    lng: 79.9607,
    cities: ['Panadura', 'Kalutara', 'Horana', 'Beruwala', 'Aluthgama', 'Bandaragama'],
  },
  {
    name: 'Kandy',
    province: 'Central',
    lat: 7.2906,
    lng: 80.6337,
    cities: ['Kandy City', 'Peradeniya', 'Katugastota', 'Gampola', 'Kundasale', 'Digana'],
  },
  {
    name: 'Matale',
    province: 'Central',
    lat: 7.4675,
    lng: 80.6234,
    cities: ['Matale', 'Dambulla', 'Sigiriya', 'Galewela'],
  },
  {
    name: 'Nuwara Eliya',
    province: 'Central',
    lat: 6.9497,
    lng: 80.7891,
    cities: ['Nuwara Eliya', 'Hatton', 'Talawakelle', 'Nanu Oya'],
  },
  {
    name: 'Galle',
    province: 'Southern',
    lat: 6.0535,
    lng: 80.221,
    cities: ['Galle Fort', 'Unawatuna', 'Hikkaduwa', 'Ambalangoda', 'Karapitiya'],
  },
  {
    name: 'Matara',
    province: 'Southern',
    lat: 5.9549,
    lng: 80.555,
    cities: ['Matara', 'Weligama', 'Mirissa', 'Akuressa', 'Dikwella'],
  },
  {
    name: 'Hambantota',
    province: 'Southern',
    lat: 6.1429,
    lng: 81.1212,
    cities: ['Hambantota', 'Tangalle', 'Tissamaharama', 'Ambalantota'],
  },
  {
    name: 'Jaffna',
    province: 'Northern',
    lat: 9.6615,
    lng: 80.0255,
    cities: ['Jaffna Town', 'Nallur', 'Chavakachcheri', 'Point Pedro'],
  },
  {
    name: 'Kilinochchi',
    province: 'Northern',
    lat: 9.3803,
    lng: 80.377,
    cities: ['Kilinochchi', 'Paranthan', 'Pallai'],
  },
  {
    name: 'Mannar',
    province: 'Northern',
    lat: 8.981,
    lng: 79.9044,
    cities: ['Mannar', 'Talaimannar', 'Pesalai'],
  },
  {
    name: 'Vavuniya',
    province: 'Northern',
    lat: 8.7542,
    lng: 80.4982,
    cities: ['Vavuniya', 'Cheddikulam'],
  },
  {
    name: 'Mullaitivu',
    province: 'Northern',
    lat: 9.2671,
    lng: 80.8142,
    cities: ['Mullaitivu', 'Puthukkudiyiruppu'],
  },
  {
    name: 'Batticaloa',
    province: 'Eastern',
    lat: 7.731,
    lng: 81.6747,
    cities: ['Batticaloa', 'Kattankudy', 'Eravur', 'Valaichchenai'],
  },
  {
    name: 'Ampara',
    province: 'Eastern',
    lat: 7.2975,
    lng: 81.682,
    cities: ['Ampara', 'Kalmunai', 'Akkaraipattu', 'Arugam Bay'],
  },
  {
    name: 'Trincomalee',
    province: 'Eastern',
    lat: 8.5874,
    lng: 81.2152,
    cities: ['Trincomalee', 'Kinniya', 'Nilaveli', 'Kantale'],
  },
  {
    name: 'Kurunegala',
    province: 'North Western',
    lat: 7.4863,
    lng: 80.3647,
    cities: ['Kurunegala', 'Kuliyapitiya', 'Narammala', 'Pannala', 'Wariyapola'],
  },
  {
    name: 'Puttalam',
    province: 'North Western',
    lat: 8.0408,
    lng: 79.8394,
    cities: ['Chilaw', 'Puttalam', 'Wennappuwa', 'Marawila', 'Kalpitiya'],
  },
  {
    name: 'Anuradhapura',
    province: 'North Central',
    lat: 8.3114,
    lng: 80.4037,
    cities: ['Anuradhapura', 'Kekirawa', 'Mihintale', 'Thambuttegama'],
  },
  {
    name: 'Polonnaruwa',
    province: 'North Central',
    lat: 7.9403,
    lng: 81.0188,
    cities: ['Polonnaruwa', 'Kaduruwela', 'Hingurakgoda', 'Medirigiriya'],
  },
  {
    name: 'Badulla',
    province: 'Uva',
    lat: 6.9934,
    lng: 81.055,
    cities: ['Badulla', 'Bandarawela', 'Ella', 'Welimada', 'Mahiyanganaya'],
  },
  {
    name: 'Monaragala',
    province: 'Uva',
    lat: 6.8728,
    lng: 81.3507,
    cities: ['Monaragala', 'Wellawaya', 'Bibile', 'Kataragama'],
  },
  {
    name: 'Ratnapura',
    province: 'Sabaragamuwa',
    lat: 6.6828,
    lng: 80.3992,
    cities: ['Ratnapura', 'Balangoda', 'Embilipitiya', 'Pelmadulla'],
  },
  {
    name: 'Kegalle',
    province: 'Sabaragamuwa',
    lat: 7.2513,
    lng: 80.3464,
    cities: ['Kegalle', 'Mawanella', 'Warakapola', 'Rambukkana'],
  },
];

export function calculateDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function findNearestDistrict(lat: number, lng: number): SriLankaDistrict {
  let closest = SRI_LANKA_DISTRICTS[0];
  let bestDist = Infinity;
  for (const d of SRI_LANKA_DISTRICTS) {
    const dist = calculateDistanceKm(lat, lng, d.lat, d.lng);
    if (dist < bestDist) {
      bestDist = dist;
      closest = d;
    }
  }
  return closest;
}
