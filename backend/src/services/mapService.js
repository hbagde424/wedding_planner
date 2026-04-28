const axios = require('axios');

const MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
const BASE_URL = 'https://maps.googleapis.com/maps/api';

/**
 * Convert address string to lat/lng coordinates
 * @param {string} address
 * @returns {Promise<{lat, lng, formattedAddress, city, state, country}>}
 */
const geocodeAddress = async (address) => {
  if (!MAPS_API_KEY) {
    console.warn('⚠️  Google Maps API key not set — returning mock coordinates');
    return { lat: 19.076, lng: 72.8777, formattedAddress: address, city: 'Mumbai', state: 'Maharashtra', country: 'India' };
  }

  const response = await axios.get(`${BASE_URL}/geocode/json`, {
    params: { address, key: MAPS_API_KEY },
    timeout: 5000,
  });

  if (response.data.status !== 'OK' || !response.data.results.length) {
    throw new Error(`Geocoding failed: ${response.data.status}`);
  }

  const result = response.data.results[0];
  const { lat, lng } = result.geometry.location;

  // Extract components
  const getComponent = (type) => {
    const c = result.address_components.find((c) => c.types.includes(type));
    return c ? c.long_name : '';
  };

  return {
    lat,
    lng,
    formattedAddress: result.formatted_address,
    city: getComponent('locality') || getComponent('administrative_area_level_2'),
    state: getComponent('administrative_area_level_1'),
    country: getComponent('country'),
    placeId: result.place_id,
  };
};

/**
 * Reverse geocode: lat/lng to address
 */
const reverseGeocode = async (lat, lng) => {
  if (!MAPS_API_KEY) return { formattedAddress: `${lat}, ${lng}` };

  const response = await axios.get(`${BASE_URL}/geocode/json`, {
    params: { latlng: `${lat},${lng}`, key: MAPS_API_KEY },
    timeout: 5000,
  });

  if (response.data.status !== 'OK' || !response.data.results.length) {
    return { formattedAddress: `${lat}, ${lng}` };
  }

  return { formattedAddress: response.data.results[0].formatted_address };
};

/**
 * Calculate distance between two coordinates (Haversine formula)
 * @returns distance in kilometers
 */
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // km, 1 decimal
};

const toRad = (deg) => (deg * Math.PI) / 180;

/**
 * Get distance and travel time between two addresses via Google Distance Matrix API
 */
const getDistanceMatrix = async (origin, destination) => {
  if (!MAPS_API_KEY) {
    return { distance: '—', duration: '—', distanceValue: 0 };
  }

  const response = await axios.get(`${BASE_URL}/distancematrix/json`, {
    params: {
      origins: origin,
      destinations: destination,
      units: 'metric',
      key: MAPS_API_KEY,
    },
    timeout: 5000,
  });

  if (response.data.status !== 'OK') throw new Error('Distance Matrix API error');

  const element = response.data.rows[0]?.elements[0];
  if (element?.status !== 'OK') return { distance: '—', duration: '—', distanceValue: 0 };

  return {
    distance: element.distance.text,
    distanceValue: element.distance.value / 1000, // km
    duration: element.duration.text,
    durationValue: element.duration.value, // seconds
  };
};

/**
 * Autocomplete address suggestions
 */
const autocompleteAddress = async (input, sessionToken = null) => {
  if (!MAPS_API_KEY) return [];

  const params = { input, key: MAPS_API_KEY, components: 'country:in' };
  if (sessionToken) params.sessiontoken = sessionToken;

  const response = await axios.get(`${BASE_URL}/place/autocomplete/json`, {
    params,
    timeout: 5000,
  });

  return (response.data.predictions || []).map((p) => ({
    description: p.description,
    placeId: p.place_id,
    mainText: p.structured_formatting?.main_text,
    secondaryText: p.structured_formatting?.secondary_text,
  }));
};

module.exports = {
  geocodeAddress,
  reverseGeocode,
  calculateDistance,
  getDistanceMatrix,
  autocompleteAddress,
};
