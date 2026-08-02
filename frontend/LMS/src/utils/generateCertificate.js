import jsPDF from "jspdf";
import confetti from "canvas-confetti";
import { toast } from "sonner";

/**
 * Triggers confetti celebration effect
 */
export const triggerConfetti = () => {
  try {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#10b981", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"],
    });
  } catch (err) {
    // Fallback if canvas is constrained
  }
};

/**
 * Generates and downloads a high-resolution PDF Course Completion Certificate
 * @param {Object} params
 * @param {string} params.studentName - Name of the student
 * @param {string} params.courseTitle - Title of the completed course
 * @param {string} [params.category] - Category of the course
 * @param {string} [params.courseId] - ID of the course for verification hash
 */
export const generateCertificatePDF = ({
  studentName = "Valued Student",
  courseTitle = "Software Engineering Mastery",
  category = "Technology & Development",
  courseId = "COURSE123",
}) => {
  try {
    triggerConfetti();

    // Create landscape A4 PDF document (841.89 pt x 595.28 pt)
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "a4",
    });

    const width = doc.internal.pageSize.getWidth(); // 841.89
    const height = doc.internal.pageSize.getHeight(); // 595.28

    // Background fill
    doc.setFillColor(252, 253, 255); // Crisp off-white
    doc.rect(0, 0, width, height, "F");

    // Outer Decorative Border (Emerald)
    doc.setDrawColor(16, 185, 129); // #10b981
    doc.setLineWidth(12);
    doc.rect(20, 20, width - 40, height - 40);

    // Inner Fine Gold/Slate Accent Border
    doc.setDrawColor(217, 119, 6); // #d97706 Gold
    doc.setLineWidth(2);
    doc.rect(32, 32, width - 64, height - 64);

    // Corner Accents
    const drawCorner = (x, y, xDir, yDir) => {
      doc.setFillColor(16, 185, 129);
      doc.triangle(x, y, x + xDir * 25, y, x, y + yDir * 25, "F");
    };
    drawCorner(34, 34, 1, 1);
    drawCorner(width - 34, 34, -1, 1);
    drawCorner(34, height - 34, 1, -1);
    drawCorner(width - 34, height - 34, -1, -1);

    // Header Logo Badge / Brand Text
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42); // Dark slate
    doc.text("EDUSMART ACADEMY", width / 2, 85, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("VERIFIED ONLINE EDUCATION & SKILL MASTERY", width / 2, 102, { align: "center" });

    // Decorative Line
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(1);
    doc.line(width / 2 - 120, 115, width / 2 + 120, 115);

    // Certificate Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(32);
    doc.setTextColor(16, 185, 129);
    doc.text("CERTIFICATE OF COMPLETION", width / 2, 160, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    doc.setTextColor(71, 85, 105);
    doc.text("PROUDLY PRESENTED TO", width / 2, 200, { align: "center" });

    // Recipient Name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(30);
    doc.setTextColor(15, 23, 42);
    const cleanStudentName = studentName.trim() || "Valued Student";
    doc.text(cleanStudentName.toUpperCase(), width / 2, 248, { align: "center" });

    // Underline for Student Name
    const nameWidth = Math.min(doc.getTextWidth(cleanStudentName.toUpperCase()) + 40, 500);
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(2);
    doc.line(width / 2 - nameWidth / 2, 258, width / 2 + nameWidth / 2, 258);

    // Completion Message
    doc.setFont("helvetica", "normal");
    doc.setFontSize(13);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `For successfully completing 100% of the curriculum and demonstrating full mastery in`,
      width / 2,
      295,
      { align: "center" }
    );

    // Course Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(13, 148, 136); // Teal
    const formattedCourseTitle = courseTitle.length > 50 ? `${courseTitle.slice(0, 50)}...` : courseTitle;
    doc.text(`"${formattedCourseTitle}"`, width / 2, 332, { align: "center" });

    if (category) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(11);
      doc.setTextColor(100, 116, 139);
      doc.text(`Specialization Category: ${category}`, width / 2, 354, { align: "center" });
    }

    // Date & Credential ID
    const today = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const certCode = `EDU-${courseId ? courseId.slice(-6).toUpperCase() : "CERT"}-${Math.floor(
      100000 + Math.random() * 900000
    )}`;

    // Footer - Signatures & Seal
    const footerY = 465;

    // Left Signature
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(1);
    doc.line(110, footerY, 270, footerY);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text("EduSmart Academic Board", 190, footerY + 18, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("Instructor & Curriculum Director", 190, footerY + 32, { align: "center" });

    // Center Golden Badge Seal
    const sealCenterX = width / 2;
    const sealCenterY = footerY + 5;

    doc.setFillColor(245, 158, 11); // Amber gold
    doc.circle(sealCenterX, sealCenterY, 32, "F");
    doc.setFillColor(254, 243, 199);
    doc.circle(sealCenterX, sealCenterY, 26, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(180, 83, 9);
    doc.text("OFFICIAL", sealCenterX, sealCenterY - 4, { align: "center" });
    doc.text("SEAL", sealCenterX, sealCenterY + 8, { align: "center" });

    // Right Signature
    doc.line(width - 270, footerY, width - 110, footerY);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(today, width - 190, footerY + 18, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("Date of Graduation", width - 190, footerY + 32, { align: "center" });

    // Bottom Verification Bar
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Credential ID: ${certCode}  •  Verify at edusmart.academy/verify  •  Issued by EduSmart LMS`,
      width / 2,
      height - 48,
      { align: "center" }
    );

    // Download PDF file
    const safeFileName = `${cleanStudentName.replace(/[^a-zA-Z0-9]/g, "_")}_Certificate.pdf`;
    doc.save(safeFileName);

    toast.success("Certificate downloaded successfully! 🎓");
  } catch (err) {
    console.error("Certificate generation error:", err);
    toast.error("Failed to generate certificate PDF. Please try again.");
  }
};
