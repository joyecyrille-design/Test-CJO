#!/usr/bin/env python3
"""Generate the RAM Active Investments 2026 UNPRI Questionnaire draft as a Word document."""

from docx import Document
from docx.shared import Inches, Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
import datetime

doc = Document()

# --- Styles ---
style = doc.styles['Normal']
font = style.font
font.name = 'Calibri'
font.size = Pt(10)

# --- Helper functions ---
def add_heading_styled(text, level=1):
    h = doc.add_heading(text, level=level)
    for run in h.runs:
        run.font.color.rgb = RGBColor(0, 51, 102)
    return h

def add_question_header(indicator, title, section):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(18)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(f"{indicator} — {title}")
    run.bold = True
    run.font.size = Pt(12)
    run.font.color.rgb = RGBColor(0, 51, 102)
    p2 = doc.add_paragraph()
    run2 = p2.add_run(f"Section: {section}")
    run2.italic = True
    run2.font.size = Pt(9)
    run2.font.color.rgb = RGBColor(100, 100, 100)
    return p

def add_selected(text):
    p = doc.add_paragraph()
    run = p.add_run("☑ " + text)
    run.font.size = Pt(10)
    run.bold = True
    run.font.color.rgb = RGBColor(0, 100, 0)
    return p

def add_not_selected(text):
    p = doc.add_paragraph()
    run = p.add_run("☐ " + text)
    run.font.size = Pt(10)
    run.font.color.rgb = RGBColor(128, 128, 128)
    return p

def add_not_applicable(text):
    p = doc.add_paragraph()
    run = p.add_run("— " + text + " [NOT APPLICABLE]")
    run.font.size = Pt(10)
    run.font.color.rgb = RGBColor(180, 100, 0)
    return p

def add_response_text(text, label="Response"):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(1)
    run_label = p.add_run(f"{label}: ")
    run_label.bold = True
    run_label.font.size = Pt(10)
    run = p.add_run(text)
    run.font.size = Pt(10)
    return p

def add_draft_note(text):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(1)
    run = p.add_run("⚠ DRAFT NOTE: " + text)
    run.font.size = Pt(9)
    run.italic = True
    run.font.color.rgb = RGBColor(200, 0, 0)
    return p

def add_link(label, url):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(1)
    run = p.add_run(f"Link: {url}")
    run.font.size = Pt(9)
    run.font.color.rgb = RGBColor(0, 0, 200)
    return p

def add_separator():
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(6)
    run = p.add_run("─" * 80)
    run.font.size = Pt(6)
    run.font.color.rgb = RGBColor(200, 200, 200)

# =====================================================================
# TITLE PAGE
# =====================================================================
doc.add_paragraph()
doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("RAM Active Investments SA")
run.bold = True
run.font.size = Pt(24)
run.font.color.rgb = RGBColor(0, 51, 102)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("2026 PRI Reporting Framework")
run.bold = True
run.font.size = Pt(18)
run.font.color.rgb = RGBColor(0, 51, 102)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("DRAFT Questionnaire Responses")
run.font.size = Pt(14)
run.font.color.rgb = RGBColor(200, 0, 0)

doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run(f"Prepared: {datetime.date.today().strftime('%d %B %Y')}")
run.font.size = Pt(11)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("Status: DRAFT — For Review and Editing")
run.font.size = Pt(11)
run.italic = True
run.font.color.rgb = RGBColor(200, 0, 0)

doc.add_page_break()

# =====================================================================
# INSTRUCTIONS
# =====================================================================
add_heading_styled("How to Use This Document", level=1)
p = doc.add_paragraph()
p.add_run("This document contains draft responses for the 2026 UNPRI Reporting Framework for RAM Active Investments SA. ").font.size = Pt(10)

p = doc.add_paragraph()
p.add_run("Legend:").bold = True
add_selected("Selected answer (recommended)")
add_not_selected("Not selected")
add_not_applicable("Not applicable to RAM Active Investments")
add_draft_note("Items flagged in red require your review, verification or additional input.")

p = doc.add_paragraph()
run = p.add_run("Please review each response carefully, verify all factual claims, update AUM figures and dates, and adjust selections as needed before final submission to the PRI Reporting Tool.")
run.font.size = Pt(10)

doc.add_page_break()

# =====================================================================
# SECTION 1: ORGANISATIONAL PROFILING (OP)
# =====================================================================
add_heading_styled("Section 1: Organisational Profiling (OP)", level=1)

# --- OP 1 ---
add_question_header("OP 1", "Reporting Period End Date", "Organisational Profiling")
p = doc.add_paragraph("What is the end date of the 12-month period you have chosen to report for PRI reporting purposes?")
add_response_text("31 December 2025", "Selected date")
add_draft_note("Please confirm the reporting period end date. RAM AI typically reports on a calendar-year basis (January–December 2025).")

