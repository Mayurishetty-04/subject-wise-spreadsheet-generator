const express = require("express");
const XLSX = require("xlsx-js-style");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

/* ===== Ensure Output Folder Exists ===== */
if (!fs.existsSync("output")) fs.mkdirSync("output");

/* ===== Test Route ===== */
app.get("/", (req, res) => {
  res.send("Backend is working");
});

/* ===== Generate Excel Route ===== */
app.post("/generate-excel", (req, res) => {
  try {
    const { semester, subjectCode, subjectName, section, students } = req.body;

    if (!students || !students.length) {
      return res.status(400).send("No student data provided");
    }

    const workbook = XLSX.utils.book_new();
    const sheetData = [];

    // Header Row 1: Subject Name + Final Marks
    const title = `${subjectName} final marks`;
    sheetData.push([title]);

    // Header Row 2: Category Titles
    // A B C D E F G H I J K L M N O
    const header2 = [
      "SL.NO", "USN", "Student Name", 
      "CIA-1", "", "CIA-2", "", "CIA-3", "", 
      "CIA", "Final Theory", "", "Reduced", "A+Q", "Final"
    ];
    sheetData.push(header2);

    // Header Row 3: Sub-headers and Max Marks
    const header3 = [
      "", "", "", 
      "50", "30", "50", "30", "50", "30", 
      "30", "Assignment", "Quiz", "10", "20", "50"
    ];
    sheetData.push(header3);

    // Header Row 4: Column labels like "10", "30" for theory
    const header4 = [
      "", "", "", 
      "", "", "", "", "", "", 
      "", "10", "30", "10.00", "20.00", "50"
    ];
    sheetData.push(header4);

    // Data Rows
    students.forEach((s, index) => {
      const cia1_50 = parseFloat(s.cia1) || 0;
      const cia1_30 = (cia1_50 * 0.6).toFixed(1);
      
      const cia2_50 = parseFloat(s.cia2) || 0;
      const cia2_30 = (cia2_50 * 0.6).toFixed(1);
      
      const cia3_50 = parseFloat(s.cia3) || 0;
      const cia3_30 = (cia3_50 * 0.6).toFixed(1);
      
      const ciaAvg = ((parseFloat(cia1_30) + parseFloat(cia2_30) + parseFloat(cia3_30)) / 3).toFixed(1);
      
      const assignment = parseFloat(s.assignment) || 0;
      const quiz = parseFloat(s.quiz) || 0;
      const reducedQuiz = (quiz / 3).toFixed(2);
      const aqTotal = (assignment + parseFloat(reducedQuiz)).toFixed(2);
      const finalTotal = (parseFloat(ciaAvg) + parseFloat(aqTotal)).toFixed(2);

      sheetData.push([
        index + 1,
        s.usn,
        s.name,
        cia1_50, cia1_30,
        cia2_50, cia2_30,
        cia3_50, cia3_30,
        ciaAvg,
        assignment,
        quiz,
        reducedQuiz,
        aqTotal,
        finalTotal
      ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

    // --- Styling ---
    
    // Column Widths
    worksheet["!cols"] = [
      { wch: 6 },  // SL.NO
      { wch: 15 }, // USN
      { wch: 25 }, // Student Name
      { wch: 8 }, { wch: 8 }, // CIA-1
      { wch: 8 }, { wch: 8 }, // CIA-2
      { wch: 8 }, { wch: 8 }, // CIA-3
      { wch: 10 }, // CIA Avg
      { wch: 12 }, { wch: 12 }, // Final Theory
      { wch: 10 }, // Reduced
      { wch: 10 }, // A+Q
      { wch: 10 }  // Final
    ];

    // Merges
    worksheet["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 14 } }, // Title row
      { s: { r: 1, c: 3 }, e: { r: 1, c: 4 } }, // CIA-1
      { s: { r: 1, c: 5 }, e: { r: 1, c: 6 } }, // CIA-2
      { s: { r: 1, c: 7 }, e: { r: 1, c: 8 } }, // CIA-3
      { s: { r: 1, c: 10 }, e: { r: 1, c: 11 } }, // Final Theory
    ];

    // Style helper
    const setStyle = (coord, style) => {
      if (worksheet[coord]) worksheet[coord].s = style;
    };

    const border = {
      top: { style: "thin" },
      bottom: { style: "thin" },
      left: { style: "thin" },
      right: { style: "thin" }
    };

    // Apply styles to headers
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 15; c++) {
        const cell = XLSX.utils.encode_cell({ r, c });
        if (!worksheet[cell]) worksheet[cell] = { t: 's', v: '' };
        worksheet[cell].s = { border, alignment: { horizontal: "center", vertical: "center" } };
        
        if (r === 0) {
          worksheet[cell].s.font = { bold: true, sz: 14 };
        } else if (r === 1) {
          worksheet[cell].s.font = { bold: true };
          // Colors for headers
          if (c < 3) worksheet[cell].s.fill = { fgColor: { rgb: "F4B084" } }; // Orange
          if (c >= 3 && c <= 8) worksheet[cell].s.fill = { fgColor: { rgb: "FFFF00" } }; // Yellow
          if (c >= 9) worksheet[cell].s.fill = { fgColor: { rgb: "FF0000" } }; // Red
          if (c >= 9) worksheet[cell].s.font.color = { rgb: "FFFFFF" };
        }
      }
    }

    // Apply styles to data rows
    for (let r = 4; r < sheetData.length; r++) {
      for (let c = 0; c < 15; c++) {
        const cell = XLSX.utils.encode_cell({ r, c });
        if (!worksheet[cell]) continue;
        worksheet[cell].s = { border, alignment: { horizontal: "center" } };
        
        // Color for reduced columns (30 marks)
        if (c === 4 || c === 6 || c === 8) {
          worksheet[cell].s.fill = { fgColor: { rgb: "DDEBF7" } }; // Light Blue
        }
      }
    }

    XLSX.utils.book_append_sheet(workbook, worksheet, "Marks");

    const outputPath = path.join(__dirname, "output", `${subjectCode}_marks.xlsx`);
    XLSX.writeFile(workbook, outputPath);

    res.download(outputPath, () => {
      fs.unlinkSync(outputPath); // Delete after download
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error generating excel");
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
