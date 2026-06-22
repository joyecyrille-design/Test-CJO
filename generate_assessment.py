#!/usr/bin/env python3
"""Generate assessment of RAM Active Investments 2026 UNPRI answers vs. scoring methodology."""

from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH

doc = Document()
style = doc.styles['Normal']
style.font.name = 'Calibri'
style.font.size = Pt(10)

def heading(text, level=1):
    h = doc.add_heading(text, level=level)
    for r in h.runs:
        r.font.color.rgb = RGBColor(0, 51, 102)

def score_row(table, row, indicator, style_type, current, max_pts, notes, improvement=""):
    cells = table.rows[row].cells
    cells[0].text = indicator
    cells[1].text = style_type
    cells[2].text = str(current)
    cells[3].text = str(max_pts)
    cells[4].text = notes
    cells[5].text = improvement
    # Color the score
    for para in cells[2].paragraphs:
        for run in para.runs:
            pct = current / max_pts if max_pts > 0 else 0
            if pct >= 0.8:
                run.font.color.rgb = RGBColor(0, 128, 0)
            elif pct >= 0.5:
                run.font.color.rgb = RGBColor(200, 150, 0)
            else:
                run.font.color.rgb = RGBColor(200, 0, 0)
            run.bold = True

# ============== TITLE ==============
doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("RAM Active Investments SA — 2026 UNPRI Assessment")
r.bold = True; r.font.size = Pt(20); r.font.color.rgb = RGBColor(0, 51, 102)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Scoring Analysis & Improvement Recommendations")
r.font.size = Pt(14); r.font.color.rgb = RGBColor(0, 51, 102)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Based on the submitted answers (19 June 2026 export) vs. PRI 2026 Assessment Methodology")
r.font.size = Pt(10); r.italic = True

doc.add_page_break()

# ============== EXECUTIVE SUMMARY ==============
heading("Executive Summary", 1)

p = doc.add_paragraph()
r = p.add_run("Overall assessment: ")
r.bold = True
r = p.add_run("RAM's submitted answers are solid and reflect genuine ESG practices. The questionnaire is substantially more complete than initially expected — it includes the full Investment Practices (IP) module, stewardship indicators, and detailed narratives. However, there are specific areas where points are being left on the table.")
r.font.size = Pt(10)

doc.add_paragraph()
heading("Estimated Star Ratings (current answers)", 2)

table = doc.add_table(rows=5, cols=4)
table.style = 'Light Grid Accent 1'
for i, h in enumerate(["Assessment Group", "Estimated Score", "Estimated Stars", "Potential with Fixes"]):
    table.rows[0].cells[i].text = h
    for p in table.rows[0].cells[i].paragraphs:
        for r in p.runs: r.bold = True

table.rows[1].cells[0].text = "Policy, Governance & Disclosure (PGD)"
table.rows[1].cells[1].text = "~70-75%"
table.rows[1].cells[2].text = "★★★★ (low 4)"
table.rows[1].cells[3].text = "80-85% → solid ★★★★"

table.rows[2].cells[0].text = "Investment Practices - Listed Equity"
table.rows[2].cells[1].text = "~55-65%"
table.rows[2].cells[2].text = "★★★ (mid 3)"
table.rows[2].cells[3].text = "75-80% → ★★★★"

table.rows[3].cells[0].text = "Investment Practices - Fixed Income"
table.rows[3].cells[1].text = "~50-60%"
table.rows[3].cells[2].text = "★★★ (low-mid 3)"
table.rows[3].cells[3].text = "65-75% → ★★★-★★★★"

table.rows[4].cells[0].text = "SAM (Ext. Managers)"
table.rows[4].cells[1].text = "N/A"
table.rows[4].cells[2].text = "N/A"
table.rows[4].cells[3].text = "N/A (internally managed)"

