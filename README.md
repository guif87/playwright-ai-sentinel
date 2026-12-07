# Playwright AI Sentinel

An AI Quality Engineering project that combines Playwright, TypeScript,
Google Gemini, and deterministic evaluation to extract product
information from a web page, measure extraction quality, enforce quality
thresholds, and visualize execution history.

## Project overview

Playwright AI Sentinel demonstrates a quality-focused workflow for
AI-powered browser automation:

1.  Playwright opens a local product page and collects its content.
2.  Google Gemini extracts structured product information.
3.  A deterministic evaluator compares the AI output with expected
    values.
4.  Quality metrics quantify field-level and product-level correctness.
5.  A Quality Gate approves or rejects the execution based on configured
    thresholds.
6.  Execution reports are saved and made available to a dashboard.
7.  Playwright automated tests validate the evaluator, metrics, Quality
    Gate, report history, comparison logic, extraction flow, and
    dashboard behavior.

The project currently uses a local HTML fixture and a matching Golden
Dataset. This makes the evaluation reproducible and avoids depending on
a live shopping website.

## Technology stack

-   **TypeScript** --- application and evaluation logic
-   **Playwright** --- browser automation and end-to-end tests
-   **Google Gemini** --- AI-powered structured data extraction
-   **AI SDK** --- model integration and structured generation
-   **Zod** --- schema validation for extracted data
-   **Node.js** --- runtime
-   **HTML, CSS, and JavaScript** --- dashboard

## Architecture

``` text
playwright-ai-sentinel/
├── dashboard/
│   ├── index.html                 # Quality dashboard
│   └── data.json                  # Dashboard data generated from reports
├── reports/                       # Generated execution reports
├── src/
│   ├── agent/
│   │   ├── extractProduct.ts
│   │   ├── extractProductFromPage.ts
│   │   ├── generateComparisonReport.ts
│   │   ├── generateDashboardData.ts
│   │   └── testGemini.ts
│   └── evaluation/
│       ├── productEvaluator.ts
│       ├── qualityGate.ts
│       ├── qualityMetrics.ts
│       ├── reportComparator.ts
│       └── reportHistory.ts
├── test-data/
│   ├── golden-dataset.json         # Expected outputs for evaluation
│   └── product.html                # Local product-page fixture
├── tests/
│   ├── ai-quality.spec.ts
│   ├── dashboard.spec.ts
│   ├── golden-dataset.spec.ts
│   ├── playwright-basics.spec.ts
│   ├── product-evaluator.spec.ts
│   ├── product-extraction.spec.ts
│   ├── quality-gate.spec.ts
│   ├── quality-metrics.spec.ts
│   ├── report-comparator.spec.ts
│   └── report-history.spec.ts
├── .env                            # Local API key (not committed)
├── package.json
└── tsconfig.json
```

## Quality evaluation

The extracted product is evaluated against expected data for three
fields:

-   `title`
-   `price`
-   `inStock`

The evaluator identifies field-level differences. The metrics module
aggregates the results across evaluations.

### Metrics

  -----------------------------------------------------------------------
  Metric                              Meaning
  ----------------------------------- -----------------------------------
  Accuracy                            Correct fields divided by all
                                      evaluated fields

  Pass Rate                           Products that pass evaluation
                                      divided by all evaluated products

  Field Error Rate                    Incorrect fields divided by all
                                      evaluated fields

  Total Tokens                        Token usage reported by the AI SDK
                                      for the model execution
  -----------------------------------------------------------------------

### Quality Gate

The Quality Gate applies these thresholds:

  Check                Acceptance threshold
  ------------------ ----------------------
  Accuracy                     At least 95%
  Pass Rate                    At least 95%
  Field Error Rate               At most 5%

An execution is **APPROVED** when all configured checks pass. Otherwise,
it is **REJECTED**, and the failed checks are reported.

## Getting started

### Prerequisites

-   Node.js and npm
-   A Google AI API key with access to the configured Gemini model
-   Visual Studio Code (optional)

### 1. Install dependencies

``` bash
npm install
```

### 2. Configure the API key

Create a `.env` file in the project root:

``` env
GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
```

Do not commit `.env` or expose your API key in screenshots, logs, or
source control.

### 3. Run the AI extraction workflow

``` bash
npx tsx src/agent/extractProductFromPage.ts
```

The workflow uses the local fixture in `test-data/product.html`,
extracts product information with Gemini, evaluates the result, applies
the Quality Gate, saves execution reports in `reports/`, and refreshes
`dashboard/data.json`.

The configured model is `gemini-3.6-flash`.

## Running tests

Run the complete Playwright test suite:

``` bash
npx playwright test
```

Run only the dashboard tests:

``` bash
npx playwright test tests/dashboard.spec.ts
```

Run TypeScript type checking:

``` bash
npx tsc --noEmit
```

The project has been validated with **34 passing Playwright tests** in
the current development state. Run the commands above in your
environment to verify the latest state.

## Opening the dashboard

Start a local static server from the project root:

``` bash
python3 -m http.server 8000 --directory dashboard
```

Then open:

``` text
http://localhost:8000
```

The dashboard presents the latest quality metrics, Quality Gate status,
execution history, and comparison between recent runs. It refreshes its
data periodically while the server is running.

Keep the terminal running while viewing the dashboard. Press `Ctrl+C` to
stop the server.

## Reports and execution history

Execution reports are written to the `reports/` directory. The
report-history module reads previous executions, and the comparison
module evaluates changes in quality metrics and token consumption
between recent runs.

The dashboard data file is generated from this report history. It is an
output artifact and can be regenerated by running the extraction
workflow.

## Current scope and limitations

-   The current product page is a deterministic local fixture, not a
    live e-commerce integration.
-   The Golden Dataset provides expected values for controlled
    evaluation cases.
-   The AI extraction workflow depends on a valid Google AI API key and
    model availability.
-   AI output can vary between executions; the evaluator and Quality
    Gate make that variation measurable against expected values.
-   The current project uses direct `npx` commands. The default
    `npm test` script in `package.json` is still a placeholder and
    should not be used until it is replaced with a Playwright test
    script.

## Future improvements

-   Add CI/CD execution and publish test and quality reports.
-   Expand the Golden Dataset with more products and edge cases.
-   Run repeated evaluations to measure consistency and detect
    regressions.
-   Add tests for model timeouts, provider errors, and invalid
    structured responses.
-   Add project scripts for common workflows.
-   Document historical quality trends and model comparisons.

## Security

-   Keep API keys in environment variables.
-   Do not commit `.env`.
-   Review generated reports before publishing them if they contain data
    that should remain private.

## Author

**Guilherme Favero**\
QA Engineer \| Applied AI & AI Quality Engineering