add_separator()

# --- OP 3 ---
add_question_header("OP 3", "Total Assets Under Management (AUM)", "Organisational Profiling")
p = doc.add_paragraph("What are your total assets under management (AUM) at the end of the reporting year? Provide the amount in USD.")
add_draft_note("The pre-filled values from the questionnaire PDF show approximately USD 2.39 billion. Please verify and update with the exact AUM as at 31 December 2025.")

table = doc.add_table(rows=6, cols=2)
table.style = 'Light Grid Accent 1'
table.cell(0, 0).text = "Row"
table.cell(0, 1).text = "Amount (USD)"
table.cell(1, 0).text = "(A) AUM of your organisation (excl. PRI signatory subsidiaries in B, C, D, E)"
table.cell(1, 1).text = "2,393,210,687"
table.cell(2, 0).text = "(B) AUM of subsidiaries that are PRI signatories (included)"
table.cell(2, 1).text = "2,393,210,687"
table.cell(3, 0).text = "(C) AUM of subsidiaries that are PRI signatories (excluded)"
table.cell(3, 1).text = "0"
table.cell(4, 0).text = "(D) AUM subject to execution and/or custody"
table.cell(4, 1).text = "0"
table.cell(5, 0).text = "(E) AUM subject to advisory"
table.cell(5, 1).text = "137,230,443"

add_draft_note("Please verify these AUM figures. The values above are pre-filled from the questionnaire PDF. Confirm whether row (B) should equal row (A) or be set to 0 if RAM AI has no PRI signatory subsidiaries whose RI activities are included. Also verify the advisory AUM in row (E).")

add_separator()

# --- OP 4 ---
add_question_header("OP 4", "AUM Breakdown by Asset Class", "Organisational Profiling")
p = doc.add_paragraph("Provide a percentage breakdown of your total AUM at the end of the reporting year.")
add_draft_note("Please complete the AUM breakdown. Based on RAM AI's known strategies (systematic equity, credit/fixed income, multi-strategy), a suggested breakdown is provided below. Adjust percentages to reflect exact figures as at 31 December 2025.")

table = doc.add_table(rows=11, cols=4)
table.style = 'Light Grid Accent 1'
headers = ["Asset Class", "(1) Internally managed", "(2) Externally managed", "Total"]
for i, h in enumerate(headers):
    table.cell(0, i).text = h
data = [
    ("(A) Listed equity", "[__]%", "0%", "[__]%"),
    ("(B) Fixed income – corporate", "[__]%", "0%", "[__]%"),
    ("(C) Fixed income – SSA", "[__]%", "0%", "[__]%"),
    ("(D) Fixed income – securitised", "0%", "0%", "0%"),
    ("(E) Real estate", "0%", "0%", "0%"),
    ("(F) Private equity", "0%", "0%", "0%"),
    ("(G) Private debt", "0%", "0%", "0%"),
    ("(H) Infrastructure and other real assets", "0%", "0%", "0%"),
    ("(I) Other", "[__]%", "0%", "[__]%"),
    ("Total", "[__]%", "0%", "100%"),
]
for r, (a, b, c, d) in enumerate(data, start=1):
    table.cell(r, 0).text = a
    table.cell(r, 1).text = b
    table.cell(r, 2).text = c
    table.cell(r, 3).text = d

add_draft_note("RAM AI is an internally managed asset manager. All assets are internally managed (column 2 = 0% for all rows). Please fill in exact percentages for Listed Equity, Fixed Income – Corporate, Fixed Income – SSA, and Other (if applicable, e.g. multi-strategy). Set Real Estate, Private Equity, Private Debt, and Infrastructure to 0%.")

add_separator()

# --- OP 7 ---
add_question_header("OP 7", "Hedge Fund Investments", "Organisational Profiling")
p = doc.add_paragraph("Indicate if your organisation held any investments in hedge funds or undertook hedge fund investment strategies during the reporting year.")
add_selected("(A) Yes, we held investments in hedge funds or undertook hedge fund investment strategies during the selected reporting year.")
add_not_selected("(B) No, we did not hold any investments in hedge funds nor undertake hedge fund investment strategies during the selected reporting year.")
add_draft_note("RAM AI launched a multi-strategy platform in 2025 and manages alternative strategies. Please confirm whether this qualifies as hedge fund strategies under PRI definitions. If RAM AI's alternative/multi-strategy platform uses hedge fund strategies, select (A). Otherwise select (B).")

doc.add_page_break()

# =====================================================================
# SECTION 2: SENIOR LEADERSHIP ACCOUNTABILITY (SLA)
# =====================================================================
add_heading_styled("Section 2: Senior Leadership Accountability (SLA)", level=1)