p = doc.add_paragraph()
r = p.add_run("\nNote: ")
r.bold = True
p.add_run("Star thresholds are calibrated by PRI after the reporting window closes, based on the full signatory dataset. Estimates above use historical patterns: 1★ ≈ 0-25%, 2★ ≈ 25-50%, 3★ ≈ 50-75%, 4★ ≈ 75-90%, 5★ ≈ 90-100%. SLA indicators are NOT scored.")

doc.add_page_break()

# ============== DETAILED PGD ASSESSMENT ==============
heading("Detailed Assessment: Policy, Governance & Disclosure (PGD)", 1)

doc.add_paragraph("This group covers PG 1-7, SPS 1-3, CO 1, ECB 1-3, ECB 5. Entity-level, one score per signatory.")

heading("Strengths (what's working well)", 2)
strengths = [
    ("PG 1 — RI Policy Elements", "Multiple selection", "~70-80/100",
     "Selected at least 7 elements (A-G): overall approach, E/S/G guidelines, climate, human rights, nature (via PAI), stewardship with investees, stewardship with policy makers. This is a strong showing. The additional context about nature via PAI indicators is helpful."),
    ("PG 4 — Governance Oversight", "Multiple selection", "~80-100/100",
     "Excellent detail on RI Committee (RIC) oversight across multiple policy elements, with Board, C-suite, Investment Committee and departmental oversight covered. The descriptions of RIC quarterly meetings, cross-departmental composition, and Board approval escalation are strong."),
    ("PG 5 — RI Staff Roles", "Multiple selection", "~80-100/100",
     "Comprehensive descriptions of internal staff responsibilities across all policy elements. RIC structure clearly documented with experts from different departments."),
    ("PG 6 — Policy Maker Governance", "Confirmation", "100/100",
     "Selected (A) Yes with excellent detailed description of how the RIC monitors alignment. This is a clear improvement vs. many peers who select 'Not applicable'. Full marks."),
    ("PG 7 — Sustainability Outcomes", "Learning curve", "~70-80/100",
     "Strong coverage: Climate (SDGs, Paris, OECD, EU Taxonomy = 4 frameworks), Human rights (SDGs, UNGP, OECD, ILO = 4 frameworks), Nature (OECD, SFDR = 2 frameworks). Covering all three pillars is rewarded."),
    ("SPS 1 — Policy Maker Engagement", "Learning curve", "100/100",
     "Selected (B) collaborative engagement + (C) third-party membership. Option B is an 'advanced practice' per PRI methodology = full marks."),
    ("SPS 3 — Human Rights Due Diligence", "Confirmation", "100/100",
     "Selected (A) with all 4 sub-options (sector context, country context, HR performance, controversies). Full marks on this confirmation-style indicator."),
    ("CO 1 — Collaboration", "Multiple selection", "100/100",
     "Selected (A) + (B) + (C) = 3 options. Per PRI methodology, 3+ options = full marks."),
    ("ECB 1 — Client RI Clauses", "Confirmation", "100/100",
     "Selected (A) Yes, offering RI clauses in contractual agreements. Full marks on this confirmation indicator."),
]

for name, style_type, score, detail in strengths:
    p = doc.add_paragraph()
    r = p.add_run(f"✓ {name} ")
    r.bold = True; r.font.color.rgb = RGBColor(0, 100, 0)
    r = p.add_run(f"[{style_type}] → Est. {score}")
    r.bold = True
    p2 = doc.add_paragraph(detail)
    p2.paragraph_format.left_indent = Cm(1)
    p2.paragraph_format.space_after = Pt(6)

