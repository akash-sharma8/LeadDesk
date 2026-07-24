'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../admin.module.css';

export default function AdminDashboard() {
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch current logged-in user profile
  const fetchUserProfile = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    } catch (err) {
      console.error('Failed to fetch user profile:', err);
    }
  };

  // Fetch leads from database
  const fetchLeads = async (query = '') => {
    try {
      const url = query ? `/api/leads?q=${encodeURIComponent(query)}` : '/api/leads';
      const res = await fetch(url);
      const data = await res.json();
      
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error(data.error || 'Failed to fetch leads');
      }
      
      setLeads(data.data || []);
      setError('');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load leads from database.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on mount
  useEffect(() => {
    fetchUserProfile();
    fetchLeads();
  }, []);

  // Handle live search
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    fetchLeads(val);
  };

  // Handle status update toggle
  const handleStatusChange = async (leadId, newStatus) => {
    setUpdatingId(leadId);
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error(data.error || 'Failed to update status');
      }

      // Update local state to reflect status change
      setLeads((prevLeads) =>
        prevLeads.map((lead) =>
          lead._id === leadId ? { ...lead, status: newStatus } : lead
        )
      );
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to update lead status');
    } finally {
      setUpdatingId(null);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get CSS class based on status
  const getStatusClass = (status) => {
    switch (status) {
      case 'New':
        return styles.statusNew;
      case 'Contacted':
        return styles.statusContacted;
      case 'Closed':
        return styles.statusClosed;
      default:
        return '';
    }
  };

  // Metrics calculations
  const totalLeads = leads.length;
  const newLeads = leads.filter((l) => l.status === 'New').length;
  const contactedLeads = leads.filter((l) => l.status === 'Contacted').length;
  const closedLeads = leads.filter((l) => l.status === 'Closed').length;

  return (
    <div className={styles.wrapper}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.titleArea}>
          <h1>LeadDesk Admin</h1>
          <p>
            Track, manage, and toggle status of captured inquiries
            {user && <span style={{ color: '#a5b4fc', marginLeft: '12px' }}>• Authenticated as <strong>{user.email}</strong></span>}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Link href="/" className={styles.backLink}>
            ← Public View
          </Link>
          <button
            onClick={handleLogout}
            className={styles.backLink}
            style={{ background: 'rgba(239, 68, 68, 0.15)', borderColor: 'rgba(239, 68, 68, 0.3)', color: '#f87171', cursor: 'pointer' }}
          >
            🔒 Sign Out
          </button>
        </div>
      </header>

      {/* Metrics Row */}
      <section className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <span className={styles.metricTitle}>Total Submissions</span>
          <span className={styles.metricValue}>{totalLeads}</span>
          <span className={styles.metricSubtitle}>Leads registered in DB</span>
        </div>
        <div className={styles.metricCard} style={{ borderLeft: '3px solid #60a5fa' }}>
          <span className={styles.metricTitle}>New Inquiries</span>
          <span className={styles.metricValue}>{newLeads}</span>
          <span className={styles.metricSubtitle}>Awaiting contact</span>
        </div>
        <div className={styles.metricCard} style={{ borderLeft: '3px solid #fbbf24' }}>
          <span className={styles.metricTitle}>In Progress</span>
          <span className={styles.metricValue}>{contactedLeads}</span>
          <span className={styles.metricSubtitle}>Leads contacted</span>
        </div>
        <div className={styles.metricCard} style={{ borderLeft: '3px solid #34d399' }}>
          <span className={styles.metricTitle}>Closed Deals</span>
          <span className={styles.metricValue}>{closedLeads}</span>
          <span className={styles.metricSubtitle}>Resolved inquiries</span>
        </div>
      </section>

      {/* Search Bar */}
      <div className={styles.controlBar}>
        <div className={styles.searchWrapper}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search leads by name or email address..."
            value={searchQuery}
            onChange={handleSearchChange}
          />
        </div>
      </div>

      {/* Database Error Alert */}
      {error && (
        <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '12px', color: '#f87171', marginBottom: '24px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Leads Table Container */}
      <div className={styles.tableCard}>
        {loading ? (
          <div className={styles.loadingWrapper}>
            <div className={styles.loadingSpinner}></div>
            <p>Loading leads from MongoDB...</p>
          </div>
        ) : leads.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyStateIcon}>📂</span>
            <h3>No leads found</h3>
            <p>{searchQuery ? 'Try adjusting your search filter' : 'Captured leads will appear here'}</p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Lead Details</th>
                  <th>Budget</th>
                  <th>Message / Requirements</th>
                  <th>Submitted</th>
                  <th>Pipeline Status</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead._id}>
                    <td>
                      <div className={styles.leadName}>{lead.name}</div>
                      <a href={`mailto:${lead.email}`} className={styles.leadEmail}>
                        {lead.email}
                      </a>
                    </td>
                    <td>
                      <span className={styles.budgetPill}>{lead.budgetRange}</span>
                    </td>
                    <td>
                      <div className={styles.messageCell}>{lead.message}</div>
                    </td>
                    <td className={styles.dateCell}>
                      {formatDate(lead.createdAt)}
                    </td>
                    <td>
                      <div className={styles.statusContainer}>
                        <select
                          value={lead.status}
                          onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                          className={`${styles.statusSelect} ${getStatusClass(lead.status)}`}
                          disabled={updatingId === lead._id}
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
