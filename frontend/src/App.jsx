import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const uploadFile = async () => {
    if (!file) {
      setMessage("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        "http://localhost:3000/upload",
        formData,
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");
      link.href = url;
      link.download = "Theory_Subjects.xlsx";
      link.click();

      setMessage("Spreadsheet generated successfully!");
    } catch (error) {
      setMessage("Error uploading file");
    }
  };

  return (
    <div className="container">
      <h2>USN & Name Upload</h2>

      <input
        type="file"
        accept=".xlsx,.csv"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <button onClick={uploadFile}>
        Upload & Generate Spreadsheet
      </button>

      <p>{message}</p>
    </div>
  );
}

export default App;
