const AMAP_KEY = '67d7972baed4c4b8bdedb4c6b657a122';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const { address } = req.query;
    if (!address) return res.status(400).json({error:'缺少地址'});

    // POI search first (more accurate for residential)
    const poiUrl = `https://restapi.amap.com/v3/place/text?key=${AMAP_KEY}&keywords=${encodeURIComponent(address)}&city=上海&citylimit=true&offset=5&page=1&extensions=base`;
    const poiResp = await fetch(poiUrl);
    const poiData = await poiResp.json();

    if (poiData.status === '1' && poiData.pois?.length > 0) {
      const pois = poiData.pois;
      const best = pois.find(p => p.type?.includes('住宅') || p.type?.includes('小区') || p.type?.includes('社区')) || pois[0];
      const [lng, lat] = best.location.split(',');
      return res.status(200).json({ status:'ok', lng, lat, name: best.name });
    }

    // Fallback geocode
    const geoUrl = `https://restapi.amap.com/v3/geocode/geo?key=${AMAP_KEY}&address=${encodeURIComponent(address + ' 上海')}&city=上海`;
    const geoResp = await fetch(geoUrl);
    const geoData = await geoResp.json();

    if (geoData.status === '1' && geoData.geocodes?.length > 0) {
      const [lng, lat] = geoData.geocodes[0].location.split(',');
      return res.status(200).json({ status:'ok', lng, lat, name: address });
    }

    res.status(200).json({ status:'notfound' });
  } catch(err) {
    res.status(500).json({error: err.message});
  }
}
