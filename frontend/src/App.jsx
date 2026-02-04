import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (e) => {
    const selected = e.target.files[0];

    if (selected) {
      setFile(selected);
      setFileName(selected.name);
      setMessage("");
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      setFileName(droppedFile.name);
      setMessage("");
    }
  };

  const uploadFile = async () => {
    if (!file) {
      setMessage("error");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setMessage("processing");

      const response = await axios.post(
        "http://localhost:3000/upload",
        formData,
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = "Formatted_Output.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setMessage("success");
    } catch (err) {
      console.error(err);
      setMessage("error-server");
    }

    setLoading(false);
  };

  const clearFile = () => {
    setFile(null);
    setFileName("");
    setMessage("");
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-container">
            <div className="logo-icon">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 3H5C3.89 3 3 3.89 3 5V19C3 20.1 3.89 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.89 20.1 3 19 3ZM9 17H7V10H9V17ZM13 17H11V7H13V17ZM17 17H15V13H17V17Z" fill="currentColor"/>
              </svg>
            </div>
            <div className="logo-text">
              <h2>Spreadsheet</h2>
              <h2>Generator</h2>
            </div>
          </div>
        </div>

        <div className="sidebar-content">
          <div className="info-section">
            <h3>System Features</h3>
            <ul className="feature-list">
              <li>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z" fill="currentColor"/>
                </svg>
                <span>Automated data processing</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z" fill="currentColor"/>
                </svg>
                <span>USN & Name formatting</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z" fill="currentColor"/>
                </svg>
                <span>Excel file generation</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z" fill="currentColor"/>
                </svg>
                <span>Secure processing</span>
              </li>
            </ul>
          </div>

          <div className="info-section">
            <h3>Supported Formats</h3>
            <div className="format-tags">
              <span className="format-tag">.xlsx</span>
              <span className="format-tag">.xls</span>
              <span className="format-tag">.csv</span>
            </div>
          </div>
        </div>

        <div className="sidebar-footer">
          <p>Standalone Subject Marks System</p>
          <p className="version">Version 1.0</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <div className="content-header">
          <div>
            <h1>Upload Your Excel File</h1>
            <p className="subtitle">Transform your student data into formatted spreadsheets with USN & Name columns</p>
          </div>
        </div>

        <div className="upload-section">
          <div 
            className={`upload-area ${isDragging ? 'dragging' : ''} ${fileName ? 'has-file' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              type="file"
              id="file-input"
              accept=".xlsx,.xls,.csv"
              onChange={handleFile}
              className="file-input"
            />
            
            {!fileName ? (
              <label htmlFor="file-input" className="upload-prompt">
                <div className="upload-icon-large">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z" fill="currentColor"/>
                  </svg>
                </div>
                <div className="upload-text-content">
                  <h3>Drag and drop your Excel file here</h3>
                  <p>or click to browse from your computer</p>
                </div>
                <div className="upload-hint">
                  Accepted formats: .xlsx, .xls, .csv
                </div>
              </label>
            ) : (
              <div className="file-display">
                <div className="file-info">
                  <div className="file-icon-display">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20Z" fill="currentColor"/>
                      <path d="M8 15.5H16V17H8V15.5ZM8 13H16V14.5H8V13ZM8 10.5H13V12H8V10.5Z" fill="currentColor"/>
                    </svg>
                  </div>
                  <div className="file-text-info">
                    <h4>{fileName}</h4>
                    <p>Ready to process</p>
                  </div>
                </div>
                <button className="remove-file-btn" onClick={clearFile} type="button" title="Remove file">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z" fill="currentColor"/>
                  </svg>
                </button>
              </div>
            )}
          </div>

          <button
            className={`process-btn ${loading ? 'loading' : ''}`}
            onClick={uploadFile}
            disabled={loading || !file}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                <span>Processing File...</span>
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z" fill="currentColor"/>
                </svg>
                <span>Generate Spreadsheet</span>
              </>
            )}
          </button>

          {message && (
            <div className={`alert ${message.includes('success') ? 'alert-success' : message.includes('error') ? 'alert-error' : 'alert-info'}`}>
              <div className="alert-icon">
                {message === 'success' && (
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z" fill="currentColor"/>
                  </svg>
                )}
                {(message === 'error' || message === 'error-server') && (
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="currentColor"/>
                  </svg>
                )}
                {message === 'processing' && <span className="spinner-small"></span>}
              </div>
              <div className="alert-content">
                <p className="alert-title">
                  {message === 'success' && 'Success'}
                  {message === 'error' && 'Error'}
                  {message === 'error-server' && 'Server Error'}
                  {message === 'processing' && 'Processing'}
                </p>
                <p className="alert-message">
                  {message === 'success' && 'Spreadsheet has been generated and downloaded successfully.'}
                  {message === 'error' && 'Please select an Excel file to proceed.'}
                  {message === 'error-server' && 'Unable to process the file. Please try again.'}
                  {message === 'processing' && 'Your file is being processed. Please wait...'}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="instructions-card">
          <h3>Instructions</h3>
          <ol>
            <li>Prepare an Excel file containing student data with USN and Name columns</li>
            <li>Upload the file using the drag-and-drop area or file browser</li>
            <li>Click "Generate Spreadsheet" to process your data</li>
            <li>The formatted spreadsheet will be automatically downloaded</li>
          </ol>
        </div>
      </main>
    </div>
  );
}

export default App;