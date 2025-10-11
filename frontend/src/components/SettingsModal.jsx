import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

export default function SettingsModal({ isOpen, onClose, config: initialConfig, onSave, onConfigLoaded }) {
	const [activeTab, setActiveTab] = useState('general');
	const [loading, setLoading] = useState(false);
	const [saving, setSaving] = useState(false);
	const [formData, setFormData] = useState({
		passphrase: '',
		onedrive: { clientId: '', clientSecret: '' },
		gdrive: { clientId: '', clientSecret: '' },
		notifications: {
			email: {
				enabled: false,
				host: '',
				port: 587,
				secure: false,
				user: '',
				pass: '',
				from: '',
				to: ''
			},
			push: {
				enabled: false,
				publicKey: '',
				privateKey: '',
				subject: 'mailto:admin@example.com'
			}
		}
	});

	const mergeConfig = (config) => {
		if (!config) return;
		setFormData(prev => ({
			...prev,
			onedrive: { ...prev.onedrive, ...(config.onedrive || {}) },
			gdrive: { ...prev.gdrive, ...(config.gdrive || {}) },
			notifications: {
				email: {
					...prev.notifications.email,
					...((config.notifications && config.notifications.email) || {})
				},
				push: {
					...prev.notifications.push,
					...((config.notifications && config.notifications.push) || {})
				}
			}
		}));
	};

	useEffect(() => {
		if (!isOpen) return;
		mergeConfig(initialConfig);
	}, [initialConfig, isOpen]);

	const loadCurrentConfig = async () => {
		if (!formData.passphrase) {
			alert('⚠️ Enter passphrase to decrypt current configuration.');
			return;
		}
		setLoading(true);
		try {
			const res = await fetch('/auth/config/load', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ passphrase: formData.passphrase })
			});
			if (!res.ok) {
				const payload = await res.json().catch(() => ({}));
				throw new Error(payload.error || 'Failed to load configuration');
			}
			const payload = await res.json();
			if (!payload.success || !payload.data) {
				throw new Error('Invalid passphrase or configuration is empty');
			}
			mergeConfig(payload.data);
			onConfigLoaded?.(payload.data);
			alert('✅ Configuration loaded successfully');
		} catch (err) {
			alert('❌ Error loading configuration: ' + err.message);
		} finally {
			setLoading(false);
		}
	};

	const updateField = (path, value) => {
		const keys = path.split('.');
		setFormData(prev => {
			const newData = { ...prev };
			let current = newData;
			for (let i = 0; i < keys.length - 1; i++) {
				current[keys[i]] = { ...current[keys[i]] };
				current = current[keys[i]];
			}
			current[keys[keys.length - 1]] = value;
			return newData;
		});
	};

	const handleSave = async () => {
		if (!formData.passphrase) {
			alert('⚠️ Enter passphrase to encrypt configuration.');
			return;
		}
		setSaving(true);
		try {
			const result = await onSave(formData);
			if (result?.success) {
				onConfigLoaded?.(result.data || null);
				onClose();
			}
		} catch (err) {
			alert('❌ Save failed: ' + err.message);
		} finally {
			setSaving(false);
		}
	};

	if (!isOpen) return null;

	return (
		<div className="modal-backdrop" onClick={onClose}>
			<div className="modal" style={{ maxWidth: '700px' }} onClick={e => e.stopPropagation()}>
				<div className="modal-header">
					<h2 className="modal-title">⚙️ Settings</h2>
					<button className="modal-close" onClick={onClose}>✕</button>
				</div>

				<div className="tabs">
					<button
						className={`tab ${activeTab === 'general' ? 'active' : ''}`}
						onClick={() => setActiveTab('general')}
					>
						General
					</button>
					<button
						className={`tab ${activeTab === 'oauth' ? 'active' : ''}`}
						onClick={() => setActiveTab('oauth')}
					>
						OAuth
					</button>
					<button
						className={`tab ${activeTab === 'email' ? 'active' : ''}`}
						onClick={() => setActiveTab('email')}
					>
						Email
					</button>
					<button
						className={`tab ${activeTab === 'push' ? 'active' : ''}`}
						onClick={() => setActiveTab('push')}
					>
						Push
					</button>
				</div>

				<div className="modal-body">
					{activeTab === 'general' && (
						<div>
							<div className="input-group">
								<label className="input-label">Encryption Passphrase</label>
								<input
									type="password"
									className="input"
									placeholder="Enter passphrase to encrypt config"
									value={formData.passphrase}
									onChange={e => updateField('passphrase', e.target.value)}
								/>
								<p style={{ fontSize: '13px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
									Used to encrypt sensitive configuration data
								</p>
							</div>
						</div>
					)}

					{activeTab === 'oauth' && (
						<div>
							<div className="card mb-md">
								<div className="card-header">OneDrive</div>
								<div className="card-body">
									<div className="input-group">
										<label className="input-label">Client ID</label>
										<input
											className="input"
											placeholder="OneDrive App Client ID"
											value={formData.onedrive.clientId}
											onChange={e => updateField('onedrive.clientId', e.target.value)}
										/>
									</div>
									<div className="input-group">
										<label className="input-label">Client Secret</label>
										<input
											type="password"
											className="input"
											placeholder="OneDrive App Client Secret"
											value={formData.onedrive.clientSecret}
											onChange={e => updateField('onedrive.clientSecret', e.target.value)}
										/>
									</div>
								</div>
							</div>

							<div className="card">
								<div className="card-header">Google Drive</div>
								<div className="card-body">
									<div className="input-group">
										<label className="input-label">Client ID</label>
										<input
											className="input"
											placeholder="Google Drive Client ID"
											value={formData.gdrive.clientId}
											onChange={e => updateField('gdrive.clientId', e.target.value)}
										/>
									</div>
									<div className="input-group">
										<label className="input-label">Client Secret</label>
										<input
											type="password"
											className="input"
											placeholder="Google Drive Client Secret"
											value={formData.gdrive.clientSecret}
											onChange={e => updateField('gdrive.clientSecret', e.target.value)}
										/>
									</div>
								</div>
							</div>
						</div>
					)}

					{activeTab === 'email' && (
						<div>
							<div className="checkbox-container mb-md">
								<input
									type="checkbox"
									className="checkbox"
									checked={formData.notifications.email.enabled}
									onChange={e => updateField('notifications.email.enabled', e.target.checked)}
								/>
								<span>Enable Email Notifications</span>
							</div>

							{formData.notifications.email.enabled && (
								<>
									<div className="grid grid-2">
										<div className="input-group">
											<label className="input-label">SMTP Host</label>
											<input
												className="input"
												placeholder="smtp.gmail.com"
												value={formData.notifications.email.host}
												onChange={e => updateField('notifications.email.host', e.target.value)}
											/>
										</div>
										<div className="input-group">
											<label className="input-label">Port</label>
											<input
												type="number"
												className="input"
												placeholder="587"
												value={formData.notifications.email.port}
												onChange={e => updateField('notifications.email.port', Number(e.target.value))}
											/>
										</div>
									</div>

									<div className="checkbox-container mb-md">
										<input
											type="checkbox"
											className="checkbox"
											checked={formData.notifications.email.secure}
											onChange={e => updateField('notifications.email.secure', e.target.checked)}
										/>
										<span>Use TLS/SSL</span>
									</div>

									<div className="grid grid-2">
										<div className="input-group">
											<label className="input-label">Username</label>
											<input
												className="input"
												placeholder="your@email.com"
												value={formData.notifications.email.user}
												onChange={e => updateField('notifications.email.user', e.target.value)}
											/>
										</div>
										<div className="input-group">
											<label className="input-label">Password</label>
											<input
												type="password"
												className="input"
												placeholder="SMTP password"
												value={formData.notifications.email.pass}
												onChange={e => updateField('notifications.email.pass', e.target.value)}
											/>
										</div>
									</div>

									<div className="grid grid-2">
										<div className="input-group">
											<label className="input-label">From Address</label>
											<input
												className="input"
												placeholder="noreply@example.com"
												value={formData.notifications.email.from}
												onChange={e => updateField('notifications.email.from', e.target.value)}
											/>
										</div>
										<div className="input-group">
											<label className="input-label">To Address</label>
											<input
												className="input"
												placeholder="admin@example.com"
												value={formData.notifications.email.to}
												onChange={e => updateField('notifications.email.to', e.target.value)}
											/>
										</div>
									</div>
								</>
							)}
						</div>
					)}

					{activeTab === 'push' && (
						<div>
							<div className="checkbox-container mb-md">
								<input
									type="checkbox"
									className="checkbox"
									checked={formData.notifications.push.enabled}
									onChange={e => updateField('notifications.push.enabled', e.target.checked)}
								/>
								<span>Enable Push Notifications</span>
							</div>

							{formData.notifications.push.enabled && (
								<>
									<div className="input-group">
										<label className="input-label">VAPID Public Key</label>
										<textarea
											className="input"
											rows="2"
											placeholder="BA32oM4q..."
											value={formData.notifications.push.publicKey}
											onChange={e => updateField('notifications.push.publicKey', e.target.value)}
										/>
									</div>
									<div className="input-group">
										<label className="input-label">VAPID Private Key</label>
										<textarea
											className="input"
											rows="2"
											placeholder="J38HXhTr..."
											value={formData.notifications.push.privateKey}
											onChange={e => updateField('notifications.push.privateKey', e.target.value)}
										/>
									</div>
									<div className="input-group">
										<label className="input-label">Subject (mailto)</label>
										<input
											className="input"
											placeholder="mailto:admin@example.com"
											value={formData.notifications.push.subject}
											onChange={e => updateField('notifications.push.subject', e.target.value)}
										/>
									</div>
								</>
							)}
						</div>
					)}
				</div>

				<div className="modal-footer">
					<button className="btn btn-secondary" onClick={onClose}>
						Cancel
					</button>
					<button className="btn btn-ghost" onClick={loadCurrentConfig} disabled={loading}>
						{loading ? 'Loading...' : '📥 Load Current Config'}
					</button>
					<button className="btn btn-primary" onClick={handleSave} disabled={saving}>
						{saving ? 'Saving…' : 'Save Settings'}
					</button>
				</div>
			</div>
		</div>
	);
}

SettingsModal.propTypes = {
	isOpen: PropTypes.bool.isRequired,
	onClose: PropTypes.func.isRequired,
				config: PropTypes.object,
				onSave: PropTypes.func.isRequired,
				onConfigLoaded: PropTypes.func
};
