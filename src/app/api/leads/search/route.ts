import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const APOLLO_API_KEY = process.env.APOLLO_API_KEY;
const APOLLO_BASE_URL = 'https://api.apollo.io/v1';

export async function POST(request: NextRequest) {
  if (!APOLLO_API_KEY) {
    return NextResponse.json({ error: 'Apollo API key not configured' }, { status: 500 });
  }

  const body = await request.json();
  const { q_organization_domains, person_titles, q_organization_keyword_tags, location } = body;

  try {
    const response = await axios.post(`${APOLLO_BASE_URL}/mixed_people/search`, {
      api_key: APOLLO_API_KEY,
      q_organization_domains,
      person_titles,
      q_organization_keyword_tags,
      person_locations: location ? [location] : undefined,
      page: 1,
      display_mode: 'explorer'
    });

    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error('Apollo API Error:', error.response?.data || error.message);
    return NextResponse.json({ error: 'Failed to fetch leads from Apollo' }, { status: 500 });
  }
}
