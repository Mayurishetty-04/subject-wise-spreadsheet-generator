const express = require("express");
const multer = require("multer");
const XLSX = require("xlsx-js-style");

const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());

/* ===== Ensure Folders Exist ===== */
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");
if (!fs.existsSync("output")) fs.mkdirSync("output");

/* ===== Test Route ===== */
app.get("/", (req, res) => {
  res.send("Backend is working");
});

/* ===== Multer Setup ===== */
const upload = multer({ dest: "uploads/" });

/* ===== Upload Route ===== */
app.post("/upload", upload.single("file"), (req, res) => {

  try {

    /* ===== Read File ===== */
    const filePath = req.file.path;

    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];

    const data = XLSX.utils.sheet_to_json(
      workbook.Sheets[sheetName],
      { defval: "" }
    );

    if (!data.length) {
      return res.status(400).send("Excel file is empty");
    }

    /* ===== Detect Headers ===== */
    const headers = Object.keys(data[0]);

    // Last column = grouping column
    const groupColumn = headers[headers.length - 1];

    // Other columns = data
    const dataColumns = headers.slice(0, -1);

    /* ===== Group Data ===== */
    const groupMap = {};

    data.forEach(row => {

      const groupValue = row[groupColumn] || "Unknown";

      if (!groupMap[groupValue]) {
        groupMap[groupValue] = [];
      }

      const record = {};

      dataColumns.forEach(col => {
        record[col] = row[col];
      });

      groupMap[groupValue].push(record);
    });

    /* ===== Create Workbook ===== */
    const outWorkbook = XLSX.utils.book_new();

    /* ===== Create Sheets ===== */
    for (let group in groupMap) {

      const records = groupMap[group];

      if (!records.length) continue;

      // Sort by first column
      records.sort((a, b) =>
        String(a[dataColumns[0]]).localeCompare(
          String(b[dataColumns[0]])
        )
      );

      /* ===== Prepare Sheet Data ===== */
      const sheetData = [
        [`${groupColumn}: ${group}`],
        [],
        dataColumns
      ];

      records.forEach(row => {
        sheetData.push(
          dataColumns.map(col => row[col])
        );
      });

      const sheet = XLSX.utils.aoa_to_sheet(sheetData);

      /* ===== Title Style ===== */
      sheet["A1"].s = {
        font: { bold: true, sz: 16 },
        alignment: { horizontal: "center" }
      };

      /* ===== Merge Title ===== */
      sheet["!merges"] = [
        {
          s: { r: 0, c: 0 },
          e: { r: 0, c: dataColumns.length - 1 }
        }
      ];

      /* ===== Header Style ===== */
      const headerRow = 2;

      for (let i = 0; i < dataColumns.length; i++) {

        const col = XLSX.utils.encode_col(i);
        const cell = sheet[`${col}${headerRow + 1}`];

        if (cell) {
          cell.s = {
            font: {
              bold: true,
              color: { rgb: "FFFFFF" }
            },
            fill: {
              fgColor: { rgb: "305496" }
            },
            alignment: {
              horizontal: "center",
              vertical: "center"
            },
            border: {
              top: { style: "thin" },
              bottom: { style: "thin" },
              left: { style: "thin" },
              right: { style: "thin" }
            }
          };
        }
      }

      /* ===== Body Style ===== */
      for (let r = 3; r < sheetData.length; r++) {

        for (let c = 0; c < dataColumns.length; c++) {

          const col = XLSX.utils.encode_col(c);
          const cell = sheet[`${col}${r + 1}`];

          if (cell) {
            cell.s = {
              alignment: {
                horizontal: "center",
                vertical: "center"
              },
              fill: {
                fgColor: {
                  rgb: r % 2 === 0 ? "F2F2F2" : "FFFFFF"
                }
              },
              border: {
                top: { style: "thin" },
                bottom: { style: "thin" },
                left: { style: "thin" },
                right: { style: "thin" }
              }
            };
          }
        }
      }

      /* ===== Auto Column Width ===== */
      sheet["!cols"] = dataColumns.map(col => ({
        wch: Math.max(col.length + 6, 18)
      }));

      /* ===== Freeze Header ===== */
      sheet["!freeze"] = {
        xSplit: 0,
        ySplit: 3
      };

      /* ===== LIMIT SHEET SIZE (REMOVES EXTRA COLUMNS) ===== */
      sheet["!ref"] = XLSX.utils.encode_range({
        s: { r: 0, c: 0 },
        e: { r: sheetData.length - 1, c: dataColumns.length - 1 }
      });

      /* ===== HIDE GRIDLINES ===== */
      sheet["!views"] = [{ showGridLines: false }];

      /* ===== Append Sheet ===== */
      XLSX.utils.book_append_sheet(
        outWorkbook,
        sheet,
        group.substring(0, 31)
      );
    }

    /* ===== Save Output ===== */
    const outputPath = path.join(
      __dirname,
      "output",
      "Formatted_Output.xlsx"
    );

    XLSX.writeFile(outWorkbook, outputPath);

    fs.unlinkSync(filePath);

    res.download(outputPath);

  } catch (err) {

    console.error(err);

    res.status(500).send("Processing failed");

  }

});

/* ===== Start Server ===== */
app.listen(3000, () => {
  console.log("Backend running on http://localhost:3000");
});
