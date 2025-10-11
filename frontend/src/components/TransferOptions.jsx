import { useState } from 'react';
import PropTypes from 'prop-types';

export default function TransferOptions({
	direction,
	onDirectionChange,
	method,
	onMethodChange,
	options,
	onOptionsChange,
	running,
	filesCount,
	otherSelectionCount,
	onTransfer,
	onBrowseTarget,
	tokenOverrides,
	onTokenOverrideChange,
	sourceService,
	targetService
}) {
	const [showAdvanced, setShowAdvanced] = useState(false);

	const updateOption = (key, value) => {
		onOptionsChange?.({ ...options, [key]: value });
	};

	const toggleRemoveAfter = (checked) => {
		if (checked) {
			const confirmed = window.confirm('⚠️ Usunąć źródłowe pliki po transferze? Ta operacja jest nieodwracalna.');
			if (!confirmed) return;
		}
		onOptionsChange?.({ ...options, removeAfterTransfer: checked });
	};

	const transferLabel = filesCount === 0
		? 'Brak plików do transferu'
		: `Transfer ${filesCount} element${filesCount === 1 ? '' : 'ów'}`;

	return (
		<div className="transfer-options">
			<div className="segmented">
				<button
					type="button"
					className={direction === 'onedrive-to-gdrive' ? 'active' : ''}
					onClick={() => onDirectionChange?.('onedrive-to-gdrive')}
					disabled={running}
				>
					OneDrive → Google Drive
				</button>
				<button
					type="button"
					className={direction === 'gdrive-to-onedrive' ? 'active' : ''}
					onClick={() => onDirectionChange?.('gdrive-to-onedrive')}
					disabled={running}
				>
					Google Drive → OneDrive
				</button>
			</div>

			{otherSelectionCount > 0 && (
				<div className="option-note">
					{otherSelectionCount} zaznaczeń z innego źródła zostanie pominiętych.
				</div>
			)}

			<div className="method-grid">
				<button
					type="button"
					className={`method-tile ${method === 'stream' ? 'active' : ''}`}
					onClick={() => onMethodChange?.('stream')}
					disabled={running}
				>
					<strong>Stream</strong>
					<small>Minimalne zużycie dysku lokalnego.</small>
				</button>
				<button
					type="button"
					className={`method-tile ${method === 'download' ? 'active' : ''}`}
					onClick={() => onMethodChange?.('download')}
					disabled={running}
				>
					<strong>Download</strong>
					<small>Pełny plik zapisywany tymczasowo.</small>
				</button>
			</div>

			<div className="input-group">
				<label className="input-label">Folder docelowy ({targetService === 'onedrive' ? 'OneDrive' : 'Google Drive'})</label>
				<div className="flex gap-sm">
					<input
						className="input"
						value={options.targetFolderId || 'root'}
						onChange={(event) => updateOption('targetFolderId', event.target.value)}
						placeholder="root lub identyfikator folderu"
					/>
					<button type="button" className="btn btn-secondary" onClick={onBrowseTarget}>
						📁 Wybierz
					</button>
				</div>
				<p className="muted" style={{ marginTop: '4px' }}>
					Pozostaw „root”, aby użyć głównego katalogu docelowego.
				</p>
			</div>

			<div className="checkbox-container mb-sm">
				<input
					type="checkbox"
					className="checkbox"
					checked={!!options.addTimestamp}
					onChange={(event) => updateOption('addTimestamp', event.target.checked)}
				/>
				<span>Dodaj znacznik czasu do nazw plików (rozwiązywanie konfliktów).</span>
			</div>

			<div className="checkbox-container mb-md">
				<input
					type="checkbox"
					className="checkbox"
					checked={!!options.removeAfterTransfer}
					onChange={(event) => toggleRemoveAfter(event.target.checked)}
				/>
				<span style={{ color: 'var(--danger)' }}>Usuń pliki źródłowe po zakończeniu transferu.</span>
			</div>

			<button
				className="btn btn-primary btn-lg"
				onClick={onTransfer}
				disabled={running || filesCount === 0}
			>
				{running ? 'Trwa transfer…' : transferLabel}
			</button>

			<button
				type="button"
				className="btn btn-ghost btn-sm"
				onClick={() => setShowAdvanced((prev) => !prev)}
				style={{ marginTop: '12px' }}
			>
				{showAdvanced ? 'Ukryj ustawienia zaawansowane' : 'Pokaż ustawienia zaawansowane'}
			</button>

			{showAdvanced && (
				<div className="advanced-card">
					<div className="input-group">
						<label className="input-label">Token źródłowy ({sourceService})</label>
						<input
							className="input"
							value={tokenOverrides[sourceService] || ''}
							onChange={(event) => onTokenOverrideChange?.(sourceService, event.target.value)}
							placeholder="Opcjonalny token źródłowy"
						/>
					</div>
					<div className="input-group">
						<label className="input-label">Token docelowy ({targetService})</label>
						<input
							className="input"
							value={tokenOverrides[targetService] || ''}
							onChange={(event) => onTokenOverrideChange?.(targetService, event.target.value)}
							placeholder="Opcjonalny token docelowy"
						/>
					</div>
					<p className="muted" style={{ marginTop: '4px' }}>
						Pozostaw puste, aby użyć zaszyfrowanej konfiguracji zapisanej w backendzie.
					</p>
				</div>
			)}
		</div>
	);
}

TransferOptions.propTypes = {
	direction: PropTypes.oneOf(['onedrive-to-gdrive', 'gdrive-to-onedrive']).isRequired,
	onDirectionChange: PropTypes.func,
	method: PropTypes.oneOf(['stream', 'download']).isRequired,
	onMethodChange: PropTypes.func,
	options: PropTypes.shape({
		targetFolderId: PropTypes.string,
		addTimestamp: PropTypes.bool,
		removeAfterTransfer: PropTypes.bool
	}).isRequired,
	onOptionsChange: PropTypes.func,
	running: PropTypes.bool,
	filesCount: PropTypes.number.isRequired,
	otherSelectionCount: PropTypes.number.isRequired,
	onTransfer: PropTypes.func.isRequired,
	onBrowseTarget: PropTypes.func,
	tokenOverrides: PropTypes.shape({ onedrive: PropTypes.string, gdrive: PropTypes.string }).isRequired,
	onTokenOverrideChange: PropTypes.func,
	sourceService: PropTypes.oneOf(['onedrive', 'gdrive']).isRequired,
	targetService: PropTypes.oneOf(['onedrive', 'gdrive']).isRequired
};
