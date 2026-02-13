# Quickstart: Running Real E2E Tests

## Prerequisites

1. **AWS Credentials**: Ensure you have valid AWS credentials configured in your environment.
   - Option A: ~/.aws/credentials (default profile)
   - Option B: Environment variables (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION)
   - **Verify**: Run ws sts get-caller-identity to confirm access.

2. **Python Environment**:
   `ash
   cd app
   pip install -r requirements.txt
   playwright install chromium
   `

## Running the Test

To run the real E2E test (which connects to AWS Bedrock and DynamoDB):

`ash
cd app
pytest -m real_e2e
`

## Expected Output

- The test will launch a browser (headless by default).
- It will navigate through the app, chat with the AI, and generate a design.
- **Duration**: ~60-90 seconds (due to AI generation time).
- **Result**: PASSED

## Troubleshooting

- **Timeout Error**: If the test fails with a timeout, check your internet connection and AWS Bedrock latency. You may need to increase the timeout in pytest.ini or the test file.
- **Access Denied**: Ensure your IAM user/role has edrock:InvokeModel and dynamodb:PutItem/GetItem/DeleteItem permissions.
