'use client'

import { useState, useTransition } from 'react'
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react'
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from '@/actions/categories'
import { DynamicIcon } from '@/components/ui/dynamic-icon'
import { EmptyState } from '@/components/ui/empty-state'
import { Modal } from '@/components/ui/modal'
import { useToast } from '@/components/ui/toast'
import { COLOR_PALETTE, ICON_OPTIONS } from '@/lib/constants'
import type { Category, TransactionType } from '@/types/database'

interface CategoriesManagerProps {
  categories: Category[]
}

export function CategoriesManager({ categories }: CategoriesManagerProps) {
  const toast = useToast()
  const [isPending, startTransition] = useTransition()
  const [activeTab, setActiveTab] = useState<TransactionType>('expense')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [selectedType, setSelectedType] = useState<TransactionType>('expense')
  const [selectedColor, setSelectedColor] = useState<string>(COLOR_PALETTE[8])
  const [selectedIcon, setSelectedIcon] = useState<string>('tag')
  const [formError, setFormError] = useState<string | null>(null)

  const expenseCategories = categories.filter((c) => c.type === 'expense')
  const incomeCategories = categories.filter((c) => c.type === 'income')
  const displayed =
    activeTab === 'expense' ? expenseCategories : incomeCategories

  function openCreate(defaultType: TransactionType = activeTab) {
    setEditing(null)
    setSelectedType(defaultType)
    setSelectedColor(
      defaultType === 'income' ? COLOR_PALETTE[1] : COLOR_PALETTE[8]
    )
    setSelectedIcon(defaultType === 'income' ? 'briefcase' : 'tag')
    setFormError(null)
    setModalOpen(true)
  }

  function openEdit(category: Category) {
    setEditing(category)
    setSelectedType(category.type)
    setSelectedColor(category.color)
    setSelectedIcon(category.icon)
    setFormError(null)
    setModalOpen(true)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    formData.set('type', selectedType)
    formData.set('color', selectedColor)
    formData.set('icon', selectedIcon)
    setFormError(null)

    startTransition(async () => {
      const result = editing
        ? await updateCategoryAction(editing.id, formData)
        : await createCategoryAction(formData)

      if (!result.ok) {
        setFormError(result.error ?? 'Erro ao salvar categoria.')
        return
      }

      toast.success(result.message ?? 'Categoria salva.')
      setModalOpen(false)
    })
  }

  function handleDelete(category: Category) {
    if (
      !window.confirm(
        `Deseja excluir a categoria "${category.name}"? As transações vinculadas serão mantidas sem categoria.`
      )
    ) {
      return
    }

    startTransition(async () => {
      const result = await deleteCategoryAction(category.id)
      if (!result.ok) {
        toast.error(result.error ?? 'Erro ao excluir categoria.')
        return
      }
      toast.success(result.message ?? 'Categoria excluída.')
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Categorias
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Personalize cores e ícones para classificar receitas e despesas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreate(activeTab)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          Nova categoria
        </button>
      </div>

      {/* Tabs Receitas / Despesas */}
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab('expense')}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'expense'
              ? 'bg-rose-50 text-rose-700'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Despesas ({expenseCategories.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('income')}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'income'
              ? 'bg-emerald-50 text-emerald-700'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Receitas ({incomeCategories.length})
        </button>
      </div>

      {displayed.length === 0 ? (
        <EmptyState
          icon={<Tags className="h-6 w-6" />}
          title={`Nenhuma categoria de ${
            activeTab === 'expense' ? 'despesa' : 'receita'
          }`}
          description="Crie categorias para organizar seus lançamentos e gerar gráficos precisos."
          action={
            <button
              type="button"
              onClick={() => openCreate(activeTab)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Criar categoria
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {displayed.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300"
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-xs"
                  style={{ backgroundColor: category.color }}
                >
                  <DynamicIcon name={category.icon} className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{category.name}</p>
                  <span
                    className={`inline-block text-xs font-medium ${
                      category.type === 'income'
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {category.type === 'income' ? 'Receita' : 'Despesa'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(category)}
                  disabled={isPending}
                  aria-label={`Editar ${category.name}`}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(category)}
                  disabled={isPending}
                  aria-label={`Excluir ${category.name}`}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar categoria' : 'Nova categoria'}
        description="Escolha o nome, tipo, cor e ícone da categoria."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {formError}
            </p>
          )}

          <div>
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Tipo
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedType('expense')}
                className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                  selectedType === 'expense'
                    ? 'border-rose-500 bg-rose-50 text-rose-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Despesa
              </button>
              <button
                type="button"
                onClick={() => setSelectedType('income')}
                className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                  selectedType === 'income'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Receita
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="category-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Nome
            </label>
            <input
              id="category-name"
              name="name"
              type="text"
              required
              maxLength={60}
              defaultValue={editing?.name ?? ''}
              placeholder="Ex.: Mercado, Streaming, Consultoria..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700">
              Cor
            </span>
            <div className="flex flex-wrap gap-2">
              {COLOR_PALETTE.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Selecionar cor ${color}`}
                  className={`h-8 w-8 rounded-full transition ${
                    selectedColor === color
                      ? 'ring-2 ring-slate-900 ring-offset-2'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-slate-700">
              Ícone
            </span>
            <div className="grid grid-cols-7 gap-2">
              {ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSelectedIcon(opt.value)}
                  title={opt.label}
                  className={`flex h-10 items-center justify-center rounded-xl border transition ${
                    selectedIcon === opt.value
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <DynamicIcon name={opt.value} className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isPending
                ? 'Salvando...'
                : editing
                  ? 'Salvar alterações'
                  : 'Criar categoria'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