heading("Weaknesses / Areas Losing Points", 2)
weaknesses = [
    ("ECB 3 — Climate Metrics Disclosure", "Multiple selection", "~33-50/100", "HIGH",
     "This indicator now includes AUM COVERAGE for each climate metric (physical risks, transition risks, opportunities, emissions intensity, absolute emissions). It's unclear from the export which metrics AND which coverage levels were selected. If only 2 metrics were selected (e.g. emissions intensity + absolute emissions) without higher AUM coverage, this scores low.",
     "Select ALL applicable metrics (A-E) and indicate >90-100% AUM coverage where possible. RAM likely already assesses physical/transition risk exposure through SFDR PAI indicators — claim credit for this. This single change could add 30-50 points."),
    ("ECB 2 — Client Reporting Elements", "Multiple selection", "~50-60/100", "MEDIUM",
     "It's unclear which of the 8 elements (A-H) were selected. If only selecting A-E (policies, governance, ESG risks, stewardship, climate), you miss points for nature (F), human rights (G), and other sustainability issues (H).",
     "Select (F) nature, (G) human rights, and (H) other sustainability if any PAI disclosures or SFDR periodic reports cover these topics — they almost certainly do. This could add 20-30 points."),
    ("ECB 5 — Report Verification", "Multiple selection", "~50/100", "MEDIUM",
     "From the export, the selections for verification methods are ambiguous. If only selecting (C) board sign-off + (D) internal review, that's 2 of 4 options. Missing (A) third-party assurance and (B) internal audit.",
     "If the RI Committee's review of the PRI submission can be characterised as an 'internal audit of selected processes/data', select (B). This is low-hanging fruit for +15-25 points."),
    ("SIA 2 — Shareholder Resolution Voting", "Learning curve", "~0-33/100", "HIGH",
     "P[562] appears to indicate selection of (C) 'We vote in favour of management recommendations irrespective of stewardship priorities.' This is the LOWEST scoring option in a learning curve indicator. Per PRI methodology: (A) vote to advance stewardship = 100, (B) vote as escalation = 66, (C) vote with management = 0-33.",
     "CRITICAL: Re-evaluate this answer. RAM's actual practice — following proxy advisor guidance (which is ESG-aligned) — is more accurately described as (A) 'We vote in favour of resolutions expected to advance progress on our stewardship priorities.' The narrative in P[556] confirms RAM uses proxy advisor ESG guidance, which supports option (A). Changing to (A) = potential +67-100 points."),
    ("SIA 3 — Voting Disclosure", "Learning curve", "0/100", "HIGH",
     "Selected (D) 'No, we do not publicly report voting decisions company-by-company.' This scores 0 in a learning curve indicator where public disclosure = 100, partial disclosure = 50-66.",
     "This is a structural weakness. Consider publishing a basic annual proxy voting summary or making company-by-company data available on request through a centralised format. Even partial disclosure (>0-50% of votes) would score 33-66 points. For the CURRENT submission: if any voting data is shared with clients even privately, consider whether (A)/(B)/(C) partially applies."),
    ("SIA 4 — Voting Rationale Communication", "Combination", "~0-15/100", "MEDIUM",
     "P[606]: 'We do not communicate the rationale, but we do track this information.' Selected (C) = 0 points for both columns (against management + against shareholder resolutions).",
     "If ANY rationale is ever communicated (even privately to companies), this could be upgraded. Even communicating for >0-50% of votes would score partial points."),
]

for name, style_type, score, priority, detail, fix in weaknesses:
    p = doc.add_paragraph()
    color = RGBColor(200, 0, 0) if priority == "HIGH" else RGBColor(200, 130, 0)
    r = p.add_run(f"✗ {name} ")
    r.bold = True; r.font.color.rgb = color
    r = p.add_run(f"[{style_type}] → Est. {score} — Priority: {priority}")
    r.bold = True

    p2 = doc.add_paragraph()
    p2.paragraph_format.left_indent = Cm(1)
    r = p2.add_run("Current issue: ")
    r.bold = True
    p2.add_run(detail)

    p3 = doc.add_paragraph()
    p3.paragraph_format.left_indent = Cm(1)
    p3.paragraph_format.space_after = Pt(10)
    r = p3.add_run("Recommended fix: ")
    r.bold = True; r.font.color.rgb = RGBColor(0, 100, 0)
    p3.add_run(fix)

doc.add_page_break()

