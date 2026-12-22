import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PartiesListPage from './PartiesListPage';

const {
  listPartiesMock,
  createPartyMock,
  listContactsMock,
  listUsersMock,
  listRelationsMock,
  createRelationMock,
  listPropertiesMock,
  listRolesMock,
} = vi.hoisted(() => ({
  listPartiesMock: vi.fn(),
  createPartyMock: vi.fn(),
  listContactsMock: vi.fn(),
  listUsersMock: vi.fn(),
  listRelationsMock: vi.fn(),
  createRelationMock: vi.fn(),
  listPropertiesMock: vi.fn(),
  listRolesMock: vi.fn(),
}));

vi.mock('@/services/parties.api', () => ({
  partiesApi: {
    list: listPartiesMock,
    create: createPartyMock,
    update: vi.fn(),
    deactivate: vi.fn(),
    archive: vi.fn(),
    activate: vi.fn(),
    permanentDelete: vi.fn(),
    listContacts: listContactsMock,
    createContact: vi.fn(),
    updateContact: vi.fn(),
    deactivateContact: vi.fn(),
    activateContact: vi.fn(),
    listUsers: listUsersMock,
    createUser: vi.fn(),
  },
}));

vi.mock('@/services/propertyParties.api', () => ({
  propertyPartiesApi: {
    list: listRelationsMock,
    get: vi.fn(),
    create: createRelationMock,
    update: vi.fn(),
    archive: vi.fn(),
    activate: vi.fn(),
  },
  propertyPartyRolesApi: {
    list: listRolesMock,
  },
}));

vi.mock('@/services/properties.api', () => ({
  propertiesApi: {
    list: listPropertiesMock,
    get: vi.fn(),
  },
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

describe('PartiesListPage', () => {
  beforeEach(() => {
    listPartiesMock.mockReset().mockResolvedValue({
      success: true,
      data: [],
      meta: { pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } },
    });
    createPartyMock.mockReset().mockResolvedValue({
      success: true,
      data: { id: 'party-id' },
    });
    listContactsMock.mockReset().mockResolvedValue([]);
    listUsersMock.mockReset().mockResolvedValue({
      success: true,
      data: [],
      meta: { pagination: { page: 1, limit: 100, total: 0, totalPages: 0 } },
    });
    listRelationsMock.mockReset().mockResolvedValue({
      success: true,
      data: [],
      meta: { pagination: { page: 1, limit: 100, total: 0, totalPages: 0 } },
    });
    createRelationMock.mockReset().mockResolvedValue({ id: 'relation-id' });
    listPropertiesMock.mockReset().mockResolvedValue({
      success: true,
      data: [{ id: 'property-id', reference: 'BIEN-01', name: 'Villa Boumoussa' }],
      meta: { pagination: { page: 1, limit: 8, total: 1, totalPages: 1 } },
    });
    listRolesMock.mockReset().mockResolvedValue({
      success: true,
      data: [{ id: 'role-id', code: 'OWNER', label: 'Propriétaire', isActive: true }],
      meta: { pagination: { page: 1, limit: 100, total: 1, totalPages: 1 } },
    });
  });

  it('creates an organization party from the page', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <PartiesListPage />
      </QueryClientProvider>
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter une partie' }));
    fireEvent.change(screen.getByLabelText('Type'), {
      target: { value: 'ORGANIZATION' },
    });
    fireEvent.change(screen.getByLabelText('Nom affiché'), {
      target: { value: 'Cura Immobilier' },
    });
    fireEvent.change(screen.getByLabelText('E-mail'), {
      target: { value: 'contact@cura.example' },
    });
    fireEvent.change(screen.getByLabelText('Téléphone'), {
      target: { value: '+33123456780' },
    });
    fireEvent.change(screen.getByLabelText('Raison sociale'), {
      target: { value: 'Cura Immobilier SARL' },
    });
    fireEvent.change(screen.getByLabelText('Numéro d’enregistrement'), {
      target: { value: '123456789' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() =>
      expect(createPartyMock).toHaveBeenCalledWith({
        type: 'ORGANIZATION',
        displayName: 'Cura Immobilier',
        email: 'contact@cura.example',
        phone: '+33123456780',
        legalName: 'Cura Immobilier SARL',
        registrationNumber: '123456789',
      })
    );
  });

  it('opens a party and saves selected biens with pagination', async () => {
    listPartiesMock.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'party-id',
          displayName: 'Jardinier Cura',
          email: 'jardinier@cura.example',
          phone: '+33123456780',
          type: 'PERSON',
          status: 'ACTIVE',
        },
      ],
      meta: { pagination: { page: 1, limit: 20, total: 1, totalPages: 1 } },
    });
    listPropertiesMock.mockImplementation(async (params: { page: number; limit: number }) => ({
      success: true,
      data:
        params.page === 2
          ? [{ id: 'property-2', reference: 'BIEN-02', name: 'Villa Deux' }]
          : [{ id: 'property-id', reference: 'BIEN-01', name: 'Villa Boumoussa' }],
      meta: { pagination: { page: params.page, limit: params.limit, total: 9, totalPages: 2 } },
    }));

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <PartiesListPage />
      </QueryClientProvider>
    );

    expect(screen.queryByRole('heading', { name: 'Rôles de relation' })).not.toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Jardinier Cura/ }));

    const dialog = within(await screen.findByRole('dialog', { name: 'Jardinier Cura' }));
    expect(dialog.getByRole('heading', { name: 'Biens' })).toBeInTheDocument();
    expect(await dialog.findByText('BIEN-01 · Villa Boumoussa')).toBeInTheDocument();
    expect(listPropertiesMock).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, limit: 8, isActive: true })
    );
    expect(listRolesMock).toHaveBeenCalledWith(
      expect.objectContaining({ isActive: true, sort: 'code:asc' })
    );

    fireEvent.click(await dialog.findByRole('radio', { name: /Propriétaire/ }));
    fireEvent.click(dialog.getByRole('button', { name: 'Suivant' }));
    expect(await dialog.findByText('BIEN-02 · Villa Deux')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('checkbox', { name: /BIEN-02 · Villa Deux/ }));
    fireEvent.click(dialog.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() =>
      expect(createRelationMock).toHaveBeenCalledWith({
        propertyId: 'property-2',
        partyId: 'party-id',
        roleId: 'role-id',
      })
    );
  });
});
