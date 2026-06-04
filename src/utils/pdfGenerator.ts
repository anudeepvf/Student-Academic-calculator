// PDF & Summary Export Utility

export interface ReportData {
  title: string;
  date: string;
  calculatorType: string;
  inputs: Record<string, string | number | number[]>;
  outputs: Record<string, string | number | boolean>;
  insights?: string[];
}

/**
 * Downloads a result summary as a plain text file.
 */
export function downloadResultSummary(data: ReportData): void {
  const border = '='.repeat(50);
  const subBorder = '-'.repeat(50);
  
  let content = `${border}\n`;
  content += `       STUDENT ACADEMIC CALCULATOR SUITE SUMMARY\n`;
  content += `${border}\n`;
  content += `Report Type : ${data.title}\n`;
  content += `Generated On: ${data.date}\n`;
  content += `${subBorder}\n\n`;
  
  content += `INPUT METRICS:\n`;
  Object.entries(data.inputs).forEach(([key, val]) => {
    const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    if (Array.isArray(val)) {
      content += `  - ${formattedKey}: [${val.join(', ')}]\n`;
    } else {
      content += `  - ${formattedKey}: ${val}\n`;
    }
  });
  
  content += `\nOUTPUT METRICS:\n`;
  Object.entries(data.outputs).forEach(([key, val]) => {
    const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    content += `  - ${formattedKey}: ${val}\n`;
  });
  
  if (data.insights && data.insights.length > 0) {
    content += `\nACADEMIC INSIGHTS & RECOMMENDATIONS:\n`;
    data.insights.forEach((insight, idx) => {
      content += `  ${idx + 1}. ${insight}\n`;
    });
  }
  
  content += `\n${border}\n`;
  content += `Thank you for using Student Academic Calculator Suite.\n`;
  content += `Calculate your metrics instantly: Local & Secure.\n`;
  content += `${border}\n`;
  
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${data.calculatorType}_summary_${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Triggers a premium, styled printing window that browsers can compile to a PDF.
 */
export function downloadPDFReport(data: ReportData): void {
  // Create an iframe to hold the printable content
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  
  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc) {
    alert('Failed to initialize print utility.');
    return;
  }
  
  // Format Inputs HTML
  let inputsHTML = '';
  Object.entries(data.inputs).forEach(([key, val]) => {
    const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    const displayVal = Array.isArray(val) ? val.join(', ') : val;
    inputsHTML += `
      <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #E2E8F0;">
        <span style="font-weight: 600; color: #475569;">${formattedKey}</span>
        <span style="color: #0F172A;">${displayVal}</span>
      </div>
    `;
  });
  
  // Format Outputs HTML
  let outputsHTML = '';
  Object.entries(data.outputs).forEach(([key, val]) => {
    const formattedKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    const displayVal = typeof val === 'boolean' ? (val ? 'Yes' : 'No') : val;
    outputsHTML += `
      <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 2px solid #E2E8F0;">
        <span style="font-weight: 700; color: #1E293B;">${formattedKey}</span>
        <span style="font-weight: 800; color: #2563EB;">${displayVal}</span>
      </div>
    `;
  });
  
  // Format Insights HTML
  let insightsHTML = '';
  if (data.insights && data.insights.length > 0) {
    insightsHTML += `<div style="margin-top: 30px; background: #F8FAFC; border-left: 4px solid #2563EB; padding: 15px; border-radius: 4px;">
      <h3 style="margin-top: 0; color: #0F172A; font-size: 16px;">Academic Insights & Recommendations</h3>
      <ul style="padding-left: 20px; margin: 0; color: #334155; line-height: 1.6;">
    `;
    data.insights.forEach(insight => {
      insightsHTML += `<li style="margin-bottom: 8px;">${insight}</li>`;
    });
    insightsHTML += `</ul></div>`;
  }
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${data.title} - Academic Report</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #0F172A;
            line-height: 1.5;
            padding: 40px;
            margin: 0;
          }
          .header {
            border-bottom: 3px solid #0F172A;
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
          }
          .header h1 {
            margin: 0;
            font-size: 26px;
            color: #0F172A;
          }
          .header p {
            margin: 5px 0 0 0;
            color: #64748B;
            font-size: 14px;
          }
          .section-title {
            font-size: 18px;
            border-bottom: 2px solid #E2E8F0;
            padding-bottom: 8px;
            margin-top: 25px;
            margin-bottom: 15px;
            color: #0F172A;
          }
          .footer {
            margin-top: 60px;
            border-top: 1px solid #E2E8F0;
            padding-top: 15px;
            font-size: 12px;
            color: #94A3B8;
            text-align: center;
          }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>Student Academic Report</h1>
            <p>Generated by Student Academic Calculator Suite</p>
          </div>
          <div style="text-align: right;">
            <p style="font-weight: bold; color: #0F172A;">${data.title}</p>
            <p>Date: ${data.date}</p>
          </div>
        </div>
        
        <h2 class="section-title">Calculation Inputs</h2>
        <div style="margin-bottom: 30px;">
          ${inputsHTML}
        </div>
        
        <h2 class="section-title">Calculation Results</h2>
        <div style="margin-bottom: 30px;">
          ${outputsHTML}
        </div>
        
        ${insightsHTML}
        
        <div class="footer">
          This report was generated locally in the browser. No data was transmitted. Safe, private, and secure.
        </div>
        
        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() {
              window.frameElement.parentNode.removeChild(window.frameElement);
            }, 1000);
          }
        </script>
      </body>
    </html>
  `;
  
  iframeDoc.open();
  iframeDoc.write(htmlContent);
  iframeDoc.close();
}
