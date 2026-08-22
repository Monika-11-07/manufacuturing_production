// ApexMES Enterprise Client Controller

document.addEventListener('DOMContentLoaded', () => {
    // Application State
    const state = {
        activeModule: 'dashboard',
        data: [],
        authToken: localStorage.getItem('apex_auth_token') || '',
        currentUser: JSON.parse(localStorage.getItem('apex_user_info') || '{}'),
        searchQuery: '',
        charts: {},
        editingId: null
    };

    // DOM Elements - View Wrappers
    const authWrapper = document.getElementById('authWrapper');
    const signupView = document.getElementById('signupView');
    const loginView = document.getElementById('loginView');
    const dashboardWrapper = document.getElementById('dashboardWrapper');

    // DOM Elements - Forms & Buttons
    const signupForm = document.getElementById('signupForm');
    const loginForm = document.getElementById('loginForm');
    const linkToLogin = document.getElementById('linkToLogin');
    const linkToSignup = document.getElementById('linkToSignup');
    const btnLogout = document.getElementById('btnLogout');

    // Dashboard DOM Elements
    const navItems = document.querySelectorAll('.nav-item');
    const moduleTitle = document.getElementById('moduleTitle');
    const moduleSubtitle = document.getElementById('moduleSubtitle');
    const tableHeaderTitle = document.getElementById('tableHeaderTitle');
    const tableHead = document.getElementById('tableHead');
    const tableBody = document.getElementById('tableBody');
    const chartsSection = document.getElementById('chartsSection');
    const globalSearch = document.getElementById('globalSearch');
    const btnRefreshTable = document.getElementById('btnRefreshTable');
    const btnNewRecord = document.getElementById('btnNewRecord');
    
    // Modal Elements
    const recordModal = document.getElementById('recordModal');
    const modalTitle = document.getElementById('modalTitle');
    const recordForm = document.getElementById('recordForm');
    const formFieldsContainer = document.getElementById('formFieldsContainer');
    const btnCloseModal = document.getElementById('btnCloseModal');
    const btnCancelModal = document.getElementById('btnCancelModal');

    // Navigation View Switchers
    function showSignupView() {
        authWrapper.style.display = 'flex';
        signupView.style.display = 'block';
        loginView.style.display = 'none';
        dashboardWrapper.style.display = 'none';
    }

    function showLoginView() {
        authWrapper.style.display = 'flex';
        signupView.style.display = 'none';
        loginView.style.display = 'block';
        dashboardWrapper.style.display = 'none';
    }

    function showDashboardView() {
        authWrapper.style.display = 'none';
        dashboardWrapper.style.display = 'flex';
        
        // Update user badge
        if (state.currentUser.username) {
            document.getElementById('userName').innerText = state.currentUser.username;
            document.getElementById('userRole').innerText = state.currentUser.role || 'Operator';
            document.getElementById('userAvatar').innerText = (state.currentUser.username[0] || 'A').toUpperCase();
        }

        initCharts();
        loadModuleData(state.activeModule);
    }

    // Toast Alert Helper
    function showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <i class="fa-solid ${type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation'}"></i>
            <span>${message}</span>
        `;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    // API Fetch Client
    async function apiFetch(url, options = {}) {
        const headers = { 'Content-Type': 'application/json', ...options.headers };
        if (state.authToken) {
            headers['Authorization'] = `Token ${state.authToken}`;
        }
        try {
            const response = await fetch(url, { ...options, headers });
            if (response.status === 204) return true;
            const data = await response.json();
            if (!response.ok) {
                const errorMsg = data.detail || (typeof data === 'object' ? Object.values(data).flat().join(', ') : 'API Request Failed');
                throw new Error(errorMsg);
            }
            return data;
        } catch (err) {
            console.error('API Error:', err);
            showToast(err.message || 'API request error', 'error');
            return null;
        }
    }

    // Auth Form Handlers
    linkToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        showLoginView();
    });

    linkToSignup.addEventListener('click', (e) => {
        e.preventDefault();
        showSignupView();
    });

    // 1. Signup Form Submit
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('signupUsername').value;
        const email = document.getElementById('signupEmail').value;
        const first_name = document.getElementById('signupFirstName').value;
        const last_name = document.getElementById('signupLastName').value;
        const role = document.getElementById('signupRole').value;
        const password = document.getElementById('signupPassword').value;
        const password2 = document.getElementById('signupPassword2').value;

        if (password !== password2) {
            showToast('Passwords do not match', 'error');
            return;
        }

        const res = await apiFetch('/api/accounts/register/', {
            method: 'POST',
            body: JSON.stringify({ username, email, first_name, last_name, role, password, password2 })
        });

        if (res) {
            showToast('Account created successfully! Please log in.', 'success');
            document.getElementById('loginUsername').value = username;
            showLoginView();
        }
    });

    // 2. Login Form Submit
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;

        const data = await apiFetch('/api/accounts/api-token-auth/', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        if (data && data.token) {
            state.authToken = data.token;
            state.currentUser = { username, role: 'Operator' };
            localStorage.setItem('apex_auth_token', data.token);
            localStorage.setItem('apex_user_info', JSON.stringify(state.currentUser));

            showToast('Logged in successfully!', 'success');
            showDashboardView();
        }
    });

    // 3. Logout Handler
    btnLogout.addEventListener('click', () => {
        state.authToken = '';
        state.currentUser = {};
        localStorage.removeItem('apex_auth_token');
        localStorage.removeItem('apex_user_info');
        showToast('Signed out successfully', 'success');
        showLoginView();
    });

    // Module Config Mapping
    const modulesConfig = {
        dashboard: {
            title: 'Manufacturing Overview',
            subtitle: 'Real-time plant performance and operational metrics',
            endpoint: '/api/production/products/'
        },
        production: {
            title: 'Production Management',
            subtitle: 'Track finished products, batches, and output schedules',
            endpoint: '/api/production/products/',
            headers: ['ID', 'Name', 'Category', 'Quantity', 'Production Date', 'Actions'],
            fields: [
                { name: 'name', label: 'Product Name', type: 'text', placeholder: 'e.g. Industrial Steel Bolt M8', required: true },
                { name: 'category', label: 'Category', type: 'text', placeholder: 'e.g. Fasteners / Machined Parts', required: true },
                { name: 'quantity', label: 'Quantity', type: 'number', placeholder: 'e.g. 500', required: true },
                { name: 'production_date', label: 'Production Date', type: 'date', required: true },
                { name: 'description', label: 'Description', type: 'textarea', placeholder: 'e.g. Grade 316 stainless steel hex bolt for engine assembly' }
            ]
        },
        inventory: {
            title: 'Inventory Stock',
            subtitle: 'Raw materials, SKU tracking, and reorder levels',
            endpoint: '/api/inventory/items/',
            headers: ['SKU', 'Item Name', 'On Hand', 'Reorder Level', 'Location', 'Actions'],
            fields: [
                { name: 'sku', label: 'SKU Code', type: 'text', placeholder: 'e.g. RAW-STL-001', required: true },
                { name: 'name', label: 'Item Name', type: 'text', placeholder: 'e.g. Cold Rolled Steel Sheet 2mm', required: true },
                { name: 'quantity_on_hand', label: 'Quantity On Hand', type: 'number', placeholder: 'e.g. 1250', required: true },
                { name: 'reorder_level', label: 'Reorder Level', type: 'number', placeholder: 'e.g. 200', required: true },
                { name: 'location', label: 'Storage Location', type: 'text', placeholder: 'e.g. Warehouse A - Rack 04' },
                { name: 'description', label: 'Description', type: 'textarea', placeholder: 'e.g. Primary metal sheet stock for chassis fabrication' }
            ]
        },
        procurement: {
            title: 'Procurement & Purchase Orders',
            subtitle: 'Manage purchase requisitions and supplier contracts',
            endpoint: '/api/procurement/orders/',
            headers: ['PO ID', 'Supplier ID', 'Item ID', 'Quantity', 'Status', 'Actions'],
            fields: [
                { name: 'supplier', label: 'Supplier ID', type: 'number', placeholder: 'e.g. 1 (Select Supplier ID)', required: true },
                { name: 'item', label: 'Item ID', type: 'number', placeholder: 'e.g. 1 (Select Inventory Item ID)', required: true },
                { name: 'quantity', label: 'Order Quantity', type: 'number', placeholder: 'e.g. 1000', required: true },
                { name: 'status', label: 'Status', type: 'select', options: ['pending', 'ordered', 'received', 'cancelled'] },
                { name: 'remarks', label: 'Remarks', type: 'textarea', placeholder: 'e.g. Urgent delivery needed for Q3 batch production' }
            ]
        },
        quality: {
            title: 'Quality Assurance & Inspections',
            subtitle: 'Defect rates, pass/fail metrics, and inspection logs',
            endpoint: '/api/quality/checks/',
            headers: ['QC ID', 'Source', 'Item ID', 'Inspected', 'Passed', 'Failed', 'Status', 'Actions'],
            fields: [
                { name: 'source_type', label: 'Source Type', type: 'select', options: ['purchase', 'production'] },
                { name: 'item', label: 'Item ID', type: 'number', placeholder: 'e.g. 1 (Select Inventory Item ID)', required: true },
                { name: 'inspected_quantity', label: 'Inspected Qty', type: 'number', placeholder: 'e.g. 100', required: true },
                { name: 'passed_quantity', label: 'Passed Qty', type: 'number', placeholder: 'e.g. 95', required: true },
                { name: 'failed_quantity', label: 'Failed Qty', type: 'number', placeholder: 'e.g. 5', required: true },
                { name: 'status', label: 'Status', type: 'select', options: ['pending', 'passed', 'failed', 'rework'] },
                { name: 'remarks', label: 'QC Notes', type: 'textarea', placeholder: 'e.g. Surface finish meets Ra 0.8um specification' }
            ]
        },
        maintenance: {
            title: 'Equipment Maintenance',
            subtitle: 'Machine operational logs, service tickets, and health status',
            endpoint: '/api/maintenance/machines/',
            headers: ['ID', 'Machine Name', 'Code', 'Location', 'Installed Date', 'Status', 'Actions'],
            fields: [
                { name: 'name', label: 'Machine Name', type: 'text', placeholder: 'e.g. CNC Milling Center #3', required: true },
                { name: 'code', label: 'Machine Code', type: 'text', placeholder: 'e.g. MCH-CNC-03', required: true },
                { name: 'location', label: 'Plant Location', type: 'text', placeholder: 'e.g. Plant Bay B2' },
                { name: 'installed_date', label: 'Installation Date', type: 'date' },
                { name: 'status', label: 'Operational Status', type: 'select', options: ['Operational', 'Under Maintenance', 'Decommissioned'] }
            ]
        },
        employees: {
            title: 'Workforce Directory',
            subtitle: 'Employee records, roles, and shift assignments',
            endpoint: '/api/employees/employees/',
            headers: ['Emp Code', 'Full Name', 'Email', 'Phone', 'Status', 'Actions'],
            fields: [
                { name: 'full_name', label: 'Full Name', type: 'text', placeholder: 'e.g. Sarah Jenkins', required: true },
                { name: 'emp_code', label: 'Employee Code', type: 'text', placeholder: 'e.g. EMP-2024-089', required: true },
                { name: 'email', label: 'Email', type: 'email', placeholder: 'e.g. s.jenkins@company.com' },
                { name: 'phone', label: 'Phone', type: 'text', placeholder: 'e.g. +1 (555) 234-5678' },
                { name: 'status', label: 'Employment Status', type: 'select', options: ['active', 'inactive'] }
            ]
        },
        attendance: {
            title: 'Attendance Logs',
            subtitle: 'Daily clock-in/clock-out records and worked hours',
            endpoint: '/api/attendance/attendance/',
            headers: ['ID', 'Employee ID', 'Date', 'Check In', 'Check Out', 'Hours', 'Status', 'Actions'],
            fields: [
                { name: 'employee', label: 'Employee ID', type: 'number', placeholder: 'e.g. 1 (Select Employee ID)', required: true },
                { name: 'date', label: 'Date', type: 'date', required: true },
                { name: 'check_in', label: 'Check In Time', type: 'text', placeholder: 'e.g. 08:30:00' },
                { name: 'check_out', label: 'Check Out Time', type: 'text', placeholder: 'e.g. 17:15:00' },
                { name: 'status', label: 'Status', type: 'select', options: ['present', 'absent', 'leave'] }
            ]
        },
        warehouse: {
            title: 'Warehouse Bins',
            subtitle: 'Warehouse locations, zone capacity, and storage racks',
            endpoint: '/api/warehouse/warehouses/',
            headers: ['ID', 'Warehouse Name', 'Code', 'Address', 'Contact', 'Actions'],
            fields: [
                { name: 'name', label: 'Warehouse Name', type: 'text', placeholder: 'e.g. Central Logistics Hub', required: true },
                { name: 'code', label: 'Warehouse Code', type: 'text', placeholder: 'e.g. WH-NORTH-01', required: true },
                { name: 'address', label: 'Address', type: 'textarea', placeholder: 'e.g. 100 Industrial Parkway, Zone 4' },
                { name: 'contact', label: 'Contact Details', type: 'text', placeholder: 'e.g. +1 (555) 987-6543 (Logistics Desk)' }
            ]
        },
        accounts: {
            title: 'Accounts & User Roles',
            subtitle: 'System user accounts and security roles',
            endpoint: '/api/accounts/users/',
            headers: ['ID', 'Username', 'Email', 'Role', 'Status', 'Actions'],
            fields: [
                { name: 'username', label: 'Username', type: 'text', placeholder: 'e.g. m_operator', required: true },
                { name: 'email', label: 'Email', type: 'email', placeholder: 'e.g. m_operator@factory.com' },
                { name: 'role', label: 'Role', type: 'select', options: ['admin', 'manager', 'operator', 'viewer'] }
            ]
        }
    };

    // Load Overview Metrics
    async function updateKPIs() {
        const [prod, inv, maint, emp] = await Promise.all([
            apiFetch('/api/production/products/'),
            apiFetch('/api/inventory/items/'),
            apiFetch('/api/maintenance/machines/'),
            apiFetch('/api/employees/employees/')
        ]);

        if (prod) {
            const prodList = Array.isArray(prod) ? prod : prod.results || [];
            const totalQty = prodList.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
            document.getElementById('kpiProducts').innerText = totalQty.toLocaleString();
        }
        if (inv) {
            const invList = Array.isArray(inv) ? inv : inv.results || [];
            const totalStock = invList.reduce((acc, curr) => acc + (curr.quantity_on_hand || 0), 0);
            document.getElementById('kpiInventory').innerText = totalStock.toLocaleString();
        }
        if (maint) {
            const maintList = Array.isArray(maint) ? maint : maint.results || [];
            document.getElementById('kpiMaintenance').innerText = maintList.length;
        }
        if (emp) {
            const empList = Array.isArray(emp) ? emp : emp.results || [];
            document.getElementById('kpiEmployees').innerText = empList.length;
        }
    }

    // Chart.js Setup
    function initCharts() {
        if (state.charts.prod) state.charts.prod.destroy();
        if (state.charts.qual) state.charts.qual.destroy();

        const ctxProd = document.getElementById('productionChart').getContext('2d');
        const ctxQual = document.getElementById('qualityChart').getContext('2d');

        state.charts.prod = new Chart(ctxProd, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Units Produced',
                    data: [140, 210, 310, 290, 450, 380, 520],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.15)',
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: '#9ca3af' } } },
                scales: {
                    x: { ticks: { color: '#9ca3af' }, grid: { color: '#1f2937' } },
                    y: { ticks: { color: '#9ca3af' }, grid: { color: '#1f2937' } }
                }
            }
        });

        state.charts.qual = new Chart(ctxQual, {
            type: 'doughnut',
            data: {
                labels: ['Passed', 'Pending', 'Failed'],
                datasets: [{
                    data: [92, 5, 3],
                    backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { color: '#9ca3af' } } }
            }
        });
    }

    // Load active module data
    async function loadModuleData(moduleKey) {
        const config = modulesConfig[moduleKey];
        if (!config) return;

        moduleTitle.innerText = config.title;
        moduleSubtitle.innerText = config.subtitle;
        tableHeaderTitle.innerText = `${config.title} Records`;

        chartsSection.style.display = (moduleKey === 'dashboard') ? 'grid' : 'none';

        const res = await apiFetch(config.endpoint);
        let items = [];
        if (res) {
            items = Array.isArray(res) ? res : (res.results || []);
        }
        state.data = items;

        renderTable();
        updateKPIs();
    }

    // Render Table
    function renderTable() {
        const config = modulesConfig[state.activeModule];
        let headers = config.headers || ['ID', 'Name', 'Details', 'Actions'];
        
        if (state.activeModule === 'dashboard') {
            headers = ['Product ID', 'Product Name', 'Category', 'Quantity', 'Production Date', 'Actions'];
        }

        tableHead.innerHTML = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;

        const filtered = state.data.filter(item => {
            if (!state.searchQuery) return true;
            return JSON.stringify(item).toLowerCase().includes(state.searchQuery.toLowerCase());
        });

        if (filtered.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="${headers.length}" style="text-align: center; color: var(--text-muted); padding: 2rem;">
                        No records found in ${config.title}
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = filtered.map(item => `
            <tr>
                ${renderRowCells(state.activeModule, item)}
                <td>
                    <div style="display: flex; gap: 0.4rem;">
                        <button class="btn btn-glass" style="padding: 0.35rem 0.6rem;" onclick="window.editRecord(${item.id})">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="btn btn-danger" style="padding: 0.35rem 0.6rem;" onclick="window.deleteRecord(${item.id})">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    function renderRowCells(moduleKey, item) {
        switch(moduleKey) {
            case 'dashboard':
            case 'production':
                return `
                    <td>#PROD-${item.id}</td>
                    <td><strong>${item.name || ''}</strong></td>
                    <td><span class="badge badge-info">${item.category || 'General'}</span></td>
                    <td><strong>${item.quantity || 0}</strong></td>
                    <td>${item.production_date || '-'}</td>
                `;
            case 'inventory':
                return `
                    <td><code>${item.sku || ''}</code></td>
                    <td><strong>${item.name || ''}</strong></td>
                    <td><strong>${item.quantity_on_hand || 0}</strong></td>
                    <td><span class="badge ${item.quantity_on_hand <= item.reorder_level ? 'badge-danger' : 'badge-success'}">${item.reorder_level || 0}</span></td>
                    <td>${item.location || 'N/A'}</td>
                `;
            case 'procurement':
                return `
                    <td>#PO-${item.id}</td>
                    <td>Supplier #${item.supplier}</td>
                    <td>Item #${item.item}</td>
                    <td>${item.quantity}</td>
                    <td><span class="badge badge-${item.status === 'received' ? 'success' : 'warning'}">${item.status}</span></td>
                `;
            case 'quality':
                return `
                    <td>#QC-${item.id}</td>
                    <td><span class="badge badge-info">${item.source_type}</span></td>
                    <td>Item #${item.item}</td>
                    <td>${item.inspected_quantity}</td>
                    <td><span class="badge badge-success">${item.passed_quantity}</span></td>
                    <td><span class="badge badge-danger">${item.failed_quantity}</span></td>
                    <td><span class="badge badge-${item.status === 'passed' ? 'success' : 'warning'}">${item.status}</span></td>
                `;
            case 'maintenance':
                return `
                    <td>#MCH-${item.id}</td>
                    <td><strong>${item.name || ''}</strong></td>
                    <td><code>${item.code || ''}</code></td>
                    <td>${item.location || 'Plant Floor'}</td>
                    <td>${item.installed_date || '-'}</td>
                    <td><span class="badge badge-${item.status === 'Operational' ? 'success' : 'warning'}">${item.status}</span></td>
                `;
            case 'employees':
                return `
                    <td><code>${item.emp_code || ''}</code></td>
                    <td><strong>${item.full_name || ''}</strong></td>
                    <td>${item.email || '-'}</td>
                    <td>${item.phone || '-'}</td>
                    <td><span class="badge badge-${item.status === 'active' ? 'success' : 'danger'}">${item.status}</span></td>
                `;
            case 'attendance':
                return `
                    <td>#ATT-${item.id}</td>
                    <td>Emp #${item.employee}</td>
                    <td>${item.date}</td>
                    <td>${item.check_in || '-'}</td>
                    <td>${item.check_out || '-'}</td>
                    <td><strong>${item.total_hours || 0} hrs</strong></td>
                    <td><span class="badge badge-${item.status === 'present' ? 'success' : 'danger'}">${item.status}</span></td>
                `;
            case 'warehouse':
                return `
                    <td>#WH-${item.id}</td>
                    <td><strong>${item.name || ''}</strong></td>
                    <td><code>${item.code || ''}</code></td>
                    <td>${item.address || '-'}</td>
                    <td>${item.contact || '-'}</td>
                `;
            case 'accounts':
                return `
                    <td>#USR-${item.id}</td>
                    <td><strong>${item.username || ''}</strong></td>
                    <td>${item.email || '-'}</td>
                    <td><span class="badge badge-info">${item.role || 'Operator'}</span></td>
                    <td><span class="badge badge-success">Active</span></td>
                `;
            default:
                return `<td>${item.id}</td><td>${item.name || 'Record'}</td><td>-</td>`;
        }
    }

    // Modal Form Handler
    function openRecordModal(editItem = null) {
        const config = modulesConfig[state.activeModule];
        if (!config || !config.fields) {
            showToast('Editing not configured for overview view', 'error');
            return;
        }

        state.editingId = editItem ? editItem.id : null;
        modalTitle.innerText = editItem ? `Edit ${config.title}` : `Add ${config.title}`;

        formFieldsContainer.innerHTML = config.fields.map(field => {
            const val = editItem ? (editItem[field.name] !== undefined ? editItem[field.name] : '') : '';
            const placeholderAttr = field.placeholder ? `placeholder="${field.placeholder}"` : '';
            if (field.type === 'select') {
                return `
                    <div class="form-group">
                        <label class="form-label">${field.label}</label>
                        <select name="${field.name}" class="form-control">
                            ${field.options.map(opt => `<option value="${opt}" ${val === opt ? 'selected' : ''}>${opt.toUpperCase()}</option>`).join('')}
                        </select>
                    </div>
                `;
            } else if (field.type === 'textarea') {
                return `
                    <div class="form-group">
                        <label class="form-label">${field.label}</label>
                        <textarea name="${field.name}" class="form-control" rows="3" ${placeholderAttr}>${val}</textarea>
                    </div>
                `;
            } else {
                return `
                    <div class="form-group">
                        <label class="form-label">${field.label}</label>
                        <input type="${field.type}" name="${field.name}" value="${val}" class="form-control" ${placeholderAttr} ${field.required ? 'required' : ''}>
                    </div>
                `;
            }
        }).join('');

        recordModal.classList.add('active');
    }

    recordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const config = modulesConfig[state.activeModule];
        const formData = new FormData(recordForm);
        const payload = {};
        formData.forEach((value, key) => { payload[key] = value; });

        let url = config.endpoint;
        let method = 'POST';

        if (state.editingId) {
            url = `${config.endpoint}${state.editingId}/`;
            method = 'PUT';
        }

        const res = await apiFetch(url, { method, body: JSON.stringify(payload) });
        if (res) {
            showToast(`Record ${state.editingId ? 'updated' : 'saved'} successfully!`, 'success');
            recordModal.classList.remove('active');
            loadModuleData(state.activeModule);
        }
    });

    window.deleteRecord = async function(id) {
        if (!confirm('Are you sure you want to delete this record?')) return;
        const config = modulesConfig[state.activeModule];
        const res = await apiFetch(`${config.endpoint}${id}/`, { method: 'DELETE' });
        if (res !== null) {
            showToast('Record deleted', 'success');
            loadModuleData(state.activeModule);
        }
    };

    window.editRecord = function(id) {
        const item = state.data.find(d => d.id === id);
        if (item) openRecordModal(item);
    };

    // Sidebar navigation listener
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            const moduleKey = item.getAttribute('data-module');
            state.activeModule = moduleKey;
            loadModuleData(moduleKey);
        });
    });

    btnNewRecord.addEventListener('click', () => openRecordModal());
    btnCloseModal.addEventListener('click', () => recordModal.classList.remove('active'));
    btnCancelModal.addEventListener('click', () => recordModal.classList.remove('active'));
    btnRefreshTable.addEventListener('click', () => loadModuleData(state.activeModule));

    globalSearch.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        renderTable();
    });

    // INITIAL ROUTING CHECK
    if (state.authToken) {
        showDashboardView();
    } else {
        showSignupView();
    }
});
