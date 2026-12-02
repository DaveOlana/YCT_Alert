import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { EventEmitter } from 'node:events';
import type { QueryResult, QueryResultRow } from 'pg';
import {
  ELIGIBLE_INCIDENTS_CTE,
  PublicIncidentService,
  type PublicIncidentRow,
} from '../src/services/publicIncidentService.js';
import { IncidentStreamService } from '../src/services/incidentStreamService.js';

interface SyntheticIncidentRecord {
  incident_uuid: string;
  public_id: string;
  category_code: PublicIncidentRow['category_code'];
  status: 'PENDING' | 'UNDER_REVIEW' | 'ACTIVE' | 'RESOLVED' | 'REJECTED';
  activated_at: Date | null;
  purged_at: Date | null;
  safe_public_summary: string | null;
  has_non_test_report: boolean;
  resolved_lat: number | null;
  resolved_lon: number | null;
  place_name_snapshot: string | null;
  landmark_description: string | null;
  yct_map_place_id: string | null;
  reported_at: Date;
  updated_at: Date;
}

function createFakeIncidentDb(records: SyntheticIncidentRecord[]) {
  return async <T extends QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<T>> => {
    const eligible = records.filter(
      (r) =>
        (r.status === 'PENDING' || r.status === 'UNDER_REVIEW' || r.status === 'ACTIVE') &&
        r.purged_at === null &&
        r.safe_public_summary !== null &&
        r.safe_public_summary.trim().length > 0 &&
        r.has_non_test_report,
    );

    const isGeoJsonQuery = text.includes('WHERE resolved_lat IS NOT NULL');
    const isDetailQuery = text.includes('WHERE public_id = $1');

    let matched = eligible;
    if (isGeoJsonQuery) {
      matched = matched.filter((r) => r.resolved_lat !== null && r.resolved_lon !== null);
    } else if (isDetailQuery) {
      const publicId = String(params?.[0] ?? '');
      matched = matched.filter((r) => r.public_id === publicId);
    }

    const rows: PublicIncidentRow[] = matched.map((r) => {
      const isVerified = r.status === 'ACTIVE' && r.activated_at !== null;
      return {
        incident_uuid: r.incident_uuid,
        public_id: r.public_id,
        category_code: r.category_code,
        status: r.status as PublicIncidentRow['status'],
        verification_status: isVerified ? 'VERIFIED' : 'UNVERIFIED',
        safe_public_summary: r.safe_public_summary!,
        reported_at: r.reported_at,
        published_at: isVerified ? r.activated_at! : r.reported_at,
        activated_at: isVerified ? r.activated_at : null,
        updated_at: r.updated_at,
        place_name_snapshot: r.place_name_snapshot,
        landmark_description: r.landmark_description,
        yct_map_place_id: r.yct_map_place_id,
        resolved_lat: r.resolved_lat,
        resolved_lon: r.resolved_lon,
      };
    });

    return {
      rows: rows as unknown as T[],
      command: 'SELECT',
      rowCount: rows.length,
      oid: 0,
      fields: [],
    };
  };
}

