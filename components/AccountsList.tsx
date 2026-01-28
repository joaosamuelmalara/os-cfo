"use client"

import { useState } from "react"
import { formatCurrency } from "@/lib/utils"
import AccountForm from "./AccountForm"
import CategoryForm from "./CategoryForm"

interface Account {
  id: string
  name: string
  bank: string | null
  accountNumber: string | null
  balance: number
  type: string
}

interface Category {
  id: string
  name: string
  type: string
  color: string | null
}

interface AccountsListProps {
  accounts: Account[]
  categories: Category[]
}

export default function AccountsList({ accounts: initialAccounts, categories: initialCategories }: AccountsListProps) {
  const [accounts, setAccounts] = useState(initialAccounts)
  const [categories, setCategories] = useState(initialCategories)
  const [showAccountForm, setShowAccountForm] = useState(false)
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [editingAccount, setEditingAccount] = useState<Account | null>(null)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)

  const handleAccountSaved = () => {
    window.location.reload()
  }

  const handleCategorySaved = () => {
    window.location.reload()
  }

  const handleDeleteAccount = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta conta?")) return

    try {
      const response = await fetch(`/api/accounts/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setAccounts(accounts.filter((a) => a.id !== id))
      } else {
        alert("Erro ao excluir conta")
      }
    } catch (error) {
      alert("Erro ao excluir conta")
    }
  }

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta categoria?")) return

    try {
      const response = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setCategories(categories.filter((c) => c.id !== id))
      } else {
        alert("Erro ao excluir categoria")
      }
    } catch (error) {
      alert("Erro ao excluir categoria")
    }
  }

  return (
    <div className="space-y-8">
      {/* Contas Bancárias */}
      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-neutral-900">Contas Bancárias</h2>
          <button
            onClick={() => {
              setEditingAccount(null)
              setShowAccountForm(true)
            }}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 text-sm font-medium"
          >
            + Nova Conta
          </button>
        </div>

        {accounts.length === 0 ? (
          <p className="text-neutral-500 text-center py-8">Nenhuma conta cadastrada</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Nome</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Banco</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Tipo</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase">Saldo</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-neutral-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {accounts.map((account) => (
                  <tr key={account.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-neutral-900">
                      {account.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                      {account.bank || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500 capitalize">
                      {account.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-neutral-900">
                      {formatCurrency(account.balance)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                      <button
                        onClick={() => {
                          setEditingAccount(account)
                          setShowAccountForm(true)
                        }}
                        className="text-primary-600 hover:text-primary-900 mr-4"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteAccount(account.id)}
                        className="text-error-600 hover:text-error-900"
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Categorias */}
      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-neutral-900">Categorias</h2>
          <button
            onClick={() => {
              setEditingCategory(null)
              setShowCategoryForm(true)
            }}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 text-sm font-medium"
          >
            + Nova Categoria
          </button>
        </div>

        {categories.length === 0 ? (
          <p className="text-neutral-500 text-center py-8">Nenhuma categoria cadastrada</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => (
              <div
                key={category.id}
                className="p-4 border border-neutral-200 rounded-lg hover:border-primary-300 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: category.color || "#6366f1" }}
                    />
                    <div>
                      <p className="text-sm font-medium text-neutral-900">{category.name}</p>
                      <p className="text-xs text-neutral-500 capitalize">{category.type}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setEditingCategory(category)
                        setShowCategoryForm(true)
                      }}
                      className="text-primary-600 hover:text-primary-900 text-xs"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(category.id)}
                      className="text-error-600 hover:text-error-900 text-xs"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAccountForm && (
        <AccountForm
          account={editingAccount}
          onClose={() => {
            setShowAccountForm(false)
            setEditingAccount(null)
          }}
          onSaved={handleAccountSaved}
        />
      )}

      {showCategoryForm && (
        <CategoryForm
          category={editingCategory}
          onClose={() => {
            setShowCategoryForm(false)
            setEditingCategory(null)
          }}
          onSaved={handleCategorySaved}
        />
      )}
    </div>
  )
}
