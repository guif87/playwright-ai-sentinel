# Playwright AI Sentinel

![GitHub Actions](https://github.com/guif87/playwright-ai-sentinel/actions/workflows/ci.yml/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue)
![Playwright](https://img.shields.io/badge/Playwright-Automation-2EAD33?logo=playwright&logoColor=white)
![Google Gemini](https://img.shields.io/badge/AI-Google%20Gemini-8E75B2)

**AI Quality Engineering | Playwright | TypeScript | Google Gemini | CI/CD**

## Project Highlights

- **34 automated tests passing** with Playwright.
- **2 execution environments:** Local Fixture and External Store.
- **AI extraction evaluation** using a Golden Dataset.
- **Quality Gate** with configurable acceptance thresholds.
- **Automated quality metrics:** Accuracy, Pass Rate, and Field Error Rate.
- **Execution history and regression comparison** across runs.
- **Interactive dashboard** for monitoring AI extraction quality.
- **GitHub Actions CI** for automated TypeScript validation and test execution.

## Test Strategy & Coverage

The automated test suite contains **34 tests** organized around the project's main quality engineering responsibilities.

| Test Suite         |  Tests | Coverage                                                              |
| ------------------ | -----: | --------------------------------------------------------------------- |
| AI Quality         |      1 | Identifies incorrect AI-generated information                         |
| Dashboard          |      6 | Dashboard rendering, metrics, Quality Gate status, and error handling |
| Golden Dataset     |      5 | Correct, incorrect, and missing product information scenarios         |
| Playwright Basics  |      1 | Browser navigation and page interaction                               |
| Product Evaluator  |      6 | Field-level validation and extraction robustness                      |
| Product Extraction |      1 | Product data extraction from the local HTML fixture                   |
| Quality Gate       |      5 | Approval and rejection based on acceptance thresholds                 |
| Quality Metrics    |      2 | Accuracy, Pass Rate, and Field Error Rate calculations                |
| Report Comparator  |      5 | Improvement, regression, stability, and mixed results                 |
| Report History     |      2 | Execution history retrieval and chronological ordering                |
| **Total**          | **34** | **Automated quality validation**                                      |

### Testing Approach

The project combines different testing approaches:

- **Functional testing:** validates product extraction and browser behavior.
- **Data-driven testing:** uses Golden Dataset scenarios to validate expected and incorrect outputs.
- **Unit testing:** validates evaluators, metrics, and Quality Gate rules.
- **Integration testing:** validates report generation, history, and comparison behavior.
- **Dashboard testing:** verifies rendering, data handling, and error scenarios.
- **CI validation:** executes TypeScript checks and the complete Playwright suite through GitHub Actions.

Playwright AI Sentinel is an AI Quality Engineering project designed to evaluate, measure, and monitor the reliability of AI-powered browser automation and structured data extraction.

The project combines Playwright, TypeScript, Google Gemini, deterministic evaluation, quality metrics, automated reporting, and a dashboard to make AI extraction quality measurable and observable.

It demonstrates how traditional Quality Engineering practices can be applied to AI-powered systems.

## Project Overview

The project implements two product extraction scenarios:

- **Local Fixture:** A controlled HTML product page and Golden Dataset used for deterministic evaluation.
- **External Store:** A real external e-commerce demonstration page used to evaluate AI extraction in a less controlled environment.

Both scenarios use Playwright for browser automation and Google Gemini for structured data extraction.

The extracted information is evaluated against expected values, metrics are calculated, and a Quality Gate determines whether the execution meets the defined acceptance criteria.

## Key Features

- Browser automation with Playwright.
- AI-powered structured data extraction using Google Gemini.
- Schema validation with Zod.
- Golden Dataset for controlled evaluation.
- Deterministic field-level evaluation.
- AI quality metrics and configurable Quality Gate.
- Execution history and regression comparison.
- Separate Local Fixture and External Store reporting.
- Interactive dashboard with historical metrics.
- Automated tests with Playwright.
- Continuous Integration using GitHub Actions.

## Technology Stack

| Technology            | Purpose                                     |
| --------------------- | ------------------------------------------- |
| TypeScript            | Application and evaluation logic            |
| Playwright            | Browser automation and automated testing    |
| Google Gemini         | AI-powered data extraction                  |
| AI SDK                | Model integration and structured generation |
| Zod                   | Data schema validation                      |
| Node.js               | Runtime environment                         |
| HTML, CSS, JavaScript | Dashboard                                   |
| GitHub Actions        | Continuous Integration                      |

## Architecture

### AI Quality Workflow

The following diagram illustrates the end-to-end AI extraction and quality evaluation process.

```mermaid
flowchart TD
    A["Product Data Sources"] --> B["Playwright Browser Automation"]

    A1["Local HTML Fixture"] --> A
    A2["External Store"] --> A

    B --> C["Page Content Extraction"]
    C --> D["Google Gemini"]
    D --> E["Structured AI Response"]

    E --> F["Product Evaluator"]
    G["Golden Dataset / Ground Truth"] --> F

    F --> H["Quality Metrics"]
    H --> I["Quality Gate"]

    I --> J{"Quality Decision"}
    J -->|APPROVED| K["Execution Report"]
    J -->|REJECTED| K

    K --> L["Report History"]
    L --> M["Dashboard"]
    L --> N["Regression Comparison"]

    O["GitHub Actions CI"] --> P["TypeScript Validation"]
    O --> Q["Playwright Automated Tests"]
```

### Quality Engineering Components

- **Playwright:** browser automation and page content extraction.
- **Google Gemini:** AI-powered structured data extraction.
- **Golden Dataset:** expected values used as the evaluation reference.
- **Product Evaluator:** identifies incorrect or missing fields.
- **Quality Metrics:** calculates Accuracy, Pass Rate, and Field Error Rate.
- **Quality Gate:** determines whether execution meets acceptance thresholds.
- **Execution Reports:** preserve results for history and comparison.
- **Dashboard:** provides visibility into execution quality and trends.
- **GitHub Actions:** automatically validates TypeScript and executes the test suite.

```text
playwright-ai-sentinel/
├── .github/
│   └── workflows/
│       └── ci.yml
├── dashboard/
│   ├── index.html
│   └── data.json
├── reports/
│   └── external-store/
├── src/
│   ├── agent/
│   │   ├── extractProduct.ts
│   │   ├── extractProductFromPage.ts
│   │   ├── generateComparisonReport.ts
│   │   ├── generateDashboardData.ts
│   │   └── testGemini.ts
│   ├── evaluation/
│   │   ├── productEvaluator.ts
│   │   ├── qualityGate.ts
│   │   ├── qualityMetrics.ts
│   │   ├── reportComparator.ts
│   │   └── reportHistory.ts
│   └── experiments/
│       ├── inspectExternalStore.ts
│       └── extractExternalProduct.ts
├── test-data/
│   ├── golden-dataset.json
│   └── product.html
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
├── .env
├── package.json
├── package-lock.json
└── tsconfig.json
```

Generated reports and dashboard data are runtime artifacts and may not be present in a fresh repository checkout.

## AI Quality Evaluation

The project evaluates extracted product information using a deterministic evaluator.

The core evaluation fields are:

- `title`
- `price`
- `inStock`

The evaluator compares the AI response against expected values and identifies incorrect or missing information at the field level.

### Golden Dataset

The local evaluation uses a Golden Dataset containing five controlled scenarios:

- TC001 — Correct product extraction.
- TC002 — Incorrect price identification.
- TC003 — Incorrect title identification.
- TC004 — Incorrect availability identification.
- TC005 — Missing information identification.

This approach makes it possible to validate the evaluation logic independently of AI model variability.

### Quality Metrics

| Metric           | Description                                                     |
| ---------------- | --------------------------------------------------------------- |
| Accuracy         | Correct fields divided by all evaluated fields                  |
| Pass Rate        | Products that pass evaluation divided by all evaluated products |
| Field Error Rate | Incorrect fields divided by all evaluated fields                |
| Total Tokens     | Token usage reported by the AI SDK                              |

### Quality Gate

The Quality Gate applies the following acceptance thresholds:

| Check            | Acceptance Criteria |
| ---------------- | ------------------: |
| Accuracy         |        At least 95% |
| Pass Rate        |        At least 95% |
| Field Error Rate |          At most 5% |

An execution is marked **APPROVED** when all checks pass.

Otherwise, it is marked **REJECTED**, and the failed checks are included in the execution report.

## External Store Experiment

The external experiment evaluates AI extraction against a real demonstration e-commerce page:

https://testingurl.dev/scraping/ecommerce/product/1

The experiment uses Playwright to navigate to the page and collect its content. Google Gemini then extracts structured product information.

The extraction includes:

- Product title
- Price
- Availability
- SKU
- Color
- Confidence score

The core product fields are evaluated using the existing evaluator and Quality Gate.

Additional extracted attributes are also checked against expected values.

This experiment demonstrates how the evaluation architecture can be reused beyond a controlled local HTML fixture.

## Execution Results

The following results were observed in the latest dashboard snapshot:

### Local Fixture

| Metric           |   Result |
| ---------------- | -------: |
| Executions       |        6 |
| Accuracy         |     100% |
| Pass Rate        |     100% |
| Field Error Rate |       0% |
| Total Tokens     |      621 |
| Quality Gate     | APPROVED |

### External Store

| Metric           |   Result |
| ---------------- | -------: |
| Executions       |        3 |
| Accuracy         |     100% |
| Pass Rate        |     100% |
| Field Error Rate |       0% |
| Total Tokens     |      637 |
| Quality Gate     | APPROVED |

### Results Analysis

Both execution environments achieved the configured Quality Gate acceptance criteria in the displayed snapshot.

These results demonstrate how the project measures AI extraction quality across controlled and external web environments.

The metrics represent observed executions and may change as new evaluations are performed.

## Dashboard

The project includes an interactive dashboard that presents execution quality and historical results.

### Dashboard Preview

![AI Quality Sentinel Dashboard](docs/dashboard-overview.png)

It separates the two execution environments:

- **Local Fixture**
- **External Store**

The dashboard provides:

- Latest execution metrics.
- Accuracy, Pass Rate, and Field Error Rate.
- Quality Gate status.
- Token consumption.
- Execution history.
- Historical metric trends.
- Comparison between recent executions.
- Separate reporting for each environment.

Dashboard data is generated from execution reports and refreshed automatically while the dashboard is running.

## Continuous Integration

The project uses GitHub Actions to automate validation whenever code is pushed to `main` or a pull request targets that branch.

The CI workflow performs:

1. Repository checkout.
2. Node.js environment setup.
3. Dependency installation.
4. Playwright Chromium installation.
5. TypeScript validation.
6. Dashboard server startup.
7. Automated Playwright test execution.

The workflow can also be triggered manually.

**Latest validated pipeline:** Successful GitHub Actions execution.

**Automated test suite:** 34 passing tests.

## Getting Started

### Prerequisites

- Node.js 22 or compatible version.
- npm.
- Google AI API key with access to the configured Gemini model.
- Python 3 for serving the dashboard.

### 1. Clone the repository

```bash
git clone https://github.com/guif87/playwright-ai-sentinel.git
cd playwright-ai-sentinel
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Install Playwright browsers

```bash
npx playwright install chromium
```

### 4. Configure the API key

Create a `.env` file in the project root:

```env
GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
```

Never commit `.env` or expose API keys in screenshots, logs, or source control.

### 5. Run the local AI extraction

```bash
npx tsx src/agent/extractProductFromPage.ts
```

This workflow:

1. Opens the local product fixture.
2. Extracts its content using Playwright.
3. Sends the content to Google Gemini.
4. Evaluates the extracted information.
5. Calculates quality metrics.
6. Applies the Quality Gate.
7. Saves execution reports.
8. Refreshes dashboard data.

The configured model is `gemini-3.6-flash`.

### 6. Run the external store experiment

```bash
npx tsx src/experiments/extractExternalProduct.ts
```

This experiment extracts product information from the external demonstration store, evaluates the results, saves reports, and refreshes the dashboard.

## Running Tests

Run TypeScript validation:

```bash
npm run typecheck
```

Run the complete Playwright test suite:

```bash
npm test
```

Run a specific test suite:

```bash
npx playwright test tests/dashboard.spec.ts
```

The current validated test suite contains **34 passing tests**.

## Opening the Dashboard

Start the dashboard server:

```bash
python3 -m http.server 8000 --directory dashboard
```

Open the following URL:

```text
http://localhost:8000
```

Keep the terminal running while viewing the dashboard.

Press `Ctrl+C` to stop the server.

## Reports and Execution History

Execution reports are generated in the `reports/` directory.

The project maintains separate histories for local and external executions.

The report history and comparison modules allow the system to identify:

- Quality improvements.
- Quality regressions.
- Stable results across executions.
- Changes in token consumption.

The dashboard data file can be regenerated by running the extraction workflows.

## Current Scope and Limitations

- The local fixture provides a controlled environment for repeatable evaluation.
- The external experiment uses a demonstration e-commerce website and depends on its availability and page structure.
- AI extraction depends on Google Gemini availability and a valid API key.
- AI-generated results may vary between executions.
- The deterministic evaluator and Quality Gate provide measurable acceptance criteria.
- The current CI workflow validates TypeScript and automated tests; it does not execute live Gemini extraction.

## Future Improvements

- Expand the Golden Dataset with additional product scenarios.
- Introduce additional extraction domains.
- Measure AI consistency across repeated executions.
- Add model timeout and provider failure scenarios.
- Compare different AI models and extraction strategies.
- Publish test and quality reports as CI artifacts.
- Extend dashboard analytics and historical comparisons.

## Security

- Store API keys in environment variables.
- Never commit `.env`.
- Avoid exposing secrets in logs or screenshots.
- Review generated reports before publishing them.

## Author

**Guilherme Favero**
QA Engineer | Applied AI & AI Quality Engineering

GitHub: https://github.com/guif87