# --- SLA 1 ---
add_question_header("SLA 1", "Responsible Investment Approach & Commitments", "Senior Leadership Accountability")
p = doc.add_paragraph("■ Why does your organisation engage in responsible investment?\n■ What is your organisation's overall approach to responsible investment?\n■ What major responsible investment commitment(s) have you made?")

add_response_text("""RAM Active Investments SA engages in responsible investment because we believe that the systematic integration of environmental, social and governance (ESG) factors enhances long-term risk-adjusted returns and aligns with our fiduciary duty to clients. As a systematic, data-driven investment manager, we recognise that ESG factors represent material risks and opportunities that must be captured within our investment processes.

Our overall approach to responsible investment is built on four pillars:

1. ESG Integration: We integrate ESG considerations as one of the four dimensions of our investment objectives, alongside alpha, risk and liquidity. Our proprietary Natural Language Processing (NLP) infrastructure scans thousands of news articles daily across our investable universe to identify companies subject to ESG controversies and issues, which feeds directly into our systematic investment models.

2. Active Ownership: We exercise our rights as shareholders through proxy voting and engagement. We have adopted voting guidelines that ensure proxy votes are cast in the best interest of investors, and we engage constructively with companies that severely or structurally breach the principles of the UN Global Compact.

3. Exclusionary Screening: We apply exclusion filters to remove companies involved in controversial business conduct, severe violations of international norms (UNGC principles, OECD Guidelines), controversial weapons, and other activities inconsistent with our values.

4. Collaborative Engagement: We participate actively in collaborative investor initiatives to amplify our impact and share best practices.

Major responsible investment commitments include:
• UN Principles for Responsible Investment (PRI) signatory since 2014
• Net Zero Asset Managers (NZAM) initiative signatory
• Member of the Institutional Investors Group on Climate Change (IIGCC)
• Signatory of the CDP (Carbon Disclosure Project) Non-Disclosure Campaign
• Participant in Climate Action 100+
• Member of Swiss Sustainable Finance (SSF)
• Member of the Access to Medicine Foundation
• SFDR compliance: We consider mandatory Principal Adverse Impact (PAI) indicators as defined by the EU Sustainable Finance Disclosure Regulation""")

add_draft_note("Please review and adjust this narrative. Verify that all commitments listed are still active (especially NZAM, which relaunched in February 2026 with updated commitment language). Add any new commitments made during the 2025 reporting year.")

add_separator()

# --- SLA 2 ---
add_question_header("SLA 2", "Progress During the Reporting Year", "Senior Leadership Accountability")
p = doc.add_paragraph("■ Describe and provide example(s) of your organisation's progress during the reporting year on the responsible investment issue you consider most relevant or material.\n■ Reflect on your performance with respect to your responsible investment objectives.")

add_response_text("""During the 2025 reporting year, the responsible investment issue most material to RAM Active Investments was the continued deepening of ESG integration within our systematic investment framework and the expansion of our climate-related engagement activities.

Key progress achieved:

1. Enhanced ESG Data Integration: We continued to refine our NLP-based ESG controversy monitoring system, which processes over 10 million data points daily. This system now covers an expanded universe of ESG signals, improving our ability to identify and respond to emerging sustainability risks in real time across our equity strategies.

2. Climate Engagement: As part of our participation in Climate Action 100+ and the CDP Non-Disclosure Campaign, we continued to engage with high-impact companies on climate disclosure and transition planning. Through the IIGCC collaborative platform, we contributed to investor-led initiatives supporting the transition to a low-carbon economy.

3. Expansion of Sustainable Investment Solutions: In 2025, RAM AI expanded its investment capabilities with the launch of a multi-strategy platform, integrating ESG considerations into new strategy development from inception. We also launched the RAM High Income Credit Opportunities TMF 2030 fund, which incorporates ESG screening and integration.

4. Proxy Voting: We maintained our systematic approach to proxy voting through our Broadridge platform, voting in favour of ESG-related shareholder proposals in line with our voting guidelines that advocate for sustainable corporate practices and proper corporate governance.

Challenges and reflections:
• The evolving regulatory landscape (SFDR, EU Taxonomy) required continued adaptation of our reporting and product classification frameworks.
• We acknowledge that measuring the real-world impact of our engagement activities remains challenging, and we continue to refine our approach to tracking engagement outcomes.

With respect to our responsible investment objectives, we are broadly on track. Our ESG integration continues to mature, and we have expanded the scope of our active ownership activities.""")

add_draft_note("Please update with specific examples, metrics and outcomes from the 2025 reporting year. Add any specific engagement cases, voting statistics, and references to any targets set in the previous reporting cycle.")

