import nock from 'nock';
import request from 'supertest';
import { expect } from 'chai';
import { app } from '../server.mjs';

const HOST = 'https://web.socem.plymouth.ac.uk';
const BASE = '/COMP2005/photographic-gallery-webservice';

describe('Integration: server.mjs endpoints', () => {
  afterEach(() => nock.cleanAll());

  describe('F1: GET /api/v1/artists/:id/photos', () => {
    it('200 + filtered photos when they exist', async () => {
      nock(HOST).get(`${BASE}/photo`).reply(200, [
        { id:1, memberID:2 },
        { id:2, memberID:3 }
      ]);

      const res = await request(app)
        .get('/api/v1/artists/2/photos')
        .expect(200);

      expect(res.body).to.deep.equal([{ id:1, memberID:2 }]);
    });

    it('400 on non-numeric id', () =>
      request(app).get('/api/v1/artists/abc/photos').expect(400)
    );
  });

  describe('F2: GET /api/v1/photos?minRating=4', () => {
    it('200 + photos whose ratings > minRating', async () => {
      nock(HOST).get(`${BASE}/photo`).reply(200, [
        { id:10 }, { id:20 }
      ]);
      nock(HOST).get(`${BASE}/rating`).reply(200, [
        { photoID:10, ratingValue:5 },
        { photoID:20, ratingValue:3 }
      ]);

      const res = await request(app)
        .get('/api/v1/photos?minRating=4')
        .expect(200);

      expect(res.body).to.deep.equal([{ id:10 }]);
    });
  });

  describe('F3: GET /api/v1/ratings/peak-day', () => {
    it('200 + day/count when ratings exist', async () => {
      const dates = [
        '2023-07-02T00:00:00', // Sunday
        '2023-07-03T00:00:00', // Monday
        '2023-07-03T12:00:00'  // Monday
      ];
      nock(HOST).get(`${BASE}/rating`).reply(200,
        dates.map(d => ({ ratingDate: d }))
      );

      const res = await request(app)
        .get('/api/v1/ratings/peak-day')
        .expect(200);

      expect(res.body).to.eql({ day:'Monday', count:2 });
    });

    it('returns null when no ratings', async () => {
      nock(HOST).get(`${BASE}/rating`).reply(200, []);
      const res = await request(app)
        .get('/api/v1/ratings/peak-day')
        .expect(200);

      expect(res.body).to.equal(null);
    });
  });

  describe('F4: GET /api/v1/artists/:id/average-rating', () => {
    it('200 + average/count for an artist', async () => {
      nock(HOST).get(`${BASE}/photo`).reply(200, [
        { id:100, memberID:5 }, { id:200, memberID:5 }, { id:300, memberID:6 }
      ]);
      nock(HOST).get(`${BASE}/rating`).reply(200, [
        { photoID:100, ratingValue:4 },
        { photoID:200, ratingValue:5 },
        { photoID:300, ratingValue:1 }
      ]);

      const res = await request(app)
        .get('/api/v1/artists/5/average-rating')
        .expect(200);

      expect(res.body).to.deep.equal({
        average: 4.50,
        count: 2
      });
    });

    it('400 on invalid id', () =>
      request(app).get('/api/v1/artists/NaN/average-rating').expect(400)
    );
  });
});
