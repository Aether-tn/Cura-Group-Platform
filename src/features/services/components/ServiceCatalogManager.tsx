import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, Edit3, Power, PowerOff, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  serviceCatalogApi,
  type CreateServiceCatalogInput,
  type ServiceCatalogNode,
  type UpdateServiceCatalogInput,
} from '@/services/serviceCatalog.api';
import { useAuthStore } from '@/app/store';
import FormField from '@/components/ui/FormField';

const pageSize = 5;

function flattenServices(
  nodes: ServiceCatalogNode[],
  depth = 0
): Array<ServiceCatalogNode & { depth: number }> {
  return nodes.flatMap((node) => [
    { ...node, depth },
    ...flattenServices(node.children, depth + 1),
  ]);
}

export default function ServiceCatalogManager() {
  const { t } = useTranslation();
  const tenantId = useAuthStore((state) => state.tenantId);
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [editingService, setEditingService] = useState<ServiceCatalogNode | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<ServiceCatalogNode | null>(null);

  const listQuery = useQuery({
    queryKey: ['service-catalog', tenantId, 'list', page],
    queryFn: () =>
      serviceCatalogApi.list({
        page,
        limit: pageSize,
        sort: 'name:asc',
      }),
  });
  const treeQuery = useQuery({
    queryKey: ['service-catalog', tenantId, 'tree'],
    queryFn: serviceCatalogApi.getTree,
  });

  async function invalidateCatalog() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['service-catalog', tenantId] }),
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard', 'service-tree', tenantId] }),
    ]);
  }

  const saveMutation = useMutation({
    mutationFn: (input: CreateServiceCatalogInput | UpdateServiceCatalogInput) =>
      editingService
        ? serviceCatalogApi.update(editingService.id, input)
        : serviceCatalogApi.create(input as CreateServiceCatalogInput),
    onSuccess: async () => {
      toast.success(
        editingService
          ? t('identity.dashboard.admin.catalog.updated')
          : t('identity.dashboard.admin.catalog.created')
      );
      setIsFormOpen(false);
      setEditingService(null);
      await invalidateCatalog();
    },
  });
  const deactivateMutation = useMutation({
    mutationFn: serviceCatalogApi.deactivate,
    onSuccess: async () => {
      toast.success(t('identity.dashboard.admin.catalog.deactivated'));
      await invalidateCatalog();
    },
  });
  const activateMutation = useMutation({
    mutationFn: serviceCatalogApi.activate,
    onSuccess: async () => {
      toast.success(t('identity.dashboard.admin.catalog.activated'));
      await invalidateCatalog();
    },
  });
  const archiveMutation = useMutation({
    mutationFn: serviceCatalogApi.archive,
    onSuccess: async () => {
      toast.success(t('identity.dashboard.admin.catalog.archived'));
      setArchiveTarget(null);
      await invalidateCatalog();
    },
  });

  const services = listQuery.data?.data ?? [];
  const totalPages = listQuery.data?.meta?.pagination?.totalPages ?? 1;
  const treeServices = flattenServices(treeQuery.data ?? []);
  const mutationPending =
    saveMutation.isPending ||
    deactivateMutation.isPending ||
    activateMutation.isPending ||
    archiveMutation.isPending;

  function openCreate() {
    setEditingService(null);
    setIsFormOpen(true);
  }

  function openEdit(service: ServiceCatalogNode) {
    setEditingService(service);
    setIsFormOpen(true);
  }

  function submitService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const unitPrice = String(form.get('unitPrice') ?? '').trim();
    const taxRate = String(form.get('taxRate') ?? '').trim();
    const parentId = String(form.get('parentId') ?? '').trim();
    const input: CreateServiceCatalogInput | UpdateServiceCatalogInput = {
      name: String(form.get('name') ?? '').trim(),
      description: String(form.get('description') ?? '').trim() || null,
      parentId: parentId || null,
      billingUnit: String(form.get('billingUnit') ?? '').trim() || null,
      currency: String(form.get('currency') ?? '').trim() || null,
      ...(unitPrice ? { unitPrice: Number(unitPrice) } : { unitPrice: null }),
      ...(taxRate ? { taxRate: Number(taxRate) } : { taxRate: null }),
      ...(!editingService ? { code: String(form.get('code') ?? '').trim() } : {}),
    };
    saveMutation.mutate(input);
  }

  return (
    <div className="admin-service-catalog">
      <div className="admin-service-catalog__header">
        <div>
          <p>{t('identity.dashboard.admin.catalog.eyebrow')}</p>
          <h3>{t('identity.dashboard.admin.catalog.title')}</h3>
        </div>
        <button type="button" onClick={openCreate}>
          <Plus size={16} aria-hidden="true" />
          {t('identity.dashboard.admin.catalog.add')}
        </button>
      </div>

      {listQuery.isPending ? (
        <p className="admin-service-catalog__empty" role="status">
          {t('common.loading')}
        </p>
      ) : listQuery.isError ? (
        <p className="admin-service-catalog__error" role="alert">
          {listQuery.error instanceof Error
            ? listQuery.error.message
            : t('identity.dashboard.admin.catalog.loadError')}
        </p>
      ) : services.length === 0 ? (
        <p className="admin-service-catalog__empty">
          {t('identity.dashboard.admin.catalog.empty')}
        </p>
      ) : (
        <>
          <div className="admin-service-catalog__list">
            {services.map((service) => (
              <article key={service.id} className="admin-service-catalog__item">
                <span className="admin-service-catalog__identity">
                  <strong>{service.name}</strong>
                  <small>{service.code}</small>
                </span>
                <span
                  className={`admin-service-catalog__status ${service.archivedAt ? 'is-archived' : service.isActive ? 'is-active' : 'is-inactive'}`}
                >
                  {service.archivedAt
                    ? t('identity.dashboard.admin.catalog.archived')
                    : service.isActive
                      ? t('identity.dashboard.admin.active')
                      : t('identity.dashboard.admin.inactive')}
                </span>
                <div className="admin-service-catalog__actions">
                  <button
                    type="button"
                    aria-label={t('identity.dashboard.admin.catalog.edit')}
                    onClick={() => openEdit(service)}
                  >
                    <Edit3 size={15} aria-hidden="true" />
                  </button>
                  {!service.archivedAt && (
                    <button
                      type="button"
                      disabled={mutationPending}
                      aria-label={
                        service.isActive
                          ? t('identity.dashboard.admin.catalog.deactivate')
                          : t('identity.dashboard.admin.catalog.activate')
                      }
                      onClick={() =>
                        (service.isActive ? deactivateMutation : activateMutation).mutate(
                          service.id
                        )
                      }
                    >
                      {service.isActive ? <PowerOff size={15} /> : <Power size={15} />}
                    </button>
                  )}
                  {!service.archivedAt && (
                    <button
                      type="button"
                      className="is-danger"
                      disabled={mutationPending}
                      aria-label={t('identity.dashboard.admin.catalog.archive')}
                      onClick={() => setArchiveTarget(service)}
                    >
                      <Archive size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
          {totalPages > 1 && (
            <nav
              className="admin-service-catalog__pagination"
              aria-label={t('identity.dashboard.admin.catalog.pagination')}
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                {t('identity.dashboard.admin.access.previous')}
              </button>
              <span>{t('identity.dashboard.admin.access.page', { page, totalPages })}</span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                {t('identity.dashboard.admin.access.next')}
              </button>
            </nav>
          )}
        </>
      )}

      {isFormOpen && (
        <div className="admin-service-catalog__overlay" role="presentation">
          <button
            type="button"
            className="admin-service-catalog__backdrop"
            aria-label={t('identity.dashboard.admin.catalog.close')}
            onClick={() => setIsFormOpen(false)}
          />
          <section
            className="admin-service-catalog__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalog-form-title"
          >
            <header>
              <h3 id="catalog-form-title">
                {editingService
                  ? t('identity.dashboard.admin.catalog.editService')
                  : t('identity.dashboard.admin.catalog.createService')}
              </h3>
              <button
                type="button"
                aria-label={t('identity.dashboard.admin.catalog.close')}
                onClick={() => setIsFormOpen(false)}
              >
                <X size={18} />
              </button>
            </header>
            <form onSubmit={submitService}>
              <FormField label={t('identity.dashboard.admin.catalog.code')} labelAsSpan>
                <input
                  name="code"
                  required={!editingService}
                  disabled={Boolean(editingService)}
                  defaultValue={editingService?.code ?? ''}
                />
              </FormField>
              <FormField label={t('identity.dashboard.admin.catalog.name')} labelAsSpan>
                <input name="name" required defaultValue={editingService?.name ?? ''} />
              </FormField>
              <FormField label={t('identity.dashboard.admin.catalog.description')} labelAsSpan>
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={editingService?.description ?? ''}
                />
              </FormField>
              <FormField label={t('identity.dashboard.admin.catalog.parent')} labelAsSpan>
                <select name="parentId" defaultValue={editingService?.parentId ?? ''}>
                  <option value="">{t('identity.dashboard.admin.catalog.noParent')}</option>
                  {treeServices
                    .filter((service) => service.id !== editingService?.id)
                    .map((service) => (
                      <option key={service.id} value={service.id}>
                        {'— '.repeat(service.depth)}
                        {service.name}
                      </option>
                    ))}
                </select>
              </FormField>
              <FormField label={t('identity.dashboard.admin.catalog.billingUnit')} labelAsSpan>
                <input name="billingUnit" defaultValue={editingService?.billingUnit ?? ''} />
              </FormField>
              <FormField label={t('identity.dashboard.admin.catalog.unitPrice')} labelAsSpan>
                <input
                  name="unitPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={editingService?.unitPrice ?? ''}
                />
              </FormField>
              <FormField label={t('identity.dashboard.admin.catalog.currency')} labelAsSpan>
                <input
                  name="currency"
                  maxLength={8}
                  defaultValue={editingService?.currency ?? ''}
                />
              </FormField>
              <FormField label={t('identity.dashboard.admin.catalog.taxRate')} labelAsSpan>
                <input
                  name="taxRate"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={editingService?.taxRate ?? ''}
                />
              </FormField>
              {saveMutation.isError && (
                <p className="admin-service-catalog__error" role="alert">
                  {saveMutation.error instanceof Error
                    ? saveMutation.error.message
                    : t('identity.dashboard.admin.catalog.saveError')}
                </p>
              )}
              <footer>
                <button type="button" onClick={() => setIsFormOpen(false)}>
                  {t('identity.dashboard.admin.access.cancel')}
                </button>
                <button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending
                    ? t('identity.dashboard.admin.access.saving')
                    : t('identity.dashboard.admin.catalog.save')}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {archiveTarget && (
        <div className="admin-service-catalog__overlay" role="presentation">
          <button
            type="button"
            className="admin-service-catalog__backdrop"
            aria-label={t('identity.dashboard.admin.catalog.close')}
            onClick={() => setArchiveTarget(null)}
          />
          <section
            className="admin-service-catalog__confirm"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="archive-title"
          >
            <h3 id="archive-title">{t('identity.dashboard.admin.catalog.confirmArchiveTitle')}</h3>
            <p>
              {t('identity.dashboard.admin.catalog.confirmArchiveDescription', {
                name: archiveTarget.name,
              })}
            </p>
            {archiveMutation.isError && (
              <p className="admin-service-catalog__error" role="alert">
                {archiveMutation.error instanceof Error
                  ? archiveMutation.error.message
                  : t('identity.dashboard.admin.catalog.archiveError')}
              </p>
            )}
            <footer>
              <button type="button" onClick={() => setArchiveTarget(null)}>
                {t('identity.dashboard.admin.access.cancel')}
              </button>
              <button
                type="button"
                className="is-danger"
                disabled={archiveMutation.isPending}
                onClick={() => archiveMutation.mutate(archiveTarget.id)}
              >
                {archiveMutation.isPending
                  ? t('identity.dashboard.admin.access.deleting')
                  : t('identity.dashboard.admin.catalog.archive')}
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
