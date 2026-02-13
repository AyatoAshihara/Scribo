#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { ScriboEcrStack } from '../lib/scribo-ecr-stack';
import { ScriboAppRunnerStack } from '../lib/scribo-app-runner-stack';
import { ScriboGitHubOidcStack } from '../lib/scribo-github-oidc-stack';
import { ScriboLambdaHttpApiStack } from '../lib/scribo-lambda-http-api-stack';

const app = new cdk.App();

const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION || 'ap-northeast-1',
};

// Step 0: GitHub OIDC認証用IAMロール
new ScriboGitHubOidcStack(app, 'ScriboGitHubOidcStack', {
  env,
  description: 'GitHub Actions OIDC IAM Role for Scribo',
});

// Step 1: ECRリポジトリを作成（先にデプロイ）
const ecrStack = new ScriboEcrStack(app, 'ScriboEcrStack', {
  env,
  description: 'Scribo ECR Repository',
});

// Step 2: App Runnerスタック（移行用）
const appRunnerStack = new ScriboAppRunnerStack(app, 'ScriboAppRunnerStack', {
  env,
  description: 'Scribo FastAPI + htmx application on AWS App Runner',
  repository: ecrStack.repository,
});
appRunnerStack.addDependency(ecrStack);

// Step 3: Lambda + HTTP API (FastAPI on Lambda Web Adapter)
new ScriboLambdaHttpApiStack(app, 'ScriboLambdaHttpApiStack', {
  env,
  description: 'Scribo FastAPI on Lambda via HTTP API',
  examTableName: app.node.tryGetContext('scribo:examTableName') ?? process.env.DYNAMODB_EXAM_TABLE,
  submissionTableName:
    app.node.tryGetContext('scribo:submissionTableName') ?? process.env.DYNAMODB_SUBMISSION_TABLE,
  modulesTableName:
    app.node.tryGetContext('scribo:modulesTableName') ?? process.env.DYNAMODB_MODULES_TABLE,
  designsTableName:
    app.node.tryGetContext('scribo:designsTableName') ?? process.env.DYNAMODB_DESIGNS_TABLE,
  interviewSessionTableName:
    app.node.tryGetContext('scribo:interviewSessionTableName') ??
    process.env.DYNAMODB_INTERVIEW_SESSION_TABLE,
  essayBucketName:
    app.node.tryGetContext('scribo:essayBucketName') ?? process.env.ESSAY_BUCKET_NAME,
  bedrockModelId:
    app.node.tryGetContext('scribo:bedrockModelId') ?? process.env.BEDROCK_MODEL_ID,
});


