import local from './localPhotos.json'
// Free-to-use Unsplash photos, loaded from Unsplash's image CDN.
// `npm run images` saves them into public/food/ so the demo also works offline.
export const PHOTO_IDS = {
  fullThali: '1794468507547-1c193172d3c2',
  steelThali: '1546833999-b9f581a1996d',
  dalThali: '1567337710282-00832b415979',
  greenThali: '1542367592-8849eb950fd8',
  trayThali: '1711153419402-336ee48f2138',
  paneer: '1631452180519-c014fe946bc7',
  vegCurry: '1585937421612-70a008356fbe',
  chicken: '1565557623262-b51c2513a641',
  soya: '1505253758473-96b7015fcd40',
  tikka: '1567188040759-fb8a883dc6d8',
  biryani: '1589302168068-964664d93dc0',
  pulao: '1603133872878-684f208fb84b',
  bowl: '1512621776951-a57141f2eefd',
  sandwich: '1528735602780-2552fd46c7af',
  roll: '1626700051175-6818013e1d4f',
}
export function photoUrl(key, w = 720) {
  if (!PHOTO_IDS[key]) return null
  if (local.includes(key)) return `${import.meta.env.BASE_URL}food/${key}.jpg`
  return `https://images.unsplash.com/photo-${PHOTO_IDS[key]}?w=${w}&q=75&auto=format&fit=crop`
}
