import nock from 'nock';
import chai, { expect } from 'chai';
import chaiAsPromised from 'chai-as-promised';
import { fetchAllPhotos, fetchAllRatings } from '../externalApi.mjs';

chai.use(chaiAsPromised);

describe('externalApi.mjs', () => {
  const HOST = 'https://web.socem.plymouth.ac.uk';
  const BASE = '/COMP2005/photographic-gallery-webservice';

  afterEach(() => nock.cleanAll());

  it('fetchAllPhotos() should GET /photo and return an array', async () => {
    const fake = [{ id: 1, title: 'X' }, { id: 2, title: 'Y' }];
    nock(HOST).get(`${BASE}/photo`).reply(200, fake);

    const photos = await fetchAllPhotos();
    expect(photos).to.be.an('array').with.length(2);
    expect(photos[0]).to.have.property('title', 'X');
  });

  it('fetchAllRatings() should GET /rating and return an array', async () => {
    const fake = [{ id: 10, ratingValue: 5 }];
    nock(HOST).get(`${BASE}/rating`).reply(200, fake);

    const ratings = await fetchAllRatings();
    expect(ratings).to.be.an('array').with.length(1);
    expect(ratings[0]).to.have.property('ratingValue', 5);
  });

  it('propagates HTTP errors', async () => {
    nock(HOST).get(`${BASE}/photo`).reply(500);
    await expect(fetchAllPhotos()).to.be.rejected;
  });
});
