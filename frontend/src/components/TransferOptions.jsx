import { useState } from 'react';
import PropTypes from 'prop-types';

export default function TransferOptions({ onTransfer, selectedFiles, running = false }) {
	const [targetFolder, setTargetFolder] = useState('root');
	const [addTimestamp, setAddTimestamp] = useState(false);
	const [removeAfter, setRemoveAfter] = useState(false);
	const [showFolderPicker, setShowFolderPicker] = useState(false);

	const handleTransfer = () => {
		if (removeAfter) {
			if (!confirm('⚠️  Usunąć źródłowe pliki po transferze?\n\nTa operacja jest nieodwracalna!')) {
				return;
			}
		}

		onTransfer({
			targetFolderId: targetFolder,
			addTimestamp,
			removeAfterTransfer: removeAfter
		});
	};

	return (
		<div className="card">
			<div className="card-header">Transfer Options</div>
			<div className="card-body">
				<div className="input-group">
					<label className="input-label">Target Folder</label>
					<div className="flex gap-sm">
						<input
							className="input"
							value={targetFolder}
							onChange={e => setTargetFolder(e.target.value)}
							placeholder="root or folder ID"
						/>
						<button
							className="btn btn-secondary"
							onClick={() => setShowFolderPicker(!showFolderPicker)}
						>
							📁 Browse
						</button>
					</div>
				</div>

				<div className="checkbox-container mb-sm">
					<input
						type="checkbox"
						className="checkbox"
						checked={addTimestamp}
						onChange={e => setAddTimestamp(e.target.checked)}
					/>
					<span>Add timestamp to filename (conflict resolution)</span>
				</div>

				<div className="checkbox-container mb-md">
					<input
						type="checkbox"
						className="checkbox"
						checked={removeAfter}
						onChange={e => setRemoveAfter(e.target.checked)}
					/>
					<span style={{ color: 'var(--danger)' }}>
						⚠️  Remove source files after successful transfer
					</span>
				</div>

				<button
					className="btn btn-primary btn-lg"
					onClick={handleTransfer}
					disabled={selectedFiles.length === 0 || running}
				>
					{running ? 'Transferring...' : `Transfer ${selectedFiles.length} item${selectedFiles.length !== 1 ? 's' : ''}`}
				</button>
			</div>
		</div>
	);
}

TransferOptions.propTypes = {
	onTransfer: PropTypes.func.isRequired,
	selectedFiles: PropTypes.array.isRequired,
	running: PropTypes.bool
};
