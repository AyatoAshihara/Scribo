# Quickstart: Migrate to AWS App Runner

## Prerequisites

- AWS CLI configured with appropriate permissions.
- Node.js and npm installed (for CDK).
- Docker running (for building the image).

## Deployment Steps

1.  **Install Dependencies**:
    ```bash
    cd backend
    npm install
    ```

2.  **Bootstrap CDK (if not already done)**:
    ```bash
    npx cdk bootstrap
    ```

3.  **Deploy App Runner Stack**:
    This will build the Docker image, push it to ECR, and deploy the App Runner service.
    ```bash
    npx cdk deploy ScriboAppRunnerStack
    ```

4.  **Verify Deployment**:
    - Note the `AppRunnerServiceUrl` output from the deployment.
    - Visit the URL in a browser.
    - Verify that the application loads and you can navigate to the "Modules" page (reads from DynamoDB).

5.  **Decommission Old Stack**:
    **WARNING**: This will delete the ALB and ECS Cluster. Ensure the new service is working first.
    ```bash
    npx cdk destroy ScriboFargateStack
    ```

## Troubleshooting

- **Deployment Fails**: Check CloudFormation events in the AWS Console. Common issues include missing IAM permissions or service quotas.
- **App Runner Service Creation Fails**: Check the App Runner console logs. It might be an issue with the container image failing to start (health check failure).
- **503 Service Unavailable**: The service might be paused or scaling up. Wait a few seconds and retry.