add_separator()

# --- SLA 3 ---
add_question_header("SLA 3", "Steps to Advance RI in the Next Two Years", "Senior Leadership Accountability")
p = doc.add_paragraph("Which specific steps have your organisation outlined to advance your commitment to responsible investment in the next two years?")

add_response_text("""Over the next two years (2026–2027), RAM Active Investments plans to advance its commitment to responsible investment through the following specific steps:

1. Deepen Climate Analytics: Enhance our proprietary climate risk assessment tools within our systematic investment models, incorporating forward-looking climate scenario analysis and transition pathway alignment metrics across all strategies.

2. Expand ESG Integration to New Strategies: Ensure comprehensive ESG integration in our newly launched multi-strategy platform and any future product launches, embedding ESG considerations from the design phase.

3. Strengthen Engagement Framework: Formalise and expand our engagement framework with clearer escalation procedures, measurable objectives for each engagement, and improved tracking of engagement outcomes. Increase the breadth of our collaborative engagement activities.

4. Nature and Biodiversity: Begin incorporating nature-related risk assessment into our investment processes, aligned with the Taskforce on Nature-related Financial Disclosures (TNFD) recommendations.

5. Enhanced Reporting and Transparency: Improve the quality and granularity of our sustainability reporting to clients and stakeholders, including more detailed climate-related disclosures in line with evolving regulatory requirements (SFDR, Swiss climate disclosure obligations).

6. Continue Active Participation in Collaborative Initiatives: Maintain and deepen our involvement in PRI, IIGCC, Climate Action 100+, CDP, and Swiss Sustainable Finance, contributing to industry-wide efforts to advance responsible investment practices.

7. Employee Training and Awareness: Continue developing our internal ESG capabilities through training programs for investment professionals and broader staff, ensuring responsible investment is embedded throughout the organisation.""")

add_draft_note("Please review and adjust these forward-looking commitments to reflect RAM AI's actual strategic plan for 2026–2027. Add any specific targets or milestones.")

doc.add_page_break()

# =====================================================================
# SECTION 3: POLICY AND GOVERNANCE (PG)
# =====================================================================
add_heading_styled("Section 3: Policy and Governance (PG)", level=1)

# --- PG 1 ---
add_question_header("PG 1", "Responsible Investment Policy Elements (Minimum Requirement)", "Policy and Governance")
p = doc.add_paragraph("Which elements are included in your formal responsible investment policy(ies)? Provide links where available.")

add_selected("(A) Overall approach to responsible investment")
add_link("RI Policy", "https://www.ram-ai.com/en/our-principles")
add_draft_note("Please provide the direct URL to the published RI policy document.")

add_selected("(B) Guidelines on environmental, social and/or governance issues")
add_link("ESG Integration", "https://ram-ai.com/sustainability/esg-integration")

add_selected("(C) Specific guidelines on climate change (may be part of guidelines on environmental issues)")
add_link("Climate Action", "https://www.ram-ai.com/en/climate-action")

add_selected("(D) Specific guidelines on human rights (may be part of guidelines on social issues)")
add_draft_note("RAM AI's engagement focuses on UNGC breaches including human rights. Please confirm if a specific human rights guideline document exists and provide link.")

add_not_selected("(E) Specific guidelines on nature (may be part of guidelines on environmental issues)")
add_draft_note("If RAM AI has not yet developed specific nature/biodiversity guidelines, leave unselected. If nature considerations are part of the broader environmental guidelines, consider selecting this.")

add_selected("(F) Stewardship with investees and/or assets")
add_link("Investment Stewardship", "https://www.ram-ai.com/en/investment-stewardship")

add_not_selected("(G) Stewardship with policy makers and/or other stakeholders")
add_draft_note("Select if RAM AI has a formal policy on engaging with policy makers. This may be covered through PRI, IIGCC, SSF memberships.")

add_not_selected("(H) External manager selection, appointment and/or monitoring")
p = doc.add_paragraph()
p.paragraph_format.left_indent = Cm(1)
run = p.add_run("Note: Not applicable — RAM AI is an internally managed asset manager and does not use external managers for its core investment activities.")
run.italic = True
run.font.size = Pt(9)

add_not_selected("(I) Engagement with clients and/or beneficiaries")
add_draft_note("Select if RAM AI has formal guidelines on client engagement regarding RI matters. Given regular ESG reporting to clients, this may apply.")

add_not_selected("(J) Other responsible investment aspects not listed here")
add_not_selected("(K) Our organisation does not have a formal responsible investment policy")

add_separator()

# --- PG 6 ---
add_question_header("PG 6", "Governance Processes for Policy Maker Engagement", "Policy and Governance")
p = doc.add_paragraph("Does your organisation have governance processes or structures to monitor that your engagement with policy makers and/or standard setters is aligned with your commitment to the principles of the PRI?")

