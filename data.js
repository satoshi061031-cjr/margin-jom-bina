/* Margin assignment data (fictional course material).
 * Stable selection IDs for teammates (see TEAM.md):
 *   selectionId = courseId + "-" + assignmentId, e.g. "des2100-a1"
 *   progress key = "margin.progress.<courseId>.<assignmentId>"
 * Each requirement cites a source by sourceId and 1-based text line numbers.
 */
window.MARGIN_DATA = {
  timezoneLabel: { en: "Malaysia time (UTC+8)", zh: "马来西亚时间（UTC+8）" },

  courses: [
    {
      courseId: "des2100",
      code: "DES2100",
      name: { en: "Design Fundamentals", zh: "设计基础" },
      assignments: [
        {
          assignmentId: "a1",
          code: "A1",
          title: { en: "Exhibition label design", zh: "展览标签设计" },
          deadline: { iso: "2026-12-04T17:00:00+08:00" },
          checklist: [
            {
              id: "file-format",
              text: {
                en: "Submit one PDF file",
                zh: "提交一份 PDF 文件"
              },
              evidence: { sourceId: "des2100-a1-spec", line: 2, quote: "Submit one PDF containing a single page." }
            },
            {
              id: "single-page",
              text: {
                en: "PDF contains a single page",
                zh: "PDF 只有一页"
              },
              evidence: { sourceId: "des2100-a1-spec", line: 2, quote: "Submit one PDF containing a single page." }
            },
            {
              id: "rationale-words",
              text: {
                en: "Design rationale kept within 600 words",
                zh: "设计说明不超过 600 词"
              },
              evidence: { sourceId: "des2100-a1-spec", line: 4, quote: "The design rationale has a maximum length of 600 words." }
            },
            {
              id: "bibliography-excluded",
              text: {
                en: "Bibliography does not count towards the 600-word limit",
                zh: "参考文献不计入 600 词上限"
              },
              evidence: { sourceId: "des2100-a1-discussion", line: 3, quote: "Lecturer: The bibliography is excluded from the 600-word rationale limit." }
            },
            {
              id: "upload-before-deadline",
              text: {
                en: "Uploaded by 4 Dec 2026, 17:00 MYT (UTC+8)",
                zh: "在 2026 年 12 月 4 日 17:00（马来西亚时间）前上传"
              },
              evidence: { sourceId: "des2100-a1-spec", line: 3, quote: "Upload by 4 December 2026 at 17:00 Malaysia time (UTC+8)." }
            }
          ],
          deliverable: {
            en: "One single-page PDF with the exhibition label and a rationale of at most 600 words (bibliography excluded).",
            zh: "一份单页 PDF，含展览标签与不超过 600 词的设计说明（参考文献不计入）。"
          },
          rubric: [
            {
              id: "visual-hierarchy",
              name: { en: "Visual hierarchy and legibility", zh: "视觉层级与可读性" },
              weight: 50,
              evidence: { sourceId: "des2100-a1-rubric", line: 2, quote: "Visual hierarchy and legibility: 50%." }
            },
            {
              id: "rationale",
              name: { en: "Design rationale", zh: "设计说明" },
              weight: 30,
              evidence: { sourceId: "des2100-a1-rubric", line: 3, quote: "Design rationale: 30%." }
            },
            {
              id: "attribution",
              name: { en: "Attribution and source quality", zh: "署名与来源质量" },
              weight: 20,
              evidence: { sourceId: "des2100-a1-rubric", line: 4, quote: "Attribution and source quality: 20%." }
            }
          ],
          clarifications: [
            {
              id: "bibliography",
              speaker: "lecturer",
              text: {
                en: "The bibliography is excluded from the 600-word rationale limit.",
                zh: "参考文献不计入 600 词的设计说明上限。"
              },
              evidence: { sourceId: "des2100-a1-discussion", line: 3, quote: "Lecturer: The bibliography is excluded from the 600-word rationale limit." }
            },
            {
              id: "student-guess",
              speaker: "student",
              text: {
                en: "Student guess (not authoritative): \"I think the bibliography counts towards the limit.\"",
                zh: "同学猜测（非权威）：\"我觉得参考文献会计入字数。\""
              },
              evidence: { sourceId: "des2100-a1-discussion", line: 2, quote: "Student: I think the bibliography counts towards the limit." }
            }
          ],
          notStated: {
            en: "The available materials do not say whether late submissions are allowed.",
            zh: "现有材料未说明是否允许迟交。"
          }
        }
      ]
    },
    {
      courseId: "bus1100",
      code: "BUS1100",
      name: { en: "Business Analytics", zh: "商务分析" },
      assignments: [
        {
          assignmentId: "a1",
          code: "A1",
          title: { en: "Stock reconciliation", zh: "库存对账" },
          deadline: { iso: "2026-12-07T12:00:00+08:00" },
          checklist: [
            {
              id: "file-format",
              text: {
                en: "Submit a single XLSX workbook",
                zh: "提交一份 XLSX 工作簿"
              },
              evidence: { sourceId: "bus1100-a1-spec", line: 2, quote: "Submit a single XLSX workbook containing the reconciled inventory." }
            },
            {
              id: "reconciled-inventory",
              text: {
                en: "Workbook contains the reconciled inventory",
                zh: "工作簿包含对账后的库存"
              },
              evidence: { sourceId: "bus1100-a1-spec", line: 2, quote: "Submit a single XLSX workbook containing the reconciled inventory." }
            },
            {
              id: "upload-before-deadline",
              text: {
                en: "Uploaded by 7 Dec 2026, 12:00 MYT (UTC+8)",
                zh: "在 2026 年 12 月 7 日 12:00（马来西亚时间）前上传"
              },
              evidence: { sourceId: "bus1100-a1-spec", line: 3, quote: "Upload by 7 December 2026 at 12:00 noon Malaysia time (UTC+8)." }
            }
          ],
          deliverable: {
            en: "One XLSX workbook containing the reconciled inventory.",
            zh: "一份包含对账后库存的 XLSX 工作簿。"
          },
          rubric: [],
          clarifications: [],
          notStated: {
            en: "The available materials do not say whether late submissions are allowed.",
            zh: "现有材料未说明是否允许迟交。"
          }
        }
      ]
    }
  ],

  sources: [
    {
      sourceId: "des2100-a1-spec",
      courseId: "des2100",
      assignmentId: "a1",
      kind: "spec",
      title: { en: "Assignment brief", zh: "作业说明" },
      lines: [
        "DES2100 · Assignment 1 · Exhibition label design (fictional brief)",
        "Submit one PDF containing a single page.",
        "Upload by 4 December 2026 at 17:00 Malaysia time (UTC+8).",
        "The design rationale has a maximum length of 600 words."
      ]
    },
    {
      sourceId: "des2100-a1-rubric",
      courseId: "des2100",
      assignmentId: "a1",
      kind: "rubric",
      title: { en: "Marking rubric", zh: "评分表" },
      lines: [
        "DES2100 · Assignment 1 · Marking rubric (fictional)",
        "Visual hierarchy and legibility: 50%.",
        "Design rationale: 30%.",
        "Attribution and source quality: 20%."
      ]
    },
    {
      sourceId: "des2100-a1-discussion",
      courseId: "des2100",
      assignmentId: "a1",
      kind: "discussion",
      title: { en: "Class discussion", zh: "课堂讨论" },
      lines: [
        "DES2100 · Assignment 1 · Class discussion (fictional)",
        "Student: I think the bibliography counts towards the limit.",
        "Lecturer: The bibliography is excluded from the 600-word rationale limit."
      ]
    },
    {
      sourceId: "bus1100-a1-spec",
      courseId: "bus1100",
      assignmentId: "a1",
      kind: "spec",
      title: { en: "Assignment brief", zh: "作业说明" },
      lines: [
        "BUS1100 · Assignment 1 · Stock reconciliation (fictional brief)",
        "Submit a single XLSX workbook containing the reconciled inventory.",
        "Upload by 7 December 2026 at 12:00 noon Malaysia time (UTC+8)."
      ]
    }
  ]
};
