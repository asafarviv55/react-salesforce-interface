import { useState, useEffect } from 'react';
import './App.css';
import {
  leadsApi, accountsApi, contactsApi, opportunitiesApi,
  activitiesApi, tasksApi, productsApi, quotesApi,
  salesForecastsApi, territoriesApi, commissionsApi,
  Lead, Account, Contact, Opportunity, Activity, CrmTask,
  Product, Quote, SalesForecast, Territory, Commission
} from './services/api';

type EntityType = 'leads' | 'accounts' | 'contacts' | 'opportunities' | 'activities' | 'tasks' | 'products' | 'quotes' | 'forecasts' | 'territories' | 'commissions';

const entityConfig: Record<EntityType, { label: string; api: any; fields: string[] }> = {
  leads: { label: 'Leads', api: leadsApi, fields: ['firstName', 'lastName', 'email', 'company', 'status', 'source', 'leadScore'] },
  accounts: { label: 'Accounts', api: accountsApi, fields: ['name', 'accountType', 'industry', 'phone', 'website'] },
  contacts: { label: 'Contacts', api: contactsApi, fields: ['firstName', 'lastName', 'email', 'phone', 'title'] },
  opportunities: { label: 'Opportunities', api: opportunitiesApi, fields: ['name', 'stage', 'amount', 'probability', 'type'] },
  activities: { label: 'Activities', api: activitiesApi, fields: ['subject', 'type', 'status', 'priority', 'dueDate'] },
  tasks: { label: 'Tasks', api: tasksApi, fields: ['subject', 'status', 'priority', 'dueDate'] },
  products: { label: 'Products', api: productsApi, fields: ['name', 'productCode', 'unitPrice', 'isActive', 'family'] },
  quotes: { label: 'Quotes', api: quotesApi, fields: ['name', 'status', 'subtotal', 'discount', 'totalPrice'] },
  forecasts: { label: 'Forecasts', api: salesForecastsApi, fields: ['name', 'forecastPeriod', 'amount', 'probability'] },
  territories: { label: 'Territories', api: territoriesApi, fields: ['name', 'description'] },
  commissions: { label: 'Commissions', api: commissionsApi, fields: ['userId', 'amount', 'commissionRate', 'status'] },
};

type AnyEntity = Lead | Account | Contact | Opportunity | Activity | CrmTask | Product | Quote | SalesForecast | Territory | Commission;

function App() {
  const [activeEntity, setActiveEntity] = useState<EntityType>('leads');
  const [data, setData] = useState<AnyEntity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const config = entityConfig[activeEntity];

  useEffect(() => {
    fetchData();
  }, [activeEntity]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await config.api.getAll();
      setData(response.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await config.api.update(editingId, formData);
      } else {
        await config.api.create(formData);
      }
      setShowForm(false);
      setFormData({});
      setEditingId(null);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to save');
    }
  };

  const handleEdit = (item: AnyEntity) => {
    setFormData(item);
    setEditingId((item as any).id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await config.api.delete(id);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete');
    }
  };

  const handleNew = () => {
    setFormData({});
    setEditingId(null);
    setShowForm(true);
  };

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'number') return value.toLocaleString();
    if (typeof value === 'string' && value.includes('T')) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) return date.toLocaleDateString();
    }
    return String(value);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Salesforce CRM</h1>
        <p>Customer Relationship Management System</p>
      </header>

      <div className="container">
        <nav className="sidebar">
          {(Object.keys(entityConfig) as EntityType[]).map((key) => (
            <button
              key={key}
              className={`nav-btn ${activeEntity === key ? 'active' : ''}`}
              onClick={() => { setActiveEntity(key); setShowForm(false); }}
            >
              {entityConfig[key].label}
            </button>
          ))}
        </nav>

        <main className="content">
          <div className="content-header">
            <h2>{config.label}</h2>
            <button className="btn btn-primary" onClick={handleNew}>
              + New {config.label.slice(0, -1)}
            </button>
          </div>

          {error && <div className="error">{error}</div>}

          {showForm && (
            <div className="form-container">
              <h3>{editingId ? 'Edit' : 'Create'} {config.label.slice(0, -1)}</h3>
              <form onSubmit={handleSubmit}>
                {config.fields.map((field) => (
                  <div key={field} className="form-group">
                    <label>{field.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</label>
                    <input
                      type={field.includes('email') ? 'email' : field.includes('Price') || field.includes('amount') || field.includes('Score') || field.includes('Rate') ? 'number' : 'text'}
                      value={formData[field] || ''}
                      onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                    />
                  </div>
                ))}
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">Save</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="loading">Loading...</div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    {config.fields.map((field) => (
                      <th key={field}>{field.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</th>
                    ))}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.length === 0 ? (
                    <tr><td colSpan={config.fields.length + 2} className="no-data">No data available</td></tr>
                  ) : (
                    data.map((item: any) => (
                      <tr key={item.id}>
                        <td>{item.id}</td>
                        {config.fields.map((field) => (
                          <td key={field}>{formatValue(item[field])}</td>
                        ))}
                        <td className="actions">
                          <button className="btn btn-sm btn-edit" onClick={() => handleEdit(item)}>Edit</button>
                          <button className="btn btn-sm btn-delete" onClick={() => handleDelete(item.id)}>Delete</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
