# BMI Apps Script Deployment

## Setup
1. Open the Google Sheet: https://docs.google.com/spreadsheets/d/1cjt2w_35Oq1qkVbtcXkdbPtKHxJeMOR4FH35VfwPtdw/edit?usp=sharing
2. Confirm the sheet tab name is `BMI_Submissions` and row 1 headers match:
   timestampISO, submissionId, first_name, email, phone, profile_image, age, gender, height_cm, weight_kg, lifestyle, sleep_hours, stress, consent, height_m, bmi, category, bmr, physical_activity, tef, tdee, revised_tdee, protein_g, fat_g, carbs_g, updatedAtISO
3. Open Extensions > Apps Script.
4. Replace the default script with the contents of apps-script.js.
5. Save the project.

## Deploy Web App
1. Click Deploy > New deployment.
2. Select Web app.
3. Set Execute as: Me.
4. Set Who has access: Anyone (or Anyone with link).
5. Click Deploy and authorize.
6. Copy the Web App URL.

## Endpoints
- Append submission (webhook):
  - Method: POST
  - URL: {APPS_SCRIPT_URL}?action=append
  - Body: JSON or form-encoded with keys matching headers A-N.

- Lookup result (front-end):
  - Method: GET
  - URL: {APPS_SCRIPT_URL}?action=lookup&phone=XXXXXXXXXX

## Notes
- The script copies formulas from row 2 (columns O-Y) into each new submission row.
- Column Z (`updatedAtISO`) is set automatically when a row is appended.
- The lookup endpoint returns the latest matching record by phone.
