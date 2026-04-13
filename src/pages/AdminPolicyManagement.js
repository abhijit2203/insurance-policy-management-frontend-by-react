import React, { useEffect, useState } from "react";
import api from "../utils/api";
import "../styles/admin-policy-management.css";

const AdminPolicyManagement = ({ onBack }) => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("view");
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [policyForm, setPolicyForm] = useState({
    policyName: "",
    premiumAmount: "",
    description: "",
    coverageType: "",
    duration: "",
    terms: ""
  });

  // ✅ Load policies on component mount
  useEffect(() => {
    loadPolicies();
  }, []);

  const loadPolicies = async () => {
    try {
      setLoading(true);
      const response = await api.get("/policy/admin/policies");
      setPolicies(response.data);
    } catch (err) {
      console.error("Error loading policies:", err);
      alert("❌ Failed to load policies");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Create new policy
  const createPolicy = async (e) => {
    e.preventDefault();

    if (!policyForm.policyName || !policyForm.premiumAmount) {
      alert("Please fill in required fields");
      return;
    }

    console.log("Sending policy data:", policyForm); // Debug log

    try {
      const response = await api.post("/policy/create", policyForm);
      console.log("Policy creation response:", response.data); // Debug log
      alert("✅ Policy created successfully!");
      setPolicyForm({
        policyName: "",
        premiumAmount: "",
        description: "",
        coverageType: "",
        duration: "",
        terms: ""
      });
      loadPolicies();
      setActiveTab("view");
    } catch (err) {
      console.error("Error creating policy:", err);
      alert("❌ Failed to create policy");
    }
  };

  // ✅ Update policy
  const updatePolicy = async (e) => {
    e.preventDefault();

    if (!selectedPolicy || !policyForm.policyName || !policyForm.premiumAmount) {
      alert("Please fill in required fields");
      return;
    }

    try {
      await api.put(`/policy/admin/policies/${selectedPolicy.id}`, policyForm);
      alert("✅ Policy updated successfully!");
      setShowModal(false);
      setSelectedPolicy(null);
      loadPolicies();
    } catch (err) {
      console.error("Error updating policy:", err);
      alert("❌ Failed to update policy");
    }
  };

  // ✅ Delete policy
  const deletePolicy = async (policyId) => {
    if (!window.confirm("Are you sure you want to delete this policy?")) {
      return;
    }

    try {
      await api.delete(`/policy/admin/policies/${policyId}`);
      alert("✅ Policy deleted successfully!");
      loadPolicies();
    } catch (err) {
      console.error("Error deleting policy:", err);
      alert("❌ Failed to delete policy");
    }
  };

  // ✅ Open edit modal
  const openEditModal = (policy) => {
    setSelectedPolicy(policy);
    setPolicyForm({
      policyName: policy.policyName || "",
      premiumAmount: policy.premiumAmount || "",
      description: policy.description || "",
      coverageType: policy.coverageType || "",
      duration: policy.duration || "",
      terms: policy.terms || ""
    });
    setShowModal(true);
  };

  // ✅ Close modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedPolicy(null);
    setPolicyForm({
      policyName: "",
      premiumAmount: "",
      description: "",
      coverageType: "",
      duration: "",
      terms: ""
    });
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading policies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <div className="greeting-section">
              <h1 className="dashboard-title">
                <span className="icon">⚙️</span>
                Policy Management
              </h1>
              <p className="dashboard-subtitle">
                Create, update, and manage insurance policies
              </p>
            </div>
          </div>

          <div className="header-actions">
            <button onClick={onBack} className="back-btn">
              ← Back to Admin
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="dashboard-nav">
          <button
            className={`nav-tab ${activeTab === "view" ? "active" : ""}`}
            onClick={() => setActiveTab("view")}
          >
            📋 View Policies ({policies.length})
          </button>

          <button
            className={`nav-tab ${activeTab === "create" ? "active" : ""}`}
            onClick={() => setActiveTab("create")}
          >
            ➕ Create Policy
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* VIEW POLICIES */}
        {activeTab === "view" && (
          <div className="content-section">
            <div className="section-header">
              <div>
                <h2>📋 All Policies</h2>
                <p className="section-subtitle">Manage existing insurance policies</p>
              </div>
              <div className="header-badge">{policies.length} Total</div>
            </div>

            {policies.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📄</div>
                <h3>No Policies Found</h3>
                <p>Create your first policy to get started!</p>
                <button
                  onClick={() => setActiveTab("create")}
                  className="btn-primary-modern"
                  style={{ marginTop: "1rem" }}
                >
                  Create First Policy
                </button>
              </div>
            ) : (
              <div className="policies-table-wrapper">
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th>Policy Name</th>
                      <th>Premium</th>
                      <th>Coverage Type</th>
                      <th>Duration</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {policies.map((policy) => (
                      <tr key={policy.id}>
                        <td>
                          <strong>{policy.policyName}</strong>
                          {policy.description && (
                            <div className="policy-description">
                              {policy.description.length > 50
                                ? `${policy.description.substring(0, 50)}...`
                                : policy.description}
                            </div>
                          )}
                        </td>
                        <td>
                          <span className="premium-amount">₹{policy.premiumAmount}</span>
                        </td>
                        <td>{policy.coverageType || "N/A"}</td>
                        <td>{policy.duration || "N/A"}</td>
                        <td>
                          <span className="badge-success">Active</span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              onClick={() => openEditModal(policy)}
                              className="btn-edit"
                            >
                              ✏️ Edit
                            </button>
                            <button
                              onClick={() => deletePolicy(policy.id)}
                              className="btn-delete"
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* CREATE POLICY */}
        {activeTab === "create" && (
          <div className="content-section">
            <h2>➕ Create New Policy</h2>
            <p className="section-subtitle">Add a new insurance policy to the system</p>

            <div className="create-form-container">
              <form onSubmit={createPolicy} className="modern-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="policy-name">Policy Name *</label>
                    <input
                      id="policy-name"
                      type="text"
                      placeholder="e.g., Health Insurance Premium"
                      value={policyForm.policyName}
                      onChange={(e) =>
                        setPolicyForm({ ...policyForm, policyName: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="premium-amount">Premium Amount (₹) *</label>
                    <input
                      id="premium-amount"
                      type="number"
                      placeholder="5000"
                      value={policyForm.premiumAmount}
                      onChange={(e) =>
                        setPolicyForm({ ...policyForm, premiumAmount: e.target.value })
                      }
                      required
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="coverage-type">Coverage Type</label>
                    <select
                      id="coverage-type"
                      value={policyForm.coverageType}
                      onChange={(e) =>
                        setPolicyForm({ ...policyForm, coverageType: e.target.value })
                      }
                    >
                      <option value="">Select coverage type</option>
                      <option value="Health">Health</option>
                      <option value="Life">Life</option>
                      <option value="Vehicle">Vehicle</option>
                      <option value="Property">Property</option>
                      <option value="Business">Business</option>
                      <option value="Travel">Travel</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="duration">Duration (Months)</label>
                    <input
                      id="duration"
                      type="number"
                      placeholder="12"
                      value={policyForm.duration}
                      onChange={(e) =>
                        setPolicyForm({ ...policyForm, duration: e.target.value })
                      }
                      min="1"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    placeholder="Describe the policy coverage and benefits..."
                    value={policyForm.description}
                    onChange={(e) =>
                      setPolicyForm({ ...policyForm, description: e.target.value })
                    }
                    rows="4"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="terms">Terms & Conditions</label>
                  <textarea
                    id="terms"
                    placeholder="Specify the terms and conditions..."
                    value={policyForm.terms}
                    onChange={(e) =>
                      setPolicyForm({ ...policyForm, terms: e.target.value })
                    }
                    rows="4"
                  />
                </div>

                <div className="form-actions">
                  <button type="button" onClick={() => setActiveTab("view")} className="btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary-modern">
                    ✨ Create Policy
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Edit Modal */}
      {showModal && selectedPolicy && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>✏️ Edit Policy</h3>
              <button onClick={closeModal} className="modal-close">&times;</button>
            </div>

            <form onSubmit={updatePolicy} className="modern-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edit-policy-name">Policy Name *</label>
                  <input
                    id="edit-policy-name"
                    type="text"
                    value={policyForm.policyName}
                    onChange={(e) =>
                      setPolicyForm({ ...policyForm, policyName: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-premium-amount">Premium Amount (₹) *</label>
                  <input
                    id="edit-premium-amount"
                    type="number"
                    value={policyForm.premiumAmount}
                    onChange={(e) =>
                      setPolicyForm({ ...policyForm, premiumAmount: e.target.value })
                    }
                    required
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edit-coverage-type">Coverage Type</label>
                  <select
                    id="edit-coverage-type"
                    value={policyForm.coverageType}
                    onChange={(e) =>
                      setPolicyForm({ ...policyForm, coverageType: e.target.value })
                    }
                  >
                    <option value="">Select coverage type</option>
                    <option value="Health">Health</option>
                    <option value="Life">Life</option>
                    <option value="Vehicle">Vehicle</option>
                    <option value="Property">Property</option>
                    <option value="Business">Business</option>
                    <option value="Travel">Travel</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-duration">Duration (Months)</label>
                  <input
                    id="edit-duration"
                    type="number"
                    value={policyForm.duration}
                    onChange={(e) =>
                      setPolicyForm({ ...policyForm, duration: e.target.value })
                    }
                    min="1"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="edit-description">Description</label>
                <textarea
                  id="edit-description"
                  value={policyForm.description}
                  onChange={(e) =>
                    setPolicyForm({ ...policyForm, description: e.target.value })
                  }
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-terms">Terms & Conditions</label>
                <textarea
                  id="edit-terms"
                  value={policyForm.terms}
                  onChange={(e) =>
                    setPolicyForm({ ...policyForm, terms: e.target.value })
                  }
                  rows="3"
                />
              </div>

              <div className="form-actions">
                <button type="button" onClick={closeModal} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary-modern">
                  💾 Update Policy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPolicyManagement;