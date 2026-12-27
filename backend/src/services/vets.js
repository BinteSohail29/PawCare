'use strict';
/**
 * Vet directory with proximity search.
 *
 * A bounding box narrows candidates using the (lat,lng) index, then exact
 * great-circle distance is computed and the box's corner bias is removed by
 * filtering on true distance. Cheap, and correct outside the poles.
 */
const { all, get, run, insert } = require('../db');
const config = require('../config');
const { ApiError } = require('../utils/http');

const EARTH_KM = 6371.0088;
const toRad = (d) => (d * Math.PI) / 180;

function haversineKm(lat1, lng1, lat2, lng2) {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(a));
}

function shape(v, distanceKm) {
  const out = {
    id: v.id,
    name: v.name,
    clinic_type: v.clinic_type,
    address: v.address,
    city: v.city,
    region: v.region,
    country: v.country,
    phone: v.phone,
    whatsapp: v.whatsapp,
    email: v.email,
    location: { lat: v.lat, lng: v.lng },
    open_24h: !!v.open_24h,
    treats_large_animals: !!v.treats_large_animals,
    is_verified: !!v.is_verified,
    notes: v.notes,
    // Ready-made links so the page can keep its existing map behaviour.
    map_links: {
      google: `https://www.google.com/maps/search/?api=1&query=${v.lat},${v.lng}`,
      osm: `https://www.openstreetmap.org/?mlat=${v.lat}&mlon=${v.lng}#map=16/${v.lat}/${v.lng}`,
    },
  };
  if (distanceKm !== undefined) out.distance_km = Number(distanceKm.toFixed(2));
  return out;
}

/**
 * Nearby search. Without coordinates it degrades to a plain filtered list,
 * which is what the page's "search without location" path needs.
 */
async function search({ lat, lng, radiusKm, city, type, open24h, largeAnimals, limit = 20 }) {
  const hasPoint = Number.isFinite(lat) && Number.isFinite(lng);
  const radius = Math.min(
    config.vets.maxRadiusKm,
    Number.isFinite(radiusKm) ? radiusKm : config.vets.defaultRadiusKm
  );

  const where = ['is_active = 1'];
  const params = [];

  if (city)         { where.push('lower(city) = ?');            params.push(String(city).toLowerCase()); }
  if (type)         { where.push('clinic_type = ?');            params.push(type); }
  if (open24h)      { where.push('open_24h = 1'); }
  if (largeAnimals) { where.push('treats_large_animals = 1'); }

  if (hasPoint) {
    // Latitude degrees are ~111 km everywhere; longitude degrees shrink with
    // latitude, guarded so the divisor never collapses near the poles.
    const dLat = radius / 111.0;
    const dLng = radius / Math.max(1e-6, 111.0 * Math.cos(toRad(lat)));
    where.push('lat BETWEEN ? AND ?', 'lng BETWEEN ? AND ?');
    params.push(lat - dLat, lat + dLat, lng - dLng, lng + dLng);
  }

  const rows = await all(
    `SELECT * FROM vets WHERE ${where.join(' AND ')} LIMIT 500`,
    params
  );

  if (!hasPoint) {
    return {
      items: rows.slice(0, limit).map((v) => shape(v)),
      total: rows.length,
      origin: null,
      radius_km: null,
    };
  }

  const withDistance = rows
    .map((v) => ({ v, d: haversineKm(lat, lng, v.lat, v.lng) }))
    .filter((x) => x.d <= radius)
    .sort((a, b) => a.d - b.d);

  return {
    items: withDistance.slice(0, limit).map((x) => shape(x.v, x.d)),
    total: withDistance.length,
    origin: { lat, lng },
    radius_km: radius,
    nearest_km: withDistance.length ? Number(withDistance[0].d.toFixed(2)) : null,
  };
}

async function byId(id) {
  const v = await get('SELECT * FROM vets WHERE id = ? AND is_active = 1', [id]);
  if (!v) throw ApiError.notFound(`No vet with id ${id}`);
  return shape(v);
}

async function create(data) {
  const id = await insert(
    `INSERT INTO vets (name, clinic_type, address, city, region, country, phone,
                       whatsapp, email, lat, lng, open_24h, treats_large_animals,
                       is_verified, notes)
     VALUES (@name,@clinic_type,@address,@city,@region,@country,@phone,
             @whatsapp,@email,@lat,@lng,@open_24h,@treats_large_animals,
             @is_verified,@notes)`,
    {
      address: null, city: null, region: null, country: 'PK', phone: null,
      whatsapp: null, email: null, open_24h: 0, treats_large_animals: 0,
      is_verified: 0, notes: null, clinic_type: 'clinic',
      ...data,
    }
  );
  return await byId(id);
}

async function update(id, data) {
  const existing = await get('SELECT * FROM vets WHERE id = ?', [id]);
  if (!existing) throw ApiError.notFound(`No vet with id ${id}`);

  const fields = Object.keys(data).filter((k) => k !== 'id');
  if (!fields.length) return shape(existing);

  await run(
    `UPDATE vets SET ${fields.map((f) => `${f} = @${f}`).join(', ')},
       updated_at = pc_now()
     WHERE id = @id`,
    { ...data, id }
  );
  return await byId(id);
}

/** Soft delete — the row stays for audit purposes. */
async function deactivate(id) {
  const info = await run('UPDATE vets SET is_active = 0 WHERE id = ?', [id]);
  if (!info.changes) throw ApiError.notFound(`No vet with id ${id}`);
  return { id, is_active: false };
}

module.exports = { search, byId, create, update, deactivate, haversineKm };
