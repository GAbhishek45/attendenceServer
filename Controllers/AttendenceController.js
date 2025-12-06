import PdfPrinter from "pdfmake";
import { Attendence } from "../Models/Attendence.js";
import { Member } from "../Models/Member.js";
import ExcelJS from "exceljs";
import path from "path";
import { fileURLToPath } from "url";



const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// export const saveAttendance = async (req, res) => {
//   try {
//     const { date, attendance, remarks } = req.body; // attendance: [{ memberId, status }]
//     // Either update existing for date or create new:
//     let doc = await Attendence.findOne({ date });
//     if (doc) {
//       doc.records = attendance;
//       doc.remarks = remarks || "";
//       await doc.save();
//     } else {
//       doc = await Attendence.create({ date, records: attendance, remarks });
//     }
//     res.json({ message: "Saved", doc });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };

export const saveAttendance = async (req, res) => {
  try {
    const { date, records } = req.body;

    if (!date || !records || !Array.isArray(records)) {
      return res.status(400).json({ error: "Date and valid records are required" });
    }

    let doc = await Attendence.findOne({ date });

    if (doc) {
      doc.records = records; // Update full records array
      await doc.save();
    } else {
      doc = await Attendence.create({ date, records });
    }

    res.json({ message: "Attendance Saved Successfully", doc });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


export const getAttendance = async (req, res) => {
  try {
    const { month, year } = req.query;

    if (month && year) {
      const regex = new RegExp(`^${year}-${month}-`);
      const list = await Attendence.find({ date: { $regex: regex } })
        .sort({ date: 1 });
      return res.json(list);
    }

    const list = await Attendence.find().sort({ date: 1 });
    res.json(list);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const exportExcel = async (req, res) => {
  try {
    // const { month=12, year=2025 } = req.query;
    const month = 12;
    const year = 2025;

    const members = await Member.find();
    let attendance;

    if (month && year) {
      // Match YYYY-MM-DD format
      const regex = new RegExp(`^${year}-${month}-`);
      attendance = await Attendence.find({ date: { $regex: regex } }).sort({ date: 1 });
    } else {
      attendance = await Attendence.find().sort({ date: 1 });
    }

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Attendance");

    const header = ["DATE", ...members.map(m => m.name.toUpperCase()), "REMARKS"];
    sheet.addRow(header);

    attendance.forEach(a => {
      const row = [
        a.date,
        ...members.map(m => {
          const rec = a.records.find(r => r.memberId.toString() === m._id.toString());
          return rec ? rec.status : "0";
        }),
        a.remarks || ""
      ];
      sheet.addRow(row);
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=attendance_${month || "all"}_${year || ""}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// export const exportMonthlyProfessionalPDF = async (req, res) => {
//   try {
//     const { month, year } = req.query;
//     if (!month || !year) return res.status(400).json({ error: "month and year required" });

//     const members = await Member.find();
//     const regex = new RegExp(`/${month}/${year}$`);
//     const attendance = await Attendence.find({ date: { $regex: regex } }).sort({ date: 1 });

//     // pdfmake fonts setup — require Roboto ttf files in /fonts
//     const fonts = {
//       Roboto: {
//         normal: path.join(__dirname, "../fonts/Roboto-Regular.ttf"),
//         bold: path.join(__dirname, "../fonts/Roboto-Bold.ttf"),
//       }
//     };
//     const printer = new PdfPrinter(fonts);

//     const headerRow = [
//       { text: "DATE", bold: true, fillColor: "#f2f2f2", alignment: "center" },
//       ...members.map(m => ({ text: m.name.toUpperCase(), bold: true, fillColor: "#f2f2f2", alignment: "center" })),
//       { text: "REMARKS", bold: true, fillColor: "#f2f2f2", alignment: "center" }
//     ];

//     const body = [headerRow];
//     attendance.forEach(a => {
//       const row = [{ text: a.date, alignment: "center" }];
//       members.forEach(m => {
//         const rec = a.records.find(r => r.memberId.toString() === m._id.toString());
//         row.push({ text: rec ? rec.status : "0", alignment: "center" });
//       });
//       row.push({ text: a.remarks || "" });
//       body.push(row);
//     });

//     const docDefinition = {
//       pageOrientation: "landscape",
//       pageMargins: [20, 40, 20, 30],
//       header: { text: `HOME GUARD - ${month}/${year}`, alignment: "center", bold: true, fontSize: 16, margin: [0, 10, 0, 10] },
//       footer: (currentPage, pageCount) => ({ text: `Page ${currentPage} of ${pageCount}`, alignment: "right", margin: [0,0,20,0] }),
//       content: [{
//         table: { headerRows: 1, widths: ["10%", ...members.map(()=> "10%"), "20%"], body },
//         layout: {
//           fillColor: (rowIndex) => rowIndex % 2 === 0 ? "#fbfbfb" : null,
//           hLineWidth: () => 0.8, vLineWidth: () => 0.8,
//           hLineColor: () => "#CCCCCC", vLineColor: () => "#CCCCCC"
//         }
//       }]
//     };

//     const pdfDoc = printer.createPdfKitDocument(docDefinition);
//     res.setHeader("Content-Type", "application/pdf");
//     res.setHeader("Content-Disposition", `attachment; filename=attendance_${month}_${year}.pdf`);
//     pdfDoc.pipe(res);
//     pdfDoc.end();
//   } catch (err) { res.status(500).json({ error: err.message }); }
// };


// export const exportMonthlyProfessionalPDF = async (req, res) => {
//   try {
//     const { month, year } = req.query;
//     if (!month || !year) {
//       return res.status(400).json({ error: "month and year required" });
//     }

//     const regex = new RegExp(`^${year}-${month}-`);
//     const members = await Member.find();
//     const attendance = await Attendence.find({ date: { $regex: regex } }).sort({ date: 1 });

//     const fonts = {
//       Roboto: {
//         normal: path.join(__dirname, "../fonts/Roboto-Regular.ttf"),
//         bold: path.join(__dirname, "../fonts/Roboto-Bold.ttf"),
//       },
//     };

//     const printer = new PdfPrinter(fonts);

//     const headerRow = [
//       { text: "DATE", bold: true, fillColor: "#e8e8e8", alignment: "center" },
//       ...members.map((m) => ({
//         text: m.name.toUpperCase(),
//         bold: true,
//         fillColor: "#e8e8e8",
//         alignment: "center",
//       })),
//       { text: "REMARKS", bold: true, fillColor: "#e8e8e8", alignment: "center" },
//     ];

//     const body = [headerRow];

//     // Track totals
//     const presentCount = {};
//     members.forEach(m => presentCount[m._id] = 0);

//     attendance.forEach((a) => {
//       const row = [{ text: a.date, alignment: "center" }];
//       members.forEach((m) => {
//         const rec = a.records.find(r => r.memberId.toString() === m._id.toString());
//         const status = rec ? rec.status : "-";

//         if (status.startsWith("P")) {
//           presentCount[m._id] += 1;
//         }

//         row.push({
//           text: status,
//           alignment: "center",
//           color: status.startsWith("P") ? "green" : "red"
//         });
//       });
//       row.push({ text: a.remarks || "" });
//       body.push(row);
//     });

//     // TOTAL ROW
//     const totalRow = [
//       { text: "TOTAL PRESENT", bold: true, alignment: "center", fillColor: "#d9f7d9" },
//       ...members.map(m => ({
//         text: presentCount[m._id].toString(),
//         bold: true,
//         alignment: "center",
//         color: "green"
//       })),
//       { text: "", fillColor: "#d9f7d9" }
//     ];

//     body.push(totalRow);

//     const docDefinition = {
//       pageOrientation: "landscape",
//       pageMargins: [20, 40, 20, 30],
//       header: {
//         text: `HOME GUARD - ATTENDANCE REPORT (${month}/${year})`,
//         alignment: "center",
//         bold: true,
//         fontSize: 16,
//         margin: [0, 10],
//       },
//       footer: (currentPage, pageCount) => ({
//         text: `Page ${currentPage} of ${pageCount}`,
//         alignment: "right",
//         margin: [0, 0, 20, 0],
//       }),
//       content: [
//         {
//           table: {
//             headerRows: 1,
//             widths: [
//               "auto",
//               ...Array(members.length).fill("*"),
//               "auto"
//             ],
//             body,
//           },
//           fontSize: 7,
//           layout: {
//             fillColor: (rowIndex) => (rowIndex % 2 === 0 ? "#fafafa" : null),
//             hLineWidth: () => 0.4,
//             vLineWidth: () => 0.4,
//             hLineColor: () => "#aaa",
//             vLineColor: () => "#aaa",
//           },
//         },
//       ],
//     };

//     const pdfDoc = printer.createPdfKitDocument(docDefinition);
//     res.setHeader("Content-Type", "application/pdf");
//     res.setHeader(
//       "Content-Disposition",
//       `attachment; filename=attendance_${month}_${year}.pdf`
//     );
//     pdfDoc.pipe(res);
//     pdfDoc.end();

//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };


export const exportMonthlyProfessionalPDF = async (req, res) => {
  try {
    const { month, year } = req.query;
    if (!month || !year) {
      return res.status(400).json({ error: "month and year required" });
    }

    const regex = new RegExp(`^${year}-${month}-`); // 2025-12-

    const members = await Member.find().sort({ name: 1 }); // sorted member names
    const attendance = await Attendence.find({ date: { $regex: regex } }).sort({ date: 1 });

    // Track totals
    const presentCount = {};
    members.forEach((m) => (presentCount[m._id] = 0));

    attendance.forEach((att) => {
      att.records.forEach((rec) => {
        if (rec.status === "P") presentCount[rec.memberId] += 1;
      });
    });

    // Fonts
   const fonts = {
      Roboto: {
        normal: path.join(__dirname, "../fonts/Roboto-Regular.ttf"),
        bold: path.join(__dirname, "../fonts/Roboto-Bold.ttf"),
      },
    };

    const printer = new PdfPrinter(fonts);

    // 👉 Split members into sets of 12
    const chunkSize = 12;
    const memberChunks = [];
    for (let i = 0; i < members.length; i += chunkSize) {
      memberChunks.push(members.slice(i, i + chunkSize));
    }

    const contentTables = [];

    memberChunks.forEach((chunk, index) => {
      // Header row
      const headerRow = [
        { text: "DATE", bold: true, fillColor: "#e8e8e8", alignment: "center" },
        ...chunk.map((m) => ({
          text: m.name.toUpperCase(),
          bold: true,
          fillColor: "#e8e8e8",
          alignment: "center",
        })),
        { text: "REMARKS", bold: true, fillColor: "#e8e8e8", alignment: "center" },
      ];

      const body = [headerRow];

      attendance.forEach((a) => {
        const row = [{ text: a.date.slice(8), alignment: "center" }]; // only DD
        chunk.forEach((m) => {
          const rec = a.records.find((r) => r.memberId.toString() === m._id.toString());
          const status = rec ? rec.status : "-";

          row.push({
            text: status,
            alignment: "center",
            color: status === "P" ? "green" : "red",
          });
          row.push({ text: rec.remarks || "", alignment: "center" });
        });
        body.push(row);
      });

      // Total row only for this chunk
      const totalRow = [
        { text: "TOTAL PRESENT", bold: true, alignment: "center", fillColor: "#d9f7d9" },
        ...chunk.map((m) => ({
          text: presentCount[m._id].toString(),
          alignment: "center",
          bold: true,
          color: "green",
        })),
        { text: "", fillColor: "#d9f7d9" },
      ];
      body.push(totalRow);

      contentTables.push({
        pageBreak: index === 0 ? undefined : "before",
        table: {
          headerRows: 1,
          widths: ["8%", ...Array(chunk.length).fill("6%"), "20%"],
          body,
        },
        fontSize: 7,
        layout: {
          fillColor: (rowIndex) => (rowIndex % 2 === 0 ? "#fafafa" : null),
          hLineWidth: () => 0.3,
          vLineWidth: () => 0.3,
          hLineColor: () => "#aaa",
          vLineColor: () => "#aaa",
        },
        margin: [0, 10],
      });
    });

    const docDefinition = {
      pageOrientation: "landscape",
      pageMargins: [20, 50, 20, 30],
      header: {
        text: `HOME GUARD - ATTENDANCE REPORT (${month}/${year})`,
        alignment: "center",
        bold: true,
        fontSize: 15,
        margin: [0, 10],
      },
      footer: (curr, total) => ({
        text: `Page ${curr} of ${total}`,
        alignment: "right",
        margin: [0, 0, 20, 0],
      }),
      content: contentTables,
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=attendance_${month}_${year}.pdf`);
    pdfDoc.pipe(res);
    pdfDoc.end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};




export const exportMemberAttendancePDFByMemberId = async (req, res) => {
  try {
    const { memberId, month, year } = req.query;
    if (!memberId || !month || !year) {
      return res.status(400).json({ error: "memberId, month & year required" });
    }

    const member = await Member.findById(memberId);
    if (!member) return res.status(404).json({ error: "Member not found" });

    // Regex to match only given month/year
    const regex = new RegExp(`^${year}-${month}-`);

    const attendance = await Attendence.find({ date: { $regex: regex } }).sort({ date: 1 });

    // console.log("Individual attendence",attendance);

    // Setup Fonts
    const fonts = {
      Roboto: {
        normal: path.join(__dirname, "../fonts/Roboto-Regular.ttf"),
        bold: path.join(__dirname, "../fonts/Roboto-Bold.ttf"),
      },
    };

    const printer = new PdfPrinter(fonts);

    // Table header
    const body = [
      [
        { text: "DATE", fillColor: "#f2f2f2", alignment: "center" },
        { text: "REMARKS", fillColor: "#f2f2f2", alignment: "center" },
        { text: "STATUS", fillColor: "#f2f2f2", alignment: "center" },
      ],
    ];

    let total = 0;
    // Table data rows
    attendance.forEach((a) => {
      const rec = a.records.find(r => r.memberId.toString() === memberId);
      // console.log("record in foreach", rec)
      const status = rec ? rec.status : "-";

      if (status.startsWith("P")) {
        total += 1;
      }

      if (rec.status)
        body.push([
          { text: a.date, alignment: "center" },
          { text: a.remarks || "", alignment: "center" },
          { text: rec ? rec.status : "-", alignment: "center" },
        ]);
    });

    body.push([
      { text: "TOTAL PRESENT", bold: true, alignment: "center", fillColor: "#d9f7d9" },
      { text: "", fillColor: "#d9f7d9" },
      { text: total.toString(), bold: true, alignment: "center", color: "green" },
    ]);

    const docDefinition = {
      pageMargins: [20, 40, 20, 30],
      content: [
        {
          text: `Attendance Report\n${member.name.toUpperCase()}`,
          alignment: "center",
          bold: true,
          fontSize: 18,
          margin: [0, 0, 0, 15],
        },
        {
          text: `${month}/${year}`,
          alignment: "center",
          bold: true,
          fontSize: 14,
          margin: [0, 0, 0, 15],
        },
        {
          table: {
            headerRows: 1,
            widths: ["25%", "50%", "25%"],
            body,
          },
          layout: {
            fillColor: (rowIndex) => rowIndex % 2 === 0 ? "#fafafa" : null,
            hLineWidth: () => 0.7,
            vLineWidth: () => 0.7,
            hLineColor: () => "#ccc",
            vLineColor: () => "#ccc",
          },
        },
      ],
      footer: (page, pages) => ({
        text: `Page ${page} of ${pages}`,
        alignment: "right",
        margin: [0, 0, 20, 0],
      }),
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${member.name}_${month}_${year}.pdf`
    );
    pdfDoc.pipe(res);
    pdfDoc.end();

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};