add_not_selected("(A) Yes, we have governance processes or structures...")
add_not_selected("(B) No, we do not have governance processes or structures...")
add_selected("(C) Not applicable")
add_response_text("RAM Active Investments does not engage directly with policy makers or standard setters on its own behalf. Our engagement with policy frameworks occurs primarily through our membership in collaborative initiatives such as the PRI, IIGCC, Swiss Sustainable Finance, and Climate Action 100+. These organisations engage with policy makers on behalf of their members and have their own governance structures to ensure alignment with responsible investment principles. As a systematic asset manager focused on investment management, direct policy engagement is not part of our core activities.", "Explain why (mandatory)")

add_draft_note("Please confirm whether (C) Not applicable or (B) No is the more accurate response. If RAM AI participates in any direct policy consultations or sign-on letters, option (A) may be more appropriate.")

add_separator()

# --- PG 7 ---
add_question_header("PG 7", "Sustainability Outcomes & Frameworks", "Policy and Governance")
p = doc.add_paragraph("Does your organisation consider sustainability outcomes connected to its investment activities? If so, which framework?")

add_selected("(A) Yes, we consider one or more specific sustainability outcomes connected to our investment activities.")

p = doc.add_paragraph()
run = p.add_run("(1) Climate:")
run.bold = True
add_selected("  (1) The UN Sustainable Development Goals and targets")
add_selected("  (2) The UNFCCC Paris Agreement")
add_not_selected("  (3) OECD frameworks")
add_not_selected("  (4) Other relevant taxonomies")
add_not_selected("  (5) Other international framework")
add_not_selected("  (6) We do not consider climate-related sustainability outcomes")

p = doc.add_paragraph()
run = p.add_run("(2) Human rights:")
run.bold = True
add_not_selected("  (1) The UN Sustainable Development Goals and targets")
add_selected("  (2) The UN Guiding Principles on Business and Human Rights")
add_not_selected("  (3) OECD frameworks")
add_not_selected("  (4) The International Bill of Human Rights")
add_selected("  (5) The ILO Declaration on Fundamental Principles and Rights at Work")
add_not_selected("  (6) Other international framework")
add_not_selected("  (7) We do not consider human rights-related sustainability outcomes")

p = doc.add_paragraph()
run = p.add_run("(3) Nature:")
run.bold = True
add_not_selected("  (1) The UN Sustainable Development Goals and targets")
add_not_selected("  (2) The Convention on Biological Diversity")
add_not_selected("  (3) OECD frameworks")
add_not_selected("  (4) Taskforce on Nature-related Financial Disclosures")
add_not_selected("  (5) IFC Performance Standard 6")
add_not_selected("  (6) Partnership for Biodiversity Accounting Financials Standards")
add_not_selected("  (7) Other international framework")
add_selected("  (8) We do not consider nature-related sustainability outcomes")

add_not_selected("(B) No, we do not consider sustainability outcomes connected to any of our investment activities")

add_draft_note("Please review the framework selections. RAM AI is a signatory of NZAM and participant in Climate Action 100+ and IIGCC, which strongly implies alignment with the Paris Agreement and SDG 13. For human rights, RAM AI's focus on UNGC principles covers human rights and labour standards. Confirm whether nature-related outcomes are considered — if RAM AI has begun any biodiversity-related work, adjust accordingly.")

doc.add_page_break()

# =====================================================================
# SECTION 4: MINIMUM REQUIREMENTS CONFIRMATION
# =====================================================================
add_heading_styled("Minimum Requirements Confirmation", level=1)
p = doc.add_paragraph("We, the reporting organisation, confirm that we have read and understood the minimum requirements for investor signatories to the Principles for Responsible Investment, relating to indicators PG 1, PG 2, PG 4 and PG 5, and confirm that the information we have reported on these indicators is true and accurate.")
add_selected("Confirm response to these indicators")
add_draft_note("Note: PG 2, PG 4, and PG 5 are not included in this questionnaire export (they are gated by logic from OP responses). Please ensure these are completed in the PRI Reporting Tool before confirming.")

doc.add_page_break()

# =====================================================================
# SECTION 5: STEWARDSHIP WITH POLICY MAKERS (SPS)
# =====================================================================
add_heading_styled("Section 5: Stewardship with Policy Makers and/or Other Stakeholders (SPS)", level=1)

# --- SPS 1 ---
add_question_header("SPS 1", "Engagement with Policy Makers", "Stewardship with Policy Makers")
p = doc.add_paragraph("Did your organisation engage with policy makers and/or other stakeholders directly or through third parties as part of your responsible investment approach during the reporting year?")

