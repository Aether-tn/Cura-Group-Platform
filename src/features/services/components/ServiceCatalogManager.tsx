import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  serviceCatalogApi,
  type CreateServiceCatalogInput,
  type ServiceCatalogNode,
  type UpdateServiceCatalogInput,
} from '@/services/serviceCatalog.api';
import { EditIcon, PowerIcon, PowerOffIcon, PlusIcon, CloseIcon, ArchiveIcon } from '@/components/ui/icons';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuthStore } from '@/app/store';
import FormField from '@/components/ui/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

const pageSize = 5;

const catalogFieldClass = 'grid gap-1.5 text-[11px] font-bold text-[#525252] dark:text-[#a3a3a3]';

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
    <Card as="div" className="admin-service-catalog overflow-hidden">
      <div className="admin-service-catalog__header flex items-center justify-between gap-3 border-b border-[#e5e5e5] p-4 max-md:p-3 dark:border-[#2e2e2e]">
        <div>
          <p className="mb-[3px] text-[10px] font-extrabold tracking-[0.08em] text-[#111111] uppercase dark:text-[#f4f4f4]">
            {t('identity.dashboard.admin.catalog.eyebrow')}
          </p>
          <h3 className="m-0 text-[17px]">{t('identity.dashboard.admin.catalog.title')}</h3>
        </div>
        <Button
          variant="primary" size="sm"
          type="button"
          onClick={openCreate}
        >
          <PlusIcon size={16} aria-hidden="true" />
          {t('identity.dashboard.admin.catalog.add')}
        </Button>
      </div>

      {listQuery.isPending ? (
        <p
          className="admin-service-catalog__empty px-6 py-6 text-center text-xs text-[#737373] dark:text-[#a3a3a3]"
          role="status"
        >
          {t('common.loading')}
        </p>
      ) : listQuery.isError ? (
        <p
          className="admin-service-catalog__error px-6 py-6 text-center text-xs text-[#ad4444] dark:text-red-300"
          role="alert"
        >
          {listQuery.error instanceof Error
            ? listQuery.error.message
            : t('identity.dashboard.admin.catalog.loadError')}
        </p>
      ) : services.length === 0 ? (
        <p className="admin-service-catalog__empty px-6 py-6 text-center text-xs text-[#737373] dark:text-[#a3a3a3]">
          {t('identity.dashboard.admin.catalog.empty')}
        </p>
      ) : (
        <>
          <div className="admin-service-catalog__list grid">
            {services.map((service) => (
              <Card as="article" variant="plain" key={service.id} className="admin-service-catalog__item grid min-h-[72px] grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-b px-3.5 py-2.5 max-md:grid-cols-[minmax(0,1fr)_auto] max-md:px-2.5 max-md:py-[9px]">
                <span className="admin-service-catalog__identity grid min-w-0 gap-[3px]">
                  <strong className="overflow-hidden text-[13px] text-ellipsis whitespace-nowrap">
                    {service.name}
                  </strong>
                  <small className="text-[10px] text-[#737373] dark:text-[#a3a3a3]">
                    {service.code}
                  </small>
                </span>
                <span
                  className={`admin-service-catalog__status rounded-full px-2 py-[5px] text-[10px] font-bold max-md:hidden ${
                    service.archivedAt
                      ? 'is-archived bg-[#fdecec] text-[#ad4444] dark:bg-red-500/15 dark:text-red-300'
                      : service.isActive
                        ? 'is-active bg-[#e2f4e9] text-[#16814b] dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'is-inactive bg-[#fff4df] text-[#9a6813] dark:bg-amber-500/15 dark:text-amber-300'
                  }`}
                >
                  {service.archivedAt
                    ? t('identity.dashboard.admin.catalog.archived')
                    : service.isActive
                      ? t('identity.dashboard.admin.active')
                      : t('identity.dashboard.admin.inactive')}
                </span>
                <div className="admin-service-catalog__actions flex gap-[5px]">
                  <Button
                    variant="icon" size="icon" className="h-[34px] w-[34px]"
                    type="button"
                    aria-label={t('identity.dashboard.admin.catalog.edit')}
                    onClick={() => openEdit(service)}
                  >
                    <EditIcon size={15} aria-hidden="true" />
                  </Button>
                  {!service.archivedAt && (
                    <Button
                      variant="icon" size="icon" className="h-[34px] w-[34px]"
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
                      {service.isActive ? <PowerOffIcon size={15} /> : <PowerIcon size={15} />}
                    </Button>
                  )}
                  {!service.archivedAt && (
                    <Button
                      type="button"
                      variant="danger" size="icon" className="h-[34px] w-[34px]"
                      disabled={mutationPending}
                      aria-label={t('identity.dashboard.admin.catalog.archive')}
                      onClick={() => setArchiveTarget(service)}
                    >
                      <ArchiveIcon size={15} aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
          {totalPages > 1 && (
            <nav
              className="admin-service-catalog__pagination flex items-center justify-between gap-2.5 px-3.5 py-2.5"
              aria-label={t('identity.dashboard.admin.catalog.pagination')}
            >
              <Button
                variant="secondary" size="sm"
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                {t('identity.dashboard.admin.access.previous')}
              </Button>
              <span className="text-[11px] text-[#737373] dark:text-[#a3a3a3]">
                {t('identity.dashboard.admin.access.page', { page, totalPages })}
              </span>
              <Button
                variant="secondary" size="sm"
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                {t('identity.dashboard.admin.access.next')}
              </Button>
            </nav>
          )}
        </>
      )}

      {isFormOpen && (
        <div
          className="admin-service-catalog__overlay fixed inset-0 z-[80] grid place-items-center p-[18px] max-md:p-2.5"
          role="presentation"
        >
          <Button
            variant="plain"
            type="button"
            className="admin-service-catalog__backdrop absolute inset-0 border-0 bg-[rgb(17_17_17_/_48%)] backdrop-blur-[3px]"
            aria-label={t('identity.dashboard.admin.catalog.close')}
            onClick={() => setIsFormOpen(false)}
          />
          <Card as="section" className="admin-service-catalog__dialog relative max-h-[calc(100svh-36px)] w-[min(620px,100%)] overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="catalog-form-title">
            <header className="flex items-start justify-between gap-3 border-b border-[#e5e5e5] p-4 dark:border-[#2e2e2e]">
              <h3 id="catalog-form-title" className="m-0 text-base">
                {editingService
                  ? t('identity.dashboard.admin.catalog.editService')
                  : t('identity.dashboard.admin.catalog.createService')}
              </h3>
              <Button
                variant="icon"
                type="button"
                aria-label={t('identity.dashboard.admin.catalog.close')}
                onClick={() => setIsFormOpen(false)}
              >
                <CloseIcon size={18} />
              </Button>
            </header>
            <form
              className="grid grid-cols-2 gap-3 p-4 max-md:grid-cols-1"
              onSubmit={submitService}
            >
              <FormField
                className={catalogFieldClass}
                label={t('identity.dashboard.admin.catalog.code')}
                labelAsSpan
              >
                <Input name="code"
                  required={!editingService}
                  disabled={Boolean(editingService)}
                  defaultValue={editingService?.code ?? ''}
                />
              </FormField>
              <FormField
                className={catalogFieldClass}
                label={t('identity.dashboard.admin.catalog.name')}
                labelAsSpan
              >
                <Input name="name"
                  required
                  defaultValue={editingService?.name ?? ''}
                />
              </FormField>
              <FormField
                className={`${catalogFieldClass} col-span-2 max-md:col-span-1`}
                label={t('identity.dashboard.admin.catalog.description')}
                labelAsSpan
              >
                <Textarea
                  className="resize-y"
                  name="description"
                  rows={3}
                  defaultValue={editingService?.description ?? ''}
                />
              </FormField>
              <FormField
                className={`${catalogFieldClass} col-span-2 max-md:col-span-1`}
                label={t('identity.dashboard.admin.catalog.parent')}
                labelAsSpan
              >
                <Select name="parentId"
                  defaultValue={editingService?.parentId ?? ''}
                >
                  <option value="">{t('identity.dashboard.admin.catalog.noParent')}</option>
                  {treeServices
                    .filter((service) => service.id !== editingService?.id)
                    .map((service) => (
                      <option key={service.id} value={service.id}>
                        {'— '.repeat(service.depth)}
                        {service.name}
                      </option>
                    ))}
                </Select>
              </FormField>
              <FormField
                className={catalogFieldClass}
                label={t('identity.dashboard.admin.catalog.billingUnit')}
                labelAsSpan
              >
                <Input name="billingUnit"
                  defaultValue={editingService?.billingUnit ?? ''}
                />
              </FormField>
              <FormField
                className={catalogFieldClass}
                label={t('identity.dashboard.admin.catalog.unitPrice')}
                labelAsSpan
              >
                <Input name="unitPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={editingService?.unitPrice ?? ''}
                />
              </FormField>
              <FormField
                className={catalogFieldClass}
                label={t('identity.dashboard.admin.catalog.currency')}
                labelAsSpan
              >
                <Input name="currency"
                  maxLength={8}
                  defaultValue={editingService?.currency ?? ''}
                />
              </FormField>
              <FormField
                className={catalogFieldClass}
                label={t('identity.dashboard.admin.catalog.taxRate')}
                labelAsSpan
              >
                <Input name="taxRate"
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={editingService?.taxRate ?? ''}
                />
              </FormField>
              {saveMutation.isError && (
                <p
                  className="admin-service-catalog__error col-span-2 px-6 py-6 text-center text-xs text-[#ad4444] max-md:col-span-1 dark:text-red-300"
                  role="alert"
                >
                  {saveMutation.error instanceof Error
                    ? saveMutation.error.message
                    : t('identity.dashboard.admin.catalog.saveError')}
                </p>
              )}
              <footer className="col-span-2 flex justify-end gap-2 max-md:col-span-1">
                <Button
                  variant="secondary" size="sm"
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                >
                  {t('identity.dashboard.admin.access.cancel')}
                </Button>
                <Button
                  variant="primary" size="sm"
                  type="submit"
                  disabled={saveMutation.isPending}
                >
                  {saveMutation.isPending
                    ? t('identity.dashboard.admin.access.saving')
                    : t('identity.dashboard.admin.catalog.save')}
                </Button>
              </footer>
            </form>
          </Card>
        </div>
      )}

      {archiveTarget && (
        <div
          className="admin-service-catalog__overlay fixed inset-0 z-[80] grid place-items-center p-[18px] max-md:p-2.5"
          role="presentation"
        >
          <Button
            variant="plain"
            type="button"
            className="admin-service-catalog__backdrop absolute inset-0 border-0 bg-[rgb(17_17_17_/_48%)] backdrop-blur-[3px]"
            aria-label={t('identity.dashboard.admin.catalog.close')}
            onClick={() => setArchiveTarget(null)}
          />
          <Card as="section" className="admin-service-catalog__confirm relative max-h-[calc(100svh-36px)] w-[min(420px,100%)] overflow-y-auto p-[18px]" role="alertdialog" aria-modal="true" aria-labelledby="archive-title">
            <h3 id="archive-title" className="m-0 text-base">
              {t('identity.dashboard.admin.catalog.confirmArchiveTitle')}
            </h3>
            <p className="mt-2 mb-4 text-xs text-[#737373] dark:text-[#a3a3a3]">
              {t('identity.dashboard.admin.catalog.confirmArchiveDescription', {
                name: archiveTarget.name,
              })}
            </p>
            {archiveMutation.isError && (
              <p
                className="admin-service-catalog__error px-6 py-6 text-center text-xs text-[#ad4444] dark:text-red-300"
                role="alert"
              >
                {archiveMutation.error instanceof Error
                  ? archiveMutation.error.message
                  : t('identity.dashboard.admin.catalog.archiveError')}
              </p>
            )}
            <footer className="flex justify-end gap-2">
              <Button
                variant="secondary" size="sm"
                type="button"
                onClick={() => setArchiveTarget(null)}
              >
                {t('identity.dashboard.admin.access.cancel')}
              </Button>
              <Button
                type="button"
                variant="danger" size="sm"
                disabled={archiveMutation.isPending}
                onClick={() => archiveMutation.mutate(archiveTarget.id)}
              >
                {archiveMutation.isPending
                  ? t('identity.dashboard.admin.access.deleting')
                  : t('identity.dashboard.admin.catalog.archive')}
              </Button>
            </footer>
          </Card>
        </div>
      )}
    </Card>
  );
}
