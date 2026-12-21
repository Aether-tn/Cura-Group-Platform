import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PartiesListPage from './PartiesListPage';

const { listPartiesMock, createPartyMock } = vi.hoisted(() => ({
  listPartiesMock: vi.fn(),
  createPartyMock: vi.fn(),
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
    listContacts: vi.fn(),
    createContact: vi.fn(),
    updateContact: vi.fn(),
    deactivateContact: vi.fn(),
    activateContact: vi.fn(),
    listUsers: vi.fn(),
    createUser: vi.fn(),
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
});