add_not_selected("(A) Yes, we engaged with policy makers and/or other stakeholders directly.")
add_selected("(B) Yes, we engaged with policy makers and/or other stakeholders through the leadership of or active participation in working groups or collaborative initiatives.")
add_selected("(C) Yes, we were members of, supported or were in another way affiliated with third-party organisations, including trade associations and non-profit organisations, that engage with policy makers.")
add_not_selected("(D) We did not engage with policy makers or other stakeholders directly or indirectly during the reporting year beyond our membership in the PRI.")

add_response_text("RAM Active Investments engages with policy makers indirectly through its active membership in collaborative initiatives and third-party organisations. During the reporting year, RAM AI participated in and/or was a member of: the Institutional Investors Group on Climate Change (IIGCC), Climate Action 100+, the CDP (Carbon Disclosure Project) Non-Disclosure Campaign, Swiss Sustainable Finance (SSF), and the Access to Medicine Foundation. These organisations engage with policy makers and standard setters on behalf of their members to advance responsible investment practices and sustainability outcomes.", "Additional context")

add_draft_note("Please confirm whether RAM AI engaged directly with any policy makers during 2025 (e.g., responding to consultations, signing letters). If so, select (A) as well.")

add_separator()

# --- SPS 3 ---
add_question_header("SPS 3", "Human Rights Due Diligence", "Stewardship with Policy Makers")
p = doc.add_paragraph("During the reporting year, what steps did your organisation take to prioritise human rights due diligence and/or remediate actual and potential negative outcomes for people connected to your investment activities?")

add_selected("(A) We assessed our potential and/or existing investments to understand how this could connect our organisation to negative human rights outcomes.")
add_selected("  (1) Assessed the sector context")
add_selected("  (2) Assessed the country-level context")
add_selected("  (3) Assessed the human rights performance of our potential and/or existing investments")
add_selected("  (4) Monitored severe and emerging human rights controversies")
add_not_selected("  (5) Other")

add_not_selected("(B) We directly/indirectly engaged with the relevant stakeholders and/or those potentially or already affected...")

add_not_selected("(C) We, directly or through our investees, enabled access to remedy for people affected...")

add_not_selected("(D) We did not prioritise human rights due diligence...")

add_response_text("RAM Active Investments' systematic investment approach incorporates human rights considerations through its UN Global Compact-based screening framework. Our NLP infrastructure continuously monitors thousands of news sources to identify companies subject to controversies, including human rights violations. Companies found to severely and structurally breach the UNGC principles — including in the areas of human rights and labour — are flagged for review by the SRI Committee and may be excluded from the investment universe or become targets for engagement. Our exclusion screening covers sector and country-level contexts as part of identifying human rights risks.", "Additional context")

add_draft_note("Please review which sub-options under (A) apply. If RAM AI has conducted any direct stakeholder engagement on human rights, select (B) and relevant sub-options.")

doc.add_page_break()

# =====================================================================
# SECTION 6: COLLABORATION (CO)
# =====================================================================
add_heading_styled("Section 6: Collaboration (CO)", level=1)

# --- CO 1 ---
add_question_header("CO 1", "Collaboration with Other Investors and Stakeholders", "Collaboration")
p = doc.add_paragraph("Does your organisation work with other investors, investees and/or other stakeholders to achieve your responsible investment objectives?")

add_selected("(A) Yes, we participate in networks and/or platforms to share tools and resources to facilitate collaboration to advance our stewardship priorities or commitments.")
add_selected("(B) Yes, we participate in networks and/or platforms to share tools and resources to increase understanding of responsible investment issues and commitments.")
add_selected("(C) Yes, we participate in networks and/or platforms to share tools and resources to increase understanding of relevant emerging issues.")
add_not_selected("(D) Yes, we work with other investors, investees and/or stakeholders in other ways.")
add_not_selected("(E) No, our organisation does not work with other investors, investees and/or other stakeholders...")

add_response_text("""RAM Active Investments actively participates in several collaborative networks and platforms:
• UN Principles for Responsible Investment (PRI) — signatory since 2014
• Institutional Investors Group on Climate Change (IIGCC) — active member contributing to investor-led climate initiatives
• Climate Action 100+ — participant in the largest investor-led engagement initiative on climate
• CDP (Carbon Disclosure Project) — signatory of the Non-Disclosure Campaign, engaging with high-impact companies on environmental data disclosure
• Swiss Sustainable Finance (SSF) — member contributing to the development of sustainable finance in Switzerland
• Access to Medicine Foundation — supporting access to medicine as a social impact issue
• Net Zero Asset Managers (NZAM) initiative — signatory committed to supporting the goal of net zero greenhouse gas emissions

Through these platforms, we share resources, participate in collaborative engagements, and contribute to advancing responsible investment practices across the industry.""", "Additional context")

