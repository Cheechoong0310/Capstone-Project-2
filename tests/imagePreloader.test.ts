import assert from 'node:assert/strict';
import { getCatalogImagePreloadPlan } from '../src/lib/imagePreloader';

const plan = getCatalogImagePreloadPlan([
  {
    image: 'https://cdn.example.com/thumb-a.jpg',
    images: [
      'https://cdn.example.com/thumb-a.jpg',
      'https://cdn.example.com/detail-a-1.jpg',
      'https://cdn.example.com/detail-a-2.jpg',
    ],
    videos: ['https://cdn.example.com/video-a.mp4'],
  },
  {
    image: 'https://cdn.example.com/thumb-b.jpg',
    images: [
      'https://cdn.example.com/detail-a-1.jpg',
      'https://cdn.example.com/detail-b-1.jpg',
    ],
  },
]);

assert.deepEqual(plan.thumbnailUrls, [
  'https://cdn.example.com/thumb-a.jpg',
  'https://cdn.example.com/thumb-b.jpg',
]);

assert.deepEqual(plan.carouselUrls, [
  'https://cdn.example.com/detail-a-1.jpg',
  'https://cdn.example.com/detail-a-2.jpg',
  'https://cdn.example.com/detail-b-1.jpg',
]);

assert(!plan.thumbnailUrls.some((url) => url.endsWith('.mp4')));
assert(!plan.carouselUrls.some((url) => url.endsWith('.mp4')));
