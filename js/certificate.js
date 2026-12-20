/**
 * TRACE // 명예 디지털 포렌식 수사관 인증서 PNG 생성기
 * 외부 이미지 없이 순수 Canvas 2D로 그려 file:// 오프라인 환경에서도
 * CORS 오류 없이 고해상도 PNG(1600x1040)로 즉시 저장됩니다.
 */
(function () {
  "use strict";

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawSeal(ctx, cx, cy) {
    ctx.save();
    // Outer dashed circle
    ctx.beginPath();
    ctx.setLineDash([8, 5]);
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner solid circle
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(16, 185, 129, 0.12)";
    ctx.fill();
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Shield path
    ctx.beginPath();
    ctx.moveTo(cx, cy - 28);
    ctx.lineTo(cx + 22, cy - 18);
    ctx.lineTo(cx + 22, cy + 2);
    ctx.quadraticCurveTo(cx + 22, cy + 20, cx, cy + 30);
    ctx.quadraticCurveTo(cx - 22, cy + 20, cx - 22, cy + 2);
    ctx.lineTo(cx - 22, cy - 18);
    ctx.closePath();
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Checkmark inside shield
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 1);
    ctx.lineTo(cx - 2, cy + 9);
    ctx.lineTo(cx + 12, cy - 8);
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
  }

  function downloadPNG(meta) {
    const W = 1600;
    const H = 1040;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const fontSans =
      '"Pretendard Variable", "Pretendard", "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    const fontMono = '"JetBrains Mono", "Consolas", "D2Coding", monospace';

    // 1. Clean Dark Navy Background (matching UI)
    ctx.fillStyle = "#070c17";
    ctx.fillRect(0, 0, W, H);

    // Subtle forensic grid
    ctx.strokeStyle = "rgba(56, 189, 248, 0.03)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Inner dark slate card fill
    drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 20);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.strokeStyle = "#37507a";
    ctx.lineWidth = 4;
    ctx.stroke();

    drawRoundedRect(ctx, 64, 64, W - 128, H - 128, 14);
    ctx.fillStyle = "#0c1426";
    ctx.fill();
    ctx.strokeStyle = "rgba(34, 211, 238, 0.48)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 3. Top Header Row
    ctx.fillStyle = "#22d3ee";
    ctx.font = "700 19px " + fontMono;
    ctx.textAlign = "left";
    ctx.fillText("TEAM D-TRACE · DIGITAL FORENSICS LAB", 112, 132);

    ctx.fillStyle = "#d7e2ef";
    ctx.font = "600 22px " + fontSans;
    ctx.fillText("동아리한마당 체험 부스 D-TRACE", 112, 166);

    // Serial pill
    drawRoundedRect(ctx, 1215, 108, 275, 48, 8);
    ctx.fillStyle = "#060a13";
    ctx.fill();
    ctx.strokeStyle = "#253654";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#d7e2ef";
    ctx.font = "700 20px " + fontMono;
    ctx.textAlign = "center";
    ctx.fillText(meta.serial, 1352, 139);

    // 4. Center Title
    ctx.fillStyle = "#86efac";
    ctx.font = "700 20px " + fontMono;
    ctx.textAlign = "center";
    ctx.fillText("CERTIFICATE OF ACHIEVEMENT", W / 2, 248);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 54px " + fontSans;
    ctx.fillText("명예 디지털 포렌식 수사관 인증서", W / 2, 316);

    // Divider line
    ctx.strokeStyle = "#253552";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(430, 360);
    ctx.lineTo(1170, 360);
    ctx.stroke();

    // 5. Recipient Name & Rank Badge
    ctx.fillStyle = "#8fa3bf";
    ctx.font = "600 21px " + fontSans;
    ctx.fillText("성 명 / 수 사 관", W / 2, 405);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 62px " + fontSans;
    ctx.fillText(meta.name, W / 2, 482);

    // Rank pill
    drawRoundedRect(ctx, W / 2 - 200, 506, 400, 48, 24);
    ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
    ctx.fill();
    ctx.strokeStyle = "rgba(245, 158, 11, 0.65)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.font = "700 24px " + fontSans;
    ctx.fillText(meta.rankTitle, W / 2, 539);

    // Divider line
    ctx.strokeStyle = "#253552";
    ctx.beginPath();
    ctx.moveTo(430, 580);
    ctx.lineTo(1170, 580);
    ctx.stroke();

    // 6. Body Description
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 24px " + fontSans;
    ctx.fillText(
      "위 학생은 동아리한마당 체험 부스 D-TRACE에서 가상 사건",
      W / 2,
      636
    );
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 26px " + fontSans;
    ctx.fillText("「" + meta.caseTitle + "」", W / 2, 678);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 24px " + fontSans;
    ctx.fillText(
      "의 디지털 증거 분석을 완료하고 사건의 진실을 규명하였기에 본 인증서를 수여합니다.",
      W / 2,
      724
    );

    // 7. 4 Metric Boxes
    const metrics = [
      { label: "수사 소요 시간", val: meta.time },
      { label: "확인한 증거", val: meta.evidence },
      { label: "추리 정답률", val: meta.accuracy },
      { label: "발급 일시", val: meta.date }
    ];
    const boxW = 315;
    const boxH = 82;
    const gap = 28;
    const startX = (W - (boxW * 4 + gap * 3)) / 2;
    const boxY = 788;

    metrics.forEach(function (m, idx) {
      const bx = startX + idx * (boxW + gap);
      drawRoundedRect(ctx, bx, boxY, boxW, boxH, 12);
      ctx.fillStyle = "rgba(8, 13, 24, 0.65)";
      ctx.fill();
      ctx.strokeStyle = "#253552";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#8fa3bf";
      ctx.font = "600 18px " + fontSans;
      ctx.textAlign = "center";
      ctx.fillText(m.label, bx + boxW / 2, boxY + 30);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "700 26px " + fontMono;
      ctx.fillText(m.val, bx + boxW / 2, boxY + 64);
    });

    // 8. Footer Signature & Verification Seal
    ctx.textAlign = "left";
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 26px " + fontSans;
    ctx.fillText("동아리한마당 체험 부스 D-TRACE", 112, 922);

    ctx.fillStyle = "#10b981";
    ctx.font = "700 17px " + fontMono;
    ctx.fillText("VERIFIED BY TEAM D-TRACE · DIGITAL FORENSICS", 112, 952);

    drawSeal(ctx, 1418, 916);

    // Trigger download
    const safeName = (meta.name || "수사관").replace(/[\\/:*?"<>|]/g, "");
    const link = document.createElement("a");
    link.download = "D-TRACE_완료인증서_" + safeName + ".png";
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  window.TRACE_CERT = {
    downloadPNG: downloadPNG
  };
})();