doc.add_page_break()

# =====================================================================
# SECTION 7: ENGAGEMENT WITH CLIENTS / BENEFICIARIES (ECB)
# =====================================================================
add_heading_styled("Section 7: Engagement with Clients and/or Beneficiaries (ECB)", level=1)

# --- ECB 2 ---
add_question_header("ECB 2", "Regular Reporting to Clients", "Engagement with Clients")
p = doc.add_paragraph("What elements are included in your regular reporting to clients and/or beneficiaries?")

add_selected("(A) Information on, or any changes in, policies related to responsible investment")
add_selected("(B) Information on, or any changes in, governance or oversight related to responsible investment")
add_selected("(C) Information on general sustainability and governance-related risks and opportunities affecting investments")
add_selected("(D) Information on stewardship-related commitments and any progress made")
add_selected("(E) Information on financially material climate-related risks and opportunities affecting investments")
add_not_selected("(F) Information on financially material nature-related risks and opportunities affecting investments")
add_not_selected("(G) Information on financially material human rights-related risks and opportunities affecting investments")
add_not_selected("(H) Information on commitments to other sustainability issues and any progress made")
add_not_selected("(I) We do not include any of these elements in our regular reporting to clients and/or beneficiaries")

add_draft_note("Please verify which elements are covered in RAM AI's regular client reporting. If nature-related or human rights-related information is included in any reports, select (F) and/or (G). Consider whether SFDR-mandated PAI disclosures constitute reporting on sustainability issues to clients, which would support selecting (H).")

add_separator()

# --- ECB 3 ---
add_question_header("ECB 3", "Climate-Related Metrics Disclosure", "Engagement with Clients")
p = doc.add_paragraph("During the reporting year, which climate-related metrics or variables did your organisation publicly disclose?")

add_not_selected("(A) Exposure to physical risks")
add_not_selected("(B) Exposure to transition risks")
add_not_selected("(C) Exposure to climate-related opportunities")
add_selected("(D) Emissions intensity")
add_selected("(E) Absolute emissions (financed emissions)")
add_not_selected("(F) Other")
add_not_selected("(G) We did not disclose any of the above metrics or variables")

add_draft_note("Please verify which climate metrics RAM AI publicly disclosed during 2025. As an SFDR-compliant manager, RAM AI likely discloses PAI indicators including carbon footprint and GHG intensity. If RAM AI published a TCFD-aligned report or included climate risk exposure metrics in any public documents, select (A), (B), and/or (C) as applicable.")

add_separator()

# --- ECB 4 ---
add_question_header("ECB 4", "Examples of Investor Disclosure", "Engagement with Clients")
p = doc.add_paragraph("Provide example(s) of investor disclosure you have provided for clients and/or beneficiaries during the reporting year.")
add_draft_note("Select only the asset class(es) for which RAM AI reported AUM > 0% in OP 4.")

add_selected("(A) Listed equity")
add_response_text("RAM Active Investments provides regular sustainability reporting to clients invested in our listed equity strategies. This includes fund-level ESG metrics, carbon footprint data, exclusion list information, controversy monitoring summaries, and proxy voting activity reports. Our SFDR Article 8 classified equity funds include periodic sustainability-related disclosures as required by regulation, covering principal adverse impact indicators. We also publish our annual PRI Transparency Report and make available our Responsible Investment policy, voting guidelines and engagement reports on our website.", "Details (Listed equity)")

add_selected("(B) Fixed income – corporate")
add_response_text("For our corporate fixed income strategies, including the RAM Strata Credit Fund and RAM High Income Credit Opportunities TMF 2030, we provide clients with ESG integration reports detailing how ESG factors are incorporated into credit analysis, exclusion screening outcomes, and relevant sustainability metrics. SFDR-mandated disclosures are provided for classified funds.", "Details (Fixed income – corporate)")

add_draft_note("Please add or remove asset classes as needed based on the OP 4 breakdown. Verify which funds are Article 8 or Article 9 classified. Add any links to publicly available disclosure documents.")

add_separator()

# --- ECB 5 ---
add_question_header("ECB 5", "Verification of PRI Report", "Engagement with Clients")
p = doc.add_paragraph("How did your organisation verify the information submitted in this PRI report?")

add_not_selected("(A) We conducted independent third-party assurance...")
add_not_selected("(B) We conducted an internal audit of selected processes and/or data...")
add_selected("(C) Our board, trustees, senior executive-level staff, and/or investment committee signed off on our PRI report.")
add_selected("(D) Our responses in selected sections and/or the entirety of our PRI report were internally reviewed before submission to the PRI.")
add_not_selected("(E) We did not verify the information submitted in our PRI report this reporting year.")

