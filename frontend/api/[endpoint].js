import dashboard from './demo-data/product-dashboard.json' with { type: 'json' };
import analytics from './demo-data/dashboard-analytics.json' with { type: 'json' };
import feedback from './demo-data/feedback-inbox.json' with { type: 'json' };

const demoData = {
  'product-dashboard': dashboard,
  'dashboard-analytics': analytics,
  'feedback-inbox': feedback,
};

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');

    return res.status(405).json({
      success: false,
      error_code: 'DEMO_READ_ONLY',
      error: 'Public demo is read-only. Use the local environment for live operations.',
    });
  }

  const { endpoint } = req.query;

  if (!Object.hasOwn(demoData, endpoint)) {
    return res.status(404).json({
      success: false,
      error_code: 'DEMO_ENDPOINT_UNAVAILABLE',
      error: 'This endpoint is unavailable in public demo mode.',
    });
  }

  return res.status(200).json({
    ...demoData[endpoint],
    demo_mode: true,
    data_source: 'demo_snapshot',
  });
}