# ============== INVESTMENT PRACTICES ASSESSMENT ==============
heading("Detailed Assessment: Investment Practices (IP)", 1)
doc.add_paragraph("This group covers IA 1-4, IDM 1-2, SIA 1-5. Scored per asset class (Listed Equity, FI-Corporate, FI-SSA).")

heading("Investment Analysis & Decision-Making (IA/IDM)", 2)

ip_items = [
    ("IA 1 — Formal ESG Process", "Combination", "~66-100/100",
     "Selected (A) Yes with AUM coverage options shown. If >90-100% coverage selected = maximum points. The NLP-based controversy monitoring is well-described.",
     "Ensure >90-100% AUM coverage is selected for both LE and FI columns."),
    ("IA 2 — Controversy Monitoring", "Coverage", "~66-100/100",
     "Selected (A) Yes with formal monitoring processes. AUM coverage drives the score here.",
     "Select >90-100% for full marks."),
    ("IA 3 — Climate/HR/Nature Assessment", "Combination", "~50-83/100",
     "Options for climate (A), human rights (B), and nature (C) assessment shown. If all three are selected with high AUM coverage, this scores very well. If nature is weak (low coverage or not selected), points are lost.",
     "Select all three (A, B, C) and indicate highest applicable AUM coverage. Even >0-50% for nature is better than nothing."),
    ("IDM 1 — ESG in Stock/Security Selection", "Combination", "~66-100/100",
     "The additional context (P[471]) strongly describes how ESG inputs feed asset selection, sector tilts and optimiser positioning. Multiple contribution methods (A-E) with AUM coverage determine the score.",
     "Select as many methods (A-E) as apply with highest coverage. RAM's systematic approach likely covers (A) individual asset selection, (C) portfolio weighting, and possibly (D) country/region weighting."),
]

for name, style_type, score, detail, fix in ip_items:
    p = doc.add_paragraph()
    r = p.add_run(f"• {name} [{style_type}] → Est. {score}")
    r.bold = True
    p2 = doc.add_paragraph(detail)
    p2.paragraph_format.left_indent = Cm(1)
    if fix:
        p3 = doc.add_paragraph()
        p3.paragraph_format.left_indent = Cm(1)
        r = p3.add_run("Tip: ")
        r.bold = True; r.font.color.rgb = RGBColor(0, 100, 0)
        p3.add_run(fix)
    doc.add_paragraph()

heading("Stewardship Indicators (SIA) — MAIN WEAKNESS AREA", 2)

p = doc.add_paragraph()
r = p.add_run("The SIA indicators are where RAM loses the most points in the IP group. Three indicators score very low:")
r.font.color.rgb = RGBColor(200, 0, 0)

sia_items = [
    ("SIA 2 — Shareholder Resolution Approach", "0-33/100", "HIGH IMPACT",
     "Apparent selection of (C) 'vote with management' = lowest score. But RAM's ACTUAL practice is ESG-proxy-advisor-guided voting, which is option (A)."),
    ("SIA 3 — Voting Disclosure", "0/100", "HIGH IMPACT",
     "Selected (D) no public disclosure. This is a zero-score answer. Even publishing a basic annual voting summary would improve this dramatically."),
    ("SIA 4 — Voting Rationale", "0-15/100", "MEDIUM IMPACT",
     "Selected (C) no communication of rationale. Even private communication to companies on key votes would score partial credit."),
]

for name, score, impact, detail in sia_items:
    p = doc.add_paragraph()
    r = p.add_run(f"⚠ {name} → Est. {score} [{impact}]")
    r.bold = True; r.font.color.rgb = RGBColor(200, 0, 0)
    p2 = doc.add_paragraph(detail)
    p2.paragraph_format.left_indent = Cm(1)
    p2.paragraph_format.space_after = Pt(8)

doc.add_page_break()

# ============== PRIORITY ACTION PLAN ==============
heading("Priority Action Plan — Maximise Score Before Submission", 1)

p = doc.add_paragraph()
r = p.add_run("These changes are ordered by impact-to-effort ratio. The top 3 could move RAM from 3★ to 4★ in Investment Practices.")
r.font.size = Pt(11)