test('PublicIncidentService immediate visibility, privacy & SSE delivery suite', async (t) => {
  await t.test('ELIGIBLE_INCIDENTS_CTE admits PENDING, UNDER_REVIEW, and ACTIVE while excluding REJECTED/RESOLVED/test/purged', () => {
    assert.match(ELIGIBLE_INCIDENTS_CTE, /i\.status IN \('PENDING', 'UNDER_REVIEW', 'ACTIVE'\)/);
    assert.match(ELIGIBLE_INCIDENTS_CTE, /WHEN i\.status = 'ACTIVE' AND i\.activated_at IS NOT NULL THEN 'VERIFIED'::text/);
    assert.match(ELIGIBLE_INCIDENTS_CTE, /r_legit\.is_test\s*=\s*FALSE/);
    assert.match(ELIGIBLE_INCIDENTS_CTE, /i\.purged_at\s+IS\s+NULL/);
  });

  const now = new Date('2026-12-02T19:35:26.740Z');
  const earlier = new Date('2026-12-02T19:34:39.130Z');
  const dataset: SyntheticIncidentRecord[] = [
    {
      incident_uuid: '00000000-0000-4000-8000-000000000001',
      public_id: 'inc_active_verified',
      category_code: 'FIRE_OR_SMOKE',
      status: 'ACTIVE',
      activated_at: now,
      purged_at: null,
      safe_public_summary: 'Verified smoke near Food Tech New Building.',
      has_non_test_report: true,
      resolved_lat: 6.517573,
      resolved_lon: 3.375797,
      place_name_snapshot: 'Food Tech New Building',
      landmark_description: null,
      yct_map_place_id: '50c80584-26f5-4372-8639-bc434d4bad52',
      reported_at: earlier,
      updated_at: now,
    },
    {
      incident_uuid: '00000000-0000-4000-8000-000000000002',
      public_id: 'inc_pending_immediate',
      category_code: 'SECURITY_INCIDENT',
      status: 'PENDING',
      activated_at: null,
      purged_at: null,
      safe_public_summary: 'Newly submitted pending safety report.',
      has_non_test_report: true,
      resolved_lat: 6.518,
      resolved_lon: 3.374,
      place_name_snapshot: 'Admin Block',
      landmark_description: null,
      yct_map_place_id: null,
      reported_at: earlier,
      updated_at: earlier,
    },
    {
      incident_uuid: '00000000-0000-4000-8000-000000000003',
      public_id: 'inc_under_review_visible',
      category_code: 'PHYSICAL_HAZARD',
      status: 'UNDER_REVIEW',
      activated_at: null,
      purged_at: null,
      safe_public_summary: 'Downed cable being reviewed by safety team.',
      has_non_test_report: true,
      resolved_lat: 6.5182,
      resolved_lon: 3.3742,
      place_name_snapshot: 'Library',
      landmark_description: null,
      yct_map_place_id: null,
      reported_at: earlier,
      updated_at: now,
    },
    {
      incident_uuid: '00000000-0000-4000-8000-000000000004',
      public_id: 'inc_rejected_hidden',
      category_code: 'OTHER_URGENT',
      status: 'REJECTED',
      activated_at: null,
      purged_at: null,
      safe_public_summary: 'Rejected spam report.',
      has_non_test_report: true,
      resolved_lat: 6.5183,
      resolved_lon: 3.3743,
      place_name_snapshot: 'Gate',
      landmark_description: null,
      yct_map_place_id: null,
      reported_at: now,
      updated_at: now,
    },
    {
      incident_uuid: '00000000-0000-4000-8000-000000000005',
      public_id: 'inc_resolved_hidden',
      category_code: 'MEDICAL_EMERGENCY',
      status: 'RESOLVED',
      activated_at: now,
      purged_at: null,
      safe_public_summary: 'Resolved medical call.',
      has_non_test_report: true,
      resolved_lat: 6.5184,
      resolved_lon: 3.3744,
      place_name_snapshot: 'Medical Centre',
      landmark_description: null,
      yct_map_place_id: null,
      reported_at: now,
      updated_at: now,
    },
    {
      incident_uuid: '00000000-0000-4000-8000-000000000006',
      public_id: 'inc_test_only',
      category_code: 'FIRE_OR_SMOKE',
      status: 'ACTIVE',
      activated_at: now,
      purged_at: null,
      safe_public_summary: 'Test-only report.',
      has_non_test_report: false,
      resolved_lat: 6.5185,
      resolved_lon: 3.3745,
      place_name_snapshot: 'Test Building',
      landmark_description: null,
      yct_map_place_id: null,
      reported_at: now,
      updated_at: now,
    },
    {
      incident_uuid: '00000000-0000-4000-8000-000000000007',
      public_id: 'inc_pending_no_coords',
      category_code: 'SECURITY_INCIDENT',
      status: 'PENDING',
      activated_at: null,
      purged_at: null,
      safe_public_summary: 'Text-only pending report without coordinates.',
      has_non_test_report: true,
      resolved_lat: null,
      resolved_lon: null,
      place_name_snapshot: null,
      landmark_description: 'Near hostel gate',
      yct_map_place_id: null,
      reported_at: earlier,
      updated_at: earlier,
    },
  ];

  const service = new PublicIncidentService(createFakeIncidentDb(dataset));

  await t.test('PENDING and UNDER_REVIEW appear immediately as UNVERIFIED; ACTIVE appears as VERIFIED; REJECTED/RESOLVED/test/no-coords excluded from GeoJSON', async () => {
    const geojson = await service.getActiveIncidentsGeoJSON();
    assert.equal(geojson.type, 'FeatureCollection');
    assert.equal(geojson.features.length, 3);

    const byId = new Map(geojson.features.map((f) => [f.id, f]));
    assert.equal(byId.get('inc_active_verified')?.properties.verification_status, 'VERIFIED');
    assert.equal(byId.get('inc_pending_immediate')?.properties.verification_status, 'UNVERIFIED');
    assert.equal(byId.get('inc_under_review_visible')?.properties.verification_status, 'UNVERIFIED');
    assert.equal(byId.has('inc_rejected_hidden'), false);
    assert.equal(byId.has('inc_resolved_hidden'), false);
    assert.equal(byId.has('inc_test_only'), false);
    assert.equal(byId.has('inc_pending_no_coords'), false);

    // Ensure private keys are never leaked
    for (const f of geojson.features) {
      assert.deepEqual(
        Object.keys(f.properties).sort(),
        [
          'category',
          'place_name',
          'public_id',
          'public_photo_url',
          'published_at',
          'status',
          'summary',
          'updated_at',
          'verification_status',
        ],
      );
    }
  });

  await t.test('Public detail endpoint enforces identical eligibility and exposes zero private fields', async () => {
    const pendingDetail = await service.getPublicIncidentDetail('inc_pending_immediate');
    assert.ok(pendingDetail);
    assert.equal(pendingDetail.verification_status, 'UNVERIFIED');
    assert.equal(pendingDetail.timestamps.activated_at, null);

    const activeDetail = await service.getPublicIncidentDetail('inc_active_verified');
    assert.ok(activeDetail);
    assert.equal(activeDetail.verification_status, 'VERIFIED');
    assert.ok(activeDetail.timestamps.activated_at);

    for (const hiddenId of ['inc_rejected_hidden', 'inc_resolved_hidden', 'inc_test_only']) {
      const hidden = await service.getPublicIncidentDetail(hiddenId);
      assert.equal(hidden, null, `${hiddenId} must not be returned by detail endpoint`);
    }
  });

  await t.test('IncidentStreamService streams initial handshake and broadcasts create/verify/remove events immediately', () => {
    const stream = new IncidentStreamService();
    const req = new EventEmitter() as unknown as http.IncomingMessage;
    const chunks: string[] = [];
    let statusCode = 0;
    let headers: Record<string, string> = {};

    const fakeRes = new EventEmitter() as unknown as http.ServerResponse;
    Object.assign(fakeRes, {
      writableEnded: false,
      destroyed: false,
      writeHead(code: number, hdrs: Record<string, string>) {
        statusCode = code;
        headers = hdrs;
        return this;
      },
      flushHeaders() {},
      write(chunk: string) {
        chunks.push(chunk);
        return true;
      },
      end() {
        (this as unknown as { writableEnded: boolean }).writableEnded = true;
      },
    });

    const subscribed = stream.subscribe(req, fakeRes, 'https://yct-map.onrender.com');
    assert.equal(subscribed, true);
    assert.equal(statusCode, 200);
    assert.equal(headers['Content-Type'], 'text/event-stream; charset=utf-8');
    assert.equal(headers['Access-Control-Allow-Origin'], 'https://yct-map.onrender.com');
    assert.equal(stream.getClientCount(), 1);
    assert.match(chunks[0], /^event: connected\n/);

    const count1 = stream.broadcast('incident_created', { reason: 'REPORT_SUBMITTED', public_id: null });
    assert.equal(count1, 1);
    assert.match(chunks[1], /^event: incident_created\ndata: /);

    const count2 = stream.broadcast('incident_removed', { reason: 'REJECTED', public_id: 'inc_123' });
    assert.equal(count2, 1);
    assert.match(chunks[2], /^event: incident_removed\ndata: .*"public_id":"inc_123"/);

    req.emit('close');
    assert.equal(stream.getClientCount(), 0);
    stream.closeAll();
  });
});
