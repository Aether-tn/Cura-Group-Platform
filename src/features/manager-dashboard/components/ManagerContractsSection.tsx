import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { PlusIcon, DocumentIcon } from '@/components/ui/icons';
import { partiesApi } from '@/services/parties.api';
import { propertiesApi } from '@/services/properties.api';
import { serviceAgreementsApi, type ServiceAgreement } from '@/services/serviceAgreements.api';
import { serviceCatalogApi } from '@/services/serviceCatalog.api';
import { useAuthStore } from '@/app/store';
import { ApiError } from '@/lib/http';
import FormField from '@/components/ui/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

const STATUS_LABELS: Record<ServiceAgreement['status'], string> = {
  DRAFT: 'Brouillon',
  ACTIVE: 'Actif',
  EXPIRED: 'Expiré',
  TERMINATED: 'Résilié',
};

const fieldClass =
  'grid gap-1.5 text-[11px] font-bold tracking-[0.01em] text-[#171717] dark:text-[#f4f4f4]';
const mutedClass = 'm-0 text-[12px] leading-5 text-[#737373] dark:text-[#a3a3a3]';
const errorClass = 'm-0 text-[12px] leading-5 text-[#dc2626]';
const emptyStateClass =
  'm-0 rounded-[14px] border border-dashed border-[#e5e5e5] bg-[#fafafa] px-4 py-6 text-center text-[13px] text-[#737373] dark:border-[#2e2e2e] dark:bg-[#141414] dark:text-[#a3a3a3]';
const choiceRowClass =
  'flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[12px] border px-3 py-2 text-[12px] font-semibold';

function toggleId(ids: string[], id: string, checked: boolean): string[] {
  return checked ? [...ids, id] : ids.filter((currentId) => currentId !== id);
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return 'Une erreur est survenue. Veuillez réessayer.';
}

function todayDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function ManagerContractsSection() {
  const queryClient = useQueryClient();
  const tenantId = useAuthStore((state) => state.tenantId);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedAgreement, setSelectedAgreement] = useState<ServiceAgreement | null>(null);
  const [partyId, setPartyId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(todayDate);
  const [endDate, setEndDate] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [serviceCatalogItemIds, setServiceCatalogItemIds] = useState<string[]>([]);
  const [linkPropertyId, setLinkPropertyId] = useState('');
  const [linkServiceIds, setLinkServiceIds] = useState<string[]>([]);

  const agreementsQuery = useQuery({
    queryKey: ['manager-contracts', tenantId],
    queryFn: () => serviceAgreementsApi.listAll(),
  });
  const partiesQuery = useQuery({
    queryKey: ['manager-contract-parties', tenantId],
    queryFn: () => partiesApi.list({ page: 1, limit: 100, status: 'ACTIVE', sort: 'displayName:asc' }),
    enabled: isCreateOpen,
  });
  const propertiesQuery = useQuery({
    queryKey: ['manager-contract-active-properties', tenantId],
    queryFn: propertiesApi.listActive,
    enabled: isCreateOpen || Boolean(selectedAgreement),
  });
  const servicesQuery = useQuery({
    queryKey: ['manager-contract-catalog', tenantId],
    queryFn: () => serviceCatalogApi.list({ page: 1, limit: 100, sort: 'name:asc' }),
    enabled: isCreateOpen || Boolean(selectedAgreement),
  });
  const agreementPropertiesQuery = useQuery({
    queryKey: ['manager-contract-linked-properties', selectedAgreement?.id],
    queryFn: () => serviceAgreementsApi.listProperties(selectedAgreement!.id),
    enabled: Boolean(selectedAgreement),
  });
  const agreementServicesQuery = useQuery({
    queryKey: ['manager-contract-services', selectedAgreement?.id],
    queryFn: () => serviceAgreementsApi.listServices(selectedAgreement!.id),
    enabled: Boolean(selectedAgreement),
  });

  async function refreshContracts() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['manager-contracts', tenantId] }),
      queryClient.invalidateQueries({ queryKey: ['manager-work-order-service-agreements', tenantId] }),
    ]);
  }

  const createMutation = useMutation({
    mutationFn: async () => {
      const agreement = await serviceAgreementsApi.create({
        partyId,
        title: title.trim(),
        startDate,
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(endDate ? { endDate } : {}),
      });
      await serviceAgreementsApi.addProperty(agreement.id, propertyId);
      for (const serviceCatalogItemId of serviceCatalogItemIds) {
        await serviceAgreementsApi.addService(agreement.id, {
          serviceCatalogItemId,
          quantity: '1',
        });
      }
      return serviceAgreementsApi.activate(agreement.id);
    },
    onSuccess: async (agreement) => {
      setIsCreateOpen(false);
      setPartyId('');
      setTitle('');
      setDescription('');
      setStartDate(todayDate());
      setEndDate('');
      setPropertyId('');
      setServiceCatalogItemIds([]);
      setSelectedAgreement(agreement);
      await refreshContracts();
    },
    onError: async () => {
      await refreshContracts();
    },
  });
  const addPropertyMutation = useMutation({
    mutationFn: () => serviceAgreementsApi.addProperty(selectedAgreement!.id, linkPropertyId),
    onSuccess: async () => {
      setLinkPropertyId('');
      await queryClient.invalidateQueries({
        queryKey: ['manager-contract-linked-properties', selectedAgreement?.id],
      });
      await refreshContracts();
    },
  });
  const addServiceMutation = useMutation({
    mutationFn: async () => {
      for (const serviceCatalogItemId of linkServiceIds) {
        await serviceAgreementsApi.addService(selectedAgreement!.id, {
          serviceCatalogItemId,
          quantity: '1',
        });
      }
    },
    onSuccess: async () => {
      setLinkServiceIds([]);
      await queryClient.invalidateQueries({
        queryKey: ['manager-contract-services', selectedAgreement?.id],
      });
    },
  });
  const activateMutation = useMutation({
    mutationFn: () => serviceAgreementsApi.activate(selectedAgreement!.id),
    onSuccess: async (agreement) => {
      setSelectedAgreement(agreement);
      await refreshContracts();
    },
  });

  function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (serviceCatalogItemIds.length === 0) return;
    createMutation.mutate();
  }

  const agreements = agreementsQuery.data?.data ?? [];
  const parties = partiesQuery.data?.data ?? [];
  const properties = propertiesQuery.data?.data ?? [];
  const catalogServices = (servicesQuery.data?.data ?? []).filter(
    (service) => service.isActive && !service.archivedAt
  );
  const linkedProperties = agreementPropertiesQuery.data ?? [];
  const linkedServices = agreementServicesQuery.data ?? [];
  const linkedPropertyIds = new Set(linkedProperties.map((link) => link.propertyId));
  const availableProperties = properties.filter((property) => !linkedPropertyIds.has(property.id));
  const linkedCatalogIds = new Set(
    linkedServices
      .map((service) => service.serviceCatalogItemId)
      .filter((id): id is string => Boolean(id))
  );
  const linkedServiceCodes = new Set(linkedServices.map((service) => service.serviceCode));
  const availableCatalogServices = catalogServices.filter(
    (service) => !linkedCatalogIds.has(service.id) && !linkedServiceCodes.has(service.code)
  );

  return (
    <>
      <Card as="section" className="p-[22px]">
        <div className="mb-[17px] flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="mb-1.5 block text-[10px] font-[750] tracking-[0.12em] text-[#111111] uppercase dark:text-[#f4f4f4]">
              Contrats de service
            </span>
            <h2 className="m-0 text-lg tracking-[-0.04em]">Liste des contrats</h2>
          </div>
          <Button variant="primary" type="button" onClick={() => setIsCreateOpen(true)}>
            <PlusIcon size={16} aria-hidden="true" />
            Créer un contrat
          </Button>
        </div>
        {agreementsQuery.isPending ? (
          <p className={emptyStateClass} role="status">
            Chargement des contrats…
          </p>
        ) : agreementsQuery.isError ? (
          <p className={errorClass} role="alert">
            {getErrorMessage(agreementsQuery.error)}
          </p>
        ) : agreements.length === 0 ? (
          <p className={emptyStateClass}>
            Aucun contrat. Créez d’abord un bien dans{' '}
            <Link className="font-bold underline" to="/manager/dashboard/properties">
              Biens
            </Link>
            , puis créez un contrat lié à ce bien.
          </p>
        ) : (
          <div className="grid gap-[9px]">
            {agreements.map((agreement) => (
              <Card
                as="article"
                className="flex min-w-0 flex-wrap items-center gap-3 px-4 py-3.5"
                key={agreement.id}
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#f4f4f2] dark:bg-[#2a2a2a]">
                  <DocumentIcon size={16} aria-hidden="true" />
                </span>
                <span className="grid min-w-0 flex-1 gap-1">
                  <strong className="overflow-hidden text-[13px] text-ellipsis whitespace-nowrap">
                    {agreement.title}
                  </strong>
                  <small className="text-[11px] text-[#737373] dark:text-[#a3a3a3]">
                    {agreement.agreementNumber} · {STATUS_LABELS[agreement.status]}
                  </small>
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={() => setSelectedAgreement(agreement)}
                >
                  Voir
                </Button>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {isCreateOpen && (
        <div className="fixed inset-0 z-40 grid place-items-center p-4">
          <Button
            variant="plain"
            className="absolute inset-0 border-0 bg-[rgb(17_17_17_/_52%)]"
            type="button"
            aria-label="Fermer la création du contrat"
            onClick={() => setIsCreateOpen(false)}
          />
          <Card
            as="section"
            className="relative grid max-h-[min(880px,calc(100dvh-32px))] w-[min(100%,640px)] gap-4 overflow-y-auto rounded-[20px] bg-white p-5 dark:bg-[#1a1a1a]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-contract-title"
          >
            <h2 id="create-contract-title" className="m-0 text-[22px] tracking-[-0.04em]">
              Créer un contrat
            </h2>
            <form className="grid gap-3" onSubmit={submitCreate}>
              <FormField className={fieldClass} label="Client">
                <Select
                  required
                  value={partyId}
                  onChange={(event) => setPartyId(event.target.value)}
                  disabled={partiesQuery.isPending}
                >
                  <option value="">
                    {partiesQuery.isPending ? 'Chargement des clients…' : 'Sélectionner un client'}
                  </option>
                  {parties.map((party) => (
                    <option key={party.id} value={party.id}>
                      {party.displayName}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField className={fieldClass} label="Titre">
                <Input
                  required
                  minLength={2}
                  maxLength={150}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Ex. Entretien Villa paradis"
                />
              </FormField>
              <FormField className={fieldClass} label="Description">
                <Textarea
                  maxLength={1000}
                  rows={3}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </FormField>
              <div className="grid grid-cols-2 gap-3 max-[760px]:grid-cols-1">
                <FormField className={fieldClass} label="Date de début">
                  <Input
                    required
                    type="date"
                    value={startDate}
                    onChange={(event) => setStartDate(event.target.value)}
                  />
                </FormField>
                <FormField className={fieldClass} label="Date de fin">
                  <Input
                    type="date"
                    min={startDate}
                    value={endDate}
                    onChange={(event) => setEndDate(event.target.value)}
                  />
                </FormField>
              </div>
              <FormField className={fieldClass} label="Bien">
                <Select
                  required
                  value={propertyId}
                  onChange={(event) => setPropertyId(event.target.value)}
                >
                  <option value="">Sélectionner un bien</option>
                  {properties.map((property) => (
                    <option key={property.id} value={property.id}>
                      {property.reference} — {property.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <fieldset className="m-0 grid gap-2 border-0 p-0">
                <legend className={fieldClass}>Services</legend>
                <p className={mutedClass}>Sélectionnez un ou plusieurs services.</p>
                <div className="grid max-h-52 gap-2 overflow-y-auto">
                  {catalogServices.map((service) => {
                    const selected = serviceCatalogItemIds.includes(service.id);
                    return (
                      <label
                        className={`${choiceRowClass} ${
                          selected
                            ? 'border-[#111111] bg-[#f7f7f5] dark:border-[#f4f4f4] dark:bg-[#242424]'
                            : 'border-[#ececec] bg-[#fafafa] hover:border-[#d4d4d4] dark:border-[#2e2e2e] dark:bg-[#141414]'
                        }`}
                        key={service.id}
                      >
                        <Input
                          type="checkbox"
                          checked={selected}
                          onChange={(event) =>
                            setServiceCatalogItemIds((current) =>
                              toggleId(current, service.id, event.target.checked)
                            )
                          }
                        />
                        <span>
                          {service.name} · {service.code}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              {partiesQuery.isError && (
                <p className={errorClass} role="alert">
                  {getErrorMessage(partiesQuery.error)}
                </p>
              )}
              {parties.length === 0 && !partiesQuery.isPending && !partiesQuery.isError && (
                <p className={mutedClass}>Créez d’abord un client dans Parties.</p>
              )}
              {properties.length === 0 && !propertiesQuery.isPending && !propertiesQuery.isError && (
                <p className={mutedClass}>
                  Créez d’abord un bien dans{' '}
                  <Link className="font-bold underline" to="/manager/dashboard/properties">
                    Biens
                  </Link>
                  .
                </p>
              )}
              {propertiesQuery.isError && (
                <p className={errorClass} role="alert">
                  {getErrorMessage(propertiesQuery.error)}
                </p>
              )}
              {catalogServices.length === 0 && !servicesQuery.isPending && !servicesQuery.isError && (
                <p className={errorClass}>Aucun service actif n’est disponible dans le catalogue.</p>
              )}
              {servicesQuery.isError && (
                <p className={errorClass} role="alert">
                  {getErrorMessage(servicesQuery.error)}
                </p>
              )}
              {createMutation.error && (
                <p className={errorClass} role="alert">
                  {getErrorMessage(createMutation.error)}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="secondary" type="button" onClick={() => setIsCreateOpen(false)}>
                  Fermer
                </Button>
                <Button
                  variant="primary"
                  type="submit"
                  disabled={
                    createMutation.isPending ||
                    parties.length === 0 ||
                    properties.length === 0 ||
                    catalogServices.length === 0 ||
                    serviceCatalogItemIds.length === 0
                  }
                >
                  {createMutation.isPending ? 'Création…' : 'Créer et activer'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {selectedAgreement && (
        <div className="fixed inset-0 z-40 grid place-items-center p-4">
          <Button
            variant="plain"
            className="absolute inset-0 border-0 bg-[rgb(17_17_17_/_52%)]"
            type="button"
            aria-label="Fermer le contrat"
            onClick={() => {
              setSelectedAgreement(null);
              setLinkServiceIds([]);
              setLinkPropertyId('');
            }}
          />
          <Card
            as="section"
            className="relative grid max-h-[min(880px,calc(100dvh-32px))] w-[min(100%,640px)] gap-4 overflow-y-auto rounded-[20px] bg-white p-5 dark:bg-[#1a1a1a]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contract-details-title"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="m-0 text-[11px] text-[#737373]">{selectedAgreement.agreementNumber}</p>
                <h2 id="contract-details-title" className="m-0 text-[22px] tracking-[-0.04em]">
                  {selectedAgreement.title}
                </h2>
                <p className={mutedClass}>{STATUS_LABELS[selectedAgreement.status]}</p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => {
                  setSelectedAgreement(null);
                  setLinkServiceIds([]);
                  setLinkPropertyId('');
                }}
              >
                Fermer
              </Button>
            </div>
            <div className="grid gap-2">
              <h3 className="m-0 text-sm">Biens liés</h3>
              {linkedProperties.length === 0 ? (
                <p className={mutedClass}>Aucun bien lié.</p>
              ) : (
                linkedProperties.map((link) => (
                  <p className={mutedClass} key={link.id}>
                    {link.property.reference} — {link.property.name}
                  </p>
                ))
              )}
              {selectedAgreement.status === 'DRAFT' && (
                <form
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 max-[760px]:grid-cols-1"
                  onSubmit={(event) => {
                    event.preventDefault();
                    addPropertyMutation.mutate();
                  }}
                >
                  <FormField className={fieldClass} label="Ajouter un bien">
                    <Select
                      required
                      value={linkPropertyId}
                      onChange={(event) => setLinkPropertyId(event.target.value)}
                    >
                      <option value="">Sélectionner un bien</option>
                      {availableProperties.map((property) => (
                        <option key={property.id} value={property.id}>
                          {property.reference} — {property.name}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                  <Button variant="secondary" size="sm" type="submit" disabled={addPropertyMutation.isPending}>
                    Ajouter
                  </Button>
                </form>
              )}
            </div>
            <div className="grid gap-2">
              <h3 className="m-0 text-sm">Services</h3>
              {linkedServices.length === 0 ? (
                <p className={mutedClass}>Aucun service.</p>
              ) : (
                linkedServices.map((service) => (
                  <p className={mutedClass} key={service.id}>
                    {service.serviceName} · {service.serviceCode}
                  </p>
                ))
              )}
              {selectedAgreement.status === 'DRAFT' && (
                <form
                  className="grid gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (linkServiceIds.length === 0) return;
                    addServiceMutation.mutate();
                  }}
                >
                  <p className={fieldClass}>Ajouter un ou plusieurs services</p>
                  <div className="grid max-h-40 gap-2 overflow-y-auto">
                    {availableCatalogServices.map((service) => {
                      const selected = linkServiceIds.includes(service.id);
                      return (
                        <label
                          className={`${choiceRowClass} ${
                            selected
                              ? 'border-[#111111] bg-[#f7f7f5] dark:border-[#f4f4f4] dark:bg-[#242424]'
                              : 'border-[#ececec] bg-[#fafafa] hover:border-[#d4d4d4] dark:border-[#2e2e2e] dark:bg-[#141414]'
                          }`}
                          key={service.id}
                        >
                          <Input
                            type="checkbox"
                            checked={selected}
                            onChange={(event) =>
                              setLinkServiceIds((current) =>
                                toggleId(current, service.id, event.target.checked)
                              )
                            }
                          />
                          <span>
                            {service.name} · {service.code}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    type="submit"
                    disabled={addServiceMutation.isPending || linkServiceIds.length === 0}
                  >
                    Ajouter
                  </Button>
                </form>
              )}
            </div>
            {selectedAgreement.status === 'DRAFT' && (
              <Button
                variant="primary"
                type="button"
                disabled={activateMutation.isPending || linkedServices.length === 0}
                onClick={() => activateMutation.mutate()}
              >
                {activateMutation.isPending ? 'Activation…' : 'Activer le contrat'}
              </Button>
            )}
            {(addPropertyMutation.error || addServiceMutation.error || activateMutation.error) && (
              <p className={errorClass} role="alert">
                {getErrorMessage(
                  addPropertyMutation.error ?? addServiceMutation.error ?? activateMutation.error
                )}
              </p>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
