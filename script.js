class ContentManager {
    constructor() {
        this.storageKey = 'content_scheduler_data';
        this.contents = [];
        this.currentFilter = {
            owner: '',
            status: ''
        };
        this.currentEditingId = null;
        this.currentDetailId = null;
        
        this.init();
    }
    
    init() {
        this.loadData();
        this.bindEvents();
        this.render();
    }
    
    loadData() {
        try {
            const storedData = localStorage.getItem(this.storageKey);
            if (storedData) {
                this.contents = JSON.parse(storedData);
            } else {
                this.contents = this.getSampleData();
                this.saveData();
            }
        } catch (error) {
            console.error('加载数据失败:', error);
            this.contents = this.getSampleData();
        }
    }
    
    getSampleData() {
        return [
            {
                id: this.generateId(),
                title: '产品新功能介绍文章',
                description: '详细介绍我们最新推出的智能排期功能，包括时间线视图、自动提醒和团队协作功能。',
                owner: '张三',
                status: '待整理',
                createdAt: Date.now() - 86400000,
                updatedAt: Date.now() - 86400000
            },
            {
                id: this.generateId(),
                title: '用户使用教程视频脚本',
                description: '制作一个5分钟的使用教程视频，展示如何快速上手内容排期工具。需要包含：注册登录、创建内容、状态流转、团队协作等模块。',
                owner: '李四',
                status: '待撰写',
                createdAt: Date.now() - 172800000,
                updatedAt: Date.now() - 86400000
            },
            {
                id: this.generateId(),
                title: 'Q4营销活动策划方案',
                description: '双11和双12的内容营销策划，包括社交媒体内容、邮件营销、官网活动页面等。',
                owner: '张三',
                status: '待审核',
                createdAt: Date.now() - 259200000,
                updatedAt: Date.now() - 43200000
            },
            {
                id: this.generateId(),
                title: '新用户注册流程优化',
                description: '优化新用户的注册和引导流程，提高转化率。',
                owner: '王五',
                status: '已发布',
                createdAt: Date.now() - 345600000,
                updatedAt: Date.now() - 172800000
            }
        ];
    }
    
    saveData() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.contents));
        } catch (error) {
            console.error('保存数据失败:', error);
            alert('保存数据失败，请检查浏览器存储空间');
        }
    }
    
    generateId() {
        return 'content_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    getUniqueOwners() {
        const owners = new Set();
        this.contents.forEach(content => {
            if (content.owner) {
                owners.add(content.owner);
            }
        });
        return Array.from(owners).sort();
    }
    
    getFilteredContents() {
        return this.contents.filter(content => {
            const ownerMatch = !this.currentFilter.owner || content.owner === this.currentFilter.owner;
            const statusMatch = !this.currentFilter.status || content.status === this.currentFilter.status;
            return ownerMatch && statusMatch;
        });
    }
    
    getContentById(id) {
        return this.contents.find(content => content.id === id);
    }
    
    createContent(data) {
        const now = Date.now();
        const newContent = {
            id: this.generateId(),
            title: data.title,
            description: data.description || '',
            owner: data.owner,
            status: data.status || '待整理',
            createdAt: now,
            updatedAt: now
        };
        
        this.contents.unshift(newContent);
        this.saveData();
        return newContent;
    }
    
    updateContent(id, data) {
        const index = this.contents.findIndex(content => content.id === id);
        if (index !== -1) {
            this.contents[index] = {
                ...this.contents[index],
                title: data.title,
                description: data.description || '',
                owner: data.owner,
                status: data.status,
                updatedAt: Date.now()
            };
            this.saveData();
            return this.contents[index];
        }
        return null;
    }
    
    updateStatus(id, newStatus) {
        const content = this.getContentById(id);
        if (content) {
            content.status = newStatus;
            content.updatedAt = Date.now();
            this.saveData();
            return content;
        }
        return null;
    }
    
    getNextStatuses(currentStatus) {
        const statusFlow = {
            '待整理': ['待撰写'],
            '待撰写': ['待整理', '待审核'],
            '待审核': ['待撰写', '已发布'],
            '已发布': ['待审核']
        };
        return statusFlow[currentStatus] || [];
    }
    
    render() {
        this.renderOwnerFilter();
        this.renderContentList();
    }
    
    renderOwnerFilter() {
        const ownerSelect = document.getElementById('filter-owner');
        const currentValue = ownerSelect.value;
        
        ownerSelect.innerHTML = '<option value="">全部</option>';
        
        const owners = this.getUniqueOwners();
        owners.forEach(owner => {
            const option = document.createElement('option');
            option.value = owner;
            option.textContent = owner;
            ownerSelect.appendChild(option);
        });
        
        if (currentValue) {
            ownerSelect.value = currentValue;
        }
    }
    
    renderContentList() {
        const contentList = document.getElementById('content-list');
        const emptyState = document.getElementById('empty-state');
        const filteredContents = this.getFilteredContents();
        
        if (filteredContents.length === 0) {
            contentList.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }
        
        emptyState.classList.add('hidden');
        
        contentList.innerHTML = filteredContents.map(content => this.renderCard(content)).join('');
        
        this.bindCardEvents();
    }
    
    renderCard(content) {
        const description = content.description || '暂无描述';
        const shortDescription = description.length > 80 ? description.substring(0, 80) + '...' : description;
        
        return `
            <div class="content-card" data-id="${content.id}">
                <div class="card-header">
                    <h3 class="card-title">${this.escapeHtml(content.title)}</h3>
                    <span class="card-status status-${content.status}">${content.status}</span>
                </div>
                <div class="card-body">
                    <p class="card-description">${this.escapeHtml(shortDescription)}</p>
                </div>
                <div class="card-footer">
                    <span class="card-owner">负责人: ${this.escapeHtml(content.owner)}</span>
                    <div class="card-actions">
                        <button class="btn card-edit-btn" data-id="${content.id}">编辑</button>
                    </div>
                </div>
            </div>
        `;
    }
    
    renderDetail(content) {
        const description = content.description || '暂无描述';
        const nextStatuses = this.getNextStatuses(content.status);
        
        let statusButtonsHtml = '';
        nextStatuses.forEach(status => {
            const btnClass = this.getStatusButtonClass(status);
            statusButtonsHtml += `<button class="btn btn-status ${btnClass}" data-status="${status}">${status}</button>`;
        });
        
        return `
            <div class="detail-item">
                <div class="detail-label">标题</div>
                <div class="detail-value">${this.escapeHtml(content.title)}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">负责人</div>
                <div class="detail-value">${this.escapeHtml(content.owner)}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">当前状态</div>
                <div class="detail-value">
                    <span class="card-status status-${content.status}">${content.status}</span>
                </div>
            </div>
            <div class="detail-item">
                <div class="detail-label">描述</div>
                <div class="detail-value description">${this.escapeHtml(description)}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">创建时间</div>
                <div class="detail-value">${this.formatDate(content.createdAt)}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">最后更新</div>
                <div class="detail-value">${this.formatDate(content.updatedAt)}</div>
            </div>
        `;
    }
    
    renderStatusButtons(currentStatus) {
        const nextStatuses = this.getNextStatuses(currentStatus);
        let html = '';
        
        nextStatuses.forEach(status => {
            const btnClass = this.getStatusButtonClass(status);
            html += `<button class="btn btn-status ${btnClass}" data-status="${status}">移至${status}</button>`;
        });
        
        return html;
    }
    
    getStatusButtonClass(status) {
        const classMap = {
            '待整理': 'btn-status-pending',
            '待撰写': 'btn-status-writing',
            '待审核': 'btn-status-review',
            '已发布': 'btn-status-published'
        };
        return classMap[status] || '';
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    formatDate(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    bindEvents() {
        document.getElementById('new-content-btn').addEventListener('click', () => {
            this.openCreateModal();
        });
        
        document.getElementById('close-modal-btn').addEventListener('click', () => {
            this.closeModal();
        });
        
        document.getElementById('cancel-btn').addEventListener('click', () => {
            this.closeModal();
        });
        
        document.getElementById('content-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });
        
        document.getElementById('filter-owner').addEventListener('change', (e) => {
            this.currentFilter.owner = e.target.value;
            this.renderContentList();
        });
        
        document.getElementById('filter-status').addEventListener('change', (e) => {
            this.currentFilter.status = e.target.value;
            this.renderContentList();
        });
        
        document.getElementById('close-detail-btn').addEventListener('click', () => {
            this.closeDetailModal();
        });
        
        document.getElementById('edit-detail-btn').addEventListener('click', () => {
            if (this.currentDetailId) {
                this.closeDetailModal();
                this.openEditModal(this.currentDetailId);
            }
        });
        
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    if (modal.id === 'content-modal') {
                        this.closeModal();
                    } else if (modal.id === 'detail-modal') {
                        this.closeDetailModal();
                    }
                }
            });
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
                this.closeDetailModal();
            }
        });
    }
    
    bindCardEvents() {
        document.querySelectorAll('.content-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('card-edit-btn')) {
                    const id = card.dataset.id;
                    this.openDetailModal(id);
                }
            });
        });
        
        document.querySelectorAll('.card-edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                this.openEditModal(id);
            });
        });
    }
    
    openCreateModal() {
        this.currentEditingId = null;
        document.getElementById('modal-title').textContent = '新建内容';
        document.getElementById('content-form').reset();
        document.getElementById('content-id').value = '';
        document.getElementById('content-status').value = '待整理';
        document.getElementById('content-modal').classList.remove('hidden');
        document.getElementById('content-title').focus();
    }
    
    openEditModal(id) {
        const content = this.getContentById(id);
        if (!content) return;
        
        this.currentEditingId = id;
        document.getElementById('modal-title').textContent = '编辑内容';
        document.getElementById('content-id').value = content.id;
        document.getElementById('content-title').value = content.title;
        document.getElementById('content-owner').value = content.owner;
        document.getElementById('content-description').value = content.description || '';
        document.getElementById('content-status').value = content.status;
        document.getElementById('content-modal').classList.remove('hidden');
        document.getElementById('content-title').focus();
    }
    
    closeModal() {
        document.getElementById('content-modal').classList.add('hidden');
        this.currentEditingId = null;
    }
    
    openDetailModal(id) {
        const content = this.getContentById(id);
        if (!content) return;
        
        this.currentDetailId = id;
        const detailContent = document.getElementById('detail-content');
        const statusButtonsContainer = document.querySelector('.status-change-buttons');
        
        detailContent.innerHTML = this.renderDetail(content);
        statusButtonsContainer.innerHTML = this.renderStatusButtons(content.status);
        
        statusButtonsContainer.querySelectorAll('.btn-status').forEach(btn => {
            btn.addEventListener('click', () => {
                const newStatus = btn.dataset.status;
                this.handleStatusChange(id, newStatus);
            });
        });
        
        document.getElementById('detail-modal').classList.remove('hidden');
    }
    
    closeDetailModal() {
        document.getElementById('detail-modal').classList.add('hidden');
        this.currentDetailId = null;
    }
    
    handleFormSubmit() {
        const formData = {
            title: document.getElementById('content-title').value.trim(),
            owner: document.getElementById('content-owner').value.trim(),
            description: document.getElementById('content-description').value.trim(),
            status: document.getElementById('content-status').value
        };
        
        if (!formData.title) {
            alert('请输入标题');
            return;
        }
        
        if (!formData.owner) {
            alert('请输入负责人');
            return;
        }
        
        let content;
        let isNewContent = false;
        
        if (this.currentEditingId) {
            content = this.updateContent(this.currentEditingId, formData);
        } else {
            content = this.createContent(formData);
            isNewContent = true;
        }
        
        this.closeModal();
        this.render();
        
        if (content) {
            if (isNewContent) {
                this.showNotification(`内容"${content.title}"创建成功`);
            } else {
                const ownerMatch = !this.currentFilter.owner || content.owner === this.currentFilter.owner;
                const statusMatch = !this.currentFilter.status || content.status === this.currentFilter.status;
                const isVisibleInFilter = ownerMatch && statusMatch;
                
                if (isVisibleInFilter) {
                    this.showNotification(`内容"${content.title}"更新成功`);
                } else {
                    this.showNotification(`内容"${content.title}"已更新，由于筛选条件限制，该内容已从当前视图中移除`);
                }
            }
        }
    }
    
    handleStatusChange(id, newStatus) {
        const content = this.updateStatus(id, newStatus);
        if (!content) return;
        
        const ownerMatch = !this.currentFilter.owner || content.owner === this.currentFilter.owner;
        const statusMatch = !this.currentFilter.status || content.status === this.currentFilter.status;
        const isVisibleInFilter = ownerMatch && statusMatch;
        
        this.render();
        
        if (isVisibleInFilter) {
            this.refreshDetailModal(content);
        } else {
            this.closeDetailModal();
            this.showNotification(`内容状态已更新为"${newStatus}"，由于筛选条件限制，该内容已从当前视图中移除`);
        }
    }
    
    refreshDetailModal(content) {
        if (!this.currentDetailId || this.currentDetailId !== content.id) return;
        
        const detailContent = document.getElementById('detail-content');
        const statusButtonsContainer = document.querySelector('.status-change-buttons');
        
        detailContent.innerHTML = this.renderDetail(content);
        statusButtonsContainer.innerHTML = this.renderStatusButtons(content.status);
        
        statusButtonsContainer.querySelectorAll('.btn-status').forEach(btn => {
            btn.addEventListener('click', () => {
                const status = btn.dataset.status;
                this.handleStatusChange(content.id, status);
            });
        });
    }
    
    showNotification(message) {
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `
            <span class="notification-message">${this.escapeHtml(message)}</span>
            <button class="notification-close">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.remove();
        });
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ContentManager();
});