table = doc.add_table(rows=8, cols=5)
table.style = 'Light Grid Accent 1'
headers = ["#", "Change", "Indicator", "Impact", "Effort"]
for i, h in enumerate(headers):
    table.rows[0].cells[i].text = h
    for p in table.rows[0].cells[i].paragraphs:
        for r in p.runs: r.bold = True

changes = [
    ("1", "Change SIA 2 from (C) to (A): 'We vote in favour of resolutions expected to advance our stewardship priorities.' This accurately reflects RAM's ESG-proxy-advisor-guided voting approach.", "SIA 2", "+67-100 pts", "Just re-select"),
    ("2", "ECB 3: Select ALL climate metrics that apply (physical risk, transition risk, opportunities, emissions intensity, absolute emissions) with highest AUM coverage. RAM likely already assesses all of these through SFDR PAI.", "ECB 3", "+30-50 pts", "Re-select options"),
    ("3", "ECB 2: Add (F) nature, (G) human rights, (H) other sustainability to client reporting elements. SFDR periodic disclosures cover these.", "ECB 2", "+20-30 pts", "Re-select options"),
    ("4", "SIA 3: If ANY voting data is shared with clients (even on request), consider selecting (C) 'for >0-50% of votes' instead of (D) No.", "SIA 3", "+33 pts", "Re-evaluate practice"),
    ("5", "ECB 5: If RI Committee review qualifies as 'internal audit of selected processes', add (B). Consider also whether any external audit covers RI processes.", "ECB 5", "+15-25 pts", "Re-evaluate"),
    ("6", "SIA 4: If ANY voting rationale is ever communicated (even informally to companies), upgrade from (C) to (B) for partial credit.", "SIA 4", "+15-25 pts", "Re-evaluate practice"),
    ("7", "IA 3: Ensure nature-related risk assessment option (C) is selected with at least >0-50% AUM coverage. RAM's PAI monitoring includes biodiversity metrics.", "IA 3", "+10-15 pts", "Re-select if applicable"),
]

for i, (num, change, indicator, impact, effort) in enumerate(changes, 1):
    row = table.rows[i]
    row.cells[0].text = num
    row.cells[1].text = change
    row.cells[2].text = indicator
    row.cells[3].text = impact
    row.cells[4].text = effort

doc.add_paragraph()

heading("Score Impact Summary", 2)

p = doc.add_paragraph()
r = p.add_run("If all 7 changes are implemented:")
r.bold = True; r.font.size = Pt(11)

summary = [
    "PGD Group: ~70-75% → ~80-85% (solid 4 stars)",
    "IP Listed Equity: ~55-65% → ~75-85% (4 stars)",
    "IP Fixed Income: ~50-60% → ~65-70% (high 3 stars / low 4 stars)",
    "",
    "The single highest-impact change is #1 (SIA 2): correcting the shareholder resolution voting answer from (C) to (A). This alone could add ~67-100 points to the Listed Equity IP score, potentially moving it up a full star rating.",
]

for s in summary:
    if s:
        doc.add_paragraph(s, style='List Bullet')
    else:
        doc.add_paragraph()

doc.add_page_break()

# ============== NARRATIVE QUALITY ==============
heading("Narrative Quality Assessment (SLA 1-3)", 1)

p = doc.add_paragraph()
r = p.add_run("SLA indicators are NOT scored but are publicly visible. Quality matters for reputation.")
r.italic = True

