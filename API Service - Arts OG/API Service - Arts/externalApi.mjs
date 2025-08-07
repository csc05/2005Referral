// externalApi.js
import axios from 'axios';

const BASE = 'https://web.socem.plymouth.ac.uk/COMP2005/photographic-gallery-webservice';

export async function fetchAllPhotos() {
    const response = await axios.get(`${BASE}/photo`);
    return response.data;
}

export async function fetchAllRatings() {
    const response = await axios.get(`${BASE}/rating`);
    return response.data;
}
