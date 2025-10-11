import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

export default function SSLSetupWizard({ onComplete, onSkip }) {
	const [step, setStep] = useState(0);
	const [status, setStatus] = useState(null);
	const [generating, setGenerating] = useState(false);
	const [result, setResult] = useState(null);

	useEffect(() => {
		checkStatus();
	}, []);

	async function checkStatus() {
		try {
			const res = await fetch('/ssl/status');
			const data = await res.json();
			setStatus(data);
			
			if (data.certificateExists) {
				setStep(3); // Skip to final step
			}
		} catch (err) {
			console.error('SSL status check failed:', err);
		}
	}

	async function generateCertificate() {
		setGenerating(true);
		try {
			const res = await fetch('/ssl/generate', { method: 'POST' });
			const data = await res.json();
			setResult(data);
			setGenerating(false);
			setStep(2);
		} catch (err) {
			console.error('Certificate generation failed:', err);
			setGenerating(false);
		}
	}

	function handleRestart() {
		alert('Restartuj backend z USE_HTTPS=true');
		onComplete();
	}

	return (
		<div className="modal-backdrop" onClick={onSkip}>
			<div className="modal" onClick={e => e.stopPropagation()}>
				<div className="modal-header">
					<h2 className="modal-title">🔒 HTTPS Setup Wizard</h2>
					<button className="modal-close" onClick={onSkip}>✕</button>
				</div>

				<div className="modal-body">
					{step === 0 && (
						<div>
							<p className="mb-md" style={{ color: 'var(--text-secondary)' }}>
								Web Push notifications require HTTPS. This wizard will help you set up a self-signed certificate for localhost.
							</p>
							
							{status && (
								<div className="card mb-md">
									<div className="card-header">System Check</div>
									<div className="card-body">
										<div className="flex-between mb-sm">
											<span>Platform:</span>
											<span className="badge badge-info">{status.platform}</span>
										</div>
										<div className="flex-between mb-sm">
											<span>mkcert:</span>
											<span className={`badge ${status.hasMkcert ? 'badge-success' : 'badge-warning'}`}>
												{status.hasMkcert ? 'Available' : 'Not Found'}
											</span>
										</div>
										<div className="flex-between">
											<span>OpenSSL:</span>
											<span className={`badge ${status.hasOpenSSL ? 'badge-success' : 'badge-warning'}`}>
												{status.hasOpenSSL ? 'Available' : 'Not Found'}
											</span>
										</div>
									</div>
								</div>
							)}
							
							<div className="flex gap-sm">
								<button className="btn btn-primary" onClick={() => setStep(1)}>
									Continue
								</button>
								<button className="btn btn-secondary" onClick={onSkip}>
									Skip (HTTP only)
								</button>
							</div>
						</div>
					)}

					{step === 1 && (
						<div>
							<p className="mb-md" style={{ color: 'var(--text-secondary)' }}>
								Click below to generate a self-signed certificate for localhost. This will use mkcert (recommended) or OpenSSL.
							</p>
							
							<button
								className="btn btn-primary btn-lg"
								onClick={generateCertificate}
								disabled={generating}
							>
								{generating ? (
									<>
										<span className="spinner" />
										Generating...
									</>
								) : (
									'Generate Certificate'
								)}
							</button>
						</div>
					)}

					{step === 2 && result && (
						<div>
							<div className="badge badge-success mb-md">✓ Certificate Generated!</div>
							
							<div className="card mb-md">
								<div className="card-header">Details</div>
								<div className="card-body">
									<p><strong>Method:</strong> {result.method}</p>
									<p><strong>Cert Path:</strong> <code style={{ fontSize: '12px' }}>{result.cert}</code></p>
									<p><strong>Key Path:</strong> <code style={{ fontSize: '12px' }}>{result.key}</code></p>
								</div>
							</div>

							{result.installInstructions && (
								<div className="card mb-md" style={{ background: 'var(--surface-secondary)' }}>
									<div className="card-header">📋 Installation Instructions</div>
									<div className="card-body">
										<pre style={{ 
											whiteSpace: 'pre-wrap', 
											fontSize: '13px', 
											fontFamily: 'var(--font-mono)',
											overflowX: 'auto' 
										}}>
											{result.installInstructions}
										</pre>
									</div>
								</div>
							)}
							
							<button className="btn btn-success" onClick={handleRestart}>
								I&apos;ve installed the certificate → Restart with HTTPS
							</button>
						</div>
					)}

					{step === 3 && (
						<div className="text-center">
							<div className="badge badge-success mb-md">✓ Certificate Already Exists</div>
							<p style={{ color: 'var(--text-secondary)' }} className="mb-md">
								HTTPS is ready to use. Start backend with USE_HTTPS=true
							</p>
							<button className="btn btn-primary" onClick={onComplete}>
								Continue
							</button>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

SSLSetupWizard.propTypes = {
	onComplete: PropTypes.func.isRequired,
	onSkip: PropTypes.func.isRequired
};
