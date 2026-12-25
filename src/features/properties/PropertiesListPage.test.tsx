import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PropertiesListPage from './PropertiesListPage';

const {
  listPropertiesMock,
  listTypesMock,
  createPropertyMock,
  geocodePropertyMock,
  listLocationsMock,
  createLocationMock,
  geocodeLocationMock,
} = vi.hoisted(() => ({
  listPropertiesMock: vi.fn(),
  listTypesMock: vi.fn(),
  createPropertyMock: vi.fn(),
  geocodePropertyMock: vi.fn(),
  listLocationsMock: vi.fn(),
  createLocationMock: vi.fn(),
  geocodeLocationMock: vi.fn(),
}));

vi.mock('@/services/properties.api', () => ({
  propertiesApi: {
    list: listPropertiesMock,
    listTypes: listTypesMock,
    create: createPropertyMock,
    update: vi.fn(),
    archive: vi.fn(),
    activate: vi.fn(),
    geocodeProperty: geocodePropertyMock,
    listLocationsWithArchived: listLocationsMock,
    createLocation: createLocationMock,
    updateLocation: vi.fn(),
    archiveLocation: vi.fn(),
    activateLocation: vi.fn(),
    permanentlyDeleteLocation: vi.fn(),
    geocodeLocation: geocodeLocationMock,
  },
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

describe('PropertiesListPage', () => {
  beforeEach(() => {
    listPropertiesMock.mockReset().mockResolvedValue({
      success: true,
      data: [],
      meta: { pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } },
    });
    listTypesMock.mockReset().mockResolvedValue({
      success: true,
      data: [{ id: 'type-id', label: 'Villa', isActive: true }],
    });
    createPropertyMock.mockReset().mockResolvedValue({
      id: 'property-id',
      reference: 'BIEN-01',
      name: 'Villa Boumoussa',
      propertyTypeId: 'type-id',
      address: '12 rue des Oliviers, Tunis',
      isActive: true,
    });
    geocodePropertyMock.mockReset().mockResolvedValue({
      id: 'property-id',
      latitude: 36.8065,
      longitude: 10.1815,
      geocodedAt: '2026-12-21T00:00:00.000Z',
      geocodedAddress: '12 rue des Oliviers, Tunis',
    });
    listLocationsMock.mockReset().mockResolvedValue({
      success: true,
      data: [],
      meta: { pagination: { page: 1, limit: 100, total: 0, totalPages: 0 } },
    });
    createLocationMock.mockReset().mockResolvedValue({
      id: 'location-id',
      propertyId: 'property-id',
      parentId: null,
      name: 'Jardin',
      isActive: true,
    });
    geocodeLocationMock.mockReset().mockResolvedValue({
      locationId: 'location-id',
      latitude: 36.8065,
      longitude: 10.1815,
      source: 'INHERITED',
      persisted: false,
      resolvedAddress: '12 rue des Oliviers, Tunis',
    });
  });

  it('geocodes a newly created bien and previews location geocoding', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <PropertiesListPage />
      </QueryClientProvider>
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter un bien' }));
    fireEvent.change(screen.getByLabelText('Référence'), { target: { value: 'bien-01' } });
    fireEvent.change(screen.getByLabelText('Nom'), { target: { value: 'Villa Boumoussa' } });
    fireEvent.change(screen.getByLabelText('Type de bien'), { target: { value: 'type-id' } });
    fireEvent.change(screen.getByLabelText('Adresse'), {
      target: { value: '12 rue des Oliviers, Tunis' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() =>
      expect(createPropertyMock).toHaveBeenCalledWith({
        reference: 'BIEN-01',
        name: 'Villa Boumoussa',
        propertyTypeId: 'type-id',
        address: '12 rue des Oliviers, Tunis',
        isActive: true,
      })
    );
    await waitFor(() => expect(geocodePropertyMock).toHaveBeenCalledWith('property-id'));
    expect(await screen.findByRole('heading', { name: 'Modifier le bien' })).toBeInTheDocument();
    expect(screen.getByDisplayValue('36.8065')).toBeInTheDocument();
    expect(screen.getByDisplayValue('10.1815')).toBeInTheDocument();

    const locations = within(screen.getByRole('heading', { name: 'Localisations' }).closest('section')!);
    fireEvent.click(locations.getByRole('button', { name: 'Ajouter une localisation' }));
    fireEvent.change(locations.getByLabelText('Nom'), { target: { value: 'Jardin' } });
    fireEvent.click(locations.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() =>
      expect(createLocationMock).toHaveBeenCalledWith('property-id', {
        name: 'Jardin',
        parentId: null,
        isActive: true,
      })
    );
    await waitFor(() => expect(geocodeLocationMock).toHaveBeenCalledWith('location-id'));
  });
});
