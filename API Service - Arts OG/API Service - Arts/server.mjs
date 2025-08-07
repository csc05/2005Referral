// server.js
import express from 'express';
import cors    from 'cors';
import { fetchAllPhotos, fetchAllRatings } from './externalApi.mjs';

export const app = express();          // <-- export the app
const PORT      = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

const router = express.Router();

// F1
router.get('/artists/:id/photos', async (req, res) => {
  const artistId = Number(req.params.id);
  if (!artistId) return res.status(400).json({ error: 'Invalid artist ID' });
  try {
    const photos = await fetchAllPhotos();
    res.json(photos.filter(p => p.memberID === artistId));
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

// F2
router.get('/photos', async (req, res) => {
  const minRating = Number(req.query.minRating) || 4;
  try {
    const [photos, ratings] = await Promise.all([
      fetchAllPhotos(), fetchAllRatings()
    ]);
    const good = new Set(ratings.filter(r=>r.ratingValue>minRating)
                                .map(r=>r.photoID));
    res.json(photos.filter(p=>good.has(p.id)));
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

// F3
router.get('/ratings/peak-day', async (_req, res) => {
  try {
    const ratings = await fetchAllRatings();
    if (!ratings.length) return res.json(null);

    const counts = ratings.reduce((acc, r) => {
      const d = new Date(r.ratingDate).getDay();
      acc[d] = (acc[d]||0) + 1;
      return acc;
    }, {});

    let winner=0, max=0;
    for (const [day,ct] of Object.entries(counts)) {
      if (ct>max) { winner=Number(day); max=ct; }
    }
    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    res.json({ day: days[winner], count: max });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

// F4
router.get('/artists/:id/average-rating', async (req, res) => {
  const artistId = Number(req.params.id);
  if (!artistId) return res.status(400).json({ error: 'Invalid artist ID' });

  try {
    const [photos, ratings] = await Promise.all([
      fetchAllPhotos(), fetchAllRatings()
    ]);
    const ids = new Set(photos.filter(p=>p.memberID===artistId).map(p=>p.id));
    const vals= ratings.filter(r=>ids.has(r.photoID)).map(r=>r.ratingValue);
    if (!vals.length) return res.json({ average: 0 });

    const avg = vals.reduce((a,b)=>a+b,0)/vals.length;
    res.json({ average: Number(avg.toFixed(2)), count: vals.length });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

app.use('/api/v1', router);

// Always start the HTTP server
    app.listen(PORT, () => {
        console.log(`Server listening on http://localhost:${PORT}/api/v1`);
        });

