import type { BridgeCore, Listener } from '../types';

type SpaceListResult = {
  activeSpaceId?: string;
  spaces?: Array<{
    id: string;
    name: string;
    createdAt?: string;
    updatedAt?: string;
    automationPausedAt?: string | null;
  }>;
};

export type SpaceAutomationRunningTask = {
  executionId?: string;
  definitionId?: string;
  title?: string;
  status?: string;
  startedAt?: string | null;
};

export type SpaceAutomationStatus = {
  paused: boolean;
  pausedAt?: string | null;
  heldCount: number;
  running: SpaceAutomationRunningTask[];
};

export function normalizeSpaceAutomationStatus(value: unknown): SpaceAutomationStatus {
  const raw = (value && typeof value === 'object') ? value as Record<string, unknown> : {};
  const running = Array.isArray(raw.running)
    ? (raw.running as SpaceAutomationRunningTask[]).filter((task) => task && typeof task === 'object')
    : [];
  return {
    paused: raw.paused === true,
    pausedAt: typeof raw.pausedAt === 'string' ? raw.pausedAt : null,
    heldCount: typeof raw.heldCount === 'number' ? raw.heldCount : 0,
    running,
  };
}

export function createSpacesBridge(core: BridgeCore) {
  return {
    spaces: {
      list: () => core.invokeCommandGuarded<SpaceListResult>(
        'spaces_list',
        undefined,
        {
          timeoutMs: 2200,
          fallbackChannel: 'spaces:list',
          normalize: (value) => {
            const raw = (value && typeof value === 'object') ? value as {
              activeSpaceId?: unknown;
              spaces?: unknown;
            } : {};
            return {
              activeSpaceId: typeof raw.activeSpaceId === 'string' ? raw.activeSpaceId : undefined,
              spaces: Array.isArray(raw.spaces) ? raw.spaces as SpaceListResult['spaces'] : undefined,
            };
          },
        },
      ),
      switch: (spaceId: string) => core.invokeChannel('spaces:switch', spaceId),
      create: (payload: { name: string }) => core.invokeChannel('spaces:create', payload),
      rename: (payload: { id: string; name: string }) => core.invokeChannel('spaces:rename', payload),
      delete: (spaceId: string) => core.invokeChannel('spaces:delete', spaceId),
      automationGet: (spaceId?: string) => core.invokeCommandGuarded<SpaceAutomationStatus>(
        'spaces_automation_get',
        spaceId ? { spaceId } : undefined,
        {
          timeoutMs: 2200,
          fallbackChannel: 'spaces:automation-get',
          normalize: normalizeSpaceAutomationStatus,
        },
      ),
      automationSet: (payload: { spaceId?: string; paused: boolean }) => core.invokeCommandGuarded<
        { success?: boolean; spaceId?: string; paused?: boolean; pausedAt?: string | null; error?: string }
      >(
        'spaces_automation_set',
        payload,
        { timeoutMs: 4000, fallbackChannel: 'spaces:automation-set' },
      ),
      onChanged: (listener: Listener) => core.on('space:changed', listener),
      offChanged: (listener: Listener) => core.off('space:changed', listener),
    },
  };
}
