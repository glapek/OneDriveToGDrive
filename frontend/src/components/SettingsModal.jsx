import { useState } from 'react';
import PropTypes from 'prop-types';

export default function SettingsModal({ isOpen, onClose, config: _config, onSave }) {
	const [activeTab, setActiveTab] = useState('general');
	const [loading, setLoading] = useState(false);
	const [formData, setFormData] = useState({
		passphrase: '',
		onedrive: { clientId: '', clientSecret: '' },
		gdrive: { clientId: '', clientSecret: '' },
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
	});

	const loadCurrentConfig = async () => {
		setLoading(true);
		try {
			const res = await fetch('/auth/config');
			if (res.ok) {
				const config = await res.json();
				setFormData(prev => ({
					...prev,
					...config,
					passphrase: '' // Don't show passphrase
				}));
				alert('✅ Configuration loaded successfully');
			} else {
				alert('❌ Failed to load configuration');
			}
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
		await onSave(formData);
		onClose();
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
									checked={formData.email.enabled}
									onChange={e => updateField('email.enabled', e.target.checked)}
								/>
								<span>Enable Email Notifications</span>
							</div>

							{formData.email.enabled && (
								<>
									<div className="grid grid-2">
										<div className="input-group">
											<label className="input-label">SMTP Host</label>
											<input
												className="input"
												placeholder="smtp.gmail.com"
												value={formData.email.host}
												onChange={e => updateField('email.host', e.target.value)}
											/>
										</div>
										<div className="input-group">
											<label className="input-label">Port</label>
											<input
												type="number"
												className="input"
												placeholder="587"
												value={formData.email.port}
												onChange={e => updateField('email.port', Number(e.target.value))}
											/>
										</div>
									</div>

									<div className="checkbox-container mb-md">
										<input
											type="checkbox"
											className="checkbox"
											checked={formData.email.secure}
											onChange={e => updateField('email.secure', e.target.checked)}
										/>
										<span>Use TLS/SSL</span>
									</div>

									<div className="grid grid-2">
										<div className="input-group">
											<label className="input-label">Username</label>
											<input
												className="input"
												placeholder="your@email.com"
												value={formData.email.user}
												onChange={e => updateField('email.user', e.target.value)}
											/>
										</div>
										<div className="input-group">
											<label className="input-label">Password</label>
											<input
												type="password"
												className="input"
												placeholder="SMTP password"
												value={formData.email.pass}
												onChange={e => updateField('email.pass', e.target.value)}
											/>
										</div>
									</div>

									<div className="grid grid-2">
										<div className="input-group">
											<label className="input-label">From Address</label>
											<input
												className="input"
												placeholder="noreply@example.com"
												value={formData.email.from}
												onChange={e => updateField('email.from', e.target.value)}
											/>
										</div>
										<div className="input-group">
											<label className="input-label">To Address</label>
											<input
												className="input"
												placeholder="admin@example.com"
												value={formData.email.to}
												onChange={e => updateField('email.to', e.target.value)}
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
									checked={formData.push.enabled}
									onChange={e => updateField('push.enabled', e.target.checked)}
								/>
								<span>Enable Push Notifications</span>
							</div>

							{formData.push.enabled && (
								<>
									<div className="input-group">
										<label className="input-label">VAPID Public Key</label>
										<textarea
											className="input"
											rows="2"
											placeholder="BA32oM4q..."
											value={formData.push.publicKey}
											onChange={e => updateField('push.publicKey', e.target.value)}
										/>
									</div>
									<div className="input-group">
										<label className="input-label">VAPID Private Key</label>
										<textarea
											className="input"
											rows="2"
											placeholder="J38HXhTr..."
											value={formData.push.privateKey}
											onChange={e => updateField('push.privateKey', e.target.value)}
										/>
									</div>
									<div className="input-group">
										<label className="input-label">Subject (mailto)</label>
										<input
											className="input"
											placeholder="mailto:admin@example.com"
											value={formData.push.subject}
											onChange={e => updateField('push.subject', e.target.value)}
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
					<button className="btn btn-primary" onClick={handleSave}>
						Save Settings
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
	onSave: PropTypes.func.isRequired
};