items = [
    ("SLA 1 — Approach & Commitments", "STRONG",
     "Excellent narrative covering: AI/Deep Learning for ESG integration, climate conviction, SDG alignment, collaborative engagement platforms. Distinctive positioning around technology-driven ESG. Mentions all key memberships.",
     "Consider adding a brief mention of the NZAM commitment (net-zero pathway) and SFDR Article 8/9 fund classifications to strengthen the commitments section."),
    ("SLA 2 — Progress During Reporting Year", "VERY STRONG",
     "Outstanding response. The InnoSuisse/ZHAW/University of Zurich research partnership on greenwashing detection and climate-commitment tracking is highly distinctive and differentiating. The CDP Non-Disclosure Campaign engagement (1,314 companies targeted, 132 responded) provides concrete metrics. The description of NLP tools and climate-transition tools is compelling.",
     "This is RAM's strongest narrative. Consider adding proxy voting statistics (% of meetings voted, % for/against management) if available, to strengthen the active ownership dimension."),
    ("SLA 3 — Next Two Years", "GOOD",
     "Three clear concrete lines: (1) deeper AI/ESG integration, (2) increased engagement activity, (3) net-zero pathway milestones. Appropriately forward-looking and specific.",
     "Consider adding a fourth line on enhanced transparency/disclosure (e.g., moving toward public voting records, publishing engagement outcome reports). This would signal awareness of the voting transparency gap identified in the assessment."),
]

for name, rating, detail, suggestion in items:
    p = doc.add_paragraph()
    color = RGBColor(0, 128, 0) if "STRONG" in rating else RGBColor(0, 100, 150)
    r = p.add_run(f"{name} — Rating: {rating}")
    r.bold = True; r.font.color.rgb = color
    p2 = doc.add_paragraph(detail)
    p2.paragraph_format.left_indent = Cm(1)
    p3 = doc.add_paragraph()
    p3.paragraph_format.left_indent = Cm(1)
    p3.paragraph_format.space_after = Pt(10)
    r = p3.add_run("Suggestion: ")
    r.bold = True; r.font.color.rgb = RGBColor(0, 100, 0)
    p3.add_run(suggestion)

doc.add_page_break()

# ============== PEER COMPARISON ==============
heading("Peer Context", 1)

p = doc.add_paragraph("Based on the PRI's 2024 reporting data from 3,000+ signatories and the 2026 methodology:")

comparisons = [
    "RAM's ESG integration depth (NLP-driven, 10M+ data points daily, proprietary scoring) is ABOVE average for asset managers of similar size. Most systematic managers score well on IA/IDM indicators.",
    "RAM's collaborative engagement breadth (PRI, IIGCC, CA100+, CDP, SSF, Access to Medicine) is STRONG and above the median. Most small-mid size managers participate in 2-3 platforms; RAM participates in 6+.",
    "RAM's governance structure (dedicated RI Committee, quarterly meetings, Board escalation) is SOLID and meets or exceeds the typical approach for a firm of ~USD 2.4B AUM.",
    "RAM's voting transparency is BELOW average. The industry trend is moving strongly toward public voting disclosure. ~60% of investment managers now publicly disclose voting records. This is RAM's biggest relative weakness vs. peers.",
    "RAM's climate disclosure is AVERAGE. Most SFDR-compliant managers disclose emissions metrics, but fewer disclose physical/transition risk exposure. If RAM adds risk exposure metrics, it would move above average.",
    "RAM's nature/biodiversity coverage is EMERGING. Most peers are in a similar position — acknowledging nature through SFDR PAI but without dedicated frameworks. This is not a differentiator yet but will become one.",
]

for c in comparisons:
    doc.add_paragraph(c, style='List Bullet')

heading("Bottom Line", 2)
p = doc.add_paragraph()
r = p.add_run("RAM's current answers likely place it in the 3-star range for IP and borderline 3-4 star for PGD. With the 7 targeted changes described above — especially correcting SIA 2 (voting approach), expanding ECB 3 (climate metrics), and adding ECB 2 elements — RAM can realistically achieve 4 stars in both PGD and Listed Equity IP. The effort required is primarily re-selecting options in the reporting tool, not building new processes.")
r.font.size = Pt(11)

output_path = "/home/user/Test-CJO/RAM_AI_2026_UNPRI_Assessment_and_Improvements.docx"
doc.save(output_path)
print(f"Saved to: {output_path}")