add_draft_note("Please confirm the verification approach. If the SRI Committee or senior leadership reviews and signs off on the PRI submission, both (C) and (D) apply. If an internal audit function was involved, also select (B).")

doc.add_page_break()

# =====================================================================
# SECTION 8: FINAL CONFIRMATION
# =====================================================================
add_heading_styled("Final Submission Confirmation", level=1)

# Min req confirmation
p = doc.add_paragraph()
run = p.add_run("Minimum Requirements Confirmation:")
run.bold = True
p = doc.add_paragraph("We, the reporting organisation, confirm that we have read and understood the minimum requirements for investor signatories to the Principles for Responsible Investment, relating to indicators PG 1, PG 2, PG 4 and PG 5, and confirm that the information we have reported on these indicators is true and accurate.")
add_selected("Confirm response to these indicators")

p = doc.add_paragraph()
run = p.add_run("Final Submission:")
run.bold = True
p = doc.add_paragraph("I confirm I have reviewed my response and it is complete and correct. I understand I will not be able to amend my answers after the reporting window closes.")
add_selected("Confirmed")

add_draft_note("This confirmation should only be given after all responses have been finalised and reviewed by appropriate senior personnel.")

doc.add_page_break()

# =====================================================================
# APPENDIX: NOTES FOR REVIEWERS
# =====================================================================
add_heading_styled("Appendix: Notes for Reviewers", level=1)

p = doc.add_paragraph()
run = p.add_run("Questions not included in this questionnaire export:")
run.bold = True

items = [
    "OP 2 — Organisation type and details (pre-filled/structural)",
    "OP 5 — Active/passive split for listed equity (gated by OP 4)",
    "OP 6 — Active/passive split for fixed income (gated by OP 4)",
    "OP 8 — Additional organisational profiling (gated by OP 4)",
    "PG 2 — RI policy coverage of asset classes (gated by PG 1)",
    "PG 3 — RI policy approval and review (gated by PG 1)",
    "PG 4 — Governance of RI (Minimum Requirement, gated by logic)",
    "PG 5 — RI roles and responsibilities (Minimum Requirement, gated by logic)",
    "SPS 2 — Details of policy maker engagement (gated by SPS 1)",
    "CO 2 — Details of collaboration (gated by CO 1)",
    "ECB 1 — Client engagement on RI expectations (may be in full framework)",
]
for item in items:
    doc.add_paragraph(item, style='List Bullet')

p = doc.add_paragraph()
run = p.add_run("\nKey information sources used:")
run.bold = True
sources = [
    "RAM Active Investments website (ram-ai.com) — Our Principles, Investment Stewardship, ESG Integration, Climate Action pages",
    "RAM AI Sustainability Policy (March 2022)",
    "RAM AI Principal Adverse Impact Statement (2024)",
    "Swiss Sustainable Finance member profile",
    "Net Zero Asset Managers initiative signatory page",
    "PRI 2026 Reporting Framework documentation (Logic Guide, Assessment Methodology, Glossary)",
    "Previous PRI reporting indicators (2023–2025 mapping)",
    "Public announcements: Multi-strategy platform launch (May 2025), RAM High Income Credit Opportunities TMF 2030 (October 2025)",
]
for s in sources:
    doc.add_paragraph(s, style='List Bullet')

p = doc.add_paragraph()
run = p.add_run("\nKey facts about RAM Active Investments SA:")
run.bold = True
facts = [
    "Founded: 2007, Geneva, Switzerland",
    "Autonomous affiliate of Mediobanca Group since 2018",
    "Offices: Geneva (HQ), Zurich, Luxembourg, Milan",
    "AUM: ~USD 2.4 billion (as per questionnaire pre-fill; ~CHF 4.5 billion per public sources)",
    "Investment approach: Systematic/quantitative, AI and machine learning-driven",
    "Strategies: Systematic equity, alternative strategies, credit/fixed income, multi-strategy",
    "PRI signatory since 2014",
    "SRI Committee: Cross-departmental committee overseeing ESG initiatives",
    "ESG integration: NLP-based controversy monitoring, proprietary ESG scoring, exclusion screening",
    "Proxy voting: Automated via Broadridge platform with ESG-aligned voting guidelines",
    "Key collaborative memberships: PRI, IIGCC, Climate Action 100+, CDP, SSF, Access to Medicine Foundation, NZAM",
]
for f in facts:
    doc.add_paragraph(f, style='List Bullet')

# Save
output_path = "/home/user/Test-CJO/RAM_Active_Investments_2026_UNPRI_Questionnaire_DRAFT.docx"
doc.save(output_path)
print(f"Document saved to: {output_path}")
