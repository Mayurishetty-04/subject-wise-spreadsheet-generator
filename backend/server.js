const express = require("express");   // ✅ THIS WAS MISSING
const multer = require("multer");
const XLSX = require("xlsx");
const fs = require("fs");
const cors = require("cors");

const app = express();
app.use(cors());

// test route
app.get("/", (req, res) => {
  res.send("Backend is working");
});

const upload = multer({ dest: "uploads/" });

app.post("/upload", upload.single("file"), (req, res) => {
  const filePath = req.file.path;

  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

  let subjectMap = {};

  data.forEach(row => {
    const { USN, Name, Subject } = row;
    if (!subjectMap[Subject]) {
      subjectMap[Subject] = [];
    }
    subjectMap[Subject].push({ USN, Name });
  });

  const outWorkbook = XLSX.utils.book_new();

  for (let subject in subjectMap) {
    const sheet = XLSX.utils.json_to_sheet(subjectMap[subject]);
    XLSX.utils.book_append_sheet(outWorkbook, sheet, subject);
  }

  const outPath = "output/Theory_Subjects.xlsx";
  XLSX.writeFile(outWorkbook, outPath);

  fs.unlinkSync(filePath);

  res.download(outPath);
});

app.listen(3000, () => {
  console.log("Backend running on http://localhost:3000");
});
