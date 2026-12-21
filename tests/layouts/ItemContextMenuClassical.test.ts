/**
 * A classical library track's menu leads to its composer, work and performers.
 */
import { ContextMenuItemId } from "@/helpers/context_menu_item";
import { getContextMenuItems } from "@/layouts/default/ItemContextMenu.vue";
import {
  ArtistRole,
  MediaType,
  type Scope,
  type Track,
} from "@/plugins/api/interfaces";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { itemMapping } from "../fixtures/itemMapping";
import { providerMapping } from "../fixtures/providerMapping";
import { credit } from "../fixtures/recording";
import { BUILTIN_ROLE_SCOPES, scopeChecker } from "../fixtures/scopes";
import { track } from "../fixtures/track";

const { apiMock, hasScope } = vi.hoisted(() => ({
  apiMock: {
    providers: {
      "test_provider--1": { available: true, supported_features: [] },
    } as Record<string, unknown>,
    getProvider: vi.fn(),
    getLibraryItem: vi.fn(),
    getTrack: vi.fn<() => Promise<Track | undefined>>(async () => undefined),
    sendCommand: vi.fn(),
    players: {},
    state: { value: "initialized" },
  },
  hasScope: vi.fn<(scope: Scope) => boolean>(),
}));

vi.mock("@/plugins/api", () => ({
  default: apiMock,
  api: apiMock,
  ConnectionState: { INITIALIZED: "initialized" },
}));
vi.mock("@/plugins/store", () => ({
  store: { enabledPlugins: new Set<string>() },
}));
vi.mock("@/plugins/auth", () => ({
  authManager: { hasScope },
}));
vi.mock("@/plugins/eventbus", () => ({
  eventbus: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
}));
vi.mock("@/plugins/i18n", () => ({ $t: (key: string) => key }));

const CLASSICAL_IDS = [
  ContextMenuItemId.GOTO_COMPOSER,
  ContextMenuItemId.GOTO_WORK,
  ContextMenuItemId.GOTO_PERFORMER,
];

// a library track as lists send it, without credits
const listedTrack = track({
  provider_mappings: [providerMapping({ in_library: true })],
  is_classical: true,
});

// the same track in full, as the server sends it on its own
const fullTrack = track({
  ...listedTrack,
  work: itemMapping({ item_id: "w1", name: "Symphony No. 5" }),
  credits: [
    credit("c1", "Beethoven", ArtistRole.COMPOSER),
    credit("p1", "Karajan", ArtistRole.CONDUCTOR),
  ],
});

async function classicalIds(
  item: Track,
  options?: { withoutClassicalEntries?: boolean },
) {
  apiMock.getLibraryItem.mockResolvedValue(item);
  return (await getContextMenuItems([item], undefined, options))
    .map((entry) => entry.id)
    .filter((id) => id !== undefined && CLASSICAL_IDS.includes(id));
}

beforeEach(() => {
  vi.clearAllMocks();
  hasScope.mockImplementation(scopeChecker(BUILTIN_ROLE_SCOPES.user));
  apiMock.getProvider.mockReturnValue({ supported_features: [] });
  apiMock.getTrack.mockResolvedValue(fullTrack);
});

describe("item context menu classical entries", () => {
  it("lead to the composer, the work and the performer of a classical track", async () => {
    expect(await classicalIds(fullTrack)).toEqual(CLASSICAL_IDS);
    expect(apiMock.getTrack).not.toHaveBeenCalled();
  });

  it("fetch the full track when the listed one has no credits", async () => {
    expect(await classicalIds(listedTrack)).toEqual(CLASSICAL_IDS);
    expect(apiMock.getTrack).toHaveBeenCalledOnce();
  });

  it("leave a track that is not classical as it is, without fetching it", async () => {
    const otherTrack = track({ ...listedTrack, is_classical: false });

    expect(await classicalIds(otherTrack)).toEqual([]);
    expect(apiMock.getTrack).not.toHaveBeenCalled();
  });

  it("leave the menu as it is when the track cannot be fetched", async () => {
    apiMock.getTrack.mockRejectedValue(new Error("offline"));

    expect(await classicalIds(listedTrack)).toEqual([]);
  });

  it("are left out when the caller adds its own", async () => {
    expect(
      await classicalIds(fullTrack, { withoutClassicalEntries: true }),
    ).toEqual([]);
  });
});
