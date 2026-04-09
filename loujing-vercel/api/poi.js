const AMAP_KEY = '67d7972baed4c4b8bdedb4c6b657a122';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const { lng, lat, radius, page } = req.query;
    if (!lng || !lat) return res.status(400).json({error:'缺少坐标'});
    const p = parseInt(page) || 1;
    const r = parseInt(radius) || 1000;
    const url = `https://restapi.amap.com/v3/place/around?key=${AMAP_KEY}&location=${lng},${lat}&radius=${r}&offset=25&page=${p}&extensions=base&sortrule=distance`;
    const resp = await fetch(url);
    const data = await resp.json();
    res.status(200).json(data);
  } catch(err) {
    res.status(500).json({error: err.message});
  }
}
