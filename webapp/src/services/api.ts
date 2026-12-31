import type {
  AdminReport,
  BoardSort,
  Contribution,
  CreateContributionRequest,
  DeployVersion,
  ListContributionsResponse,
  ModerationDecision,
  ReactionKind,
  ReportReason,
  Statistics,
} from '@shared/types';
import { apiBaseUrl, apiMode } from './config';
import {
  ApiRequestError,
  mockCreate,
  mockList,
  mockModerate,
  mockPreviewRemoval,
  mockReact,
  mockRemoveNote,
  mockReport,
  mockReports,
  mockStatistics,
  mockVisit,
} from './mock-api';

export { ApiRequestError };

let adminToken: string | null = null;

export function setAdminToken(token: string | null): void {
  adminToken = token;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const base = apiBaseUrl();
  if (!base) throw new ApiRequestError(500, 'missing_api', 'The board API is not configured.');
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json');
  if (adminToken) headers.set('authorization', `Bearer ${adminToken}`);
  const response = await fetch(`${base}${path}`, { ...init, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiRequestError(response.status, data.code || 'request_failed', data.error || 'The board could not finish that request.');
  }
  return data as T;
}

export async function listContributions(sort: BoardSort, cursor?: string): Promise<ListContributionsResponse> {
  if (apiMode() === 'mock') return mockList(sort, cursor);
  const params = new URLSearchParams({ sort });
  if (cursor) params.set('cursor', cursor);
  return request(`/contributions?${params.toString()}`);
}

export async function createContribution(body: CreateContributionRequest): Promise<Contribution> {
  if (apiMode() === 'mock') return mockCreate(body);
  const data = await request<{ contribution: Contribution }>('/contributions', { method: 'POST', body: JSON.stringify(body) });
  return data.contribution;
}

export async function reactToContribution(id: string, kind: ReactionKind): Promise<Contribution> {
  if (apiMode() === 'mock') return mockReact(id, kind);
  const data = await request<{ contribution: Contribution }>(`/contributions/${id}/reactions`, { method: 'POST', body: JSON.stringify({ kind }) });
  return data.contribution;
}

export async function reportContribution(id: string, reason: ReportReason, detail?: string): Promise<void> {
  if (apiMode() === 'mock') return mockReport(id, reason, detail);
  await request(`/contributions/${id}/reports`, { method: 'POST', body: JSON.stringify({ reason, detail }) });
}

export async function loadStatistics(): Promise<Statistics> {
  if (apiMode() === 'mock') return mockStatistics();
  return request('/statistics');
}

export async function loadBackendVersion(): Promise<DeployVersion> {
  return request('/version');
}

export async function recordVisit(): Promise<Statistics> {
  if (apiMode() === 'mock') return mockVisit();
  const data = await request<{ statistics: Statistics }>('/statistics/visits', { method: 'POST', body: '{}' });
  return data.statistics;
}

export async function listReports(): Promise<AdminReport[]> {
  if (apiMode() === 'mock') return mockReports();
  const data = await request<{ items: AdminReport[] }>('/admin/reports');
  return data.items;
}

export async function moderateContribution(id: string, decision: ModerationDecision): Promise<Contribution> {
  if (apiMode() === 'mock') return mockModerate(id, decision);
  const data = await request<{ contribution: Contribution }>(`/admin/contributions/${id}/decision`, {
    method: 'POST',
    body: JSON.stringify({ decision }),
  });
  return data.contribution;
}

export async function previewRemoval(id: string, token: string): Promise<Contribution> {
  if (apiMode() === 'mock') return mockPreviewRemoval(id, token);
  const params = new URLSearchParams({ token });
  const data = await request<{ contribution: Contribution }>(`/contributions/${id}/removal?${params.toString()}`);
  return data.contribution;
}

export async function removeNote(id: string, token: string): Promise<Contribution> {
  if (apiMode() === 'mock') return mockRemoveNote(id, token);
  const data = await request<{ contribution: Contribution }>(`/contributions/${id}/removal`, {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
  return data.contribution;
}
